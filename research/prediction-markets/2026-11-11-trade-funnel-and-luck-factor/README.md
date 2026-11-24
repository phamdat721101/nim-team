# 2026-11-11: Trade funnel and luck-factor analysis (Limitless ETH 5m, r2–r21)

This session reads every live work log from window to settled trade, to find out why a hit currently depends on luck and which part of the process can be optimized. Trading stays stopped by owner decision. This is offline analysis only.

## Headline takeaways

1. **351 live minutes produced 2 fills and 0 wins.** Only 8.5% of reads led to an action, and only 13% of actions filled.
2. **Fills are adversely selected.** The 2 filled orders both lost. The 13 unfilled attempts would have won 10 times.
3. **There was no edge before going live.** Taker EV is negative in every gate bucket, and the book prices the pattern within about 4 points of fair.
4. **Throughput and rule churn hide any signal.** About 3.7 windows per round, 25 rules changed over 19 rounds, and 4 rounds aborted on `ORDER_UNRECONCILED`.
5. **No order-book history exists.** ETH 5m traded in 2 of 23 sampled windows. The chain fill tape (corrected for Base's 0.2 s blocks: ~189 fills per hour venue-wide) shows where trades printed, but not resting quotes.
6. **Binance backtest (60 days out of sample):** maker bids lose in all 8 configurations (−0.18 to −0.59 per USDC), and 5m taker loses once the book is as informed as the live one. Only 15m taker (thin) and 5m fade-the-leader (25 real windows, not significant) remain candidates.
7. **A market order near expiry finds nothing to take.** By 30 s left the leader wins about 100%, but its offer disappears: 38% of reads have one at 60–90 s, 2% at 10–30 s, 0% at 0–10 s, and none is ever below fair (26 windows, 653 reads).
8. **Proposal (needs owner approval):** a recorder, then offline conditional-on-fill EV search, then a frozen strategy inside a budget envelope, with a 7-day kill bar.

## Four-state coverage

| State | Where |
|---|---|
| Context | 19 live round logs, 21-round post-mortem, stats book ([01](01-end-to-end-funnel-and-root-causes.md) §1–2) |
| Signals | Fill vs outcome table, gate distribution, 15m spreads ([01](01-end-to-end-funnel-and-root-causes.md) §3–5) |
| Impact | Seven ranked root causes ([01](01-end-to-end-funnel-and-root-causes.md) §4) |
| Build-with-products | Probability-feed calibration and n-payment PolicyEngine envelope ([02](02-optimized-pipeline.md)) |

## Files

| File | Content |
|---|---|
| [`00-tldr.md`](00-tldr.md) | 2-minute summary |
| [`01-end-to-end-funnel-and-root-causes.md`](01-end-to-end-funnel-and-root-causes.md) | Process steps, funnel, decision distribution, fill-vs-outcome, root causes |
| [`02-optimized-pipeline.md`](02-optimized-pipeline.md) | Recorder → offline search → frozen strategy envelope; ops fixes; daily funnel metrics |
| [`03-history-data-availability.md`](03-history-data-availability.md) | Which history exists for a backtest; ETH 5m volume ≈ 0; on-chain tape too thin; BTC 15m is the only active market |
| [`04-binance-simulated-backtest.md`](04-binance-simulated-backtest.md) | 120-day Binance backtest with a book simulated from 170 real reads: maker negative everywhere, 5m taker negative, 15m taker thin +, 5m fade positive but unproven |
| [`05-late-window-market-order-test.md`](05-late-window-market-order-test.md) | Market order near expiry: Binance 1s odds (73/73 + 26/26 proxy agreement) vs 45-min read-only capture of 26 windows; the leader is almost never offered below fair; 0 trades |

Reproduce with `python3 -I .nim/trade-funnel-20261111/funnel.py .nim`.

Previous: [price-action pattern stats](../2026-11-11-price-action-pattern-stats/README.md), [entry options replay](../2026-11-10-entry-options-replay-and-upgrades/README.md).

## Locked sentence

*"We were not unlucky. We were filled only when we were wrong, on a book that already priced our signal, so the fix is to stop waiting live and start recording, until a strategy shows positive expectancy conditional on being filled."*
