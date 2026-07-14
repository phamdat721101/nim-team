# Stellar Daily Research Prompt v4.7 — Patch (2026-07-12)

> **What changed vs v4.6 (Sat Jul 11)**: Sun Jul 12's in-cadence weekly catch-up surfaced two genuinely new external signals. (1) **XLM was added to the Bitwise 10 Crypto Index ETF (BITW)** in the Jul 9 rebalance (0.38% cap-weighted, replacing DOT + AVAX) — Stellar's first passive-index ETF inclusion, a rules-based institutional allocation distinct from discretionary spot-ETF flows, coinciding with the +303% post-Zipper volume surge. (2) **SWIFT's blockchain shared ledger went live Jul 9** (17 banks, 24/7 tokenized-deposit cross-border pilot); SWIFT-linked commentary explicitly named Stellar (with Ripple) as a competing network — a signal all three cadences missed for 3 days.
>
> v4.7 ships **NEW Rule #15** (Stellar passive-index / ETF-inclusion tracker) + **NEW Rule #16** (SWIFT / bank-consortium tokenized-deposit ledger cross-workspace tracker — mirrors XRPL Rule #34 + Flare Rule #23, all shipped Jul 12) + **2 NEW canonical surfaces**.
>
> **Adoption**: effective Mon Jul 14 first v4.7 in-cadence Mon primary. Applied immediately to this session's build synthesis.

## Summary of changes vs v4.6

| Action | Rule/Surface | Rationale |
|---|---|---|
| **ADD rule** | **Rule #15 NEW — Stellar passive-index / ETF-inclusion tracker.** Track XLM's inclusion in (and removal from) rules-based passive index products and ETFs — distinct from discretionary spot-ETF net flows. Baseline: **XLM added to the Bitwise 10 Crypto Index ETF (BITW) Jul 9 2026 at 0.38% cap-weighted allocation**, replacing DOT + AVAX (which fell below the fund's market-cap inclusion threshold); HYPE also added at 0.93%. Coincided with the +303% post-Zipper volume surge. **Cross-workspace divergence note**: XRPL had a Bitwise *spot-ETF outflow* Jul 8 while Stellar was *added to Bitwise's index ETF* Jul 9 — report the divergence, do not conflate index-membership (structural) with discretionary-flow (episodic). Escalation: escalate Critical IF XLM enters a *spot* XLM ETF (vs an index-basket product), OR IF its index weight materially increases in a subsequent rebalance. | XLM's first passive-index ETF inclusion is a structural institutional-product signal no prior Stellar session tracked; cryptobriefing + kucoin + ainvest ×3 + cryptonews.net + bitget cluster, Jul 9. |
| **ADD rule** | **Rule #16 NEW — SWIFT / bank-consortium tokenized-deposit ledger cross-workspace tracker.** Track permissioned, bank-owned settlement-orchestration ledgers moving tokenized bank deposits (SWIFT ledger anchor). SWIFT-linked commentary explicitly named Stellar (with Ripple) as a competing network. **Honest-framing discipline (mirrors XRPL Rule #34 + Rule #14)**: SWIFT's permissioned bank-deposit ledger competes primarily with stablecoins (Tether/Circle) and reframes — does NOT eliminate — Stellar's cross-border thesis. Category distinction: SWIFT moves tokenized *bank deposits* on a permissioned layer; Stellar does *public-chain settlement* + *retail cash-out (MoneyGram 500K)* + *humanitarian rails (UNDP)*. Report as competitive-context that bounds the cross-border TAM narrative; never "SWIFT kills XLM" nor dismissive. Escalation: escalate Critical IF a bank-consortium ledger integrates Stellar as a named settlement/liquidity leg (win), OR IF a MoneyGram/MGUSD-corridor bank publicly cites reduced use because of it (loss). | SWIFT ledger LIVE Jul 9 (swift.com + foreignpolicyjournal explicitly naming XLM); largest institutional cross-border entrant of the year, directly adjacent to Stellar's MoneyGram/MGUSD + DTCC theses. Mirrors XRPL Rule #34 + Flare Rule #23. |
| **ADD canonical** | [cryptobriefing — Bitwise drops DOT/AVAX, adds HYPE + XLM](https://cryptobriefing.com/bitwise-drops-altcoins-flagship-crypto-etf-hyperliquid/) | Rule #15 anchor. |
| **ADD canonical** | [swift.com — blockchain ledger press release Jul 9](https://www.swift.com/news-events/press-releases/swifts-blockchain-ledger-ready-use-17-banks-set-pioneer-tokenised-cross-border-payments-trusted-global-infrastructure) | Rule #16 anchor. |
| **ADD Q3-Q4 metric** | "XLM index/ETF membership" (baseline: Bitwise 10 BITW, 0.38% weight, Jul 9 2026). Track weight changes + any spot-XLM-ETF filings. | Rule #15 tracked metric. |
| **ADD Q3-Q4 metric** | "SWIFT bank-ledger cross-border status" (baseline: LIVE Jul 9, 17 banks, tokenized-deposit pilot). Track Stellar/MoneyGram-corridor relevance. | Rule #16 tracked metric. |

## v4.7 prompt (delta only — copy on top of v4.6)

### Step 2 web sweep — ADD 2 canonical surfaces

Add to v4.6 44-surface sweep:
- `https://cryptobriefing.com/bitwise-drops-altcoins-flagship-crypto-etf-hyperliquid/` (NEW — Bitwise 10 rebalance, XLM inclusion)
- `https://www.swift.com/news-events/press-releases/swifts-blockchain-ledger-ready-use-17-banks-set-pioneer-tokenised-cross-border-payments-trusted-global-infrastructure` (NEW — SWIFT ledger primary)

### ★ CALIBRATION RULES (v4.7 — now 16 rules)

Rules #1-#14 sustained from v4.6. Two new rules (#15, #16) added.

```
★ NEW v4.7 Rule #15 — Stellar passive-index / ETF-inclusion tracker

  Track XLM inclusion in / removal from rules-based passive index products + ETFs
  (distinct from discretionary spot-ETF net flows).
  Baseline: XLM added to Bitwise 10 Crypto Index ETF (BITW) Jul 9 2026, 0.38%
  cap-weighted, replacing DOT + AVAX (below market-cap inclusion threshold); HYPE
  added 0.93%. Coincided with +303% post-Zipper volume surge.
  Cross-workspace divergence: XRPL Bitwise spot-ETF OUTFLOW Jul 8 vs Stellar index-ETF
  INCLUSION Jul 9 — report the divergence; don't conflate structural index-membership
  with episodic discretionary flow.
  Escalation: Critical IF XLM enters a SPOT XLM ETF OR its index weight materially
  increases in a subsequent rebalance.

★ NEW v4.7 Rule #16 — SWIFT / bank-consortium tokenized-deposit ledger tracker
  (cross-workspace; mirrors XRPL Rule #34 + Flare Rule #23)

  Track permissioned, bank-owned settlement-orchestration ledgers moving TOKENIZED
  BANK DEPOSITS. Anchor: SWIFT's blockchain shared ledger (LIVE Jul 9 2026; 17 banks;
  24/7 tokenized-deposit cross-border pilot; SWIFT commentary explicitly named XLM as
  a competing network).
  HONEST-FRAMING DISCIPLINE (mirrors XRPL Rule #34 + Rule #14):
    - SWIFT competes primarily with stablecoins (Tether/Circle); reframes — does NOT
      eliminate — Stellar's cross-border thesis
    - Category distinction: SWIFT moves tokenized BANK DEPOSITS on a permissioned layer;
      Stellar does public-chain settlement + retail cash-out (MoneyGram 500K) +
      humanitarian rails (UNDP)
    - Report as competitive-context that BOUNDS the cross-border TAM narrative;
      never "SWIFT kills XLM" nor dismissive
  Escalation: Critical IF a bank-consortium ledger integrates Stellar as a named
  settlement/liquidity leg (win) OR a MoneyGram/MGUSD-corridor bank cites reduced use (loss).
```

## v4.7 effectiveness retro tests (Mon Jul 14 first in-cadence run)

Test 1: Did the DTCC Jul 13 event coverage correctly EXCLUDE Stellar (Rule #11 held)?
Test 2: Was every RWA figure labeled with source + methodology (Rule #14)?
Test 3: Did Rule #15 catch any index-weight change or spot-XLM-ETF filing?
Test 4: Did Rule #16 apply the honest-framing discipline to any new SWIFT-ledger coverage?
Test 5: Did Rule #13 UNDP weekly Monday fire?

## Adoption + workspace ledger

- **Workspace 31st prompt patch overall** (today: XRPL v4.11 + Flare v3.14 + Stellar v4.7); **11th Stellar patch overall** (v1 → v4.7)
- **Stellar surface count**: 46 (was 44 in v4.6; +2 NEW today)
- **Stellar rules count**: 16 (was 14 in v4.6; +2 new: #15, #16)
- **Effective**: Mon Jul 14 in-cadence Mon primary run (first v4.7)

## Cross-references

- Previous prompt version: [`./PROMPT-UPGRADE-2026-07-11.md`](./PROMPT-UPGRADE-2026-07-11.md)
- Session that authored v4.7: [`./2026-07-12-stellar-briefing.md`](./2026-07-12-stellar-briefing.md)
- Build brainstorm: [`./01-2026-07-12-build-with-all-products.md`](./01-2026-07-12-build-with-all-products.md)
- Cross-workspace: today's XRPL session (Rule #34) + Flare session (Rule #23) added the mirrored SWIFT-ledger trackers — all three cadences encoded the same bank-ledger signal the same day.
