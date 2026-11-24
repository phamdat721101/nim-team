# 01: End-to-end funnel from window to settled trade, and why a hit depends on luck

**Sources:** every `decisions.jsonl` in `.nim/limitless-eth5m-live-r{2..21}-*` (r13 was read-only and has no live log), `.nim/prediction-21round-postmortem-20261110/postmortem.json` (entry list), `.nim/limitless-maker-test-ledger.jsonl`, and `.nim/limitless-15m-readonly-scan-s2-20261110/scan.out`. To reproduce, run `python3 -I .nim/trade-funnel-20261111/funnel.py .nim`. The output is in `.nim/trade-funnel-20261111/run.out`.

Earlier analysis this builds on: [21-round post-mortem and options replay](../2026-11-10-entry-options-replay-and-upgrades/01-three-option-replay-and-upgrades.md), [r20 maker test + 15m scan](../2026-11-10-entry-options-replay-and-upgrades/02-live-results-r20-maker-and-15m-scan.md), [price-action stats book](../2026-11-11-price-action-pattern-stats/01-dux-stats-book-and-decision-upgrade.md).

## 1. The process as it actually runs (one live round)

| Step | What happens | Source event |
|---|---|---|
| 1 | Load the recall card (R1–R25 rules, two overridden) | `RECALL` |
| 2 | Wallet and EOA checks, then the venue doctor (chain, maintenance, markets, pins) | `PREFLIGHT`, `DOCTOR` |
| 3 | Wait for the next ETH 5m window | — |
| 4 | Read the book and price at fixed checkpoints, mostly 45 s, 100 s and 155 s (cp 45 = 51 reads, 100 = 54, 155 = 47) | `SCAN` |
| 5 | Gate chain: market/book available → near-open zone → model side agrees with Binance → band/edge check → post a maker bid or take | `SCAN.decision` |
| 6 | If an order was posted: cancel before cutoff, reconcile chain against venue, otherwise detect the fill | `FILL`, `CANCEL_*` |
| 7 | Settle, redeem (needs owner approval for a direct CTF redeem), log `SCAN5M` | `SETTLE`, `SCAN5M` |
| 8 | Stop on profit, on −0.50, or at the **25-minute time cap** | `FINAL` |

## 2. The funnel (r2–r21, 2026-11-07 → 11-10)

| Stage | Count | Conversion |
|---|---|---|
| Live minutes watched | **351** (≈5.9 h, 19 rounds) | — |
| 5m windows observed | **70** | 3.7 windows per round |
| Checkpoint reads | **176** | 2.5 per window |
| Reads with model edge > 0 at the ask | 17 of 151 | 11% |
| Reads that produced an action (13 maker bids + 2 taker) | **15** | 8.5% of reads |
| Actions that filled | **2** | 13% of actions |
| Fills that won | **0** | 0% |

Settled PnL in these rounds: r8 **−0.8998**, r20 **−0.3000**. The lifetime wallet went from 4.255 to 3.101 USDC. The only clean win was the first 15m taker trade on 2026-11-06, which made +0.0056 net ([session](../2026-11-06-limitless-trade-won-and-redeemed/)).

### Where the 176 reads went

| Decision | n | Share | Type |
|---|---|---|---|
| `PASS_NEAR_OPEN` (fixed 1.0 USD zone) | 84 | 48% | strategy gate |
| `PASS_OUT_OF_BAND` (r20–r21 band 0.50–0.65) | 23 | 13% | strategy gate |
| `PASS_NO_EDGE` | 22 | 13% | strategy gate |
| `PASS_LOW_CONFIDENCE`, `SIDES_DISAGREE`, `MODEL_EDGE_SUSPECT`, `SETTLES_AFTER_CAP` | 11 | 6% | strategy gate |
| `ERROR`, `BOOK_MISSING`, `MARKET_UNAVAILABLE`, `NO_LIQUIDITY`, `PREPARE_BLOCKED`, `EXECUTE_BLOCKED` | 11 | 6% | **ops/data** |
| `POST_MAKER_BID`, `ENTER_TAKER` | 15 | 9% | action |
| Cancel and fill bookkeeping | 10 | 6% | ops |

### How rounds ended

| Stop reason | Rounds |
|---|---|
| `TIME_CAP_25M` with 0 trades | 9 |
| `ORDER_UNRECONCILED` (cancel could not be confirmed, so the round aborted) | 4 |
| `ONE_SHOT_LOSS` (r8) | 1 |
| `TIME_CAP_25M` after one losing fill (r20) | 1 |
| No `FINAL` logged (r2, r3, r9–r11) | 5 |

## 3. Did we get filled, and did the side win? (all 15 entry attempts)

| | Side won | Side lost |
|---|---|---|
| **Filled** (r8 0.64, r20 0.594) | 0 | **2** |
| Not filled or blocked | **10** | 3 |

When we were right, the order sat there unfilled. When we were wrong, someone hit it within seconds (r20 filled in 16 s). n is small, but the sign is the same on both live fills, and it matches the r20 note that fast fills at or above the best bid select against the bidder.

## 4. Root causes: why a hit currently depends on luck

Ranked by how much of the outcome each one explains.

1. **No edge before going live, so a hit is a coin flip with a fee.** Taker EV is −0.15 to −0.28 per USDC in every gate bucket (post-mortem). Only 11% of reads ever showed a positive edge, and earlier replays found that 6 of 7 positive edges settled wrong. The book prices the price-action pattern within about 4 points of fair. The grade-A setups were offered at 0.78–0.97 against a 0.60 max price. In these conditions, waiting longer does not make a hit more likely to be profitable. It only buys more draws of a negative-EV ticket.
2. **Adverse selection decides fills (section 3).** The maker path is the only one with positive *unconditional* EV (band 0.50–0.65: +0.095 per USDC if every bid filled, n 57). But what matters is EV *conditional on being filled*, and nobody has measured it. The live sample (0 wins from 2 fills) points negative.
3. **Live rounds were used as the research instrument, so data comes in too slowly to tell edge from noise.** A 25-minute cap gives about 3.7 windows and 0.8 actions per round. The project's own kill switch needs at least 20 fills per setup. At 2 fills per 6 h that is roughly 60 h of supervised live time. Meanwhile ETH and BTC across 5m, 15m and 1h produce about 816 windows a day that nobody records.
4. **The binding gate was misspecified.** `PASS_NEAR_OPEN` alone removed 48% of reads. It used a fixed 1.0 USD distance, tuned on a different measurement. The stats book shows the real driver is z = distance / (σ1m·√minutes-left), with win rates of 63%→95% across z buckets at 2:00.
5. **The strategy changed almost every round.** 25 recall rules accumulated over 19 rounds: zone width, maker offset, band, Chainlink vs Binance open, side-agreement skip, and more. No two consecutive rounds ran the same frozen strategy, so the 15 actions cannot be pooled into one sample with a confidence interval.
6. **Snapshot sampling at three fixed checkpoints.** Each window is seen 2–3 times, and bids are posted at those instants and then cancelled. Book dynamics between checkpoints (when the bid gets crossed, by how much, and what happens next) are not recorded. That is exactly the data needed to model fills.
7. **Ops friction ends rounds early.** 4 of 19 rounds aborted on `ORDER_UNRECONCILED`. Another 11 reads were lost to errors or blocked execution. Redeem after a fill was blocked by the open-order gate (lesson `limitless-onchain-fill-ledger-stuck-blocks-redeem-r20-20261110`). Each round also needs a fresh owner approval.

## 5. The 15m scan does not change the picture yet

Spreads are about 4× tighter (median 0.051 vs 0.141 on 5m across 139 reads). Even so, taker EV is −0.216 and maker-if-every-bid-fills EV is −0.161 over 23 reads. ETH maker was close to break-even at −0.026 (n 12). That makes it a candidate for the recorder, not a trade.
