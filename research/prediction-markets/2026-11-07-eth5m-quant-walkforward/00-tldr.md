# TL;DR — ETH 5m Up/Down: price-action + quant model, walk-forward tested

**Size: L.** 90 days of ETH and BTC 1-minute data (Binance public klines). 43 features computed at each window open with no look-ahead. Two models (logistic regression and gradient boosting), retrained every 7 days on past data only. **60 out-of-sample days, 17,232 windows.**

## Results (out-of-sample only)

| Model | Accuracy | AUC | Brier vs base |
|---|---|---|---|
| Logistic | 52.45% | 0.534 | 0.24922 vs 0.24998 |
| Gradient boosting | 52.44% | 0.534 | 0.24911 |
| **Ensemble** | **52.57%** | **0.537** | **0.24895** |
| Alignment-fade rule (fires about 42% of windows) | 54.16% | — | 0.24827 |

- **Stable:** the ensemble scored 52.2% in the first half and 52.9% in the second.
- **Calibrated:** higher model confidence means higher realised accuracy. The ensemble's 0.06–0.08 confidence bucket predicted 56.8% and was right **57.9%**. The logistic model at p ≥ 0.60 won **61.9%**.

## Confidence-gated P&L (stake $0.238, fee 300 bps, assumed ask 0.51 at minute 0)

| Strategy | Trades/hour | Win % | Per day | Max drawdown | Profitable days | Worst day |
|---|---|---|---|---|---|---|
| Ensemble p ≥ 0.56 | 0.84 | 58.0 | +$0.58 | $3.08 | 68% | −$1.77 |
| Logistic p ≥ 0.60 | 0.20 | 61.9 | +$0.23 | **$1.22** | 63% | −$0.72 |
| Ensemble p ≥ 0.52 | 6.35 | 54.1 | +$1.66 | $12.19 | 68% | −$6.42 |
| Alignment-fade rule | 5.08 | 54.2 | +$1.34 | $6.68 | 75% | −$3.17 |

## What drives it (logistic coefficients)

- **Mean reversion to the 15m/1H open and the 60-minute range:** `d_qopen` −, `pos_60m_range` −, `d_hopen` −, `streak` −.
- **10-minute momentum:** `ret10` +, partly offset by `ret5` −.
- **Order flow:** `cvd15` + (15-minute taker imbalance continues), `cvd60` −.
- **BTC lead-lag:** `btc_ret5` − (ETH tends to revert after a BTC 5-minute move).
- **Classic TTrades triggers** (C2 sweep, CISD, wick ratios) add almost nothing on their own. Only the last candle's body and the previous hour's body appear among the top features.

## The gate that decides live profit

Every P&L figure assumes the **minute-0 ask is about 0.51**. That has not been measured: today's live checkpoints started at 1:30, when prices were already 0.72–0.99. Break-even ask is about **0.53** for the rule and **0.55+** for the p ≥ 0.58–0.60 gates.

Evidence: [`../../../.nim/eth5m-quant-walkforward-20261107.py`](../../../.nim/eth5m-quant-walkforward-20261107.py), [`../../../.nim/eth5m-quant-walkforward-20261107.json`](../../../.nim/eth5m-quant-walkforward-20261107.json).
