# 00: TL;DR

- **Funnel (r2–r21):** 351 live minutes → 70 windows → 176 reads → 15 actions (8.5%) → 2 fills → **0 wins**. Settled −1.20 USDC, and the wallet went from 4.255 to 3.101.
- **Why it feels like luck:** the strategy had no proven edge before going live. Taker EV is −0.15 to −0.28 per USDC, and the book already prices the price-action pattern. So a "hit" is a negative-EV draw that happens to land.
- **The decisive finding is adverse selection.** Across 15 entry attempts, the 2 filled orders both lost, and the 13 unfilled ones would have won 10 times. Waiting longer only buys more of the bad fills.
- **The binding gate was wrong.** The fixed-USD near-open zone killed 48% of reads. The real driver is volatility-scaled z.
- **The process was the research instrument.** 25-minute supervised rounds, about 0.8 actions per round, and a new rule set almost every round (R1→R25) mean the sample can never add up to a confidence interval.
- **Fix:** run an always-on read-only recorder (about 816 windows a day). Search offline for **conditional-on-fill EV**. Go live only with a frozen strategy hash inside one owner-approved budget envelope, and fix the cancel and redeem ops first. If no hypothesis passes in about 7 days, stop live stake on this venue.
