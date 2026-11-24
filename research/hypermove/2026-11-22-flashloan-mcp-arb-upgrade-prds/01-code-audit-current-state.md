# 01 — Code audit: the flashloan MCP as it stands (verified Nov 22)

**Repo:** `../../hypermove/hypermove-app`, branch `main`, HEAD `f2defc6`.
- There are **20 uncommitted flashloan files** (+1,078 / −158), including `RoundBudget` in `transport.ts`. The PRDs below build on that working tree, so commit it before starting PRD-A.
- Baseline: `npx vitest run` on the 5 flashloan suites (v8, math, inventory, movers, public) gives **110 passed, 1 skipped, 0 failed**.

**Live endpoint:** `mcp.overguild.com` at registry_version `153cb538…`.
**Probe and evidence session:** [all-defi Nov 22](../../all-defi-protocol/2026-11-22-lane4-dex-arb-autopsy-and-mcp-dynamic-universe/README.md).

## 1. Architecture (what exists)

| Surface | Files | Behaviour |
|---|---|---|
| Public stateless MCP `/api/mcp/flashloan` | `public-mcp.ts`, `public-worker.ts`, `public-contracts.ts`, `public-proof.ts`, `admission.ts` | 17 tools.<br>• HS256 envelopes (`public-proof.ts`, key_id `v2`, TTL 600 s)<br>• 6 computations/min, 1 public lease (`admission.ts:21-35`) |
| Authenticated job MCP | `tools.ts`, `client.ts`, `worker.ts`, `storage.ts` (Postgres tables `flashloan_jobs`, `flashloan_artifacts`), `services/flashloan/server.ts` (VPS worker) | Owned async jobs and artifacts |
| Discovery v8 | `discovery-v8.ts`, `inventory-v3.ts`, `movers-v2.ts`, `discovery-registry.ts` | Provider sources (DexScreener, GeckoTerminal) → `InventoryReaderV3` pinned-state reads |
| Sizing and simulation | `evm.ts` (`EvmReader`), `math.ts` (`quotePool`, `closedRoutes`, `quoteRoute`, `solve`), `simulation.ts` | Exact CLMM/CPMM quotes; closed routes of 2–4 hops, at most 64 routes |

## 2. Verified defects

| # | Defect | Evidence (file:line) | Live symptom |
|---|---|---|---|
| D1 | **The final reorg check wipes every pool.** After all pool reads, one `eth_getBlockByNumber` re-read runs on the round's signal and budget. **Any** error from it is caught by a blanket `catch`, which marks **every** pool `CANONICALITY_UNVERIFIED` and nulls the block, including pools already read successfully. | `inventory-v3.ts:199-201` | Movers v2 and watchlist return 0 tokens; 238 of 238 pools are unverified |
| D2 | **The budget cannot cover the pool set.** The round is 600 RPC calls / 23 s, while each pool costs about 5–8 calls (`getCode`, factory attest, batch, `fee()`, `getPool`, decimals). That is ≈1,400 calls for 238 pools. The pre-read guard reserves 64 calls, but 4 concurrent workers overrun it. | `discovery-v8.ts:14`, `inventory-v3.ts:176`, `transport.ts` `RoundBudget.rpc()` | 56 `STATE_BUDGET` + 2 `ROUND_DEADLINE`, followed by D1 |
| D3 | **The budget is spent on effectively random pools.** Pools are sorted by `pool.id` (a sha256 of the reference) before `slice(0,400)`, so depth and anchor membership never decide which pools are read first. | `inventory-v3.ts:162-163` | The main pools (e.g. WETH/USDC 500 `0xC6962004`) may be deferred |
| D4 | **The registry covers 2 of 7 Arbitrum venues.** Live registry: `uniswap-v3` and `uniswap-v4` only. There are no executors, no Morpho or Balancer lender, and only 2 anchors. Any other venue fails with `venue.status !== 'reviewed'`, which surfaces as `UNSUPPORTED_POOL_VERSION`. | `inventory-v3.ts:175`; live `flashloan_get_registry_v1` | 88–138 `UNSUPPORTED_POOL_VERSION` |
| D5 | **The only lender charges 5 bps.** Aave v3 at 5 bps is the only lender, and only for WETH and USDC. The median closed-loop arb was $0.012 gross (ground truth). A 5 bps fee on a $1–5k cycle ($0.50–2.50) exceeds it, so `solve` rejects all of them. | live registry | Structural false negatives |
| D6 | **Sizing allowlists pool addresses.** `EvmReader.attest` requires the exact pool address plus its runtime code hash. V3 bytecode embeds per-pool immutables, so this cannot scale. The factory-proof path `verifyV3Factory` already exists, but only as an add-on check. | `evm.ts:41-46`, `evm.ts:52-61` | `ingest` returns "Deployment is not in the reviewed registry" for anything outside 4 pools |
| D7 | **Base discovery fails completely.** Every source returns `INVALID_RESPONSE`, and `rpc:state` returns `STATE_UNAVAILABLE`. | live `get_token_movers` | 0 Base tokens. **Root cause not yet found.** It needs the raw status and body that PRD-A A6 will log. |
| D8 | **Arbitrum `onchain.pool_created` returns `RPC_REJECTED`.** | live coverage | The on-chain fallback source is missing |
| D9 | **Proofs are HS256 with a server secret.** Clients cannot verify a proof offline. | `public-proof.ts:15,30` | The edge engine must call the server to trust a universe |

## 3. Verified facts the PRDs rely on (on-chain, Arbitrum)

| Fact | Value |
|---|---|
| `readPool` already proves factory membership | V2 `getPair`, Solidly `getPool(a,b,stable)`, V3 `getPool(a,b,fee)` or `getPool(a,b,spacing)`, Algebra `poolByPair`, V4 `Initialize` log → poolId (`inventory-v3.ts:89-134`) |
| Pancake V3 | factory `0x0BFbCF9f…1865`, codehash `0x8191d3ab…678c`, lookup `getPoolFee` ✔ (pool `0x9ffca51d`) |
| Camelot (Algebra) | factory `0x1a3c9B1d…D35B`, codehash `0xd2e121b2…58d3`, lookup `poolByPair` ✔ (pool `0xe8795cf9`) |
| Sushi V2 | factory `0xc35DADB6…74C4`, codehash `0xeba2e349…9b6c`, `getPair` ✔ (pool `0x7050a890`) |
| DeltaSwap (V2-shaped) | factory `0xCb85E122…ffA8`, codehash `0x91adb100…2172`, `getPair` ✔. **Dynamic fee:** register as `research`, not `reviewed`. |
| "aero" on Arbitrum (Slipstream-shaped V3) | factory `0x88a60ee7…C03a`, codehash `0x4cb82764…0af4`, lookup **`getPoolSpacing`** ✔ (`getPoolFee` returns 0x0) |
| Morpho Blue on Arbitrum | **`0x6c247b1F…8F5e`** (not the `0xBBBB…` CREATE2 address: that has empty code). Codehash `0xd2bb64e5…cf5`, fee 0. Live capacity: 370,793 USDC and 241.2 WETH. |
| Balancer V2 Vault | `0xBA122222…F2C8`, codehash `0x96f131af…093a`, fee 0, 111.2 WETH |
| `quotePool` returns the post-swap pool | It does (`math.ts:44-108`). A trigger swap can therefore be applied to state without a fork. |
| V3/Algebra Swap events carry the post-swap state | `sqrtPriceX96`, `liquidity`, `tick` → event-sourced state at tx index (used by PRD-E) |
| Backrun anchor | Trigger `0x355d57fb…` (block 526394111, index 2) swapped `0x412cf90d` and V4 `0x360e68fa`. The winner `0xa6c6e2bd…` (index 3) earned 0.00648 WETH ($10.74). |
