# Flashloan MCP arb upgrade — Implementation plan (autoplan input)

> **⚠ Amended by [11-review-resolution-and-amendments.md](11-review-resolution-and-amendments.md) §H (revised order)** after an independent Codex engineering review (24 findings, 22 High). Where they conflict, file 11 wins.

Source PRDs: [01 audit](01-code-audit-current-state.md) · [02 schemas](02-shared-data-schemas.md) · [03 PRD-A](03-prd-a-discovery-fixes.md) · [04 PRD-B](04-prd-b-arb-universe.md) · [05 PRD-C](05-prd-c-arb-ground-truth.md) · [06 PRD-D](06-prd-d-cycle-quote.md) · [07 PRD-E](07-prd-e-backrun-replay.md) · [08 PRD-F](08-prd-f-platform-proofs-cache-consumer.md)

## Implementation plan

**Goal:**
- Make the public flashloan MCP (`hypermove-app/src/lib/mcp/flashloan`, served at `mcp.overguild.com`) a correct control plane for a zero-capital DEX backrun engine.
- That means four capabilities:
  - discovery that returns real pools;
  - a ranked cycle universe;
  - measured ground truth of realized arbitrage;
  - gas-aware exact cycle quotes, including after a trigger swap.
- Plus a replay that decides GO / NO_GO before any edge code is written.
- The MCP stays `execution:false`.

**Repo state:**
- Branch `main`, HEAD `f2defc6`, plus 20 uncommitted flashloan files (+1,078 / −158, including `RoundBudget`). These must be committed first.
- Baseline: 110 passing tests across 5 flashloan suites.

### Step 1 — PRD-A: discovery correctness (D1–D8)

- **A1:** `inventory-v3.ts:199-201`. Reserve the reorg check before reads, run it on its own 2 s signal, and classify the result:
  - `BLOCK_REORG` → wipe all pools;
  - RPC error or timeout → `CANONICALITY_CHECK_UNAVAILABLE`: keep the successfully read pools and return PARTIAL.

  Add `RoundBudget.reserve()` in `transport.ts`.
- **A2:** `readPool` groups each pool's reads into Multicall3 through `EvmReader.batch`. Target: ≤ 2.2 RPC calls per pool, down from about 6. The 600-call / 23 s budget currently runs out at about 90 pools.
- **A3:** before `slice(0,400)`, sort candidates by seed/anchor first, then reported liquidity descending (today it sorts by id hash).
- **A4:** registry config for Arbitrum, all values verified on-chain:
  - venues Pancake V3, Camelot Algebra, Sushi V2 and Slipstream-arb (`getPoolSpacing`) as reviewed, DeltaSwap as research;
  - lenders Morpho `0x6c247b1f` (0 fee; 370.8k USDC / 241 WETH) and Balancer V2 (0 fee);
  - anchors + USDT, WBTC, wstETH, ARB.
- **A5:** `evm.ts` `attest` accepts factory-proven pools through one shared `verifyFactoryMembership()`, which replaces `verifyV3Factory` and the duplicate in `readPool`. It emits an S1 canonicality proof.
- **A6:** add `reason_detail` (http status, content type, first 200 bytes) to discovery sources, so the Base `INVALID_RESPONSE` can be diagnosed.
- **A7:** the pool_created fallback pages `getLogs` at 2,000 blocks and steps down to 500 on rejection.
- **Tests:** A1-T1/T2, A2-T1, A3-T1, A5-T1, and A-E2E live (watchlist returns ≥ 10 tokens, 0 `CANONICALITY_UNVERIFIED`).

### Step 2 — PRD-C: `flashloan_arb_ground_truth_v1` (job, artifact `arb_ground_truth`; parallel with Step 1)

- **Logs:** chain-wide Swap logs for V2, V3/Algebra, Pancake and V4, in ≤ 2,000-block pages. Group by tx.
- **Closed loop:** every non-zero swapper net is ≥ 0 and at least one is > 0.
- **USD:** Chainlink, pinned at the window's last block.
- **Gas:** from receipts, batched 10 at a time with 429 backoff.
- **Trigger:** the previous tx in the same block that touched a hop pool.
- **V4:** the poolId resolver is extracted from `inventory-v3.ts:64-87` into `evm.ts` `resolveV4PoolKeys()`.
- **Where:** new file `arb-ground-truth.ts`. An hourly public refresh is gated by `FLASHLOAN_GT_SCHEDULE`.
- **E2E pinned:** Arbitrum 526391976–526406321 (V2/V3/Pcs) → 243 ± 2% arbs, $16.30 ± 3% gross, top arb `0xa6c6e2bd` with trigger `0x355d57fb` at index 2. Runtime < 60 s.

### Step 3 — PRD-B: `flashloan_get_arb_universe_v1` (public, cached, envelope `evm_universe`, TTL 900 s)

- **Pools:** from the PRD-A inventory, filtered by eligibility and by ±100 bps in-range depth (new `math.ts` `depthBands`).
- **Cycles:** `closedRoutes` for each lendable asset, cap 256 after ranking. Each cycle lists its lenders cheapest first, with live capacity.
- **Rank:** PRD-C realized net (24 h), then fee floor, then minimum depth.
- **Coverage:** `coverage.realized_value_share` against PRD-C.
- **Build and serve:** the VPS job builds it every 15 min; public reads come from the shared artifact without taking a lease. Cold start returns `UNIVERSE_WARMING`.
- **Where:** new file `arb-universe.ts`.
- **E2E:** includes `0xc6962004` and `0x412cf90d`, has ≥ 30 cycles, and `realized_value_share` ≥ 0.9 on the pinned window.

### Step 4 — PRD-D: `flashloan_quote_cycle_v1` (public sync, envelope `evm_cycle_quote`, TTL 30 s)

- **Base:** a wrapper over the existing `solve()`.
- **`pre_swaps`:**
  - `{tx_hash}` sets pool state from the Swap/Sync event fields (new `math.ts` `applyEventState`) → `EXACT_EVENT_STATE`;
  - `{pool_ref, token_in, amount}` uses `quotePool`.
- **Gas model:** `eth_estimateGas` when an executor is configured, otherwise registry `gas_model` or the provisional `{180k, 70k/hop}` calibrated from PRD-C. Price from `eth_gasPrice` + Chainlink.
- **Decision:** `min_profit_raw` = gas cost + max(margin_bps × principal, margin_raw), which replaces `minProfit 1n`. The response also carries unsigned calldata through `compilePlan`.
- **Where:** `quoteCycle()` in `simulation.ts`.
- **E2E:** replay of trigger `0x355d57fb` at block 526394111 → PROFITABLE, gross within ±20% of 0.00648 WETH (needs archive RPC).

### Step 5 — PRD-E: `flashloan_backrun_replay_v1` (job, artifact `backrun_replay`)

- **Triggers:** every universe-pool swap ≥ `min_trigger_usd`.
- **State:** block−1 state, then in-block events applied in tx-index order up to the trigger. A Mint or Burn earlier in the block → `TICK_APPROX`.
- **Quote:** best cycle through `quoteCycle`, in memory.
- **Taken by:** matched from PRD-C arbs in the same block.
- **Gate:**

  | Verdict | Condition |
  |---|---|
  | GO | ≥ $2/h net and ≥ 20 hits |
  | NO_GO | < $0.5/h |
  | INCONCLUSIVE | otherwise, or `TICK_APPROX` > 30% |

  The thresholds are provisional and need owner approval.
- **Where:** `replayBackruns()` in `arb-ground-truth.ts`.
- **E2E:** the pinned window finds trigger `0x355d57fb` taken by `0xa6c6e2bd` at index 3. Runtime < 120 s.

### Step 6 — PRD-F: platform

- **F1:** Ed25519 proof alongside HS256 (`node:crypto`, no dependency). Keys at `/.well-known/flashloan-proof-keys.json`. If the env var is unset, output is byte-identical.
- **F2:** serve a cache hit before `publicLease`.
- **F3:** x402 paid tier through `wrapAgentEndpoint`, behind `FEATURE_FLASHLOAN_PAID`. It is off by default and needs owner approval.
- **F4:** consumer contract for the bd-team engine (universe every 15 min → local event-sourced solve → hourly ground-truth comparison). The engine PR is deferred until PRD-E returns GO.

### Order and gates

1. Commit the WIP.
2. A ∥ C.
3. B.
4. D.
5. E. **The GO / NO_GO gate is here.**
6. F1 + F2.
7. Edge engine, only if GO.

F3 and live engine trades each need separate owner approval.

## Review record

(autoplan writes here)
