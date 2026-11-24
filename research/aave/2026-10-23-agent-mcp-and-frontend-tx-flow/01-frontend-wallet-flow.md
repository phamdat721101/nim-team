# app.aave.com — Frontend Modules, Wallet Flow, and the Supply Transaction-Builder

**Methodology:** live headless-browser session (gstack browse / Playwright Chromium) against `https://app.aave.com/`. Captured accessibility snapshots, console logs, network requests, and full-page screenshots; then downloaded the site's live Next.js JS chunks and grepped/decompiled the relevant module directly (no wallet was connected — no real transaction was signed or sent).

## 1. Frontend architecture, as observed

`app.aave.com` is a Next.js (pages-router) SPA. Evidence: chunk filenames follow the classic Next.js pattern (`pages/_app-*.js`, `pages/dashboard-*.js`, `pages/markets-*.js`, `pages/reserve-overview-*.js`, `_buildManifest.js`, `_ssgManifest.js`) and the app is served from a content-hashed `_next/static/skS1IJpkTddgfgAgJF1ci/` build id.

Pages discovered from the loaded `<script>` tags on a single session (Markets → USDC reserve detail):

| Chunk | Role |
|---|---|
| `pages/index` | Landing / entry |
| `pages/dashboard` | User's positions dashboard (where Supply/Borrow/Withdraw/Repay modals normally live) |
| `pages/markets` | Market list (the page in the screenshot — Core v3, 30+ reserves, APYs) |
| `pages/reserve-overview` | Per-asset detail (supply/borrow charts, E-Mode table, interest-rate curve) |
| `pages/sgho` | Savings GHO product page |
| `pages/governance`, `pages/staking`, `pages/safety-module` | DAO / staking / Safety Module |

Third-party SDKs loaded on every page (from console warnings + network):
- **Datadog Browser SDK** (RUM/session monitoring) — warned about exceeding its 3KiB customer-data threshold.
- **Relay SDK** (`docs.relay.link`) — a cross-chain bridging/aggregation protocol. This is the single most important clue connecting the frontend to the transaction-builder found below.
- Four `401` network errors on load (likely an analytics/feature-flag endpoint that needs auth we don't have — not blocking).

## 2. Wallet connect flow

Clicking **Connect Wallet** (top nav) opens a modal (screenshot captured) offering:
- **"Continue with Aave"** — a single-button primary CTA, styled like an embedded/social-login wallet option (Privy-style abstracted wallet creation), separate from the raw wallet list.
- **or select a wallet:** MetaMask, Coinbase Wallet, "Other Wallets" (expands to a longer list — WalletConnect-compatible aggregator).
- A `? I don't have a wallet` footer link (onboarding path for new users).

This two-tier design (embedded/social wallet *or* bring-your-own-wallet) is consistent with modern wallet-abstraction patterns (Privy/Dynamic/ConnectKit-style) layered on top of a standard WalletConnect-class connector list. We did not connect a real wallet (no private key available/appropriate to use), so we could not capture the exact connector library name from a `window.ethereum` / injected-provider probe.

## 3. The Supply transaction-builder found in the live bundle

While grepping the downloaded chunk `6840-ed4c0d1aa30e0295.js`, module id `56840` contains a fully self-contained Supply transaction-plan generator. Decompiled (variable names are the minified originals, annotated):

```js
// Pool.supply ABI fragment, referenced as `d`
const supplyAbi = [{
  name: "supply", type: "function", stateMutability: "nonpayable",
  inputs: [
    { name: "asset", type: "address" },
    { name: "amount", type: "uint256" },
    { name: "onBehalfOf", type: "address" },
    { name: "referralCode", type: "uint16" },
  ],
  outputs: [],
}];

// Executor/router ABI fragment, referenced as `h`
const depositAbi = [{
  name: "deposit", type: "function", stateMutability: "nonpayable",
  inputs: [
    { name: "token", type: "address" },
    { name: "vault", type: "address" },
    { name: "callData", type: "bytes" },
    { name: "minAmountOut", type: "uint256" },
  ],
  outputs: [{ name: "returnData", type: "bytes" }],
}];

// Per-chain router/executor address map, referenced as `l`
const routerByChainId = {
  1: "0x40b72bB73B1E9380629B205e7880Fa409ae7fcc9", // keyed by chain id (i.r.id)
};

function generateActionsParams({ onBehalfOf, underlyingAsset, poolAddress, chainId, referralCode = 0 }) {
  const router = routerByChainId[chainId];
  return async () => {
    if (!router) throw Error(`Aave supply is not yet supported on chain ${chainId}...`);
    if (!onBehalfOf) throw Error("Please connect your wallet before starting an Aave supply");

    // ABI-encode Pool.supply(asset, MAX_SENTINEL, onBehalfOf, referralCode)
    const supplyCallData = encodeFunctionData({
      abi: supplyAbi,
      functionName: "supply",
      args: [
        underlyingAsset,
        0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffdeadbeefn, // sentinel "use full amount" marker
        onBehalfOf,
        referralCode,
      ],
    });

    // Decide if a same-token USDT special-case "reset to 0 then approve max" is needed
    const needsZeroReset = checkCrossToken({
      firstTokenAddress: underlyingAsset, firstTokenChainId: chainId,
      secondTokenAddress: "0xdAC17F958D2ee523a2206206994597C13D831ec7", // USDT
      secondTokenChainId: chainId,
    });

    const approveZero = { contractAbi: ERC20_ABI, contractAddress: underlyingAsset, functionName: "approve", functionArgs: [router, 0n] };
    const approveMax  = { contractAbi: ERC20_ABI, contractAddress: underlyingAsset, functionName: "approve", functionArgs: [router, MAX_UINT256] };
    const depositCall = { contractAbi: depositAbi, contractAddress: router, functionName: "deposit", functionArgs: [underlyingAsset, poolAddress, supplyCallData, 0n] };

    return needsZeroReset ? [approveZero, approveMax, depositCall] : [approveMax, depositCall];
  };
}
```

What this *means*:

1. **It is a meta-transaction / router pattern, not a direct `Pool.supply()` call.** The user's wallet never calls the Aave Pool contract directly in this flow. It `approve`s a router contract (`0x40b72bB73...`), then calls that router's `deposit(token, vault, callData, minAmountOut)`, passing the ABI-encoded `Pool.supply(...)` call as opaque `callData`. The router is responsible for pulling the approved tokens and forwarding the call into the Pool (`vault` here is the Pool address itself, confirmed live via the MCP in file 02 as `0x87870Bca3F3fD6335C3F4ce8392D69350B4fA4E2` for Ethereum v3 Core).
2. **The `amount` encoded inside the `supply` call is a sentinel, not the real amount** — `0xfff...deadbeef`, clearly a magic placeholder rather than a real token amount. This is the signature of a cross-chain/bridge-and-act pattern: the real amount isn't known until a swap/bridge leg (handled by the router/Relay) completes, so the contract call is built to mean "supply whatever amount you just received" and the router substitutes the real value at execution time.
3. **`qrcodeActionType: "AAVE_SUPPLY"` and `checkoutItemTitle`** (seen in the surrounding object literal, not reproduced above) indicate this module backs a **checkout-style widget** — likely the same kind of flow a QR code or an agent-initiated payment would use, not the everyday Dashboard "Supply" modal a logged-in human clicks through directly.
4. **Safe-approve handling for USDT-style tokens.** The code explicitly checks whether the underlying asset is a non-standard ERC-20 like USDT that reverts on a direct allowance change, and if so inserts an `approve(router, 0)` step before `approve(router, maxUint256)` — a well-known defensive pattern for tokens with that behavior.
5. **The Relay SDK console warning seen at page load, plus this router/deposit/callData shape, strongly suggest Relay (relay.link) is the underlying cross-chain execution layer** for this particular Supply path — Relay's public docs describe exactly this "approve + call executor.deposit/execute with encoded target calldata" pattern for cross-chain-to-action flows.

We were not able to find the classic `@aave/contract-helpers`-style same-chain `Pool.supply()` builder (the one presumably used by the logged-in Dashboard modal) in any of the ~20 chunks downloaded this session — it is likely lazy-loaded only once a wallet is connected and the Dashboard Supply modal is actually opened, which requires a funded test wallet to trigger. This is logged as an open question in the topic README.

## 4. Evidence trail (reproducible)

```bash
# 1. list every script tag loaded on a page
$B js "Array.from(document.scripts).map(s=>s.src).filter(Boolean).join('\n')"

# 2. download chunks and grep for the Pool ABI / supply|borrow strings
curl -s -o 6840.js https://app.aave.com/_next/static/chunks/6840-ed4c0d1aa30e0295.js
grep -oE '.{80}"supply".{80}' 6840.js

# 3. cross-verify the Pool proxy address against the live MCP server
curl -s -X POST https://mcp.aave.com/ -H 'content-type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"get_markets","arguments":{"version":"v3","symbols":["USDC"]}}}'
# → market "0x87870Bca3F3fD6335C3F4ce8392D69350B4fA4E2", name "AaveV3Ethereum"
```

Screenshots captured this session (local, not committed — see `_ingest/` convention if these need to be archived): Markets page, USDC reserve-overview page, wallet-connect modal.
