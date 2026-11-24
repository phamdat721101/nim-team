# PRD-A — Discovery correctness: make movers, watchlist and discover return real pools

> **⚠ Amended by [11-review-resolution-and-amendments.md](11-review-resolution-and-amendments.md) §A + capability matrix** after an independent Codex engineering review (24 findings, 22 High). Where they conflict, file 11 wins.

**Fixes:** D1–D8 ([01](01-code-audit-current-state.md)). **Blocks:** PRD-B…E. **Effort:** smallest of the set, and mostly config plus 3 surgical code changes.

## Problem

Today movers v2 and watchlist return 0 tokens on Arbitrum and Base. Sizing works on 4 pools only. The only lender charges 5 bps, which is more than the median arb ($0.012).

## Solution

| ID | Change | File (existing) | Exact behaviour |
|---|---|---|---|
| **A1** | **Split the reorg check from the read budget** | `inventory-v3.ts:199-201` | • Reserve the check **before** the read loop: `budget.reserve({ rpc: 2, ms: 2000 })`, a new method on `RoundBudget` in `transport.ts`.<br>• Run the check on its own `AbortSignal.timeout(2000)`.<br>• Classify the result:<br>&nbsp;&nbsp;– `hash !== pinned` → `BLOCK_REORG`: wipe all pools (correct, keep this).<br>&nbsp;&nbsp;– RPC error or timeout → **`CANONICALITY_CHECK_UNAVAILABLE`**: keep every successfully read pool's state, set `outcome: PARTIAL`, and add a coverage warning. No wipe. |
| **A2** | **Fewer calls per pool** | `inventory-v3.ts` `readPool` | • Group each pool's reads (`token0`, `token1`, `factory`, `slot0`/`globalState`/`getReserves`, `liquidity`, `fee`/`tickSpacing`) into **one** `EvmReader.batch` Multicall3 call. The helper already exists at `evm.ts:28`.<br>• Factory `getPool` goes into a second batched call across all pools.<br>• Cache the factory `getCode` per round (already memoized by `runtime()`).<br>• Target: ≤ 2.2 RPC calls per pool on average, down from about 6. |
| **A3** | **Read pools in order of importance** | `inventory-v3.ts:162-163` | Before `slice(0, 400)`, sort by:<br>1. registry seed or anchor pair first<br>2. `reported_liquidity_usd` descending<br>3. `pool.id` (tie-break only) |
| **A4** | **Registry config** (no code) | env `FLASHLOAN_DISCOVERY_REGISTRY` (schema `discovery-registry.ts`) | Arbitrum gets:<br>• venues pancake-v3, camelot-algebra, sushi-v2, slipstream-arb as `reviewed`, plus deltaswap as `research`<br>• lenders morpho `0x6c247b1f…` and balancer-v2 `0xba12…`<br>• anchors + USDT, WBTC, wstETH, ARB<br>• seed `pools[]` with the top 3 pools per anchor pair<br>All values are in the JSON block below and were verified on-chain in 01 §3. Base gets the same work in a separate config PR after A6 finds the D7 root cause. |
| **A5** | **Sizing accepts factory-proven pools** | `evm.ts:41-46` `attest` | Generalize the code in place:<br>• If `(address, adapter)` matches a pinned deployment, keep the current path.<br>• Otherwise, if a `factory` template for that adapter exists in `deployments`, verify membership with the same lookup table as `readPool`. Move that table to one shared function, `verifyFactoryMembership()`, in `evm.ts`. `inventory-v3.ts` then calls it instead of duplicating it (WR-01).<br>• Return a `Deployment` derived from the template, with a **`canonicality` S1 proof** attached.<br>• `verifyV3Factory` (`evm.ts:52`) is replaced by `verifyFactoryMembership`. |
| **A6** | **Diagnose Base `INVALID_RESPONSE`** | `discovery.ts` source fetchers | Record `http_status`, `content_type` and the first 200 bytes (sanitized) in `source_results[].reason_detail`. This is a new optional field, so existing callers are unaffected. The D7 root cause must be named before the Base registry is configured. |
| **A7** | **The pool_created fallback uses ranged getLogs** | `discovery.ts` onchain source | Use `boundedEvmLogs` with ≤ 2,000-block pages from `registry.venues[].factory`, scanning the last 50k blocks. On `RPC_REJECTED`, step the page size down to 500 before failing. |

### A4 registry JSON (Arbitrum delta, ready to paste)

```json
{ "venues": [
  {"id":"pancake-v3","provider_ids":["pancakeswap"],"family":"V3","factory":"0x0bfbcf9fa4f9c56b0f40a671ad40e0805a091865","factory_code_hash":"0x8191d3ab1d55d3da9822199f28865415c99566b6f1aee4a4b16713f57930678c","pool_lookup":"getPoolFee","quoter_kind":"onchain_quoter","cpmm":true,"status":"reviewed"},
  {"id":"camelot-algebra","provider_ids":["camelot"],"family":"ALGEBRA","factory":"0x1a3c9b1d2f0529d97f2afc5136cc23e58f1fd35b","factory_code_hash":"0xd2e121b20e1ffe21cebd67e884032884c11425315d7d0f746673b246371558d3","pool_lookup":"poolByPair","quoter_kind":"onchain_quoter","cpmm":true,"status":"reviewed"},
  {"id":"sushi-v2","provider_ids":["sushiswap"],"family":"V2","factory":"0xc35dadb65012ec5796536bd9864ed8773abc74c4","factory_code_hash":"0xeba2e349904f5b2c1f6086ffb00d5c7efb4a2c8ea8af2efccfd1c812c7869b6c","pool_lookup":"getPair","quoter_kind":"onchain_quoter","cpmm":true,"status":"reviewed"},
  {"id":"slipstream-arb","provider_ids":["aero"],"family":"V3","factory":"0x88a60ee77392577c355c0acb2a8d476d5a4ec03a","factory_code_hash":"0x4cb82764ba4fd4a80c986952190a6052747a816a6dc5c7be3fc3a7a7b1bd0af4","pool_lookup":"getPoolSpacing","quoter_kind":"onchain_quoter","cpmm":true,"status":"reviewed"},
  {"id":"deltaswap","provider_ids":["deltaswap"],"family":"V2","factory":"0xcb85e1222f715a81b8edaeb73b28182fa37cffa8","factory_code_hash":"0x91adb1005bf6ffc6e32c43f90082f6334d0a5466b943996d1b74401c3afd2172","pool_lookup":"getPair","quoter_kind":"onchain_quoter","cpmm":true,"status":"research"}],
  "lenders": [
  {"id":"morpho-blue","kind":"morpho","address":"0x6c247b1f6182318877311737bac0844baa518f5e","code_hash":"0xd2bb64e51bc71ff5ce00ae89eab643e65fda6fc59f4ab8c367241c4bedf8acf5","fee_bps":0,"callback":"onMorphoFlashLoan","assets":"any"},
  {"id":"balancer-v2","kind":"balancer_v2","address":"0xba12222222228d8ba445958a75a0704d566bf2c8","code_hash":"0x96f131af73d8a231741b91e266fb54e0bc8c3041954deb51652113600549093a","fee_bps":0,"callback":"receiveFlashLoan","assets":"any"}],
  "anchors_add": ["eip155:42161/erc20:0xfd086bc7cd5c481dcc9c85ebe478a1c0b69fcbb9","eip155:42161/erc20:0x2f2a2543b76a4166549f7aab2e75bef0aefc5b0f","eip155:42161/erc20:0x5979d7b546e38e414f7e9822514be443a4800529","eip155:42161/erc20:0x912ce59144191c1204e64559fe8253a0e49e6548"] }
```

- I checked `quoter_kind` and `cpmm` against `venueSchema` (`discovery-registry.ts:7`): `quoter_kind ∈ {exact_override, v4_state_quoter, onchain_quoter}`, `cpmm: boolean`, `.strict()`. Anchors max out at 30.
- **Open:** `cpmm:true` on V3/Algebra copies the live Uniswap-v3 entry. Confirm its meaning in `math.ts` before merge.
- `"assets":"any"` is allowed by `lenderSchema`.
- Per-asset **capacity** is read live, never configured.
- `anchors_add` is notation for this PRD. The real config merges it into `anchors`.

## Acceptance (unit tests in the existing suites)

| Test | Suite | Pass condition |
|---|---|---|
| A1-T1 | `flashloan-inventory.test.ts` | Mock RPC fails only the final `eth_getBlockByNumber`. Pools read earlier keep `state`, `outcome = PARTIAL`, and **0** pools are `CANONICALITY_UNVERIFIED`. |
| A1-T2 | same | Mock returns a different hash. All pools are wiped and the reason is `BLOCK_REORG`. The existing behaviour is preserved. |
| A2-T1 | same | 240 fixture pools with a 600-call budget: ≥ 200 pools read; calls per pool ≤ 2.2 (counted with `RoundBudget.rpcCallsUsed`). |
| A3-T1 | same | With 500 candidates and a budget of 100 pools, every anchor and seed pool is in the read set. |
| A5-T1 | `flashloan-math.test.ts` / `flashloan-live.test.ts` | Pancake `0x9ffca51d` and Camelot `0xe8795cf9` ingest via factory proof, and the S1 proof is attached. A spoofed pool whose factory returns a different address → `DEPLOYMENT_MISMATCH`. |
| A-E2E | `flashloan-v8-e2e.test.ts` (live, gated by env) | Live Arbitrum `get_watchlist_v1` returns **≥ 10 tokens**, and `CANONICALITY_UNVERIFIED` = 0 on a healthy RPC. `discover v3` on the 7 seed tokens returns **≥ 60%** liquidity-eligible pools among those with ≥ $50k. |

**Non-goals:** new tools, proof format changes.
