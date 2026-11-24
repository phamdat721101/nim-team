# On-chain Level-2, tick maps, entry conditions and approval evidence

## What was actually detected

The strongest saved Level-2 journal remains [R22 raw observations](../../round22-arbitrum-level2-scan/l2/raw-0001.jsonl) and [derived frames](../../round22-arbitrum-level2-scan/l2/frames-0001.jsonl), summarized in the [previous extraction](../2026-10-19/evidence/r22-level2-extracted.json). It contains 20 pool observations and 40 allowance observations at block **516238713**, hash `0xa96e440ea581dda067b7950fb6246740acad0436394a065bb4a0f2c1a0df41b4`.

All twenty frames are `WINDOW_WARMUP`; two also flag `DEPTH_COVERAGE_INCOMPLETE`. Seventeen have no pattern labels and three have `ASK_HEAVY`. All have tradeCount=0 and tracked allowanceCapacityQuoteAtoms=0 within this capture. `ASK_HEAVY` describes bounded depth asymmetry; a one-block snapshot cannot establish persistent sell pressure, trigger timing or predictive accuracy. Zero tracked flow does not establish zero market-wide flow.

Relative to newly checked Arbitrum inclusions, this journal is **100,957 blocks before R28**, **308,336 before R29**, and **362,831 before R34**. Later narrative slot/tick tables do not replace a complete contemporaneous journal. No saved out-of-sample outcome labels validate an approval-driven prediction, fill probability or next-state forecast. Fast Feed, as documented by the installed flashloan skill, is ordered executed provisional activity rather than a public pending mempool; canonical/sequencer reconciliation remains necessary.

## Tick map and price ranges

The [historical pool CSV](../2026-10-19/09-pool-entry-sheet.csv) preserves full addresses, token order/decimals, block/hash, sqrtPriceX96, liquidity, bitmap words, initialized tick coverage and neighboring boundaries. These are historical local liquidity intervals, not actionable entry recommendations.

| Historical pool | Recorded tick | Neighbor boundaries | Boundary price, USDT0 per WETH |
|---|---:|---|---|
| Pancake `0x389938cf14be379217570d8e4619e51fbdafaa21` | −198340 | −198340 → −198339 | 2435.75670688 → 2436.00028255 |
| Uni `0x641c00a822e8b671738d32a431a4fb6074e5c79d` | −198338 | −198340 → −198330 | 2435.75670688 → 2438.19355997 |

Use the full addresses in the original CSV as authoritative; a display identity here must match it before reuse. Decimal-adjusted price is `1.0001^tick × 10^(decimals0−decimals1)`. For exact current price use `(sqrtPriceX96 / 2^96)^2 × 10^(decimals0−decimals1)`. For s=√P, within-range fee-excluded token0-in capacity moving down is `L(1/s_end−1/s_start)`; token1-in capacity moving up is `L(s_end−s_start)`. Apply venue rounding/fees and signed liquidity changes at crossings. These describe the saved CLMM model; they do not apply unchanged to FlowX AMMs, DLMMs, staking redemptions or weighted pools.

An entry interval for a proposed q needs a fresh pinned state, correct direction, complete reachable ticks, minOut/deadline, venue math and full ordered route simulation. Stop at exhausted coverage; do not extrapolate a quadratic small-trade approximation across many ticks. “Raw L,” ±1% depth, TVL and maximum executable round-trip size are distinct quantities. A quote failure or NaN is unknown, not zero depth or zero risk.

The [new event CSV](./10-pool-event-observations.csv) retains native event types, pool fields and before/after tick or sqrt values when emitted. Ending-event state alone cannot reconstruct a pre-entry bitmap. R27 additionally has a staking redemption. R31 includes Turbos `pool::Swap` and DipCoin `events::AssetSwap`; R27/R30 include `RepayFlashSwapEvent`, which settles an already counted operation and must not be counted as an additional swap. Per-venue decoding is required.

## Approvals and conditional next state

R22's forty allowance observations are snapshots for the configured executor/routers, not forty ERC-20 Approval events. There is no attributed prospective approval→trade outcome dataset. Arbitrum receipts expose canonical logs for the checked trades, but a post-inclusion log does not prove a forecast was available before inclusion.

For an ERC-20 owner/token/spender, observed current allowance and balance can bound possible direct spend by `min(balance, allowance)` when that spending model applies. Neither determines intent, destination pool, direction, size, time or ordering. Unlimited allowance is permission, not volume. Record Approval event block/hash/log index, current allowance state, revocation/consumption/permit paths and actual later swaps separately. On Sui use coin/object versions, ownership, capabilities and gas-payer effects; ERC-20 Approval is inapplicable.

A conditional estimate has the form: **if** verified input q enters pool p in direction d at state S, execute that venue's exact transitions to obtain S′. A permission observation cannot fill q/d/p automatically. Every shared pool must update in actual transaction order. A useful predictive test would measure held-out error and precision/recall versus a baseline over a defined horizon, including failed and non-trading approvals, then incremental net P&L after all costs. Those measurements are absent here.

## Current pool status

Historical R22 pools: `STALE_FOR_NEXT_ROUND`; two frames additionally have incomplete depth. Newly checked pools: `HISTORICAL_EXECUTION_OBSERVED`; current liquidity, freshness, allowance, adapter admission and complete tick coverage remain `UNVERIFIED`. R34 candidate-versus-executed pool mismatch invalidates attaching old tick tables to those fills. No current entry price or guaranteed next-round edge can be supplied from this evidence.

R35's “resting opportunities cannot exceed $10” wording overgeneralizes a finite scan. Its stress-test and micro-yield summaries are local source claims, not a proof across all markets, times, fees or routes. They should motivate a matched-state test, not become an unapproved universal rule.

## Locked sentence

Tick maps support conditional execution math, while warm-up depth labels and allowance snapshots alone do not validate a profitable entry or future trade.
