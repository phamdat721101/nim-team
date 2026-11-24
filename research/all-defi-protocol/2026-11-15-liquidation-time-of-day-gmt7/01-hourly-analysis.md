# 01 — Hourly analysis: liquidations vs. hour of day (GMT+7)

**Sources:** Morpho API `marketTransactions(type_in:[Liquidation])`, paginated by timestamp cursor ([`evidence/fetch.py`](./evidence/fetch.py)). Binance `BTCUSDT` hourly candles (21,248 candles). Analysis script: [`evidence/analyze.py`](./evidence/analyze.py). Full output: [`evidence/analysis.txt`](./evidence/analysis.txt). Per-hour table: [`evidence/hourly-gmt7.csv`](./evidence/hourly-gmt7.csv).

**Filter:** listed markets, repaid ≥ $1. Of the 38,140 rows, 37,840 are on Base, 223 on Arbitrum and 77 on Robinhood, so the result is effectively Base's clock. Bonus = seized − repaid in USD at current prices, capped at 20% of repaid.

## 1. Context
- The engine is Morpho-only, on Base, Robinhood and Arbitrum ([issue report 13](../2026-11-13-sentinel-upgrade-log-analysis/13-liquidation-engine-issue-report.md)).
- It missed the Nov 14–15 cascade because the host was asleep ([file 14](../2026-11-13-sentinel-upgrade-log-analysis/14-host-sleep-missed-23m-cascade.md)).

## 2. Signals

### 2.1 Per-hour distribution, all history

| GMT+7 hours | Events | Days with any liquidation | Bonus |
|---|---|---|---|
| 20–01 | 37% | **15–21% of days per hour (highest)** | 33% |
| 02–10 | 42% | 9–18% | 58% (03:00 = 14%, 07:00 = 20%, 08:00 = 10.5%) |
| 10–14 | 13% | 6–10% | 8% |
| 14–20 | 8% | 6–13% | 1% (15:00–18:00 ≈ $6k combined) |

### 2.2 Down regime (BTC 7-day return below −5%)
- Covers 132 days, 28,406 events and $16.2M of bonus, which is 98% of the all-history total.
- The hourly shape is identical to all history.
- Activity rises sharply: 215 liquidations per active day, vs. 24 outside the regime. The share of days with any liquidation rises to 23–27% at 00:00–01:00 and 23.5% at 23:00.

### 2.3 Cascade starts
A cascade here means at least 20 events with gaps under 30 minutes; there are 181.
- Starts are spread out, but the biggest ones begin at **20:00** ($2.69M), **00:00** ($2.43M), **05:00–06:00** ($4.75M) and **03:00** ($1.42M).
- 14:00–19:00 had 23 starts worth $10k in total.

### 2.4 BTC volatility mechanism (mean absolute hourly return)
- **Winter (EST):** peaks at 22:00 (66 bps), 21:00 (61), 00:00 (50), 23:00 (48), 01:00 (43) and 08:00 (41).
- **Summer (EDT):** the same peaks one hour earlier, with 21:00 the highest (50 bps).
- Hourly candles worse than −1% concentrate at 20:00–22:00: 45, 62 and 56 of them across the full history.
- The liquidation count peaks lag the volatility peaks. In winter the top liquidation hours are 22:00 (10.7%), **04:00 (10.5%)**, 10:00, 03:00, 01:00 and 09:00. Price breaks during the US session; leveraged positions fail on the follow-through and when oracles catch up.

### 2.5 Last 60 days (the current down leg)
- 15,775 events over 54 days.
- 02:00–10:00 holds **51% of events and 77% of bonus**. 14:00–20:00 holds 3% of events and 0% of bonus.

## 3. Impact
- The hours that matter fall while the operator is asleep. A Mac-hosted sentinel misses most of the value by design. This isn't a strategy problem.
- The safe maintenance window is real: 14:00–19:00 GMT+7 has paid nearly nothing in 2.4 years. Deploying engine changes there avoids the failure mode in issue O-01 (a live file edited mid-cascade).
- Biggest lane split: the large cbBTC/WETH fills go to the private auction lane (file 14). The small-fill tail under $5k follows the same clock: 79% of all events are small fills, so this schedule applies to the winnable lane too.

## 4. Build-with-products (proposed; owner approval required)

| # | Move | Detail |
|---|---|---|
| 1 | Always-on host | Run both sentinels from the VPS profile (`.nim/openx-vps-agent.env`) with a supervisor. This is a precondition for every other row. |
| 2 | Time-aware posture | From 19:30 to 10:00 GMT+7, refresh the registry every 2 min (instead of 10), widen the Base sync to health factor ≤ 1.6, and log the heartbeat. From 14:00 to 19:00, reload code and rebuild the registry. |
| 3 | Event triggers | Arm extra sweeps at 20:30 and 21:30 GMT+7 (US data and open; 19:30/20:30 in summer) and at 07:00 (UTC daily close). |
| 4 | Alerting | Page the operator only for cascades that start 20:00–02:00, when they're awake. Overnight runs unattended within the existing budget and loss limits. |

## 5. Limits
- Results are dominated by Base, because Arbitrum and Robinhood have few listed liquidations. A per-chain schedule for Robinhood isn't statistically supported yet (77 events).
- Bonus uses current prices. Old collateral prices differ, which skews historical dollar weights but not hour shares much.
- No liquidator-identity filter was applied in this file. File 14 sizes the dominant (probably private-auction) lane.
