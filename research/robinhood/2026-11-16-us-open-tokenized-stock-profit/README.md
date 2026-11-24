# US-open profit on tokenized stocks + engine re-check

**Date:** 2026-11-16 · **Topic:** `robinhood` · **Status:** complete (live through the 14:30 UTC bell)

## Headline takeaways
- Stock-collateral liquidations pay at the oracle tick, usually in pre-market. The Nov 12 NVDA $249k liquidation landed at 13:54:42 UTC, the same second as the RHNVDA update, 36 min before the bell.
- No stock loan is within reach today: NVDA, GOOGL, SPY and TSLA need −13% to −30%; Base xStocks need −19% to −47%.
- The bell produces a real but small DEX edge: today 106 + 84 above-fee windows in 20 min on the SPY/USDG v4 cluster (16× swaps), max +2.4 bps. Exact curve math ([03](./03-flashloan-stock-arbitrage-exact.md)) puts the whole 13:00–16:15 session at **$0.33** (26 windows, best $0.10 at a $545 size), so flash funding adds nothing here.
- Flash-loan funding pays on stocks only through liquidations (Nov 12 NVDA: $249k repaid, ≈$20.7k profit); pool-to-pool stock arbitrage is capped by curvature, not capital.
- The engine can't capture it: the v4 equity lane hard-codes zero dislocation, and since the 14:00 restart, zombie unlisted markets take 92% of the loop.

## Files
| File | Content |
|---|---|
| [`00-tldr.md`](./00-tldr.md) | Summary |
| [`01-engine-delta-since-restart.md`](./01-engine-delta-since-restart.md) | Ground truth since 12:00 UTC, zombie-market regression, fixes |
| [`02-us-open-mechanics.md`](./02-us-open-mechanics.md) | Oracle clock, liquidation book, SPY-cluster windows (Nov 12 / 13 / today), ranked lanes |
| [`03-flashloan-stock-arbitrage-exact.md`](./03-flashloan-stock-arbitrage-exact.md) | Exact optimal-size replay of today's SPY cluster, why flash funding doesn't help, the patched v4 lane's false alerts |
| [`04-oracle-transmit-backrun-architecture.md`](./04-oracle-transmit-backrun-architecture.md) | Event-driven Chainlink push aggregator backrunner architecture, unmasked feeds, zero-cooldown simulation shield |
| `evidence/` | `open-window.mts`, `exact-pair.mts` + `spy-cluster-exact-arb-today.txt`, `pull2.py`, NVDA 5-day oracle updates, RH 30-day liquidations, stock positions, sentinel log since 14:00 UTC, today's open output |

Builds on: [Nov 12 tokenized-stock ground truth](../2026-11-12-tokenized-stock-flashloan-ground-truth/00-tldr.md) and [why-no-potential](../../all-defi-protocol/2026-11-16-why-no-potential-log-vs-ground-truth/README.md).

## Locked sentence

*"Tokenized stocks don't pay at the bell. They pay at the oracle tick, usually in pre-market, to whoever backruns it. Flash-loan-funded arbitrage between stock pools is worth cents a day because pool curvature, not capital, caps it; the only stock trade where a flash loan earns real money is the liquidation."*
