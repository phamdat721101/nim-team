# 03 — Backtest evidence: TTFM rules vs the candle-colour target

- **Script:** [`.nim/ttfm-candle-backtest-20261107.mjs`](../../../.nim/ttfm-candle-backtest-20261107.mjs) (read-only, public data, no keys)
- **Output:** [`.nim/ttfm-candle-backtest-20261107.json`](../../../.nim/ttfm-candle-backtest-20261107.json)
- **Data:** Binance `data-api.binance.vision` 1-minute klines, BTCUSDT + ETHUSDT, last 30 days
  up to 2026-11-07 (43,200 bars each), aggregated to clock-aligned 5m, 15m and 60m candles.
- **Target:** next (or current) candle close > open, i.e. YES on an Up/Down contract.
- **No fitting:** every threshold is taken from the TTFM text (body ≥ 60% of range for
  "expansion", opposing wick ≥ 2× body for "reversal", CISD run ≥ 2 candles).
- **Re-run:** `node .nim/ttfm-candle-backtest-20261107.mjs 30`

## A. Closed-candle rules: does pattern N predict colour of N+1?

Hit rate % (n), BTC | ETH. The 95% CI half-width is about ±1–2 points on 5m, ±3 on 15m and ±6 on 60m.

| Rule | 5m | 15m | 60m |
|---|---|---|---|
| Base rate (share of up candles) | 49.1 · 49.2 | 48.5 · 49.5 | 48.7 · 50.3 |
| Persistence (same colour) | 48.8 · 47.8 | 48.4 · 49.4 | 47.3 · 47.6 |
| C2 reversal closure | 49.0 (2266) · 49.0 (2461) | 50.9 (886) · 51.5 (931) | 53.6 (222) · 48.1 (216) |
| Continuation closure | 48.4 · 47.7 | 47.5 · 47.9 | 46.7 · 45.5 |
| Expansion candle | 48.7 · 47.7 | 47.8 · 49.6 | 46.5 · 50.5 |
| Large-wick reversal | 48.2 · 47.2 | 49.8 · 49.0 | 45.2 · 47.4 |
| CISD | 45.3 (309) · 43.3 (277) | 45.0 (109) · 47.1 (119) | 41.7 (24) · 62.5 (24) |
| Ideal formation | n = 12 · 14 | n = 7 · 8 | n = 3 · 0 |

**Reading:** no rule beats a coin flip reliably. The best-looking cell (BTC 60m C2 closure
53.6%) has a ±6.6 CI and does not repeat on ETH (48.1%). Continuation-type rules sit 1–4
points *below* 50%, which suggests short-horizon mean reversion. That is too weak to trade
after a 2–4% spread. Ideal formations are too rare on intraday timeframes to measure.

**Caveat (fair to TTFM):** this tests the candle mechanics **without** the higher-timeframe
POI, session and SMT context that TTFM requires. A context-filtered test is a follow-up. The
result does, however, rule out using these patterns as standalone next-candle predictors.

## B. Intra-candle: at minute k, does the current side of the open predict the close?

Hit rate % (n), BTC | ETH. "AMD" = price had first traded on the opposite side of the open
(a manipulation wick) and has now reclaimed it. "Deep" = that opposing run is larger than the
current displacement from the open.

| Window · minute k | Side of open | + AMD reclaim | + deep opposing wick |
|---|---|---|---|
| 5m · 2 | 73.2 · 73.2 | 70.8 · 71.0 | 59.8 · 59.1 |
| 5m · 3 | 79.1 · 79.9 | 77.0 · 78.0 | 63.2 · 63.3 |
| 5m · 4 | 85.5 · 86.5 | 83.8 · 85.0 | 69.7 · 69.8 |
| 15m · 5 | 69.9 · 70.8 | 69.0 · 70.4 | 60.5 · 58.9 |
| 15m · 10 | 79.8 · 82.2 | 78.7 · 81.1 | 63.5 · 67.0 |
| 15m · 13 | 88.7 · 89.8 | 87.8 · 89.2 | 76.3 · 77.4 |
| 60m · 20 | 70.9 · 71.9 | 69.8 · 71.2 | 59.5 · 60.9 |
| 60m · 40 | 81.8 · 82.6 | 80.6 · 82.0 | 65.4 · 65.6 |
| 60m · 55 | 91.2 · 92.7 | 90.8 · 92.4 | 78.3 · 83.4 |

**Reading:**
1. Accuracy depends on **elapsed fraction of the window**, almost identically for BTC and
   ETH and across timeframes (≈70% at ⅓, ≈80% at ⅔, ≈86–92% near the end). This matches
   Brownian-motion intuition: less time remaining means less chance of crossing back.
2. The AMD reclaim **does not add** information beyond side-of-open (it is 1–2 points worse).
3. A deep opposing wick **costs 10–25 points**. This matches the TTFM wick-size rule ("range
   already exhausted"). It is the one TTFM rule here that is measurably useful, and it works
   as a *confidence discount*, not as a signal.

## C. From accuracy to edge

For a YES bought at ask *A* with true win probability *q* and fee *f* per share:
EV per share = q − A − f. **Breakeven requires q > A + f.**

- The Nov-6 live trade: ask $0.978 → needs q > 97.8% + fees. No row in table B reaches that,
  so that win was most likely luck within an expected-loss trade.
- Usable edge exists only where the order book lags spot, i.e. when the ask at minute k is
  *below* the row's calibrated q (minus the deep-wick discount) by more than fees plus
  Chainlink-TWAP-vs-Binance basis.
- **Missing data:** Limitless ask/bid history at minute k for each window. The next session
  must capture it (poll the order book on a fixed schedule) before any capital is sized.

## D. Limitations

30 days is one regime. Binance close ≠ Chainlink 60s TWAP Price-to-Beat (basis is largest
when price sits near the open). Multiple-comparison risk: about 60 cells were tested, so
isolated ±3-point deviations are expected by chance.
