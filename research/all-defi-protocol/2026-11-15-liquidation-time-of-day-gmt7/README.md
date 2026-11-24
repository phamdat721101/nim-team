# Session — Liquidation time-of-day: when to hunt (GMT+7)

**Date:** 2026-11-15 · **Topic:** [All DeFi protocol](../README.md) · **Mode:** read-only (public Morpho API and Binance candles; no process touched, no transaction sent)

**Question:** Across all of Morpho's liquidation history, which hours see the most liquidations? Given today's down market, which hours in GMT+7 should the engine be active, and how does the live market work right now?

## Headline takeaways
1. **Be active 20:00 → 10:00 GMT+7.** Peaks are 21:00–23:00 (the US data and open trigger) and 03:00–05:00 plus 07:00–10:00 (follow-through and the UTC daily close).
2. **02:00–10:00 GMT+7 holds 58% of all-history bonus and 77% in the last 60 days.** That's the operator's sleep window, so an always-on host is required.
3. **14:00–20:00 GMT+7 is dead** (1% of bonus all-time, 0% in the last 60 days). Use it for deploys and restarts.
4. **Live (file 02):** the cascade cleared positions down to the 24h low, so there's no liquidation flow until price revisits it (BTC $62.0k). Below it, cbBTC has about $26M per 2% step, then about $90M in the −12% to −15% band and about $200M in each 5-point band beyond that.
5. **The current regime** (BTC −15% over 7 days, −22% over 30 days) matches the down regime that produced 98% of historical bonus.

## Files
| # | File | Content |
|---|---|---|
| 0 | [00-tldr.md](./00-tldr.md) | Schedule table and posture per block |
| 1 | [01-hourly-analysis.md](./01-hourly-analysis.md) | Per-hour stats, down regime, cascade starts, BTC volatility mechanism, DST shift, build moves |
| 2 | [02-current-market-mechanics.md](./02-current-market-mechanics.md) | Live market (20:35 GMT+7): the cascade cleared every position down to yesterday's lows, and the next wave starts at BTC $62.0k / ETH $1,712 / XRP $0.891. $199M is liquidatable within −10% and $363M within −15% (both totals include mGLO). SVR auction vs. open lane; mGLO interest-drift lane; level-based arming. |
| — | [evidence/](./evidence/) | `fetch.py`, `analyze.py`, `analysis.txt`, `hourly-gmt7.csv` (raw API pulls were 27 MB and are not committed; re-fetch with `fetch.py`) |

## 4-state coverage
Context: [file 13](../2026-11-13-sentinel-upgrade-log-analysis/13-liquidation-engine-issue-report.md) and [file 14](../2026-11-13-sentinel-upgrade-log-analysis/14-host-sleep-missed-23m-cascade.md). Signals: [01 §2](./01-hourly-analysis.md). Impact: [01 §3](./01-hourly-analysis.md). Build-with-products: [01 §4](./01-hourly-analysis.md).

## Locked sentence
*"Across 38,140 Morpho liquidations since mid-2024, the money moves on the US clock but settles while Vietnam sleeps: in GMT+7, the US session from 20:00 to 02:00 starts the cascades, and the night from 02:00 to 10:00 pays out 77% of recent bonus, so a liquidation hunter in Ho Chi Minh City needs an always-on host, not a later bedtime."*
