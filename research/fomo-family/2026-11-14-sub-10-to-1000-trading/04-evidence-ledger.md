# 04 — Evidence ledger and claim status

Checked 2026-11-14 (Asia/Ho_Chi_Minh). Official Fomo pages show relative update labels rather than exact publication timestamps in the viewed help articles. The dates below are **verification dates**, not asserted publication dates.

| Claim | Status | Evidence |
| --- | --- | --- |
| Fomo supports multichain spot trading | Documented | [Supported chains](https://help.fomo.family/en/articles/14436558-supported-chains), checked 2026-11-14 |
| Solana small-order fee differs by route; other chains add network fees | Documented | [Trading fees](https://help.fomo.family/en/articles/14436214-trading-fees-on-fomo), checked 2026-11-14 |
| Quote can differ from fill and thin liquidity affects price | Documented | [Why fills differ](https://help.fomo.family/en/articles/17832634-why-did-my-trade-fill-at-a-different-price-than-the-quote), checked 2026-11-14 |
| Most-network in-app minimum sell is 2 USDC; Ethereum 5 USDC | Documented | [Small balances](https://help.fomo.family/en/articles/15171789-what-happens-to-small-remaining-balances), checked 2026-11-14 |
| $9.99 needs 102.66× or 111.18× before extra friction | Model derived from documented fees | [Calculation](02-fee-adjusted-math.md); exact route and quote unknown until execution |
| A named Fomo trader turned under $10 into $1,000 | **Unverified** | No audited buy, sell and withdrawal sequence in reviewed official sources |
| Probability of achieving the target | **Unknown** | No complete cohort or audited distribution of small accounts was available in reviewed sources |
| Seven or eight consecutive 2× spot wins can cross $1,000 under the simplified fee model | **Provisional model** | [REA scenario capture](08-rea-scenario-capture.md); no market success rate established |
| Fomo Positions leaderboard measures sub-$10 success rate | **False** | [Positions leaderboard](https://help.fomo.family/en/articles/17983941-the-positions-leaderboard) contains only closed profitable trades and has an under-$1K investment bucket, not under-$10 |
| Fomo referral fees can generate income independent of own trades | Documented mechanism | [Referral guide](https://help.fomo.family/en/articles/15171268-how-referral-codes-and-fee-discounts-work) lists 25% of qualifying referred users' trading fees; actual eligibility and volume determine payout |
| Perps are an alternative route with different constraints | Documented mechanism, outcome unknown | [Perps order minimum](https://help.fomo.family/en/articles/15451898-placing-a-perps-trade), [fees and transfer minimum](https://help.fomo.family/en/articles/15453645-perps-trading-fees), [liquidation](https://help.fomo.family/en/articles/15453501-liquidation-on-perps) |
| Fomo has public, authorized automated trading for external agents | **Unverified / restricted** | [Terms](https://fomo.family/terms) restrict bots and automated account activity absent express authorization; no public agent API was established in this review |

The older [Solana/Fomo flashloan simulation](../../cross-product/2026-11-04-solo-builder-profit-without-capital/16-solana-fomo-flashloan-realtime-simulation.md) describes projected automated returns and a fixed creator royalty. Those are not verified Fomo account outcomes, and the current [creator reward documentation](https://help.fomo.family/en/articles/17832635-creator-rewards) describes a share of attributed trading fees, subject to conditions. Treat the old projection as a separate, unvalidated hypothesis.

**Evidence needed for a real case:** token and chain; transaction links for initial funding, each buy and sell, and final cash/withdrawal; exact amounts and timestamps; all Fomo, network and token fees; whether any additional deposits or transfers occurred; and a reproducible calculation of net return. A chart screenshot is insufficient.
