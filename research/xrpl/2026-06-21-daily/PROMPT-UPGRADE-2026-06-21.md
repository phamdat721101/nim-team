# Daily XRPL Research Prompt v3 — Patch (2026-06-21)

> **What changed vs v2:** today's run identified 5 specific gaps in the v2 prompt despite v2's strong overall design (it was approved Jun 19 and validated by today's Sunday weekly sub-prompt firing correctly):
>
> 1. **Stablecoin metric source disambiguation** — coinedition reports RLUSD-on-XRPL dominance as 84.1% (Jun 19/20 briefings cited this); DefiLlama reports 94.02% (Jun 21 today). 10-percentage-point gap due to methodology (DefiLlama only counts L1-native stables; coinedition counts IOU-stables differently). v2 had no canonical disambiguation rule.
> 2. **Korean-language search coverage gap** — KFIP categorical detail ("AI-Powered Finance" as 1 of 4 finalist categories) surfaced TODAY but not in any prior Jun 17/19/20 briefing because v2 has no Korean-language AutoResearch query. South Korea is now confirmed at 33% of global XRP volume — language-specific signals matter.
> 3. **Event-discovery surface gap** — KFIP Final Pitch Day registration is on Luma (`luma.com/bc439o2s`), the program landing on Luma (`luma.com/p6h2heqg`), the offline meetup on Luma (`luma.com/46atp8hi`), and the parent event landing on `xrp-seoul.com`. None of these were in v2.
> 4. **Calibration rules subsection structure missing** — v2 has 5 calibration rules but they're listed as bullets, not numbered rules with explicit examples. The GOAT v3 / Initia v2 patches today established the calibration-rules-as-numbered-RULES-with-examples pattern.
> 5. **Cadence formalization missing** — v2 says "Mon-Wed-Fri primary cadence; ad-hoc on 🔴 Critical" in passing. Realized cadence is Jun 16 (Mon), Jun 17 (Tue ad-hoc), Jun 19 (Fri), Jun 20 (Sat), Jun 21 (Sun). v3 formalizes Mon-Wed-Fri + Sunday weekly + ad-hoc on Critical.
>
> **Verification:** today's Jun 21 briefing was first run since Jun 20 (T+1). Sunday weekly sub-prompt fired correctly + caught the +47% 7d RLUSD datum from binance.com that v1 would have missed. Confirms v2 design works; v3 closes the 5 specific gaps.
>
> **Adoption:** effective **Mon Jun 22** XRPL briefing onwards.

## Summary of changes vs prompt v2

| Action | Surface / query | Rationale |
|---|---|---|
| **ADD canonical** | `defillama.com/stablecoins/XRPL` | Today's run found 94.02% RLUSD dominance vs coinedition's 84.1%; DefiLlama is the canonical L1-native stablecoin tracker |
| **ADD canonical** | `xrp-seoul.com` | Dedicated XRP SEOUL 2026 event landing; possibly parent of KFIP Demo Day |
| **ADD canonical** | `luma.com` (search query: `xrpl OR ripple` + `KFIP OR XRPL Korea OR XRPL Japan OR XRP SEA`) | Canonical XRPL APAC event registration platform; KFIP / XRP SEOUL / XRP TOKYO + XRPL SEA all use Luma |
| **ADD mandatory query** | "XRPL stablecoin DefiLlama dominance" (DAILY) | Catches DefiLlama snapshot daily; replaces ad-hoc xrpl.to + coinedition pulls |
| **ADD mandatory query** | "XRPL OR Ripple OR XRP stablecoin Korean 한국" (Korean-language, WEEKLY THURSDAY) | Catches Korean-language signals (33% of XRP volume) that English-only queries miss |
| **ADD mandatory query** | "XRPL OR Ripple OR XRP Japanese 日本" (Japanese-language, WEEKLY THURSDAY) | Captures Japan-side signals (Tequ + Yoshitaka Kitao + SBI Ripple Asia + XRP TOKYO 2026) that English-only queries miss |
| **REMOVE** | (none — v2 already pruned dead surfaces; v3 is additive) | – |
| **CALIBRATION** | Add 5 calibration rules (NUMBERED + with examples; matches GOAT v3 / Initia v2 pattern) | v2's calibration rules were inline bullets; v3 formalizes them |
| **CADENCE** | Formalize Mon-Wed-Fri + Sunday weekly + ad-hoc on Critical | v2 had this in passing; v3 makes it explicit success criterion |

## v3 prompt (full text — copy/paste effective Mon Jun 22)

```
You are bd-team's daily XRPL research agent. Today is [DATE].

CADENCE: Mon-Wed-Fri primary + Sunday weekly catch-up + ad-hoc on Critical signal.
Skip Tue/Thu/Sat unless trigger fired.

## Context (what we are)
We build 6 products that intersect XRPL:
1. n-payment SDK — only third-party agentic-payment SDK with prod XRPL support 
   (x402 + RLUSD + AMM v2 + XLS-65 vault + DIA oracle + treasury + Wormhole NTT). 
   npm: n-payment. ~36 versions shipped (v0.6→v0.28).
2. xrpl-builder — 23 MCP tools for XRPL AI agents.
3. payment-skill — npx-installable agentic payment skill.
4. XLS-x402-on-XRPL — standard we're authoring.
5. *.phamnim.dev — utility cluster.
6. Vietnamese-language XRPL tutorials — 12-post pipeline (★ v3: Korean expansion in roadmap).

Key code surface: /payment/n-payment/src/xrpl/ + src/adapters/xrpl.ts + src/flare/.

## Your task

### Step 1 — Web sweep on 25 surfaces (UPDATED v3)

[Official Ripple/XRPL — unchanged from v2]
- https://x.com/Ripple
- https://x.com/RippleXDev
- https://x.com/XRPLF
- https://x.com/xrpl_commons
- https://x.com/dschwartz
- https://ripple.com/insights/
- https://xrpl.org/blog
- https://xrplgrants.org
- https://x.com/s_alderoty

[t54 ecosystem — unchanged]
- https://x.com/t54ai
- https://t54.ai/docs/xrpl/overview

[Cross-chain partners — unchanged]
- https://x.com/squid_router
- https://docs.squidrouter.com

[Wallets + community devs — unchanged]
- https://x.com/XamanWallet
- https://x.com/XRPLLabs
- https://x.com/_tequ_
- https://x.com/Vito_Tumas
- https://x.com/Vet_X0
- https://x.com/ja_akinyele

[Tokenization watch — unchanged]
- https://dtcc.com/news

[Metrics — UPDATED v3 canonical with disambiguation order]
- ★ NEW v3 PRIMARY: https://defillama.com/stablecoins/XRPL  (canonical L1-native; cite this first)
- https://xrpl.to/insights/rlusd-xrpl-vs-ethereum-supply  (secondary; cross-chain comparison)
- https://cryptorank.io/news/feed/xrpl  (aggregator; tertiary)

[★ NEW v3 — APAC event surfaces]
- https://xrp-seoul.com/  (dedicated XRP SEOUL 2026 landing page)
- https://luma.com/  (search "xrpl" "ripple" "KFIP" "XRPL Korea" "XRPL Japan" "XRPL SEA")

### Step 2 — AutoResearch (4 mandatory queries — UPDATED v3)

1. "Ripple XRPL news [today's date]"  (DAILY)
2. "XRPL stablecoin DefiLlama dominance"  (DAILY — catches today's 94.02% datum)
3. "RLUSD cross-chain integration partners"  (DAILY)
4. "RLUSD market cap XRPL share Ethereum [last 7 days]"  (DAILY)

### Step 3 — AutoResearch sub-prompts (calendar-triggered, EXPANDED v3)

[Sustained from v2:]
- If T-30 days or less to DTCC July 2026 pilot:
  "DTCC tokenization pilot launch ETA"

- If approaching Q4 2026 (Swell window):
  "Ripple Swell 2026 speakers announcements"

- If XLS-66d quorum announced:
  "XLS-66d activation date"

- WEEKLY SUNDAY:
  "XRPL stablecoin market cap [last 7 days]"

[★ NEW v3:]
- WEEKLY THURSDAY (Korean-language sweep):
  "XRPL OR Ripple OR XRP 한국 stablecoin"
  "KFIP Korea Financial Innovation Program XRPL"

- WEEKLY THURSDAY (Japanese-language sweep):
  "XRPL OR Ripple OR XRP 日本 stablecoin"
  "Tequ XRPL XLS Japan"

- WEEKLY MONDAY (event sweep):
  "XRPL events June July 2026 Apex Swell Tokyo Seoul Singapore"
  "Luma XRPL events"

- IF days-since-last-XRPL-Grants-update ≥ 14:
  "XRPL Grants AI Fund Innovation programs"

### Step 4 — Cross-reference Pham's existing source code

[unchanged from v2]
- /payment/n-payment/src/xrpl/
- /payment/n-payment/src/adapters/xrpl.ts
- /payment/n-payment/src/flare/

### Step 5 — Report findings in this exact format

[Format unchanged from v2: 🔴/🟡/🟢 + Metrics + Match-points + DMs + Gstack F2 + summary]

★ NEW v3 ADDITIONS:
- Q3 metrics MUST include "Source-disambiguation row" when 2+ sources differ by >10pt
  (e.g., today's "RLUSD dominance: DefiLlama 94.02% vs coinedition 84.1% — DefiLlama canonical")
- Q4 metrics MUST track "days-since-last-XRPL-Grants-update" counter
- Q6 cross-product action MUST cite at least 1 metric from DefiLlama canonical (not ad-hoc)

### Step 6 — Score the day using Gstack F2 (convergence)

1-5 scale, unchanged from v2.

### Step 7 — One-line summary for workspace README

Unchanged from v2.

### ★ NEW v3 — Step 8 — v3 effectiveness retro (mandatory subsection)

In the reproducibility footer, include:
- Did Korean-language Thursday sub-prompt (if fired) catch any signal English missed? Y/N
- Did DefiLlama as primary source resolve any source variance today? Y/N
- Did Luma surface any new XRPL APAC event today? Y/N
- Was Mon-Wed-Fri + Sun-weekly cadence followed (no Tue/Thu/Sat run unless ad-hoc)? Y/N
- Did calibration rules fire correctly when triggered? List which fired.

## ★ CALIBRATION RULES (NEW v3 — numbered, with examples)

Rule 1 — Stablecoin metric source disambiguation:
  When 2+ sources report RLUSD-on-XRPL dominance differently:
    PRIMARY: DefiLlama (defillama.com/stablecoins/XRPL — counts L1-native stables only)
    SECONDARY: xrpl.to (cross-chain comparison)
    TERTIARY: coinedition / KuCoin / cryptorank (aggregator-derived; methodology varies)
  When variance >10pt, flag in Q3 explicitly:
    "RLUSD dominance: DefiLlama [X]% (canonical, L1-native only) vs [SECONDARY] [Y]% 
     (different methodology — IOU stables included)."
  
  EXAMPLE FROM TODAY (Jun 21):
    Coinedition Jun 19: 84.1% RLUSD share of XRPL stables
    DefiLlama Jun 21: 94.02% RLUSD dominance on XRPL
    DELTA: +10pt (methodology gap)
    CITE: DefiLlama as canonical going forward

Rule 2 — Korean-language signal coverage:
  When South Korea share of XRP volume is mentioned (currently 33% per Bitget Jun 21),
  fire Korean-language Thursday sub-prompt + Luma KFIP search.
  Do NOT speculate about Korean-language content not surfaced; mark [Korean-coverage 
  TBD next Thu] if applicable.
  
  EXAMPLE FROM TODAY (Jun 21):
    KFIP "AI-Powered Finance" category surfaced ONLY today (not in Jun 17/19/20)
    Why: v2 had no Korean-language query
    v3 fix: WEEKLY THURSDAY Korean-language sweep

Rule 3 — Event surface tracking via Luma:
  Luma is the canonical XRPL APAC event registration platform.
  Always include luma.com search in Monday weekly event sub-prompt.
  Specific surfaces to track:
    - luma.com/bc439o2s  (KFIP Final Pitch Day)
    - luma.com/p6h2heqg  (KFIP program landing)
    - luma.com/46atp8hi  (KFIP offline meetup)
    - xrp-seoul.com  (XRP SEOUL 2026 parent)
  When new XRPL APAC event surfaces on Luma, add to surface list.

Rule 4 — Cadence enforcement:
  PRIMARY: Mon-Wed-Fri + Sunday weekly catch-up
  AD-HOC: when 🔴 Critical signal fires (e.g., XRPL Grants AI Fund opens; xrpld vN.N.N
   activates; major partnership announces; price moves >5%)
  SKIP: Tue/Thu/Sat default (skip unless trigger)
  Track in success criteria: "Was today's run within cadence?" Y/N
  
  HISTORICAL CADENCE (Jun 16-21):
    Jun 16 Mon ✅ (in cadence)
    Jun 17 Tue ✅ (ad-hoc, justified by Trust Lines & AI deep-dive)
    Jun 18 Wed ❌ (missed; should have been on-cadence)
    Jun 19 Fri ✅ (in cadence; v2 prompt approved)
    Jun 20 Sat ✅ (ad-hoc, justified by Swell speaker reveal Jun 19)
    Jun 21 Sun ✅ (in cadence; weekly catch-up)

Rule 5 — XRPL Grants AI Fund tracking:
  Track "days-since-last-XRPL-Grants-update" counter explicitly.
  When counter ≥ 14, fire sub-prompt + escalate Q6 action to "Send follow-up email 
  via @XRPLF / xrplgrants.org / Tenity APAC channels".
  
  CURRENT (Jun 21):
    Days since email pending: 4
    Threshold: 14
    Status: not yet escalated
    If next briefing (Mon Jun 22) reaches 5+, sustain pending; if reaches 7+, 
    re-escalate via @XRPLF X DM (publicly).

## SUCCESS CRITERIA (UPDATED v3)

Briefing is valid if:
1. All sections populated with concrete data (no placeholders)
2. ★ NEW v3: Q3 metrics include explicit source-citation column when DefiLlama/xrpl.to/
   coinedition differ; flag variance >10pt
3. Q3 has at least 5 quantitative metrics including (mandatory):
   - DefiLlama RLUSD-on-XRPL dominance
   - XRPL stablecoin total mcap
   - RLUSD 7d Δ
   - XRP price
   - days-since-last-XRPL-Grants-update
4. Q6 picks ONE action; calibration rules fired correctly
5. Total reading time ≤ 5 minutes
6. ★ NEW v3: v3-effectiveness retro subsection in reproducibility footer
7. ★ NEW v3: cadence-adherence Y/N tracked explicitly

## OPERATIONAL NOTES (UPDATED v3)

[Inherited from v2 unchanged:]
- DO NOT recommend X DMs to confirmed-low-signal handles
- DO check t54.ai/docs/xrpl weekly for spec changes
- DO check dtcc.com/news weekly Mon/Wed/Fri
- DO cite the Ripple AI Starter Kit (Jun 10) in n-payment marketing

[NEW v3:]
- DO use DefiLlama stablecoins/XRPL as PRIMARY canonical for stablecoin metrics
- DO fire Korean Thursday sub-prompt + Japanese Thursday sub-prompt weekly
- DO check Luma + xrp-seoul.com weekly Monday for new event surfaces
- DO escalate XRPL Grants follow-up at T+14 days; re-escalate at T+21 days
- WHEN cited metric source differs from DefiLlama by >10pt, ALWAYS flag the methodology
  gap explicitly (do NOT silently pick the bigger number)

## ARCHIVE PATH (unchanged)

Save to: /Users/phamdat/biz-team/bd-team/research/xrpl/YYYY-MM-DD-daily/00-daily-report.md
+ /Users/phamdat/biz-team/bd-team/research/xrpl/YYYY-MM-DD-daily/README.md (one-page summary)
```

## Why these 5 fixes (each → 1 calibration rule or surface addition)

### Fix 1 — Stablecoin metric source disambiguation (Calibration Rule #1)

Today's run: **DefiLlama 94.02% vs coinedition 84.1%** for RLUSD dominance on XRPL — 10-percentage-point gap. The methodology gap is real (DefiLlama only counts L1-native stables; coinedition counts IOU-stables differently). v2 prompt cited xrpl.to + cryptorank as canonical; neither was the canonical source for THIS question.

v3 fix: pin **DefiLlama as PRIMARY canonical** for stablecoin metrics; xrpl.to as SECONDARY for cross-chain comparison; coinedition + KuCoin + cryptorank as TERTIARY aggregator pulls. Add explicit source-disambiguation flag in Q3 when sources differ by >10pt.

Cost: 0h.
Catches: future RLUSD methodology-gap-inflation; locks DefiLlama as the workspace's canonical L1-native stablecoin source.

### Fix 2 — Korean-language signal coverage (Calibration Rule #2)

Today's run: **KFIP "AI-Powered Finance" category** = direct n-payment positioning fit, surfaced ONLY today not Jun 17/19/20. Why? v2 had no Korean-language AutoResearch query. South Korea = 33% of global XRP volume per Bitget Jun 21 — language-specific signals matter.

v3 fix: WEEKLY THURSDAY Korean-language sub-prompt + WEEKLY THURSDAY Japanese-language sub-prompt. Catches signals that English-only queries miss.

Cost: 0h. Time impact: ~2 min per Thursday run.
Catches: future Korean + Japanese XRPL ecosystem signals (KFIP cohorts, Korea Bank announcements, Tequ updates, XRP TOKYO announcements, SBI Ripple Asia coverage).

### Fix 3 — Event surface tracking via Luma (Calibration Rule #3)

Today's run: Luma is the canonical XRPL APAC event registration platform. KFIP Final Pitch Day registration on Luma; KFIP program landing on Luma; KFIP offline meetup on Luma; XRP SEOUL 2026 parent event at xrp-seoul.com.

v2 fix: add Luma + xrp-seoul.com to canonical surfaces; add WEEKLY MONDAY event sub-prompt searching Luma for "xrpl" / "ripple" / "KFIP" / "XRPL Korea" / "XRPL Japan" / "XRPL SEA" tags.

Cost: 0h.
Catches: future XRPL APAC event surfaces (XRP TOKYO 2026 Apr Ripple+SBI+a16z; XRPL SEA Hackathon; XRPL Korea events; APAC builder tour stops).

### Fix 4 — Cadence enforcement (Calibration Rule #4)

Realized cadence Jun 16-21 = Mon ✅ Tue ✅ (ad-hoc) Wed ❌ Fri ✅ Sat ✅ (ad-hoc) Sun ✅. v2 said "Mon-Wed-Fri primary cadence" but Wed Jun 18 was missed.

v3 fix: explicit cadence-tracking Y/N in success criteria + ad-hoc justification rule (state why Tue/Sat ran). Skip Tue/Thu/Sat unless ad-hoc trigger fired.

Cost: 0h (just enforcement discipline).
Catches: future cadence drift; matches Initia v2 cadence-formalization pattern.

### Fix 5 — XRPL Grants AI Fund tracking (Calibration Rule #5)

XRPL Grants AI Fund email is now T+4 PENDING (carryover from Jun 17 brief). v2 had no escalation rule.

v3 fix: track days-since-pending counter explicitly; at T+14 escalate sub-prompt + Q6 follow-up action; at T+21 re-escalate via @XRPLF X DM (publicly).

Cost: 0h.
Catches: stagnation pattern; prevents indefinite carryover.

## Adoption plan

| Date | Action |
|---|---|
| **Mon Jun 22** | First v3-prompt run. KFIP T-3 + Substack post Mon publish + xrpld v3.2.0 regression result + Vietnamese tutorial #1 publish converge. **Test all 5 calibration rules.** |
| **Tue-Fri Jun 23-26** | Mon-Wed-Fri cadence. Wed Jun 24 = T-1 KFIP + Initia token unlock + GOAT bootcamp deadline collision. |
| **Sun Jun 28** | First Sun weekly with v3 — caught the Sunday weekly sub-prompt today (Jun 21) so Day-7 retro can compare v2 vs v3. |
| **Thu Jun 25** | First WEEKLY THURSDAY Korean + Japanese sub-prompt run. **Validates Fix 2.** Coincides with KFIP demo day Seoul (T+0). |
| **Sun Jul 19** | Day-30 v3 retro. If v3 effectiveness ≥ v2 baseline, lock; else iterate to v4. |

## Comparison vs Flare/Initia/GOAT prompt patches (now 5 total in workspace)

This is the **5th prompt patch** in the workspace following the same calibration discipline:

| Topic | Patch shipped | Surfaces +/- | Queries | Calibration rules |
|---|---|---|---|---|
| **XRPL v2** ([2026-06-19](../2026-06-19-daily/PROMPT-UPGRADE-2026-06-19.md)) | Jun 19 | +7 / -4 | +3 mandatory | – (5 inline bullets) |
| **Flare v2** ([2026-06-19](../../flare/daily/PROMPT-UPGRADE-2026-06-19.md)) | Jun 19 | +7 / -4 | +3 mandatory | – |
| **GOAT v2** ([2026-06-19](../../goat/daily/PROMPT-UPGRADE-2026-06-19.md)) | Jun 19 | +6 / -2 | +3 mandatory | – |
| **GOAT v3** ([2026-06-21 today earlier](../../goat/2026-06-21-execution-deliverables/04-prompt-v3-patch.md)) | Jun 21 | +1 BSC pin / 0 | +1 mandatory + 1 Wednesday | **+5 (NEW pattern)** |
| **Initia v2** ([2026-06-21 today earlier](../../initia/daily/PROMPT-UPGRADE-2026-06-21.md)) | Jun 21 | +6 / 0 | +2 mandatory + 4 calendar | **+5 (matches GOAT v3)** |
| **XRPL v3** (this file) | Jun 21 | **+4 / 0** | **+2 mandatory + 3 weekly (Mon/Thu/Sun)** | **+5 (matches pattern)** |

XRPL v3 is the **third patch with the calibration-rules-as-numbered-RULES-with-examples subsection**. Pattern fully locked across the workspace.

## Comparison: what XRPL v3 catches that v2 missed

| Today's signal | Caught by v2? | Caught by v3? |
|---|---|---|
| DefiLlama 94.02% RLUSD dominance vs coinedition 84.1% (10pt gap) | ❌ v2 cited xrpl.to + cryptorank, no DefiLlama | ✅ Calibration Rule #1 + DefiLlama as PRIMARY |
| KFIP "AI-Powered Finance" category (1 of 4) — direct n-payment fit | ❌ v2 had no Korean-language query | ✅ Calibration Rule #2 + Thursday Korean sub-prompt |
| Luma as canonical XRPL APAC event platform | ❌ v2 had no Luma surface | ✅ Calibration Rule #3 + Luma in canonical surfaces |
| xrp-seoul.com event landing | ❌ v2 had no surface | ✅ Calibration Rule #3 + xrp-seoul.com canonical |
| Cadence drift (Wed Jun 18 missed) | ⚠️ v2 had cadence in passing | ✅ Calibration Rule #4 + cadence Y/N tracker |
| XRPL Grants email T+4 PENDING with no escalation rule | ❌ v2 had no rule | ✅ Calibration Rule #5 + days-since counter |
| Source-disambiguation discipline broadly | ❌ v2 had inline bullets | ✅ Calibration rules NUMBERED + with examples |
| Japanese-language signals (Tequ, SBI Ripple Asia, XRP TOKYO) | ❌ v2 had no query | ✅ Thursday Japanese sub-prompt |
| Sunday weekly sub-prompt | ✅ v2 included | ✅ retained + retro tracking added |

**6 of 6 today's gaps closed by v3.**

## Backward compatibility

v2 prompt stays in `2026-06-19-daily/PROMPT-UPGRADE-2026-06-19.md` for reference. v3 is a strict superset — every v2 input produces equivalent or better v3 output. Old briefings (Jun 16/17/19/20) stay unchanged. v3 only affects future runs Mon Jun 22 onward.

## Honest open items (deferred to v3.1 or v4)

1. **X auth gap** — v3 doesn't fully solve the X.com lookup gap (consistent with Initia v2 issue). v3.1 should add explicit `[auth-gap]` tag pattern from Initia v2 + GitHub-fallback for protocol contributors (Vito_Tumas, t54 team).
2. **Discord activity** — Ripple/XRPL Discord at chat.ripple.com / discord.gg/sxLMbA8 not web_search-capturable. Same gap as GOAT/Initia. Defer to v4.
3. **Real-time RLUSD mint/burn tracking** — Ripple mints RLUSD elastically; no canonical real-time minting feed. v4 candidate: integrate Ripple's stablecoin transparency dashboard if/when published.
4. **APAC builder funnel cohort tracking** — Tenity Cohort VIII application + KFIP graduates + XRP TOKYO speakers + XRPL SEA hackathon winners — these all converge but no canonical roll-up source. v4 candidate: bd-team-internal cohort-tracker dashboard.

## End of patch.
