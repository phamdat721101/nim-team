# Improving q: what makes a probability estimate profitable

Script: [`.nim/price-action-stats-20261111/qscore.py`](../../../.nim/price-action-stats-20261111/qscore.py). Sample: 80 live two-sided reads at 1:40 and 2:35, rounds 12–21, scored against venue settlement.

## Scores

| Estimate | Brier (lower = better) | Mean |
|---|---|---|
| Formula q (runner φ(z), capped) | 0.2016 | 0.684 |
| Cell q (stats-book win rate for the read's setup / minute / z) | 0.2004 | 0.689 |
| Market mid | 0.2094 | 0.679 |
| **50/50 blend of cell q and mid** | **0.1985** | — |
| Base rate | — | 0.675 |

The differences are small relative to n = 80 and not significant.

## Formula-q calibration

- 0.0–0.6 bucket: q 0.556 vs actual 0.500 (overconfident).
- 0.7–0.8 bucket: q 0.737 vs actual 0.684 (overconfident).
- 0.9+ bucket: q 0.937 vs actual 1.000 (the cap makes it underconfident).

## Expectancy by disagreement (cell q − mid), 1 share, fee 0.05·p(1−p)

| cell − mid | n | Buy model side at ask | Buy other side at 1 − bid | Other side won |
|---|---|---|---|---|
| < −0.10 | 19 | −0.296 | **+0.114** | 36.8% at an avg price of 0.246 |
| −0.10 to 0 | 24 | −0.027 | −0.133 | 16.7% |
| 0 to +0.10 | 15 | −0.119 | −0.184 | 33.3% |
| > +0.10 | 22 | −0.117 | −0.293 | 45.5% |

The fade bucket stays positive without its 2 best outcomes: +0.037. Found post hoc, so it is a **hypothesis**.

**Pre-registered read-only test before any stake:**
- **Rule:** buy the other side when cell q − mid < −0.10 at the 2:00 or 3:00 minute close.
- **Pass condition:** EV after fee ≥ +0.03 per share over at least 60 new reads, with Wilson-bound win rate ≥ average fade price + fee.

## Wick-against reads

26 reads. The leading side was priced 0.548 (mid) but won 46.2%. The market overpriced the leading side here too, consistent with the fade bucket.
