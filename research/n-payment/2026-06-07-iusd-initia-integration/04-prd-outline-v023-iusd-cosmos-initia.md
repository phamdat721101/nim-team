# 04 — PRD outline: v0.23 — iUSD × Cosmos × Initia integration

> Engineering-side outline of the 6 PRDs that will land in `/Users/phamdat/payment/n-payment/docs/` on Day 1 of the v0.23 sprint. Mirrors the structure of v0.21 (`PRD-v021-master-stellar-mgusd.md`) and v0.22 (`PRD-v022-master-rlusd-wormhole-ntt.md`). Each section here is a precis of the full PRD that will be written; the engineering team can lift this directly into Day-1 PRD drafts.

---

## Master PRD — `PRD-v023-master-iusd-initia.md`

**Status:** Draft (sprint-ready)
**Sprint window:** June 14 → June 22, 2026 (9-day, sequential after v0.22)
**Target ship:** Tuesday June 22, 2026 — npm `n-payment@0.23.0`

### Problem

n-payment v0.22 supports 11 chains across 6 chain classes (EVM, Solana, XRPL, Stellar, Move, Cosmos-light), 5 stablecoin brands, and 11 ProtocolTypes. **Zero are Cosmos-SDK with full bank-module + IBC support.** Initia (Cosmos-SDK + Interwoven Rollup ecosystem) launched its native stablecoin **iUSD** in February 2026 — a structurally unique stablecoin where reserve yield flows to the ecosystem (LP, Echelon lending, Cabal vault) rather than to the issuer. The deposit corridors are production-ready (USDC source since Feb 26, AUSD-from-Ethereum source since Mar 25 per InterwovenKit changelog). **No agentic-payment SDK speaks Initia or any Cosmos-SDK chain today.** The first SDK to ship Cosmos owns the entire ~30-Minitia surface.

### Objectives

1. Ship `n-payment@0.23.0` to npm by Tuesday June 22, 2026
2. Add **2 Cosmos-SDK chains** (`initia-mainnet` + `initia-testnet`)
3. Add **1 ProtocolType** (`cosmos-msgsend`) with first-class adapter
4. Add **1 stablecoin brand** (iUSD) — the first "user-yield" stable in n-payment
5. Add **3 cross-chain rails** (LayerZero OFT, Agora Instant Liquidity, Skip API)
6. Add **1 lending venue** (Echelon) with auto-yield treasury — first Cosmos-SDK lending integration
7. Ship **PayRouter v4** with 4-corridor decision tree for iUSD routing
8. Deliver a **lighthouse "self-funding agent" demo**: 1000 paid-MCP calls × 14 days × Echelon yield + VIP rewards = net-zero spend
9. Submit **3 grant + partner applications** by Tuesday June 22 — Initia Foundation ($100K), LayerZero Mosaic Grants ($25K), Cabal partner DM

### Non-goals (deferred to v0.24+)

- Move-VM or Wasm-VM smart-contract authoring (Initia Minitias support all three; n-payment v0.23 stays adapter-only)
- Auto-bribe-Cabal heuristic (the bribe primitive ships; the auto-loop ships v0.24)
- iUSD off-ramp via Agora burn (documented; productized later)
- Other Cosmos-SDK chains (Osmosis, Cosmos Hub, dYdX) — pattern reusable but not in v0.23 scope
- Reverse path "iUSD → USDC on any chain" (LayerZero return route is one-directional in current Agora deployment; tracked as a known limitation)

### Customer segments & JTBD

| Segment | JTBD | v0.23 fit |
|---|---|---|
| **Initia rollup operator** running paid-MCP / agent-API | "I want my rollup's VIP weight to grow; n-payment-served calls drive my volume metrics" | First-class — VIP-aware adapter |
| **Agent treasury manager** holding USDC anywhere | "I want to convert idle USDC into yield-earning iUSD for my agent's API budget" | First-class — Skip-API + auto-yield treasury |
| **Enterprise CFO** authorizing AI agents | "I need yield on agent balances without owning yield (regulatory)" | First-class — yield-to-ecosystem complies |
| **Hackathon dev** building "agent on Initia" demo | "I have 48h. I need npm install + 4 lines of config" | First-class — `chains: ['initia-mainnet']` + `iUSD` denom |
| **OpenX brain operator** monetizing inference on Sui or Initia | "I want my buyers on Initia rollups to pay me directly" | Composable — Bazaar discovery extends |

### Solution overview

```
                      PaymentClient.fetchWithPayment(url)
                                  │
                                  ▼
                        PayRouter v4 (NEW)
                        ├── detect: iUSD on interwoven-1?
                        │   ├── direct-iusd → CosmosPaymentAdapter.MsgSend
                        │   ├── ausd-layerzero → LayerZeroOftClient → mint
                        │   ├── skip-api → SkipApiClient → multi-hop → mint
                        │   └── cctp-agora-lz (composed fallback)
                        │
                        ├── settlement:
                        │   ├── CosmosPaymentAdapter (cosmos-msgsend ProtocolType)
                        │   └── feeDenom: 'uinit'
                        │
                        └── post-settlement (autoYield enabled):
                            ├── EchelonClient.supply(surplus iUSD)
                            ├── VipEpochListener (every 14 days)
                            │   ├── auto-claim esINIT
                            │   ├── auto-swap esINIT → iUSD via InitiaDEX
                            │   └── re-supply Echelon
                            └── (v0.24) CabalClient.bribe()
```

### Sub-PRD index

| # | PRD file | Effort | Day |
|---|---|---|---|
| A | `PRD-iusd-asset-registry-cosmos.md` | ~6h | Day 1 |
| B | `PRD-cosmos-payment-adapter.md` | ~14h | Days 2–3 |
| C | `PRD-iusd-corridor-payrouter-v4.md` | ~10h | Day 4 |
| D | `PRD-iusd-self-funding-yield-loop.md` | ~10h | Day 5 |
| E | `PRD-iusd-agent-demo-and-skills.md` | ~8h | Day 6 |
| F | `PRD-v023-release-and-initia-bd.md` | ~9h | Day 8–9 |
| **Total** | | **~57h engineering + ~12h docs/BD** | **9 days** |

---

## PRD-A — `PRD-iusd-asset-registry-cosmos.md`

**Purpose:** Net-new Cosmos-SDK chain class registration + iUSD asset registry. Mirrors `PRD-mgusd-asset-registry.md` (v0.21) and `PRD-rlusd-asset-registry-multichain.md` (v0.22) patterns. Pure declarative work; no business logic.

**Files affected:**
- `src/types.ts` — extend `ChainKey` with `'initia-mainnet' | 'initia-testnet'`; extend `ProtocolType` with `'cosmos-msgsend'`; add `InitiaConfig` interface
- `src/chains.ts` — add 2 entries:
  ```ts
  'initia-mainnet': {
    chainId: 'interwoven-1',           // string, not number — Cosmos-SDK convention
    caip2: 'cosmos:interwoven-1',
    name: 'Initia',
    rpcUrl: 'https://rpc.initia.xyz',
    restUrl: 'https://lcd.initia.xyz',
    indexerUrl: 'https://indexer.initia.xyz',
    bech32Prefix: 'init',
    protocols: ['cosmos-msgsend'],
    tokens: {
      INIT: 'uinit',
      iUSD: 'TBD/iUSD-denom',           // env-overridable per `MGUSD_ISSUER_PLACEHOLDER` pattern
      AUSD: 'TBD/AUSD-LZ-denom',
    },
    feeDenom: 'uinit',
  },
  ```
- `src/initia/assets.ts` (new) — `INITIA_ASSETS` map, mirroring `STELLAR_ASSETS`. Keys: iUSD, INIT, AUSD. Each entry: `{ denom, decimals: 6, brand, infra: 'agora', verified: false (env-override) }`
- `src/initia/index.ts` (new) — exports

**Tests:** `tests/initia-assets.test.ts` — verifies env override, decimal correctness, denom validation.

---

## PRD-B — `PRD-cosmos-payment-adapter.md`

**Purpose:** First Cosmos-SDK adapter. Wraps `@cosmjs/stargate` + `@initia/initia.js` for canonical bank/MsgSend payments + (later) MsgExecute Move/Wasm calls. Treats `cosmos-msgsend` as a parallel ProtocolType to x402 / xrpl-payment / stellar-mpp.

**Files affected:**
- `src/initia/cosmos-client.ts` (new) — `InitiaCosmosClient` wrapping `SigningStargateClient` from `@cosmjs/stargate`. Methods: `signAndBroadcast(messages, fee)`, `getBalance(denom)`, `getAccount()`, `simulate(messages)`. Mirrors v0.14 `XrplClient` shape.
- `src/initia/iusd-client.ts` (new) — high-level `IusdClient` exposing `pay(toBech32, amount)`, `getBalance()`, `mintFromAusd(amount)`, `burnToAusd(amount)`. Wraps cosmos-client for the iUSD-specific operations.
- `src/adapters/cosmos-msgsend.ts` (new) — `CosmosPaymentAdapter implements PaymentAdapter`. `detect(response)`: parse 402 challenge for `accepts: [{ scheme: 'cosmos-msgsend', network, asset, payTo, ...}]`. `pay()`: build MsgSend, sign, broadcast, return retry-fetched response.

**402 challenge format extension** (Cosmos branch):
```json
{
  "x402Version": 1,
  "error": "X-PAYMENT header is required",
  "accepts": [{
    "scheme": "cosmos-msgsend",
    "network": "interwoven-1",
    "asset": "iUSD",
    "maxAmountRequired": "10000",     // 6-decimal: $0.01 = 10000 uiUSD
    "payTo": "init1abc...",
    "memo": "n-payment:0.23:order-X" // optional
  }]
}
```

**Signing path:**
- ed25519 signing via `DirectSecp256k1HdWallet` or `OWSWallet` (cosmos-mode added — fork of OWS support layer)
- For OWS: extend `src/ows/wallet.ts` to support cosmos-class chain — calls existing OWS `sign-cosmos` operation if available, else throws `OWSCosmosUnsupported` with hint to fall back to seed-based wallet

**Tests:** `tests/cosmos-payment-adapter.test.ts` — mocks Stargate broadcast; verifies MsgSend message construction, signing, fee denom, retry on 402.

**Strict-mode behavior:** if `@cosmjs/stargate` peer dep is missing, soft-disable per existing `xrpl` / `stellar` patterns. Throw only on `strict: true`.

---

## PRD-C — `PRD-iusd-corridor-payrouter-v4.md`

**Purpose:** Multi-corridor router that decides which path the buyer takes to land iUSD on Initia. Extends v0.21's pure-function asset selector + v0.22's RLUSD corridor logic.

**Files affected:**
- `src/payrouter/iusd-corridor.ts` (new) — pure-function `selectIusdCorridor(input): IusdCorridorResult`. Inputs: `{ buyerHoldings, requestedAmount, requestedChain, allowAutoConvert }`. Output: `{ corridor: 'iusd-direct' | 'ausd-layerzero' | 'skip-api' | 'cctp-agora-lz', steps: Step[], estimatedSettleSec: number, estimatedFeeBps: number }`.
- `src/initia/layerzero-oft.ts` (new) — `LayerZeroOftClient` wrapping `@layerzerolabs/lz-evm-sdk-v2`. Methods: `quote(srcChain, dstChain, asset, amount)`, `bridge(srcChain, dstChain, asset, amount, recipient)`. Used by Corridor 2 + 4.
- `src/initia/agora-instant-liquidity.ts` (new) — `AgoraInstantLiquidityClient`. Wraps Agora's atomic-mint contract (USDC/USDT → AUSD, on Ethereum mainnet only). Methods: `quote(srcAsset, amount)`, `mint(srcAsset, amount)`. Used by Corridor 3 + 4.
- `src/initia/skip-api.ts` (new) — `SkipApiClient` wrapping skip.build REST API. Methods: `quoteRoute(srcChain, srcAsset, dstChain, dstAsset, amount)`, `submitRoute(routeMsgs[])`. Used by Corridor 3.
- `src/client.ts` — extend `PaymentClient.fetchWithPayment` to invoke `selectIusdCorridor` when `cosmos-msgsend` ProtocolType is detected for `iUSD` asset

**Decision logic:**
```ts
if (buyerHoldings.includes('iUSD-on-interwoven-1')) → 'iusd-direct'
else if (buyerHoldings.includes('AUSD-on-ethereum'))  → 'ausd-layerzero'
else if (skipApiHealthy && skipQuote.feasible)        → 'skip-api'
else                                                   → 'cctp-agora-lz'
```

**Tests:** `tests/iusd-corridor.test.ts` — verifies decision tree given various buyer-holding states; verifies fallback chain when one rail fails.

---

## PRD-D — `PRD-iusd-self-funding-yield-loop.md`

**Purpose:** The 0-to-1 product primitive. Auto-supply idle iUSD into Echelon lending; auto-claim VIP rewards every 14 days; auto-rebuy iUSD with esINIT.

**Files affected:**
- `src/initia/echelon.ts` (new) — `EchelonClient` mirroring `AaveClient` (v0.13). Methods: `supply(denom, amount)`, `withdraw(denom, amount)`, `getBalance(denom)`, `getApy(denom)`. Cosmos-SDK MsgExecute against the Echelon contract address.
- `src/initia/vip.ts` (new) — `VipEpochListener` + `VipClient`. Polls VIP allocator state on a schedule; fires `onEpochClose` callback at 14-day boundary; auto-claims esINIT for the agent's address.
- `src/initia/cabal.ts` (new) — `CabalClient.bribe(rollupId, amount, denom)` primitive. Stub `autoBribe()` method that throws `NOT_IMPLEMENTED` (v0.24 feature).
- `src/initia/iusd-treasury.ts` (new) — `IusdTreasuryManager` orchestrator. Composes Echelon + VIP listeners + auto-rebuy. Mirrors v0.14 `XrplTreasuryManager`. Config:
  ```ts
  interface IusdTreasuryConfig {
    autoYield?: boolean;         // default false
    minIdleBalance?: string;     // decimal iUSD; surplus to Echelon
    vipAutoClaim?: boolean;      // default true when autoYield
    cabalBribe?: { enabled: false }; // v0.24
  }
  ```
- `src/types.ts` — extend `IusdConfig` with `treasury?: IusdTreasuryConfig`

**The self-funding loop diagram (engineering reference):**

```
post-payment hook                14-day epoch boundary
  │                                       │
  ▼                                       ▼
 surplus iUSD > minIdleBalance?    VIP epoch listener fires
  │                                       │
  ▼                                       ▼
 EchelonClient.supply              VipClient.claim → esINIT
                                         │
                                         ▼
                                 InitiaDEX swap esINIT → iUSD
                                         │
                                         ▼
                                 EchelonClient.supply
```

**Tests:** `tests/iusd-yield-treasury.test.ts` — verifies auto-supply on surplus, verifies epoch boundary detection (mocked clock), verifies esINIT auto-swap.

---

## PRD-E — `PRD-iusd-agent-demo-and-skills.md`

**Purpose:** The lighthouse demo + skill + MCP route. Mirrors `examples/stellar-mgusd-1000-calls.ts` (v0.21) and the upcoming `examples/rlusd-multichain-demo.ts` (v0.22).

**Files affected:**
- `examples/iusd-self-funding-agent.ts` (new) — 200-line script:
  ```ts
  import { createPaymentClient } from 'n-payment'
  
  const agent = createPaymentClient({
    chains: ['base-mainnet', 'initia-mainnet'],
    iusd: { autoYield: true, minIdleBalance: '0.5' },
    initia: { network: 'mainnet' },
  })
  
  console.log('initial balance:', await agent.balance('USDC', 'base-mainnet'))
  
  for (let i = 0; i < 1000; i++) {
    const r = await agent.fetchWithPayment('https://api.kalpa-rollup.example/data')
    if (i % 100 === 0) console.log(`call ${i}: idle iUSD = ${await agent.balance('iUSD', 'initia-mainnet')}, echelon supply = ${await agent.echelon.getBalance('iUSD')}`)
  }
  
  console.log('final P&L:', await agent.iusdTreasury.report())
  ```
- `skills/pay-initia-iusd.sh` (new) — bash skill in agent-payment style. Args: amount, recipient, optional `--auto-yield`. Calls `n-payment` CLI.
- `src/agent/mcp-server.ts` — extend MCP routes with `pay_initia_iusd`, `query_iusd_balance`, `claim_vip_esinit`
- `examples/iusd-rollup-demo.ts` (new) — proof that the integration auto-works on `minievm` rollups (registers a custom rollup, runs `fetchWithPayment` in EVM mode)
- `docs/PRD-v023-master-iusd-initia.md` — link demo from master

**Demo dashboard (terminal output):**
```
[t=0]    USDC-Base balance: $10.00
         iUSD-Initia balance: $0.00
         Echelon supply: $0.00
[t=5s]   Corridor: skip-api (USDC-Base → AUSD-Eth → AUSD-Initia → iUSD)
         iUSD-Initia balance: $9.95 (after $0.05 fees)
[t=10s]  Echelon supply: $9.45 ($0.50 reserved for first calls)
[t=1h]   Calls completed: 50, iUSD spent: $0.50, Echelon balance: $9.46 (+$0.01 yield)
[t=14d]  VIP epoch closed → esINIT claimed: 0.45 INIT (~$0.30)
         esINIT swapped to iUSD: +$0.30 → Echelon balance: $9.62
[t=42d]  Calls completed: 1000, iUSD spent: $3.00, Echelon balance: $10.05 ← NET POSITIVE
```

**Tests:** smoke test via mock kalpa-rollup endpoint; settlement traces.

---

## PRD-F — `PRD-v023-release-and-initia-bd.md`

**Purpose:** Release packaging + content + grants. Mirrors v0.21's `PRD-v021-release-and-scf44-submission.md` and v0.22's `PRD-v022-release-and-rippleX-wormhole-bd.md`.

**Deliverables:**
- `package.json` — bump to `0.23.0`; add peer deps `@cosmjs/stargate`, `@initia/initia.js`, `@layerzerolabs/lz-evm-sdk-v2`, `@axelar-network/axelarjs-sdk` (optional, for Skip routing fallback)
- `CHANGELOG.md` — v0.23 entry: 3 chains, 1 ProtocolType, 1 stable brand, 4 corridors, 1 lending venue, 1 demo, 3 grants
- `README.md` — re-write hero section to lead with "13 chain classes, 6 stables, 1 self-funding agent loop"
- `docs/n-payment-article.md` — extend
- `docs/PRD-v023-master-iusd-initia.md` — finalize

**Grants + BD:**
- `docs/INITIA-FOUNDATION-GRANT.md` — formal application. $100K ask. Anchor in: first agentic SDK on Initia, $X projected iUSD volume in 90 days, deepens VIP ecosystem
- `docs/LAYERZERO-MOSAIC-GRANT.md` — formal application. $25K ask. Anchor in: first agentic SDK using LayerZero OFT for AUSD-Initia in production
- `docs/CABAL-PARTNER-PITCH.md` — partner DM. 0$ ask, but proposes co-marketing + future revenue share if auto-bribe ships in v0.24
- `docs/AGORA-PITCH.md` — DM Drake Evans / Joe McGrady. n-payment as the first agentic SDK using Instant Liquidity in production. Joint blog post.
- `docs/SUBSTACK-3-self-funding-agent.md` — full Substack post draft. Title: *"The first self-funding agent: how a $1 API call paid itself back in 14 days"*

**Tweet thread (locked):**
```
1/  Three weeks. Three stablecoins. Three corridors.
    n-payment now speaks every dollar that matters for agents.

2/  v0.21 (Jun 11) — MGUSD on Stellar. US-LATAM remittance in 1 SDK call.
    v0.22 (Jun 12) — RLUSD on 6 chains via Wormhole NTT.
    v0.23 (Jun 22) — iUSD on Initia.

3/  iUSD is the first stablecoin where reserve yield flows back to the
    user, not the issuer. VanEck-managed. State-Street-custodied.
    Agora-issued. NYDFS-precedent.

4/  We added Cosmos-SDK to the agentic-payment SDK shelf for the first time.
    Initia + every Minitia rollup, in one `fetchWithPayment(url)` call.

5/  But the magic is the loop:
    pay → idle iUSD → Echelon yield → 14-day VIP esINIT → swap → repeat
    Net cost of 1000 API calls over 42 days: $0.05 NEGATIVE.

6/  Demo: examples/iusd-self-funding-agent.ts
    npm install n-payment@0.23.0
    Filing for $100K @initiafdn grant + $25K @LayerZero_Core grant today.

[link]
```

**Reflexive loop activation:** tag @initia + @initiafdn + @AgoraStable + @LayerZero_Core + @cabal_xyz + @echelon_xyz on the launch tweet. Five ecosystems, five potential signal-boost paths.

---

## Total scope summary

| Category | Count |
|---|---|
| New files | 14 (`src/initia/*`, `src/adapters/cosmos-msgsend.ts`, `src/payrouter/iusd-corridor.ts`, `examples/iusd-*`) |
| Modified files | 7 (`src/types.ts`, `src/chains.ts`, `src/index.ts`, `src/client.ts`, `src/middleware.ts`, `package.json`, `README.md`) |
| New test files | 5 (`tests/initia-*`, `tests/cosmos-*`, `tests/iusd-*`) |
| New peer deps | 4 (`@cosmjs/stargate`, `@initia/initia.js`, `@layerzerolabs/lz-evm-sdk-v2`, optional `@axelar-network/axelarjs-sdk`) |
| New ProtocolType | 1 (`cosmos-msgsend`) |
| New chains | 2 (`initia-mainnet`, `initia-testnet`) |
| New stablecoin brand | 1 (`iUSD`) |
| New corridors | 4 (`iusd-direct`, `ausd-layerzero`, `skip-api`, `cctp-agora-lz`) |
| New rails | 3 (LayerZero OFT, Agora Instant Liquidity, Skip API) |
| New lending venue | 1 (Echelon) |
| New ecosystem layers | 2 (VIP, Cabal) |
| Engineering hours | ~57 |
| Doc/BD hours | ~12 |
| Sprint days | 9 (June 14–22) |
| Grant applications | 3 (Initia, LayerZero, Cabal/Agora partner DMs) |

---

## Risk register

| Risk | Likelihood | Mitigation |
|---|---|---|
| iUSD denom string still TBD on June 14 | Medium | Use env override (`INITIA_IUSD_DENOM`) per `MGUSD_ISSUER_PLACEHOLDER` pattern; ship with placeholder + warn-on-import |
| `@cosmjs/stargate` 0.x → 0.x major version bump during sprint | Low | Pin minor version; CI matrix tests |
| Skip API rate limits in production | Medium | Cache routes for 30s; add fallback to Corridor 4 |
| Echelon API surface changes | Low | Pin contract address by env; smoke test on Day 5 |
| Initia testnet `initiation-2` lacks DeFi parity (Echelon/VIP/Cabal) | High | Smoke test Cosmos primitive on testnet only; mainnet-fork tests for Echelon/VIP/Cabal layer (use Hardhat mainnet-fork against `interwoven-1`) |
| Agora "Instant Liquidity" daily mint cap | Medium | Document explicitly; throw `AGORA_DAILY_LIMIT` error with corridor 3 fallback |
| LayerZero return route (Initia → Eth) one-directional | High | Document as known limitation v0.23 → v0.24 backlog; off-ramp users must use Agora's web app for now |

---

## Acceptance criteria

For v0.23.0 to ship to npm on June 22:

- [ ] `n-payment@0.23.0` published with all 6 PRDs landed
- [ ] All tests passing (existing + 5 new test files)
- [ ] `examples/iusd-self-funding-agent.ts` runs end-to-end against Initia testnet (`initiation-2`) with mocked Echelon
- [ ] `skills/pay-initia-iusd.sh` succeeds against testnet
- [ ] MCP server route `pay_initia_iusd` callable via `npx n-payment` MCP server
- [ ] CHANGELOG + README + Substack #3 + 3 grant applications drafted
- [ ] Tweet thread queued with 5 tagged accounts (@initia, @initiafdn, @AgoraStable, @LayerZero_Core, @cabal_xyz)
- [ ] Initia Foundation DM sent
- [ ] LayerZero Mosaic Grant submitted
- [ ] Cabal partner DM sent

If any 3 of these slip past June 22, slip the launch by 24h max; if 5 slip, escalate (re-scope).
