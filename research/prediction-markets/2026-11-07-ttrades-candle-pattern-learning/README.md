# Session: TTrades candle-pattern learning for prediction trading (2026-11-07)

**Size:** L · **Topic:** prediction-markets · **Source:** <https://ttrades.com/trading-education-center/> (+14 articles linked in [02](./02-ttfm-concept-map.md)) · **Evidence:** [`.nim/ttfm-candle-backtest-20261107.json`](../../../.nim/ttfm-candle-backtest-20261107.json)

## Headline takeaways
1. An Up/Down crypto contract is a bet on the colour of one candle, which makes the TTrades Fractal Model (TTFM) relevant.
2. TTFM is a liquidity framework (sweep → close back inside → CISD/protected swing → expansion, gated by a higher-timeframe POI and time of day), not a list of patterns.
3. Measured on 30 days of BTC/ETH data: standalone TTFM candle rules predict the next candle at about 50%. Within a candle, side-of-open at ⅔ of the window is about 80% accurate and rises to about 90% near the close. A deep opposing wick discounts that by 10–25 points.
4. Accuracy is not edge. The market already prices side-of-open, so the trade gate is calibrated q − ask − fee > 0. Measuring that requires order-book capture next.
5. The Nov-6 "61.4% / Sharpe 2.94" numbers have no data behind them and are marked unverified in memory.

## Files
| File | Content |
|---|---|
| [00-tldr.md](./00-tldr.md) | 2-minute summary + agent rule |
| [01-working-log-lessons.md](./01-working-log-lessons.md) | Verified vs unverified lessons from 12 prior sessions |
| [02-ttfm-concept-map.md](./02-ttfm-concept-map.md) | TTFM concepts with verbatim definitions and prediction-market mapping |
| [03-backtest-evidence.md](./03-backtest-evidence.md) | Reproducible backtest: closed-candle rules + intra-candle tables + edge math |
| [04-prediction-trading-playbook.md](./04-prediction-trading-playbook.md) | 4-state matrix + decision procedure + product moves |

## Cross-references
- Superseded numbers: [5-minute candlestick session](../2026-11-06-5-minute-crypto-candlestick-prediction/06-evidence-ledger-and-backtesting-specifications.md)
- Ops runbook: [agent learning report sheet](../2026-11-07-agent-learning-and-improvement-report-sheet/04-agent-improvement-and-operational-runbook.md)

## Locked sentence

*"A crypto Up-or-Down contract is a bet on one candle's colour, and on 30 days of real BTC and ETH data the TTrades candle patterns alone call that colour no better than a coin flip. The only strong signal, where price sits against the open late in the window, is already in the market price, so the edge must be measured against the order book, not the chart."*
