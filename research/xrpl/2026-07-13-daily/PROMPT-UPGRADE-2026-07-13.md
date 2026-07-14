# XRPL Daily Research Prompt v4.12 — Patch (2026-07-13)

> **What changed vs v4.11 (Sun Jul 12)**: Mon Jul 13's in-cadence primary landed on the **DTCC tokenization soft-launch** — the day's calendar trigger, amplified as "DTCC's $150T tokenization service *with Ripple*." Rule #32 handled the overclaim, but the session surfaced a genuine distinction the prompt should encode: separate the **false** inference ("DTCC settles on XRPL") from the **true** datapoint (a distinct four-party pilot — Ondo + JPMorgan Kinexys + Mastercard + Ripple — settled the first cross-bank tokenized-Treasury redemption, with Ripple a *named* party).
>
> v4.12 ships **Rule #32 refinement** (two-bucket DTCC/tokenization discipline) + **Rule #6 refresh** (RLUSD flippening now a 16-day sustained XRPL-lead hold; range 51.7-56.1% source-labeled) + **Rule #28 refresh** (fixCleanup3_2_0 source variance 40-54%; still stalled; v3.2.0 UNL 89%) + **2 NEW canonical surfaces**. No new rule (stays 34).
>
> **Adoption**: effective immediately. Next scheduled application: **Wed Jul 15** (DTCC soft-launch T+2 outcome + fixCleanup gap trend).

---

## Summary of changes vs v4.11

| Action | Item | Rationale |
|---|---|---|
| **REFINE rule** | **Rule #32 — DTCC / tokenization two-bucket discipline.** When any DTCC-tokenization or "Ripple + big-institution" headline appears, sort it into two buckets: **(a) FALSE — bound it**: "DTCC's $150T tokenization service settles on XRPL." DTCC tokenization runs on DTC's own infrastructure (Canton / Digital Asset named); Ripple Prime is one of 50+ working-group firms; XRPL's role is a WG seat, not the ledger. **(b) TRUE — report it**: Ripple is a named settlement party in specific tokenized-Treasury cross-bank redemption pilots — anchor instance is the Ondo + JPMorgan Kinexys + Mastercard + Ripple four-party pilot (thedefiant) that settled the first cross-border, cross-bank tokenized-Treasury redemption in near-real time outside banking hours. Never conflate the two: the soft-launch is not XRPL settlement; the four-party redemption IS a genuine Ripple-named institutional datapoint. | DTCC soft-launch Jul 13-14 amplified as "with Ripple" (ainvest); protos.com debunk stands; but the Ondo/Kinexys/Mastercard/Ripple redemption is real and separable. |
| **REFRESH rule** | **Rule #6 — RLUSD flippening now a 16-day sustained XRPL-lead hold.** RLUSD overtook Ethereum on XRPL Jun 26 and has held the lead 16 straight days (thestreet Jul 11). Share range **51.7% (ad-hoc-news, $810M/$756M) – 56.1% (thestreet, $863.2M/$676.1M of $1.539B)** — report source-labeled. XRPL +128% / ETH −22.8% over two months. Rule #19 sustained: flip is largely engineered (≈3/4 of burned RLUSD came off Ethereum); RLUSD contracting in absolute terms; story = migration to XRPL, not aggregate growth. | thestreet + ad-hoc-news + yahoo cluster; 16-day hold is a new durability datapoint. |
| **REFRESH rule** | **Rule #28 — fixCleanup3_2_0 source variance 40-54%; still stalled.** eciks.org cites 40%; crypto-economy Jul 12 cited ~54%. Report as a source-labeled range; the spread is source-date lag, not resolved activation. v3.2.0 UNL adoption sustained 89%. Axis A gap ~35-49pp. Still short of 80%/14-day. No escalation (gap < 60pp; node adoption > 40%). | eciks + crypto-economy + techtimes; range-label discipline. |
| **ADD canonical surface** | [thedefiant — DTCC sets July for live tokenized trades](https://thedefiant.io/newsletter/converge/dtcc-sets-july-for-live-tokenized-trades) (the Ondo/Kinexys/Mastercard/Ripple four-party redemption anchor) | Rule #32 bucket-(b) anchor. |
| **ADD canonical surface** | [ainvest — XRPL AI Hub narrative spark, not clean bullish trigger](https://www.ainvest.com/news/1m-ai-payments-1-xrp-xrpl-ai-hub-narrative-spark-clean-bullish-trigger-2607/) (usage-vs-price divergence framing) | Rule #15/#27 price-vs-usage framing anchor. |

---

## v4.12 prompt (delta only — full text mirrors v4.11 + refinements below)

```
## ★ CALIBRATION RULES (UPDATED v4.12 — 34 rules + 2 sub-rules; refinements to #32, #6, #28)

Rules #1-#34 sustained from v4.11 with refinements to #6, #28, #32.

★ v4.12 Rule #32 REFINE — DTCC / tokenization two-bucket discipline:
  For any DTCC-tokenization or "Ripple + big-institution settlement" headline, sort into:
    (a) FALSE — BOUND IT: "DTCC's $150T tokenization service settles on XRPL."
        DTCC runs its own DTC infra (Canton / Digital Asset). Ripple Prime = 1 of 50+
        working-group firms; XRPL's role = WG seat, NOT the settlement ledger.
        protos.com debunk stands.
    (b) TRUE — REPORT IT: Ripple is a NAMED settlement party in specific tokenized-Treasury
        cross-bank redemption pilots. Anchor: Ondo + JPMorgan Kinexys + Mastercard + Ripple
        four-party pilot (first cross-border cross-bank tokenized-Treasury redemption,
        near-real-time, outside banking hours). This is a genuine institutional-XRPL-adjacent
        datapoint — a valid warm-outreach + narrative anchor.
    NEVER conflate (a) and (b). The soft-launch is not XRPL settlement; the four-party
    redemption IS a real Ripple-named datapoint.

★ v4.12 Rule #6 REFRESH — RLUSD flippening = 16-day sustained XRPL-lead hold.
  Overtook ETH Jun 26; held 16 straight days. Share 51.7% (ad-hoc-news) – 56.1% (thestreet),
  source-labeled. XRPL +128% / ETH -22.8% over 2mo. Rule #19 holds (engineered via
  ETH-side burns; RLUSD contracting absolute; story = migration not growth).

★ v4.12 Rule #28 REFRESH — fixCleanup3_2_0 = 40-54% (source variance), still stalled.
  eciks 40% / crypto-economy 54%. v3.2.0 UNL 89%. Axis A gap ~35-49pp. Report range,
  source-labeled. No escalation.
```

## Success criteria (updated v4.12)

Briefing is valid if v4.11 criteria + the following:
1. ★ NEW v4.12: Rule #32 two-bucket DTCC discipline applied — soft-launch overclaim bounded AND the Ondo/Kinexys/Mastercard/Ripple four-party redemption reported as the separable true datapoint
2. ★ NEW v4.12: Rule #6 flippening reported as a 16-day hold with source-labeled 51.7-56.1% range
3. ★ NEW v4.12: Rule #28 fixCleanup reported as a source-labeled 40-54% range (not a single figure)
4. ★ NEW v4.12: 2 NEW canonical surfaces (thedefiant four-party redemption + ainvest usage-vs-price framing)
5. ★ Sustained from v4.11: Rule #34 SWIFT-ledger sweep + Rule #33 7-day rotation check + Rule #32 Ripple-Prime/DTCC (now day 5)

---

## What v4.12 does NOT change

- Rules #1-#5, #7-#27, #29-#31, #33-#34 unchanged in substance (only #6/#28 refreshed; #32 refined)
- Rule #34 SWIFT-ledger tracker unchanged — swept this session (no new development; thematic convergence with DTCC noted)
- Rule #33 needs-verification handling unchanged — ClawBank still single-source + unverifiable (day 3)

Total rule count: **34** (unchanged from v4.11; refinements only)

## Surface count after this session

- Canonical surfaces: **94** (up from 92 in v4.11; +2: thedefiant four-party redemption + ainvest usage-vs-price framing)
- Total rules: **34** (unchanged)

## Cross-references

- Previous prompt version: [`../2026-07-12-daily/PROMPT-UPGRADE-2026-07-12.md`](../2026-07-12-daily/PROMPT-UPGRADE-2026-07-12.md)
- Session that authored v4.12: [`./00-daily-report.md`](./00-daily-report.md)
- Build brainstorm: [`./01-build-with-all-products.md`](./01-build-with-all-products.md)
- Cross-workspace: today's Flare session (v3.15 — STP.13 rejection-based near-certain pass + Songbird canary imminent) + Stellar session (v4.8 — Protocol 27 live + XLM +6% + UNDP standing-capability) — all three ran the Mon Jul 13 in-cadence primary.
