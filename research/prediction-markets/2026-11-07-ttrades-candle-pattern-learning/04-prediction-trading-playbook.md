# 04 — Candle-aware prediction-trading playbook (4-state matrix)

## Context
- Live stack: Limitless on Base, EOA mode, dual allowance, on-chain redeem ([01](./01-working-log-lessons.md) §A).
- Track record: n = 1 (a win at $0.978). No edge has been demonstrated yet.

## Signals
- TTFM = sweep → close back inside → CISD/protected swing → expansion, gated by a higher-timeframe POI and time of day ([02](./02-ttfm-concept-map.md)).
- Measured: standalone closed-candle patterns ≈ 50%; intra-candle side-of-open = 70→92% by elapsed fraction; deep opposing wick = −10 to −25 points ([03](./03-backtest-evidence.md)).

## Impact
- Kinetic "5m Lightning Cards" and any n-payment prediction executor **must not** market candle patterns as predictive.
- The tradable question is market-vs-spot latency, not candle shape. The edge, if any, belongs to agents that compare a calibrated q against a live ask.

## Build-with-products

### Decision procedure (per Up/Down window)
1. **Context (TTFM):** mark the 1H candle's protected swing and its C2/C3 state. Only trade in the direction of the 1H bias, or skip the bias filter until it has its own measurement.
2. **Wait:** no entry before about ⅔ of the window has elapsed (5m ≥ min 3, 15m ≥ min 10, 1H ≥ min 40).
3. **Calibrated q:** read the table-B row for side-of-open at minute k. If the opposing run is larger than the current displacement from the open, use the "deep" column.
4. **Edge gate:** trade only if q − ask − fee − basis buffer (start with 2 points) > 0. Otherwise PASS. Expect to pass on most windows.
5. **Size:** stake = maximum acceptable loss (binary contracts have no stop). Quarter-Kelly on (q − A)/(1 − A), capped at 5% of bankroll.
6. **Log every decision, including passes:** window, k, side, deep flag, q, ask, fee, outcome. Re-calibrate q from live logs after 200 or more entries.

### Product moves
| Product | Move | Size |
|---|---|---|
| Kinetic | Replace "pattern" copy with an elapsed-time probability bar plus a wick-depth warning | S |
| n-payment / daemon | `scripts/limitless-trader-daemon.mjs`: add the edge gate (step 4) and the decision log (step 6) before any `--live` run | M |
| Research | Order-book capture script: poll the Limitless ask at fixed minute marks for 48h, join with table B, report the real edge distribution | M |
| Research | Context-filtered TTFM test (1H protected swing + C2 at a POI) on 6 months of data | M |
