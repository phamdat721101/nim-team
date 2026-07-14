# Stellar Daily Research Prompt v3 — Patch (2026-07-02)

> **What this is**: v3 patch on top of v2 baseline ([`PROMPT-UPGRADE-2026-07-01.md`](./PROMPT-UPGRADE-2026-07-01.md)). Ships same-day as v2 Day-1 retro from Thu Jul 2 briefing after **4 v2 gaps caught by AutoResearch**: (1) RWA baseline drift $1.52B → $3B (+97%); (2) Pi Network Protocol 27 vote name-collision with Stellar Protocol 27 vote (same day Jul 8); (3) USDPT-Solana vs MGUSD-Stellar cross-chain branded-remittance cohort context missed; (4) Franklin Templeton BENJI 5-year anniversary Apr 2026 published new BD channel.
>
> **Adoption**: Effective **Fri Jul 3** in-cadence run. Workspace-side this is the **17th prompt patch overall** (14 XRPL/Flare/GOAT/Stellar prior versions + 1 OpenX session-level + 1 Sakana v1 Jul 2 + 1 Stellar v3 today = 17).

## Δ from v2 (summary)

- **4 NEW canonical surfaces** (franklintempleton.com press-releases + coinpedia.org price-analysis + eco.com Stellar-specific guides + marketsmedia.com DTCC "transformational" tracker)
- **0 NEW mandatory daily queries** (v2's 7 preserved; refined via rule refinements below)
- **1 NEW calibration rule** (Rule #7 cross-chain branded-remittance-stablecoin cohort tracker)
- **2 refinements to existing rules** (Rule #1 add Pi Network exclusion; Rule #3 extend to cross-chain cohort context)
- **1 NEW Q3 metric baseline** (Rule #6a — RWA weekly refresh baseline; $3B end-June 2026 anchor)

Stellar surface count now **30** (up from 26 in v2; up from 18 in v1). Rule count now **7** (up from 6 in v2).

## The v3 patch content

### Δ 4 NEW canonical surfaces (added to v2's 26-surface list)

```
[NEW — added in v3]

- https://www.franklintempleton.com/press-releases/news-room/2026 (Franklin
  Templeton institutional press releases — BENJI 5-year anniversary published
  Apr 2026; direct BD channel for tokenization narrative; check monthly)
- https://coinpedia.org/price-analysis/ (Stellar-specific price-analysis feed
  — captures RWA milestone narrative faster than DefiLlama alone)
- https://eco.com/support/en/ (Stellar-specific product guides — best public
  source for MGUSD deep-dives, stablecoin comparisons, MoneyGram integration
  details)
- https://www.marketsmedia.com/tag/dtcc/ (DTCC "transformational" tokenization
  tracker; captures institutional-narrative escalation from private-consortium
  to public-embrace)

Adds Stellar surface count to 30 (from 26 v2 baseline).
```

### Δ Rule #1 refinement — Pi Network Protocol 27 name-collision exclusion

**v2 baseline (Rule #1):**
```
Stellar-name disambiguation:
  - Exclude: Stellar Cyber (cybersecurity company)
  - Exclude: Stellar Data Recovery (software)
  - Exclude: Stellar (astronomy)
```

**v3 refinement — add:**
```
[NEW — added in v3]
  - Exclude: Pi Network Protocol 27 (Pi Network has a separately-scheduled
    Protocol 27 mainnet vote also on Jul 8, 2026 per unofficial roadmap
    shared by X user @sundaypeter8110; NOT confirmed by Pi Core Team as of
    v3 ship date, but signal-noisy. Any "Protocol 27 vote Jul 8" reference
    must be disambiguated against Stellar Zipper Protocol 27 = official
    Stellar Foundation upgrade at stellar.org/blog/foundation-news/stellar-
    zipper-protocol-27-upgrade-guide.)

  WHEN searching Protocol 27 vote signals:
    1. Confirm sakana.ai/Stellar affiliation NOT Pi Network / Pi
    2. Confirm source domain is stellar.org OR ainvest / crypto.news /
       cryptobriefing WITHOUT "Pi Network" in title
    3. Confirm proposal reference is "Stellar Zipper" NOT "Pi Protocol N"
```

### Δ Rule #3 refinement — extend branded-stablecoin class to cross-chain cohort

**v2 baseline (Rule #3):**
```
Stellar carries 4 issuer-grade dollar/euro stablecoins as of Jun 2026:
  - USDC (Circle)
  - EURC (Circle)
  - YLDS (Figure)
  - MGUSD (Bridge for MoneyGram)

v2 refinement — extend to Confidential-variant class (post Jun 30 2026 launch)
```

**v3 refinement — extend further to CROSS-CHAIN branded-remittance cohort:**
```
[NEW — added in v3]

Cross-chain branded-remittance-stablecoin cohort emerging Q2 2026:

  Stellar-issued:
    - MGUSD (MoneyGram + Bridge/Stripe + M0 + Fireblocks, June 2 2026)

  Non-Stellar branded-remittance cohort peers (track for cross-chain context):
    - USDPT (Western Union + Anchorage Digital Bank + Fireblocks, Solana,
      May 4 2026) — 29 days BEFORE MGUSD; competitive positioning peer
    - Potential future entries (track quarterly):
      * Wise / Wise Payments (any launch signal)
      * Remitly (any launch signal)
      * Xoom / PayPal Xoom
      * WorldRemit
      * Ria Money Transfer
      * Xe.com
      * PayPal PYUSD-remittance-integration

  WHEN a new remittance-network stablecoin launches:
    → Escalate to Critical if issued on Stellar
    → Escalate to Important if issued on Solana / Base / Arbitrum with
       potential-Stellar-expansion-path
    → Escalate to Awareness if issued on any other chain
    → Cross-chain cohort narrative is n-payment competitive strength:
       "n-payment routes both Western Union USDPT and MoneyGram MGUSD"

  Extend Rule #3 confidential-variant to ALL branded-remittance stablecoins
  (not Stellar-exclusive): USDPT Confidential? MGUSD Confidential? Track
  both.
```

### Δ NEW Rule #7 — Cross-chain branded-remittance-stablecoin cohort tracker

**New standalone rule (v3):**
```
[NEW — added in v3]

Rule #7 — Cross-chain branded-remittance-stablecoin cohort tracker

Legacy-remittance-network stablecoin issuance became a Q2 2026 cohort trend
(USDPT + MGUSD, 29 days apart, different chains, similar architecture). Track:

  1. Confirm cohort members:
     - USDPT (Western Union / Solana / Anchorage Digital Bank / Fireblocks
       / May 4 2026)
     - MGUSD (MoneyGram / Stellar / Bridge-Stripe / M0 / Fireblocks / Jun 2
       2026)

  2. Track structural attributes per cohort member:
     - Chain (Stellar / Solana / other)
     - Issuer entity (Anchorage / Bridge / Circle / other)
     - Smart contract layer (M0 / Fireblocks Native / other)
     - Custody / settlement infrastructure (Fireblocks / Anchorage / other)
     - Launch date + geo scope + retail location count + digital tx %

  3. Monitor weekly-Sunday for new cohort additions from:
     - Wise / Wise Payments
     - Remitly
     - Xoom / PayPal Xoom
     - WorldRemit
     - Ria Money Transfer
     - Xe.com
     - PayPal PYUSD-remittance-integration expansion
     - Uzoo / Small Business remittance operators
     - Regional operators (Al-Fardan / Cebuana / etc.)

  4. Escalate to Critical when:
     - New Stellar-issued cohort member (adds to Stellar TAM)
     - Cross-chain cohort member from operator with >10M active customers
     - Any cohort member ships Confidential-variant contract

  5. n-payment competitive positioning locked:
     "n-payment is the only agentic SDK routing both USDPT (Solana) and
     MGUSD (Stellar) unified through single interface" — this is a Q3 2026
     competitive strength.

  Canonical surfaces for cohort tracking:
    - eco.com/support (best public product guides for both USDPT and MGUSD)
    - Anchorage Digital blog for USDPT updates
    - MoneyGram corporate press for MGUSD updates
    - Bridge (Stripe) product blog for smart contract layer updates
    - Fireblocks blog for custody/settlement infrastructure updates
    - M0 blog for MGUSD-specific mint/burn contract updates
```

### Δ NEW Rule #6a — RWA weekly metric refresh baseline

**Additional to v2's Rule #6 (Protocol upgrade cadence tracker):**
```
[NEW — added in v3]

Rule #6a — Stellar RWA weekly metric refresh

Stellar RWA market cap grew +97% Q1→Q2 2026 ($1.52B → $3B end-June). Track
weekly (weekly-Sunday sub-prompt) to catch further growth or contraction.

  Current baseline (v3 ship date):
    - Total RWA market cap: $3.0B end-June 2026
    - Spiko: $1B+ (largest single contributor)
    - Franklin Templeton BENJI: $654M (2nd largest; 5-year anniversary Apr 2026)
    - Ondo Finance USDY: $529M
    - VuMe Bond 2030: $500M

  Monitor weekly for:
    - Any single contributor +$100M / -$100M week-over-week
    - Any NEW contributor launching on Stellar (e.g. WisdomTree / Superstate /
      Backed / Prosperity / others)
    - Total RWA market cap crossing $4B / $5B / $10B thresholds
    - SDF publishing revised targets beyond EOY-2025 $3B ($5B EOY-2026? $10B
      EOY-2027?)

  Canonical surfaces for RWA weekly refresh:
    - cryptobriefing.com (best public RWA tracker for Stellar)
    - kucoin.com/news (fast newsfeed)
    - stellar.org/blog/ecosystem (SDF official quarterly reviews)
    - franklintempleton.com/press-releases (BENJI-specific)
    - spiko.io (or nearest Spiko product blog)
    - ondo.finance/blog (USDY-specific)

  Cross-check against DefiLlama tokenized-asset tracker:
    - defillama.com/protocols/RWA (baseline; some methodology differences vs
      Stellar-specific figures)
    - rwa.xyz (broader tokenization market; distinguishes "distributed" vs
      "represented" values)
```

## v3 success criteria (updated from v2's 12)

Add:
```
13. Rule #1 name-disambiguation catches Pi Network Protocol 27 collision
14. Rule #3 cross-chain cohort context applied to USDPT + MGUSD signals
15. Rule #6a RWA metric weekly refresh baseline $3B end-June baselined
16. Rule #7 (cross-chain branded-remittance-stablecoin cohort tracker) fires
    for new cohort members
17. 4 NEW canonical surfaces returned data on relevant queries
```

## Adoption plan

| Date | Action |
|---|---|
| **Thu Jul 2** | v3 patch shipped today alongside daily briefing |
| **Fri Jul 3** | First v3 in-cadence run; test Rule #1 refinement + Rule #7 fires cleanly |
| **Sun Jul 5** | First Sunday weekly with Rule #6a (RWA weekly refresh) + Rule #7 (branded-remittance cohort sweep); SCF #44 results window opens |
| **Wed Jul 8** | Protocol 27 mainnet vote day + T0 calendar-triggered fire (Rule #6) + first Rule #1 refinement test (Pi Network exclusion) + same-day retro if vote passes |
| **Wed Jul 15** | Post-vote retro; check Rule #6 + Rule #7 fired correctly |
| **Fri Aug 1** | T-0 to DTCC production testing (Rule #2 triggered) |
| **Thu Aug 14** | T-0 to Meridian early-bird deadline |
| **Sun Oct 26** | v3 Day-116 retro vs v2 baseline; iterate to v4

## Honest open items still deferred to v4

(all inherited from v2, none resolved yet)

1. **X auth gap** (sustained workspace-wide since v1)
2. **Soroban Discord / SDF Discord activity** not directly queryable
3. **MGUSD on-chain volume + Stellar transaction count** — need Dune query path
4. **Circle CCTP volume routed via Stellar** — need Dune query path
5. **Confidential Tokens deployment count** — need on-chain grep (SEP-41 confidential extension address search)
6. **Notarion.xyz attestation volume** — private product; direct partnership DM required
7. **Protocol 27 activation post-vote monitoring** — v3 sets Rule #6 T0/T+1 sub-prompt; need to actually validate
8. **NEW v4 candidate**: SCF #44 winners list — need direct communityfund.stellar.org/awards check when Rule #4 fires
9. **NEW v4 candidate**: USDPT-specific Anchorage Digital + Solana on-chain volume tracker

## Why v3 ships today

Day-1 retro of v2 caught **4 gaps within 24 hours of v2 ship**:

1. **RWA baseline drift** — v2 quoted $1.52B Q1 2026 as sustained; actual $3B end-June 2026 (+97%). This is a REAL v2 baseline drift, not a v2 miss. v3 Rule #6a locks weekly refresh.
2. **Pi Network Protocol 27 name-collision** — Rule #1 needed a Pi Network exclusion.
3. **USDPT + MGUSD cross-chain cohort** — v2 Rule #3 only covered Stellar-issued stablecoins; needed to extend to cohort context.
4. **Franklin Templeton BENJI 5-year anniversary** — Apr 2026 press release was a new named-BD channel v2 baseline didn't include.

The pattern: **Stellar's RWA and institutional-narrative ecosystem move faster than a weekly refresh alone can absorb.** Rule #6a (RWA weekly refresh) + Rule #7 (cross-chain remittance cohort) close both gaps.

## Comparison to prior baselines

Workspace-side, this is the **17th prompt patch overall** (14 XRPL/Flare/GOAT prior versions + 1 OpenX session-level + 1 Sakana v1 Jul 2 + 1 Stellar v3 today):

| Topic | Current version | Surfaces | Rules | Queries | Latest patch |
|---|---|---|---|---|---|
| XRPL | v3.9 (Jul 1) | 56 | 19 | 8+ | Jul 1 |
| Flare | v3.6 (Jul 1) | 38 | 15 | 5+ | Jul 1 |
| GOAT | v3.4 (Jul 1) | 37 | 11 | 5+ | Jul 1 |
| **Stellar** | **v3 (Jul 2)** | **30** | **7** | **7** | **Today** |
| Sakana | v1 (Jul 2) | 22 | 5 | 6 | Today |

Stellar v3 catches up to GOAT / Flare on rule-count (7 vs 11-15) but stays below XRPL. Expected to reach v4 in Q3 with Rule #8 (Meridian pre-conference tracker) + Rule #9 (DTCC production-testing partner tracker) once those signals mature.

## End of patch.
