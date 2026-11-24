# 2026-11-11: Price-action pattern statistics (Steven Dux method) for ETH 5m Up/Down

Follow-up to the [21-round post-mortem](../2026-11-10-entry-options-replay-and-upgrades/README.md). Trading is stopped by owner decision. This is offline analysis of 30 days of Binance 1m data plus the 82 logged live reads.

## Headline takeaways

1. **Volatility-scaled distance (z) is the real driver.** At 2:00 the win rate climbs from 63% (z < 0.5) to 95% (z ≥ 2). The fixed 1.0 USD zone ignored σ and time left.
2. **Three grade-A price-action setups survive out of sample**, all near the open. TREND+ORB+NO_WICK at 2:00 wins 70.3% vs a 63.3% baseline (n 182, CI 63–77%, max losing streak 4), with a max price of 0.60.
3. **The market prices the pattern.** The live mid is within 4 pts of the historical fair value, the spread is 0.14, the A setups were offered at 0.78–0.97 (above their 0.60 limit), and every cheap ask came from weak (wick-against) price action.
4. **Upgrade v3 is proposed, provisional:** z-gate, minute-close checkpoints, a pattern journal, cell-based q, and grade-A-only entries at the max price, plus a per-setup kill switch.

## Four-state coverage

| State | Where |
|---|---|
| Context | 21-round post-mortem; R21 decision steps |
| Signals | 30-day stats book; live mid-vs-fair test |
| Impact | Taker edge stays at about 0; the maker at the max price is the only testable path |
| Build-with-products | The stats book becomes calibration data for the probability feed PRD (`hypermove/2026-11-10-probability-feed-x402-prd`) |

## Files

| File | Content |
|---|---|
| [`01-dux-stats-book-and-decision-upgrade.md`](01-dux-stats-book-and-decision-upgrade.md) | z table, grade-A setups, expectancy, live check, upgrade v3, limits |
| [`02-improving-q.md`](02-improving-q.md) | Brier of formula q vs cell q vs market mid; calibration; fade-the-overpriced-leader hypothesis |

## Locked sentence

*"Price action does carry an edge, about seven points near the open in a trending, wickless window, but the Limitless book already charges for it, so the pattern tells you what fair value is, not where the free money is."*
