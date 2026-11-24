# 00 — TL;DR: when to hunt liquidations (GMT+7)

**Data:** every Morpho Blue liquidation on Base (Jun 2024 → today), Arbitrum (Jun 2025 →) and Robinhood (Jul 2026 →). That's 52,013 raw events, of which 38,140 are on listed markets with at least $1 repaid. They are joined to Binance BTCUSDT hourly candles. **Current regime:** BTC $64,420, −4.1% over 24h, −15.2% over 7 days and −21.7% over 30 days. That is a "down regime" (BTC 7-day return below −5%); 132 past days fit that definition and hold 98% of all historical bonus.

## The schedule (GMT+7, US winter time, which applies from now until March)

| Block (GMT+7) | Share of bonus, all history | Share of bonus, last 60 days | What happens | Engine posture |
|---|---|---|---|---|
| **20:00 – 02:00** | 33% | 21% | US macro data (20:30) and NYSE open (21:30). BTC's most volatile hours are 21:00–23:00 (61–66 bps per hour in winter). The day's first cascade usually starts here. | **Armed, highest readiness.** Registry refreshed, health-factor window widened, operator awake. |
| **02:00 – 10:00** | **58%** | **77%** | Follow-through: US afternoon and close (03:00–05:00), then the 00:00 UTC daily candle close and Asia open (07:00–09:00). The biggest cascades fill here (Feb 6 2026: $5.0M bonus; Nov 15 2026: $2.3M). | **Armed, unattended.** This is when you're asleep and the Mac sleeps, so it requires an always-on host. |
| 10:00 – 14:00 | 8% | 2% | Asia midday, with occasional aftershocks | Low |
| **14:00 – 20:00** | **1%** | **0%** | Asia afternoon and EU morning. Lowest BTC volatility; only 8 of 181 cascades started here, and they paid $10k in total. | **Safe window** for deploys, restarts, upgrades and registry rebuilds |

**Answer:** stay active **20:00 → 10:00 GMT+7**. The two peaks are **21:00–23:00** (the trigger) and **03:00–05:00 plus 07:00–10:00** (where the money settles). Use **14:00–19:00** for maintenance and be fully armed by **19:30**.

## Why it matters right now
- 77% of the last 60 days' bonus landed between 02:00 and 10:00 GMT+7. That is exactly when the operator's Mac slept and missed last night's $23.5M cascade (see [file 14](../2026-11-13-sentinel-upgrade-log-analysis/14-host-sleep-missed-23m-cascade.md)). A laptop schedule cannot cover this market. Moving to an always-on host is the precondition for using this timetable.
- A down regime keeps the same hourly shape but brings about 9× more liquidations per active day (215 vs. 24).

## Caveats
- Bonus is concentrated in a few cascades: the top 12 hold 92% of it, and the top 20 hold 97%. Event counts and "share of days with any liquidation" are the more robust signals, and they point to the same blocks.
- Bonus is estimated as seized minus repaid at **today's** prices, capped at 20% of repaid. Treat it as a relative weight, not exact profit.
- Day-of-week (Thursday/Friday dominate) is driven by a handful of cascades. It isn't used for the schedule.
- US daylight-saving time shifts the trigger block one hour earlier (19:30 macro data, 20:30 open) from March to November.
