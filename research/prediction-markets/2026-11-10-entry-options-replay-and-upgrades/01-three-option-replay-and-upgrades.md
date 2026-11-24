# Three entry options: replay evidence and upgraded designs

**Data:** 65 settled reads in 22 windows from live rounds r12 and r14–r19 (the only rounds whose `decisions.jsonl` logs the settled side). There is a single book snapshot of 7 markets at 12:52 UTC on 2026-11-10. Script and output: [`.nim/limitless-eth5m-options-replay-20261110/`](../../../.nim/limitless-eth5m-options-replay-20261110/) (`replay.py`, `replay-result.json`, `buckets.txt`, `books-snapshot.txt`). The replay makes no network calls and loads no signer.

**Method:** buy one share of the model's side at the logged price. Price band 0.30–0.97 (the runner's `MIN_BID`/`Q_CAP`). Taker cost includes the runner's fee `0.05·p(1−p)`. `edgePts` = win rate − break-even win rate.

## Context: why nothing trades

| Strategy (all reads) | n | Win rate | Break-even | Edge pts |
|---|---|---|---|---|
| Taker at ask (what `PASS_NO_EDGE` refused) | 58 | 56.9% | 80.3% | **−0.234** |
| Maker at best bid, *assuming every bid fills* | 53 | 62.3% | 64.1% | −0.018 |

The model's side wins 60% of reads, but the book already prices that side at 0.64 (bid) to 0.80 (ask). The market is better calibrated than the model. Recounted from logs, **every positive model edge but one settled against the model: 6 of 7** (r16 +0.041, r17 +0.006/+0.152, r18 +0.391/+0.047, r19 +0.008; the r19 +0.016 winner was inside the 1.0 zone). A positive edge here means the model is wrong, not that the book is mispriced.

Correction: the r19 lesson draft said the 0.02 buffer applied only in the limit price. `live.mjs` computes `edge = q − ask − fee − BUFFER`, so logged edges are already net of the fee and the buffer. That draft lesson was superseded.

---

## Option 1: maker at the best bid, 0.30 stake cap

**Replay (upper bound, every bid fills):**

| Subset | n | Win | Break-even | Edge pts |
|---|---|---|---|---|
| All reads | 53 | 62.3% | 64.1% | −0.018 |
| Current gates (\|gap\| ≥ 1.0 and the sides agree) | 21 | 61.9% | 74.5% | **−0.126** |
| Bid 0.50–0.65 (any gate) | 19 | **68%** | 57.8% | **+0.10** |
| Bid 0.30–0.50 / 0.65–0.80 / 0.80–0.97 | 10 / 14 / 10 | 50% / 50% / 80% | 43% / 72% / 85% | +0.07 / −0.22 / −0.05 |

- **The gates hurt this option.** They keep reads where the book is already confident and expensive, which is the wrong subset for a maker.
- **The replay is optimistic.** It ignores adverse selection. Live evidence shows bids at or above the best bid filled in 6 s and lost (r8, −0.90), while bids below the best bid never filled (r6–r19). Win rate among *filled* bids will be lower than 68%.

**Upgraded design (PROVISIONAL, needs owner approval):**
1. Join the best bid. Never step above it, since r8 stepped 0.005 above and filled at once against informed flow.
2. Bid only when the model-side best bid is between 0.50 and 0.65. Drop the zone and sides-agree gates for this option only.
3. Stake 0.30, one bid per round (the slot rule), and a 40 s rest followed by a chain-verified cancel. Everything else is unchanged.
4. Pre-register the stop rule. Log every fill with its settlement, and stop the test after 10 fills if the fill-conditioned win rate is ≤ 0.58, which is roughly break-even at a 0.578 average price.
- **Cost of the test:** at most 0.30 per fill. Ten fills put at most about 3.0 USDC at risk, and the expected loss is far smaller if the edge is real. Because of the 0.50 loss cap, this takes several rounds.

## Option 2: early entry (0:00–0:45)

| Subset at the 0:45 checkpoint (taker at ask) | n | Win | Break-even | Edge pts |
|---|---|---|---|---|
| All | 20 | 50.0% | 77.6% | **−0.276** |
| \|gap\| < 1.0 | 15 | 53.3% | 76.1% | −0.228 |
| Current gates | 5 | 40.0% | 82.1% | −0.421 |

The 11-07 minute-0 capture shows why. The book opens as a 0.11/0.89 placeholder and is quoted at about 0.58/0.71 within 7 s. A naive 0.50 maker bid filled on the loser in 4 of 5 windows. At 0:45 the model is a coin flip (50%), while the ask demands 78%.

**As a taker trade, option 2 is ruled out by the data.** The only route left is the 11-07 walk-forward model: 52.6% out of sample, 62% when p ≥ 0.60, with a break-even ask of about 0.53–0.55. The capture has never shown an early ask that low.

**Upgraded design (read-only, no stake):**
1. Rebuild the walk-forward features at window open; the R5 data was purged.
2. Capture the 0–15 s book at 1 s resolution for 2 days.
3. Proceed to a live test only if an ask at or below 0.55 on the p ≥ 0.60 side appears in at least 1 window in 10. Otherwise close option 2.

## Option 3: other markets

| Market (snapshot 12:52 UTC) | Spread | Depth, 3 levels (bid/ask) |
|---|---|---|
| ETH 5m (current) | 0.135 | 226 / 700 |
| BTC 5m | 0.144 | 201 / 201 |
| ETH 15m | 0.029 | 166 / 250 |
| BTC 15m | 0.030 | 451 / 431 |
| ETH / BTC / SOL hourly (`-p`) | 0.060 / 0.032 / 0.058 | 26–668 |

- 15m and hourly books quote 4–5× tighter than 5m, so the taker hurdle drops from about half the 0.13 spread to about 0.015 above mid.
- Tight spreads do not fix a model that is less calibrated than the market. They only make a smaller real edge tradeable.
- This rests on one snapshot. It is a lead, not evidence.

**Upgraded design (read-only, no stake):**
1. Run the r19 runner in scan-only mode on ETH 15m and BTC 15m.
2. Scale the checkpoints to the window length: 2:15 / 5:00 / 7:45 of 15:00.
3. Feed the logs to the same `replay.py` and compare edge by price bucket against ETH 5m.
4. Before any hourly `-p` market, read `metadata` to confirm its price-to-beat and resolution source. They may differ from the 5m Chainlink open.

---

## Ranking and next round

| Rank | Option | Stake | What it decides |
|---|---|---|---|
| 1 | Option 3: read-only 15m capture | 0 | Whether tighter books leave any positive edge |
| 2 | Option 1: narrow best-bid maker test | ≤ 0.30 per fill | The fill-conditioned win rate, which no replay can measure |
| 3 | Option 2: read-only minute-0 capture | 0 | Whether a ≤ 0.55 early ask ever exists; ruled out as a taker trade |

**Standing proposal (PROVISIONAL, owner approval needed):** stop taker entries on the current model, because 6 of 7 positive edges were wrong. See lesson `limitless-positive-edge-anti-predictive-r14-r19-20261110`.

## Limits

- n is 53–65 reads in 22 windows. The 0.50–0.65 bucket (n = 19) has a wide uncertainty band of roughly ±0.2 on its win rate.
- Reads within a window are correlated, so the effective sample is closer to 22 windows than to 65 reads.
- r9–r11 and r13 have no logged settlement and are excluded.
