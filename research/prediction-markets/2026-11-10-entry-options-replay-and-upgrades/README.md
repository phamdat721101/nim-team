# 2026-11-10: Entry options replay and upgrades (Limitless ETH 5m)

Follow-up to live [round 19](../../../.nim/limitless-eth5m-live-r19-20261110/handoff.md). It tests the three entry options proposed after "why not hit trade?" against logged books and settlements, with no stake. It extends the [Nov 9 report](../2026-11-09-comprehensive-agent-learning-and-trading-report-sheet/README.md) and the agent prompt [`prompt/prediction-trade.md`](../../../prompt/prediction-trade.md).

**Source:** [`.nim/limitless-eth5m-options-replay-20261110/`](../../../.nim/limitless-eth5m-options-replay-20261110/), containing `replay.py`, `replay-result.json`, `buckets.txt` and `books-snapshot.txt`.

## Headline takeaways

1. The market is better calibrated than the model. A taker at the ask is −0.234 points below break-even, and 6 of 7 positive model edges settled wrong.
2. Option 1 (best-bid maker) has one replay pocket: model-side bids of 0.50–0.65, about +0.10 per share before adverse selection. It needs a paid test with a pre-registered stop.
3. Option 2 (early entry) is ruled out as a taker trade. Option 3 (15m and hourly books, 4–5× tighter spreads) is the cheapest read-only test.

## Four-state coverage

| State | Where |
|---|---|
| Context | r12 and r14–r19 logs; 01 § Context |
| Signals | Price-bucket replay, the 6-of-7 anti-predictive edge, the 7-market book snapshot |
| Impact | Taker entries should stop; the gates hurt makers; 15m is the next information-bearing test |
| Build-with-products | `replay.py` as a required pre-live replay gate for the flashloan-agent prediction lane (proposal); the 15m scan reuses the r19 runner |

## Files

| File | Content |
|---|---|
| [`00-tldr.md`](00-tldr.md) | Two-minute summary |
| [`01-three-option-replay-and-upgrades.md`](01-three-option-replay-and-upgrades.md) | Replay tables, the upgraded design for each option, ranking, limits |
| [`02-live-results-r20-maker-and-15m-scan.md`](02-live-results-r20-maker-and-15m-scan.md) | r20 maker test (−0.30, 16 s adverse fill) and the 15m read-only scan (spread 0.051, edge still negative) |

## Owner decisions

- 2026-11-10, approved ("All of the above"): stop taker entries (now an active owner rule), run the read-only 15m scan, run the r20 maker test, add the root README row. Results are in 02.
- Open: continue the maker test (1 fill, lost) or pause live stake; run a longer read-only 15m capture.

## Locked sentence

*"After 11 rounds without a fill, replaying the logged books shows the market already prices what the model knows, so the agent should stop chasing taker edge and spend its next round measuring tighter 15-minute books."*
