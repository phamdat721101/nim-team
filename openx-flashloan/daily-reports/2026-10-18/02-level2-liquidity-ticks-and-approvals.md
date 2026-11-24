# Level-2 evidence: liquidity, tick ranges and approval telemetry

Here Level 2 means pool microstructure; Arbitrum's L2 chain designation is separate. The engine's [local Level-2 documentation](./evidence/engine-reference.md) is summarized in the evidence notes; the external skill README is a source, not a new operating instruction.

## Detected patterns and strength of evidence

| Pattern | Available evidence | What can be concluded |
|---|---|---|
| Two-venue discrepancy at small size | Historical pair receipts and R18's two distinct pools | A small token gain existed at those inclusions; its size did not clear gas |
| Directional ARB repricing | Oct 17 ARB/USDC ticks moved down while WETH/ARB moved up; wstETH/WETH nearly unchanged | Consistent historical directional repricing; sequential observations do not prove a tradable same-block gap |
| Thin intermediate pool | R18 large WETH → USDC.e → USDT0 → WETH quotes plateaued around 13.6989 WETH output | Reported bottleneck/coverage issue; exact attribution needs pinned tick coverage and quote diagnostics |
| Concentrated Sui liquidity | R17 found one deep venue for many fresh assets, with alternative paths on Bluefin/Momentum | Venue coverage and integration, rather than lender size, limited route feasibility |
| Short dislocations | Oct 16 backtest reports 86% of windows at most one block | Historical replay result; not this session's measured latency or a future capture probability |
| High allowance capacity | R9: ten approvals in a reported 50-block window, one unlimited approval | Permission existed; direction, execution time and future swap size remain unknown |

Sources: [Oct 17 microstructure analysis](../2026-10-17/03-level2-analysis-and-round9-correction.md), [R18 findings](../../round18-level2-scan/round18-findings.md), [Sui R17 findings](../../round17-sui-level2-scan/round17-sui-findings.md), [Oct 16 entry-factor analysis](../2026-10-16/02-entry-factor-analysis.md). These retain their original dates and limitations.

## What is and is not a tick map

`slot0` gives current `sqrtPriceX96` and tick; `liquidity()` gives active L. Those two calls do not reveal initialized neighboring ticks, net liquidity changes, liquidity cliffs or exact input capacity before crossing a boundary. R9/R10 source code genuinely reads state but should be labeled a **current-state snapshot**, not complete tick-map ingestion. R15/R16 findings describe bounded bitmap coverage; R17 describes decoded Cetus tables with pagination. This report does not recreate those raw tables.

| Historical capture | State reported | Missing / qualification |
|---|---|---|
| R15 WETH/USDC Uni tier 500 | tick −198444; projection of 1 WETH → 2409.459054 USDC, no tick crossings | Finding-level evidence; raw replay frame not attached here |
| R16 TBTC/WETH tier 500 | tick 35226; L=63111746297846132948 | Full initialized boundaries and coverage bounds not present in the summary |
| R16 TBTC/WETH tier 3000 | tick 35244; L=3781132450845403304 | `CLMM_COVERAGE_EXHAUSTED` in 315/512 sizing evaluations; outside coverage is unknown, not automatically a loss |
| Sui R17 | HAEDAL/USDC 83 ticks; USDC/CETUS 245 ticks after pagination; enzoBTC/xBTC 5 ticks | Counts alone do not provide entry price intervals or guarantee full reachable coverage |
| This session's R18 pair reads | [Raw pool snapshots](./evidence/pool-status.jsonl) | Sequential `latest` calls, no pinned block/hash or bitmap; descriptive only |

Sources: [R15](../../round15-level2-scan/round15-findings.md), [R16](../../round16-level2-scan/round16-findings.md), [R17](../../round17-sui-level2-scan/round17-sui-findings.md). **Fee units corrected:** standard v3 fee integer 100 = 1 bp; 500 = 5 bps; 3000 = 30 bps. R16's “3500bps hurdle” means 35 bps if referring to tiers 500+3000, and 600 means 6 bps. Algebra dynamic fees require their own adapter and denominator.

## Price range and entry capacity

With raw sqrt ratio `s = sqrtPriceX96 / 2^96`, token1 per token0 in human units is `s² × 10^(decimals0 − decimals1)`. The ideal tick boundary price is `1.0001^tick × 10^(decimals0 − decimals1)`. Invert when reporting token0 per token1. Near a boundary the stored tick and exact sqrt ratio need careful interpretation; use sqrt ratio for price.

For active liquidity L, moving from s_a to a **higher** s_b requires fee-excluded token1 input `L(s_b − s_a)` and gives token0 output `L(1/s_a − 1/s_b)`. Moving to a **lower** s_b requires token0 input `L(1/s_b − 1/s_a)` and gives token1 output `L(s_a − s_b)`. These are within-range relationships in raw units; protocol rounding, fee deduction and each initialized tick's signed liquidity change apply during crossing. A token0-in trade moves sqrt price down; using the token1-in expression for both directions is wrong.

A fillable entry capture records lower/upper initialized ticks, sqrt bounds, token decimals, fee denominator, bitmap word coverage, direction, per-boundary capacity and desired-size quote. **No verified current entry interval is established by this report.** Neither an isolated current tick nor two unrelated observations justify inventing one.

## Approval events and next state

An ERC-20 Approval changes allowance, not reserves. Unlimited approval is not expected trade volume. A standard router spender does not uniquely identify a destination pool. A mined approval is already confirmed permission, not proof of a pending transaction. Permits, existing approvals and smart-wallet paths also make approval-only flow coverage incomplete.

Store token, owner, spender, raw allowance, decimals, event block/hash/log index, observed wallet balance, current allowance and spender classification. Track revocations and consumed allowance. A potential spend bound is `min(balance, allowance)` when both are known; it is still not a flow prediction. Route attribution remains unknown until independently supported.

Conditional state projection may ask: **if** a known-direction input of q enters this exact pool, what are the next sqrt price, tick crossings and output? The tick model can answer that with complete coverage. Approval alone supplies neither q, direction, target pool nor inclusion order, so the next state remains a scenario, not a forecast.

To test an approval hypothesis, use chronological holdouts and a no-approval baseline; record unique owners, bounded allowance, next realized swap, pool attribution, time horizon, precision/recall, false positives, incremental P&L and observation-to-inclusion latency. No such validated approval-prediction results are present in the inspected artifacts. Earlier claims of proven leading predictive value are therefore provisional.

R9 demonstrates the distinction: real state reads and real approvals coexisted with a **−0.059988 USDC** trade loss. Its receipt is [historical raw evidence, first line](../2026-10-17/onchain-verify.jsonl); telemetry validity does not verify the P&L conclusion.
