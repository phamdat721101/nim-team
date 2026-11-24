# Session — Order-filling niches: verification and simulation

**Date:** 2026-11-13 · **Topic:** [All DeFi protocol](../README.md) · **Mode:** read-only (public APIs and RPC). No signer, no transactions. **Follows:** [niches file 03](../2026-11-13-defi-income-niches-reverse-engineered/03-order-filling-niches.md).

**Question:** Can the four order-filling niches be implemented profitably? Verify each with data and simulate the best one.

## Headline takeaways
1. **Across on Robinhood:** the whole market pays relayers ≈$1,600/day (≈$283 inbound, ≈$1,317 outbound). Small orders are worthless: 660 inbound fills under $100 netted $5. Profit sits in fills over $1k, won by two incumbents in about 1 s.
2. **Replay simulation:** a newcomer with $25k inventory, ≥30% win rate on open orders, ≤90 min repayment and ≤2 bps rebalancing nets ≈$20–50/day per direction. At a 10% win rate, or 5 bps rebalancing, it loses money.
3. UniswapX late fills are open but already contested by tip bidders (`0xabc1…`). Stock-token quoting lacks a verified RFQ venue. deBridge stale orders are a trap.
4. Next step: a shadow relayer to measure the one unknown that decides profitability, the win rate.

## Files
| # | File | What it covers |
|---|---|---|
| 1 | [01-across-robinhood-relayer-simulation.md](./01-across-robinhood-relayer-simulation.md) | Market data, size buckets, latency, refund cadence, simulation grid, sensitivities, verdict, implementation path |
| 2 | [02-other-niches-checked.md](./02-other-niches-checked.md) | UniswapX late fills, stock-token quoting, deBridge |
| — | [evidence/](./evidence/) | Raw Across deposits, priced fills, route fees, `sim.py` and results, HubPool cadence script |

## 4-state coverage
Context: the niches session and the [$1 census](../2026-11-13-one-dollar-flash-strategy-census-four-chains/README.md). Signals: [01 market data](./01-across-robinhood-relayer-simulation.md#the-market-as-it-is). Impact: [01 verdict](./01-across-robinhood-relayer-simulation.md#verdict). Build-with-products: the shadow relayer's per-route win-rate and fill data could become a read-only "Robinhood bridge-flow feed" for OpenX or HyperMove x402.

## Limits
Windows of 9.1 h and 4.0 h only. Win rate is a parameter, not measured. Inventory is modeled as fungible across chains. Two corrupt API rows were excluded.

## Locked sentence
*"Replaying a day's real Across flow on Robinhood shows the whole relayer market earns about $1,600 a day, almost all of it on fills over $1,000. A newcomer profits only with tens of thousands in inventory and a measured win rate above one in three, so the next step is a shadow relayer, not a funded one."*
