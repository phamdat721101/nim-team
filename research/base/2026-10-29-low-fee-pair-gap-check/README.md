# Base low-fee pair gap check

**Date:** 2026-10-29 · **Size:** S, read-only.

## Question

If the flashloan skill routes between the cheapest Base WETH/USDC pools, do price gaps beat the fees?

## Result

| Measure | Value |
|---|---|
| Pools checked | 12 WETH/USDC pools of at least $500k (MCP discovery), fee and price read on-chain |
| Window | 1 hour, blocks 53,244,051 → 53,245,851, one sample per minute; 43 of 61 samples usable (rate limits) |
| Cheapest fee pair | Pancake v3 1 bp + Uniswap v3 1 bp = **2 bps** hurdle, down from the 40 bps in past rounds |
| Typical gap (median) on the cheapest pairs | **0.4–1.6 bps** |
| Samples where any pair beat its fees | **1 of 43**, by **+0.35 bps** (Aerodrome CL `0x4a7af4` vs Pancake v3 `0x72ab38`) |

**Conclusion.** Cheaper pools cut the fee hurdle about 20×, but the price gaps are just as small, because other bots keep these pools aligned to within their fees. A +0.35 bps edge would need roughly a $285k trade with zero slippage to earn $10, which isn't realistic. So, sampled once a minute at rest, Base WETH/USDC shows **no profitable trade**. Gaps big enough to trade only last within a block, right after a large swap. Reaching them needs an event-driven watcher and fast submission.

## Files

- [evidence/base-gap.mjs](evidence/base-gap.mjs): reads fees and prices, computes pairwise edge
- [evidence/base-sample.mjs](evidence/base-sample.mjs): one-hour sampler
- [evidence/base1h-summary.txt](evidence/base1h-summary.txt) · [evidence/base1h-samples.tgz](evidence/base1h-samples.tgz)

## Locked sentence

*"Routing Base flashloan arbitrage through the cheapest WETH/USDC pools cuts the fee hurdle from 40 bps to 2 bps, yet over an hour only one sample in 43 cleared it, by 0.35 bps, so resting-state arbitrage stays unprofitable and the remaining opportunity is intra-block backrunning."*
