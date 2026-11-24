# 04: Simulated backtest on 120 days of Binance 1m data

**Scripts:** `.nim/binance-sim-backtest-20261111/` contains `fetch.py`, `sim.py`, `validate.py`, plus `run.out`, `validate.out` and `results.json`. Run with `python3 -I sim.py <.nim>`.

## Method

| Part | How |
|---|---|
| Price history | Binance ETHUSDT and BTCUSDT 1m candles, 120 days (172,8xx candles each, ending 2026-11-11). The settlement proxy is the last minute's close vs the window open |
| Fair value q | Empirical win rate of the side ahead per (minute, z bucket), with z = gap / (σ1m·√minutes left). Fitted on the **first 60 days**, and all strategies run on the **last 60 days** (out of sample) |
| Simulated book | No book history exists ([03](03-history-data-availability.md)). Each simulated read borrows the **(mid − q, spread) pair of a real live read** with a similar q: 136 ETH 5m reads, 34 ETH/BTC 15m reads |
| UNINFORMED model | Borrowed read drawn regardless of outcome. The book is noise around fair (optimistic for us) |
| INFORMED model | Borrowed read drawn from live reads with the **same outcome**. This reproduces whatever the real book knew beyond q (realistic) |
| Fills | Taker fills at the ask. A maker bid fills when the simulated ask on our side later drops to our bid |
| Costs | Fee 0.05·p·(1−p) plus a 0.02 buffer in every entry rule. 5 seeds per configuration |
| Outcome labels | 99 live reads lacked a settlement, so 35 outcomes were fetched from the Limitless API (`winningOutcomeIndex`; the mapping matched 8 known windows) |

## Results (EV per USDC staked, last 60 days)

| Strategy | ETH 5m U / I | BTC 5m U / I | ETH 15m U / I | BTC 15m U / I | Trades/day |
|---|---|---|---|---|---|
| TAKER_EDGE (q − ask > fee + 0.02) | +0.21 / **−0.12** | +0.21 / **−0.09** | +0.05 / +0.06 | +0.04 / +0.07 | 65–88 |
| TAKER_Z1 (same, z ≥ 1) | +0.12 / **−0.42** | +0.12 / **−0.35** | +0.04 / +0.07 | +0.05 / +0.05 | 7–43 |
| FADE_LEADER (buy the other side when q − mid < −0.10) | +0.19 / +0.18 | +0.19 / +0.22 | +0.43 / **−0.54** | +0.41 / **−0.57** | 31–124 |
| MAKER_JOIN (bid at best bid when edge > 0) | **−0.37 / −0.59** | **−0.37 / −0.59** | **−0.18 / −0.27** | **−0.20 / −0.28** | 51–68 |
| MAKER_BAND (same, bid 0.50–0.65) | **−0.42 / −0.53** | **−0.42 / −0.52** | **−0.22 / −0.33** | **−0.25 / −0.39** | 24–34 |

U = UNINFORMED, I = INFORMED. Every 95% CI is narrow (n is in the thousands), but that narrowness only measures simulation noise, not uncertainty about the book (see limits).

## Check against real reads (same rules, real ask/bid, real venue outcome)

| Real-read check | n | Result | Does the sim agree? |
|---|---|---|---|
| ETH 5m take every read | 136 | −0.19 | — |
| ETH 5m TAKER_EDGE | 18 | **−0.26** (win 39% at 0.52) | INFORMED agrees (−0.12); UNINFORMED does not |
| ETH 5m FADE_LEADER, first trigger per window | 25 windows | **+0.42** (win 40% at 0.27; break-even 0.28; Wilson 95% 23–59%) | Both models agree (+0.18 to +0.22) |
| 15m TAKER_EDGE / TAKER_Z1 | 10 / 7 | −0.29 / −0.02 | **No.** The sim says +0.04 to +0.07 |
| Live maker fills | 2 | 0 wins | Agrees (all maker variants negative) |

## What the backtest says

1. **Maker bids are negative in all 8 configurations** (−0.18 to −0.59 per USDC). The loss comes from the fill rule itself: a bid fills only when our side's price falls, so filled bids win less often than the market average. That makes it the most robust result here, and it matches the live 0/2. **Drop the maker strategy.**
2. **Taker-on-edge at 5m loses once the book is as informed as the live one** (−0.09 to −0.42). Only the INFORMED model reproduces the real −0.26. **Drop it.**
3. **15m taker is the only result positive in both models**, but it is thin (+0.04 to +0.07). It rests on 34 calibration reads from 12 windows and is contradicted by the real 15m reads (−0.29, n 10). **Candidate for the recorder only.**
4. **Fade-the-leader on 5m** is the only rule positive on real reads **and** in both models. But the simulation replays the same 25 windows' book behaviour, so it adds no independent evidence. On real data the lower bound (23%) is below break-even (28%). On 15m the INFORMED model makes it strongly negative. **Hypothesis H2 stays open.** It needs at least 60 new recorded windows, per the pre-registered test in [02-improving-q](../2026-11-11-price-action-pattern-stats/02-improving-q.md).

## Limits

- **The circularity is the main caveat.** Binance supplies independent evidence for fair value only. Everything about how the book quotes comes from 170 real reads (136 ETH 5m and 34 15m, from about 85 windows). A positive simulated EV can't be more reliable than those reads.
- BTC 5m has no live reads of its own, so it borrows the ETH 5m book behaviour.
- The settlement proxy is Binance, but the venue settles on Chainlink. The live basis was a few USD, which matters only near z ≈ 0.
- Volume is near zero on ETH 5m ([03](03-history-data-availability.md)). The simulation assumes the quoted ask can always be taken for 1 share.
- Fills are checked only at minute closes, so the maker fill timing is coarse.
