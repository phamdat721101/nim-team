# Session: ETH 5m quant walk-forward (2026-11-07)

**Size:** L · **Topic:** prediction-markets · **Follows:** [TTrades candle learning](../2026-11-07-ttrades-candle-pattern-learning/), which found that patterns used alone are about 50%.

## Headline takeaways
1. With 43 price-action and quant features known at the window open, an ensemble predicts ETH 5m close vs open at **52.6% out-of-sample over 60 days** (AUC 0.537). The result is stable across both halves and well calibrated.
2. Confidence gating works: p ≥ 0.56 wins 58%, and the logistic model at p ≥ 0.60 wins 62% with a $1.22 max drawdown at a $0.238 stake.
3. The edge is **mean reversion toward the 15m/1H open and the 60-minute range, plus 15-minute order-flow continuation**. Classic TTrades triggers on their own add little.
4. Live profit depends on the **minute-0 ask**, which hasn't been measured yet. Break-even is about 0.53–0.55.

## Files
| File | Content |
|---|---|
| [00-tldr.md](./00-tldr.md) | Results, P&L, drivers, live gate |

## 4-state matrix
- **Context:** 3 live rounds today (27 windows, 0 fills). Taking prices at minute 1:30–3:45 had no edge ([round-3 handoff](../../../.nim/limitless-eth5m-live-r3-20261107/handoff.md)).
- **Signals:** walk-forward ensemble 52.6%; gated p ≥ 0.60 at 62%.
- **Impact:** the tradable moment is the window open, not late in the window.
- **Build-with-products:** add model gating plus minute-0 ask capture to the flashloan-skill prediction runner; size stakes to the drawdown table.

## Locked sentence

*"Chart patterns alone call an ETH 5-minute candle no better than a coin flip, but 43 price-action and order-flow features tested walk-forward over 60 days reach 52.6%, and 62% when the model is confident. Whether that becomes profit depends entirely on buying at about 50 cents at the window's open."*
