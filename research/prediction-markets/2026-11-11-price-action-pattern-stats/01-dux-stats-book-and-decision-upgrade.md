# Price-action pattern statistics (Steven Dux method) and the decision-step upgrade

**Data:**
- Binance ETHUSDT 1m, 30 days (43,263 candles; 8,639 five-minute windows; 34,211 pattern rows at minute closes 1:00–4:00).
- The settlement proxy is Binance 5m close vs open. The venue settles on a Chainlink TWAP; see the live check below.
- Train is the first 20 days (5,759 windows) and test is the last 10 days.
- Live cross-check: 82 logged reads from rounds 2–21 with real asks and venue settlement.

**Scripts and output:** [`.nim/price-action-stats-20261111/`](../../../.nim/price-action-stats-20261111/) (`analyze.py`, `followup.py`, `stats-book.json`).

**Dux discipline applied:**
- Pattern families were pre-registered, with no free search.
- Only completed candles are used (no lookahead).
- Grades use out-of-sample results and the lower 95% Wilson bound.
- Each setup gets a **max price**, the highest ask with positive expectancy after fee + 0.02.

## 1. Baseline: distance in volatility units (z) drives the win rate, not USD distance

z = |price − open| / (1m σ × √minutes left). Test-set win rate of the side currently ahead:

| Minute close | z < 0.5 | 0.5–1 | 1–1.5 | 1.5–2 | ≥ 2 |
|---|---|---|---|---|---|
| 1:00 | 61.0% (n 1,938) | 78.4% | 80.4% | 84.8% | — |
| 2:00 | 63.3% (1,349) | 80.5% | 89.2% | 93.8% | 94.6% |
| 3:00 | 60.7% (1,013) | 80.6% | 93.5% | 93.8% | 97.0% |
| 4:00 | 64.2% (625) | 84.2% | 90.5% | 98.1% | 98.8% |

The live fixed 1.0 USD zone ignores σ and time left. That is why its 1.0–2.0 USD band was the worst live bucket (−42%; see the [21-round post-mortem](../2026-11-10-entry-options-replay-and-upgrades/README.md)).

## 2. Pattern stats book: grade A setups (beat the baseline out of sample by ≥ 3 pts at the lower CI)

| Setup | When | Train n / win | Test n / win | Test 95% CI | Lift vs baseline | Max price | Max losing streak (test) | Setups/day |
|---|---|---|---|---|---|---|---|---|
| **TREND + ORB + NO_WICK** | 2:00, z < 0.5 | 304 / 67.8% | 182 / **70.3%** | 63.3–76.5% | **+7.0 pts** | **0.60** | 4 | 18 |
| **TREND + NO_WICK** | 2:00, z < 0.5 | 513 / 65.7% | 304 / **69.1%** | 63.7–74.0% | +5.8 | 0.61 | 3 | 30 |
| **NO_WICK** | 3:00, z < 0.5 | 734 / 68.0% | 428 / **67.5%** | 62.9–71.8% | +6.8 | 0.60 | 5 | 43 |

Pattern definitions (side = the side currently ahead of the open):

- **TREND:** every completed minute closed on that side, and the last candle has that colour.
- **ORB:** the latest close broke minute 1's high (UP) or low (DOWN).
- **NO_WICK:** the window never went further against the side than the current lead.
- **WICK_AGAINST:** the opposite of NO_WICK, i.e. a deep wick against the side.

**Grade C:** FRESH_CROSS, PREV_SAME/OPP (prior-window continuation), TOWARD/AWAY from the 1h open, and every pattern at z ≥ 0.5. Their lift is not stable out of sample, or the baseline is already above 80%, where pattern labels add little.

**Dux expectancy per share** for the best setup (win 70.3%):

| Price paid | Avg win | Avg loss | Expectancy | Profit factor |
|---|---|---|---|---|
| 0.55 | 0.438 | 0.562 | **+0.141** | 1.84 |
| 0.60 | 0.388 | 0.612 | +0.091 | 1.50 |
| 0.77 (median live ask in this state) | 0.222 | 0.778 | **−0.075** | 0.67 |

## 3. Live check: does the market ever offer the max price?

- **The market is roughly fair around a wide spread.** Across 73 two-sided live reads, the mid is +0.038 vs the historical win rate, the ask is +0.103, the bid is −0.035, and the median spread is 0.140. A taker pays about 10 pts over fair value. A maker at the bid sits about 3.5 pts under fair, but real fills select against the bidder (r8 and r20 lost).
- **The grade-A state holds under real settlement.** The live reads at 2:35 with z < 0.5 numbered 22, and 15 won (68%), matching history (69–70%) despite Chainlink-vs-Binance noise.
- **But the A setups were never cheap live.** TREND+ORB+NO_WICK matched 3 reads at asks 0.784, 0.89 and 0.969 (3 of 3 won, all above the 0.60 max price). TREND+NO_WICK matched 5 reads at asks of 0.651–0.969.
- **Every cheap ask (≤ 0.60) in that state was a WICK_AGAINST read** (5 of 5; 3 won). The market lowers the price exactly when the price action is weak, which means it prices the pattern.

## 4. Decision-step upgrade v3 (PROVISIONAL; trading is stopped; owner approval required)

| Step | Current (R21) | Upgrade |
|---|---|---|
| Checkpoints | 0:45 / 1:40 / 2:35 | **Completed minute closes 1:00 / 2:00 / 3:00**, so patterns use whole candles, matching the stats book |
| Distance gate | fixed 1.0 USD of open | **z = distance / (σ1m · √minutes left)** from the prior 60 min |
| Pattern label | none (only a deep-wick cap on q) | Label TREND / ORB / NO_WICK / WICK_AGAINST, and log every label on every read (the Dux journal) |
| Probability q | φ(z) capped | **q = test-set win rate of the (setup, minute, z-bucket) cell**, with its CI lower bound stored |
| Entry rule | taker banned; maker joins in-band bid | **Only grade-A cells.** Taker only if `ask ≤ max_price(CI lower bound)`. Maker post-only at `max_price`, never above the best bid. |
| Sizing | 0.30 flat | 0.30 flat until ≥ 30 live A-setup fills, then reviewed |
| Journal (per read) | decision codes | add setup, minute, z, win/CI/max_price of the cell, ask, bid, mid − fair, filled, won |
| Stop rules | profit / −0.50 / 25 min | unchanged, plus **setup kill switch**: stop a setup once its live lower-CI win falls below its max price after ≥ 20 fills |

**What this upgrade will and won't do:**
- **It will not create trades by itself.** In 82 live reads, the A setups were never offered at or below their max price.
- **The honest expectation for a taker is still near zero trades.**
- **The only route to fills is the maker variant:** resting bids at about 0.60 in A setups. Its fill-conditioned win rate is unknown until tested, and the adverse-selection evidence says to assume it is worse than 70%.

## 5. Limits

- Binance proxy settlement vs Chainlink: the z < 0.5 cells are the noisiest. The live 15/22 agrees, but n is small.
- About 16 cells tested across 3 grade-A survivors. Some multiple-comparison inflation is likely, which is why the lower CI is used for both grading and max price.
- One asset (ETH), 30 days, one volatility regime. Extend to BTC and more months before any restart.
