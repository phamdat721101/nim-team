# On-Chain Case Study: `0x053D55f9B5AF8694c503EB288a1B7E552f590710` (Arbitrum)

## What happened when trying to read this on Arbiscan

The user asked to refer to this address's on-chain behavior via `arbiscan.io`. Both a direct `web_fetch` and a full headless-browser navigation to that Arbiscan page were blocked — Arbiscan (and Arbitrum's Blockscout instance, tried as a fallback) both returned a Cloudflare "Performing security verification" managed-challenge page to the automated browser (HTTP 403, `cf-mitigated: challenge`), and it never cleared after repeated reloads/waits. Etherscan's unified v2 API and Arbiscan's legacy v1 API both require an API key this session didn't have.

**Workaround used instead: read the contract directly over JSON-RPC against a public Arbitrum node.** This is arguably stronger evidence than an Arbiscan page render anyway — it's the same chain state Arbiscan itself displays, just queried directly.

## Evidence trail (reproducible)

```bash
RPC="https://arbitrum-one-rpc.publicnode.com"
ADDR="0x053D55f9B5AF8694c503EB288a1B7E552f590710"

# 1. Is it a proxy? Read the EIP-1967 implementation slot.
curl -s -X POST $RPC -d '{"jsonrpc":"2.0","id":1,"method":"eth_getStorageAt",
  "params":["'$ADDR'","0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bb","latest"]}'
# -> 0x00000000000000000000000083b7ce402a0e756e901c4a9d1cafa27ca9572afc
#    i.e. implementation = 0x83b7ce402a0e756e901c4a9d1cafa27ca9572afc

# 2. Standard ERC20/Aave-aToken/PoolAddressesProvider probes -- ALL revert
#    (name(), symbol(), decimals(), totalSupply(), UNDERLYING_ASSET_ADDRESS(),
#     POOL(), owner(), getPool(), getPriceOracle(), getACLManager(), implementation()/admin())
# 3. AccessControl probe -- succeeds
curl -s -X POST $RPC -d '{"jsonrpc":"2.0","id":1,"method":"eth_call",
  "params":[{"to":"'$ADDR'","data":"0xa217fddf"},"latest"]}'   # DEFAULT_ADMIN_ROLE()
# -> 0x000...000  (bytes32(0), the correct AccessControl constant)

# 4. Bytecode scan for PUSH4 selector-dispatch pattern (27 candidates), matching
#    OpenZeppelin AccessControl (grantRole/revokeRole/renounceRole/hasRole/getRoleAdmin/
#    DEFAULT_ADMIN_ROLE) plus ERC20-shaped approve(address,uint256)/transfer(address,uint256)
#    selectors in the implementation's own dispatcher.

# 5. ASCII string scan of the implementation bytecode surfaces the literal string:
#    "FUNDS_ADMIN"

# 6. Balance check against a known Aave V3 Arbitrum aToken (aArbUSDC, address confirmed
#    live via mcp.aave.com's get_reserve_details call this session: 0x724dc807b04555b71ed48a6896b6F41593b8C637)
curl -s -X POST $RPC -d '{"jsonrpc":"2.0","id":1,"method":"eth_call",
  "params":[{"to":"0x724dc807b04555b71ed48a6896b6F41593b8C637",
             "data":"0x70a08231000000000000000000000000053d55f9b5af8694c503eb288a1b7e552f590710"},
            "latest"]}'
# -> 0x0000000000000000000000000000000000000000000000000000274cfa4f15
#    = 168,795.197205 aArbUSDC (6 decimals)
```

## What this establishes

- **`0x053D55f9B5AF8694c503EB288a1B7E552f590710` is an upgradeable proxy** (EIP-1967 pattern), not a plain contract — confirmed by the non-zero implementation slot.
- **Its implementation (`0x83b7ce402a0e756e901c4a9d1cafa27ca9572afc`) is an OpenZeppelin `AccessControl`-based contract** — confirmed by `DEFAULT_ADMIN_ROLE()` returning the correct `bytes32(0)` constant, and by the bytecode containing the standard `AccessControl` selector set (`grantRole`, `revokeRole`, `renounceRole`, `hasRole`, `getRoleAdmin`).
- **The role name `FUNDS_ADMIN` appears in the bytecode** — this is the role Aave's `Collector.sol` (the protocol treasury contract) uses to gate who can move treasury funds. Combined with the fact that `name()`/`symbol()`/`totalSupply()` all revert (it is *not* itself an ERC20/aToken, despite having ERC20-shaped `approve`/`transfer` selectors in its own dispatcher — consistent with a treasury contract that can `approve`/`transfer` *other* ERC20 tokens it holds, functions redeclared with the standard 2-argument ERC20 signatures rather than Aave's older 3-argument `Collector.approve(IERC20,address,uint256)` shape), this is strong, specific evidence this is Aave's Collector pattern.
- **It currently holds ~168,795 aArbUSDC** — a real, material balance of the interest-bearing receipt token for Arbitrum's USDC reserve. This is exactly the shape of asset a protocol treasury accumulates via `Pool.mintToTreasury()` (the reserve-factor skim documented in [`01-liquidity-pool-management-and-rebalancing.md`](./01-liquidity-pool-management-and-rebalancing.md) §3) and via the protocol's share of flash-loan premiums (`FLASHLOAN_PREMIUM_TO_PROTOCOL`, documented in [`02-be-fe-integration-and-flashloan-liquidity-sources.md`](./02-be-fe-integration-and-flashloan-liquidity-sources.md) §2c) — a plain user wallet would have no structural reason to hold a six-figure aToken balance with zero borrow activity and an `AccessControl`/`FUNDS_ADMIN` implementation.

**Conclusion, stated at the appropriate confidence level**: the evidence (proxy pattern + `AccessControl` + `FUNDS_ADMIN` role string + large aUSDC holding + zero ERC20-self-identity) is consistent with, and strongly suggestive of, this address being **the Aave V3 Arbitrum Collector (protocol treasury)** — the on-chain destination for reserve-factor and flash-loan-premium skims described in files 01 and 02. This was not independently cross-confirmed against Aave's official `aave-address-book` package or a "Collector" label on a working block explorer (both attempts to reach a labeled explorer were blocked this session), so treat the specific "this is named Collector in Aave's own deployment registry" claim as a strong inference from first-principles on-chain evidence, not a citation of Aave's own documentation naming this exact address.

## Why this matters for the broader liquidity-management question

This is the concrete, verifiable endpoint of the money described abstractly in file 01: every time a reserve's `reserveFactorPct` (e.g. 10% on Arbitrum USDC, confirmed live via `get_reserve_details` last session) skims interest, and every time a flash loan pays its `FLASHLOAN_PREMIUM_TO_PROTOCOL` share, the aTokens representing that value are minted directly to a contract exactly shaped like this one — `AccessControl`-gated, holding real reserve-asset receipts, with no public read interface of its own. "Managing liquidity pool activity" in Aave is not just the rate curve and the admin caps from file 01 — it also means this treasury accumulating a real, growing balance that only a `FUNDS_ADMIN`-role holder (governance-controlled) can move.
