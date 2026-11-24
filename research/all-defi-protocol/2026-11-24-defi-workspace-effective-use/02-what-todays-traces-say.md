# 02 — What today's traces say

**Window:** `defi-workspace/state/traces/2026-11-24.jsonl`, 623 decisions, 02:05–07:25 UTC. Reproduce with [`.nim/defi-workspace-usage-20261124-traces.py`](../../../.nim/defi-workspace-usage-20261124-traces.py) (read-only; the evidence JSON is in `.nim/`, gitignored).

## Who produced the decisions

| Policy hash | Autonomy | Time (UTC) | `process` lane | `uniswapx` lane | Lock note |
|---|---|---|---|---|---|
| `9004b874` | LEVEL_1_DRAFT | 02:05–03:22 | 153 | 13 | Added the DEX-arb executors to `allowed_targets` |
| `fe80391d` | **LEVEL_3_COORDINATE** | 03:23–07:25 | 412 | 41 | Live gated execution, owner-approved (`.policy-lock.live.json`) |
| `5252ad78` | LEVEL_1_DRAFT | 03:24–03:25 | 4 | — | Restored the draft baseline (`.policy-lock.json`) |

**One process is live right now.** PID 49181, `unified-alpha-engine.ts`, has been running about 4 hours with `DW_EXECUTION=live`. In stage 5, 406 of its process-lane traces show `mode: LIVE_GATED` and an allowlisted target. Any of them that passed simulation would have been broadcast. **None passed.** The `ws:daemon` is not running.

## Outcome by failing stage

| Lane | First failing stage | Reason | Count |
|---|---|---|---|
| process (all `dex-arbitrage-scanner.ts`) | 4 Simulate | `SIM_REVERT` | **568** |
| uniswapx | 3 Price | `PROFIT_BELOW_FLOOR` | 37 |
| uniswapx | 1 Validate | `REGISTRY_UNKNOWN_TOKEN` | 11 |
| uniswapx | 3 Price | `UNPRICED` | 4 |
| uniswapx | 3 Price | `TIMEOUT` | 2 |
| **Positive expected net** | | | **0** |

## What each failure means

- **The 568 DEX-arb reverts are the known phantom spread.** The scanner's stage 3 claims 2–6 bps of net edge (and up to 773 bps on VIRTUAL/WETH). The executor's on-chain simulation returns profit 0 every time: `InsufficientProfit(0, 20000000000000)` 298 times and `InsufficientProfit(0, 50000)` 270 times. The same pairs repeat: VIRTUAL/WETH Aerodrome↔Uniswap v3 on Base, and WETH/USDC, ARB/USDC and ARB/WETH Uniswap v3↔PancakeSwap v3 on Arbitrum. This is the [Nov 22 lane-4 autopsy](../2026-11-22-lane4-dex-arb-autopsy-and-mcp-dynamic-universe/README.md) finding, still running after the live switch. **The simulation gate is doing its job.** It turned about 570 would-be losing sends into traces.
- **All 37 below-floor UniswapX orders have negative surplus.** The quoted output is below the order's required output. The workspace is looking at orders it cannot fill, not ones it narrowly misses.
- **11 orders failed on unknown tokens.** There were 7 distinct Base tokens, including three `0xb2000000…` addresses. The [file 29 forensics](../2026-11-20-engine-log-forensics-and-flashloan-product-packaging/29-live-profitable-user-operational-playbook-and-execution-switch.md) found the one real profitable edge in **long-tail UniswapX tokens**. The registry currently rejects exactly that class at stage 1.
- **6 UniswapX traces are on Arbitrum**, but `strategy-params.json` enables Base only. They come from the live engine's own UniswapX path, not `ws:daemon`. That lane is configured outside the workspace's `paramsHash`.

## Two tool results that mislead

1. **`npm run ws:sim-report` reports 567 sends, 567 ok, 0 reverts, and process "?".** It reads `process` and pass/fail from **stage 1**. That matches the guard's trace shape, not the scanner's 5-stage trace (`scripts/lib/dex-arbitrage-scanner.ts:690-715` puts `process` and the revert on stage 4). The truth is 568 reverts. Use the triage script or `decision.reason` until this is fixed (W1 in [03](03-pitfalls-and-upgrades.md)).
2. **`paramsHash` is empty on all 568 scanner traces** (hard-coded `''` at `dex-arbitrage-scanner.ts:709`). Those decisions cannot be tied to a strategy configuration, so replaying them or comparing parameters across runs is blind.

## Readings that are fine

- `ws:sim-coverage`: 68 of 68 value-moving scripts are guarded at import.
- `ws:policy -- show` reports `inSync: true` for both the draft lock (LEVEL_1) and the live lock (LEVEL_3, with `DW_EXECUTION=live`).
- `state/sla-state.json`: spent $0, 0 consecutive reverts, not halted. No `HALT` file.
- `state/ledger.jsonl` (real receipts) still has 1 row. No new realized P&L today.
