# 02 — How the current down market works (live, Nov 15, 20:35 GMT+7)

**Sources:** Morpho API `marketPositions` (listed markets; Base 29,997 positions sampled up to health factor 1.41, Arbitrum 592, Robinhood 406), `markets`, and `marketTransactions`. Binance hourly candles. Ladder output: [`evidence/live-liquidation-ladder-20261115-1335utc.txt`](./evidence/live-liquidation-ladder-20261115-1335utc.txt). Read-only.

## 1. Where the market is

| Asset | Now | 24h | 48h | 24h low (GMT+7 time) |
|---|---|---|---|---|
| BTC | $65,450 | −2.1% | −5.2% | $62,010 (08:00) |
| ETH | $1,832 | −3.3% | −6.2% | $1,711 (08:00) |
| XRP | $0.973 | −2.3% | −6.0% | $0.893 (06:00) |
| SOL | $72.85 | −3.5% | −9.9% | $67.41 (08:00) |

- **The pattern:** a capitulation leg at 05:00–08:00 GMT+7 (the two Base cascades: 984 liquidations, $22.1M repaid), a +3.6% BTC bounce at 09:00, then drift.
- **Since 02:38 UTC (09:38 GMT+7):** only **3 liquidations ($22)** across Base, Arbitrum and Robinhood. That matches the dead 14:00–20:00 window in [00-tldr](./00-tldr.md), so the time-of-day schedule held out of sample today.
- **Today is Sunday:** there is no US data release or NYSE open, so the 20:30/21:30 triggers don't fire tonight. The next scheduled trigger is Monday 20:30–21:30 GMT+7. Overnight risk comes from crypto-native flows instead (weekly close at 07:00 GMT+7 Monday).

## 2. The mechanism: a liquidation air pocket down to yesterday's low

The cascade liquidated every volatile-collateral position that failed above the session low. The surviving positions now start **exactly at that low**:

| Asset (Base) | First liquidation at | vs. 24h low | Debt liquidatable within −10% | Within −15% | Within −25% |
|---|---|---|---|---|---|
| cbBTC | **$62,010 (−5.2%)** | = $62,010 | $60.5M | $205M | $641M |
| WETH | **$1,712 (−6.6%)** | = $1,711 | $2.3M | $10.3M | $29.6M |
| cbXRP | **$0.891 (−8.4%)** | ≈ $0.893 | $0.5M | $6.2M | $22.0M |
| SOL | **$67.36 (−7.5%)** | = $67.41 | $0.1M | $0.6M | $2.0M |

**Reading it:**
- There's no volatile-collateral liquidation flow until price **revisits yesterday's low**. Below the low, the ladder thickens fast: cbBTC alone has about $26M per 2% step from −6% to −10%, then about $90M in the −12% to −15% band and about $200M in each 5-point band beyond that.
- A retest of $62k is the trigger. A break toward $58–59k (−10% to −12%) would liquidate about $114M of cbBTC debt on Base, larger than last night's $20M cbBTC cascade.
- Totals, all collateral, Base + Arbitrum + Robinhood: $16M within −2%, $82M within −4%, $137M within −6%, $199M within −10%, $258M within −12%, $363M within −15%. These totals include the NAV-priced mGLO positions: $133M of the $137M within −6% is mGLO, so only about $4M of volatile-collateral debt sits within −6%.

**Pegged pairs are a separate lane.** 586 positions with $872M of debt are pegged pairs, such as USDe/USDC, syrupUSDG, yoUSD, wstETH/WETH and cbBTC/LBTC. They liquidate on a depeg, an oracle update or accrued interest, not on a BTC drop.

**NAV-priced funds** (mGLO = Midas Fasanara Global Open, 91.5% liquidation level, 90% utilization):
- **Robinhood:** $16M of debt sits **1.4%** from liquidation.
- **Base:** $40M sits within 2–4%.
- **What moves them:** fund NAV marks and interest. They don't move with spot prices.
- **How fast:** at a 5.5–6.5% borrow rate, a 1.4% buffer shrinks to zero in about 3 months if NAV doesn't grow. A NAV markdown would hit them instantly.

## 3. Who wins and how
- **Main feeds use a private auction:** the cbBTC, WETH and XRP feeds on Base are Chainlink `DualAggregator` (SVR), which auctions the right to liquidate first.
  - In last night's cascade one liquidator (`0x9cBb…0005`) took 467 events and $1.26M of the $1.70M bonus. 65 other liquidators shared $435k ([file 14](../2026-11-13-sentinel-upgrade-log-analysis/14-host-sleep-missed-23m-cascade.md)).
  - For cbXRP the field is wider: the top 5 liquidators took about 33% of 5,392 events.
- **Funding pressure:** borrow rates are 5–7.6% with utilization at 86–90% across the main markets (cbBTC/USDC: $1.53B borrowed, 85.9%). Morpho's rate curve holds near its 90% target, so there's no rate spike forcing deleveraging. Price is the only trigger.
- **Retail-heavy books:** cbBTC has 2,064 positions within −12.5% at about $69k average. cbXRP's 62.5%-liquidation market is the Coinbase-app loan book (86% of its liquidations are under $5k). These positions get liquidated in tranches as price walks down, which suits a fast public-lane bot that runs all night.

## 4. What to do now (GMT+7)
1. **Arm by level, not just by clock.** Pre-load the 2,000+ cbBTC positions between −5% and −12% into the hot list.
   - Fire extra sweeps when BTC trades below $62.5k, ETH below $1,725, or XRP below $0.90.
   - The 15-second / 60-second cooldowns ([file 12](../2026-11-13-sentinel-upgrade-log-analysis/12-cooldown-loss-and-retail-zero-capital-lanes.md)) must not apply to positions inside the band.
2. **Tonight (Sunday) is low-risk until the weekly close.** Watch 05:00–09:00 GMT+7 Monday (weekly close at 07:00, Asia open), then Monday 20:30–23:30 (US data and open).
3. **The registry must cover HF ≤ 1.15–1.2 at least.** The current Base sync stops at 1.25 with a 1,200-row cap, which truncates. The heavy cbBTC band (−12% to −25%) sits at HF 1.14–1.33.
4. **Interest-drift lane:** track the mGLO and spUSDG positions at a 1–4% buffer. These are slow and predictable, so a scheduled check every few hours is enough. No speed race.
5. **Uptime:** the daemons were restarted at 14:53 GMT+7 and are running now. The overnight window still needs the always-on host ([00-tldr](./00-tldr.md)).

## 5. Limits
- "Drop needed" = 1 − 1/HF against the loan asset, using Morpho API health factors. The oracle price can lag spot (SVR and heartbeat), so trigger levels are approximate, roughly ±0.5%.
- The Base sample reaches health factor 1.41 (a −29% drop). Deeper bands are not counted.
- Asset classification (pegged vs. volatile) uses a symbol list. Unclassified symbols such as savUSD and sUSN are shown as-is and are probably peg-risk.
