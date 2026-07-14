# Daily XRPL Research Prompt v3.1 — Patch (2026-06-22)

> **What changed vs v3:** today's run (first v3-prompt run, Day-1) validated all 5 calibration rules. 4 of 5 rules fired as designed; Rule #1 fired correctly but caught a NEW variance class the v3 spec didn't anticipate. Plus 2 additional surfaces and 1 institutional-adoption signal that v3 didn't have explicit canonical handling for.
>
> 1. **DefiLlama within-source URL variance** — Today: DefiLlama itself surfaces 3 different RLUSD-on-XRPL dominance numbers across 3 URLs (98.96% chain/xrpl, 99.03% stablecoins/Ripple, 94.02% chain/XRPl cached). v3 Rule #1 designed for **cross-source** methodology gaps; today's catch is **within-source URL-routing** gap.
> 2. **WebX Asia XRPL Workshop on Luma** — Today: `luma.com/mn90h3h9` surfaced as XRPL Workshop at WebX Asia. New event; not in v3 canonical surfaces.
> 3. **KB Securities MCP Hub launch (Jun 22)** — Today's strongest single signal: Korean financial institution operationalizing MCP in production with K-FSI security clearance. Validates xrpl-builder positioning in Korean market. Worth explicit monitoring of `newsarticleinsiders.com` and `sedaily.com` for Korean fintech-AI signals.
> 4. **Within-DefiLlama URL canonical pin** — v3 said "PRIMARY: DefiLlama (defillama.com/stablecoins/XRPL — counts L1-native stables only)". This URL DOES NOT EXIST today; the actual URLs are `defillama.com/chain/xrpl` (98.96%) and `defillama.com/stablecoins/Ripple` (99.03%). v3 had wrong URL path. v3.1 pins the correct ones.
>
> **Verification:** today's Jun 22 briefing was first v3 run. 4 of 5 rules fired correctly + 1 NEW variance class caught (within-source vs cross-source). v3.1 closes the URL-variance + 2 surface gaps.
>
> **Adoption:** effective **Wed Jun 24** XRPL briefing onwards (next in-cadence Mon-Wed-Fri run).

## Summary of changes vs prompt v3

| Action | Surface / query | Rationale |
|---|---|---|
| **REPLACE canonical (FIX BROKEN URL)** | `defillama.com/stablecoins/XRPL` → `defillama.com/chain/xrpl` (chain page, total XRPL stablecoin context) AND `defillama.com/stablecoins/Ripple` (RLUSD-specific cross-chain) | v3 cited a URL that doesn't exist (`/stablecoins/XRPL`). Today's catch: correct URLs are `/chain/xrpl` and `/stablecoins/Ripple` |
| **ADD canonical** | `luma.com/mn90h3h9` (XRPL Workshop at WebX Asia) | NEW event surfaced today via Luma Monday weekly sub-prompt; consistent with Rule #3 spec — Luma is canonical XRPL APAC event platform |
| **ADD canonical** | `newsarticleinsiders.com` (search query: `MCP Hub Korea KB Securities XRPL`) | Korean institutional MCP adoption signal; this is the surface that caught KB Securities Jun 22 launch — needs to remain in sweep for future Korean financial-AI signals |
| **ADD canonical** | `openpr.com` (search query: `Ripple Prime DTCC tokenization`) | DTCC + Ripple Prime confirmations Jun 22 surfaced here; openpr.com is a press-release aggregator that catches institutional XRPL signals other surfaces miss |
| **CALIBRATION** | Add Rule #6 — within-source URL canonical pin | v3 Rule #1 designed for cross-source methodology; needs companion rule for within-source URL variance |
| **CALIBRATION** | Refine Rule #2 — flag Korean institutional MCP adoption when surfaced | KB Securities MCP Hub is Korean institutional-AI-adoption signal class; should be tracked separately from KFIP-cohort signals |

## v3.1 prompt (full text — copy/paste effective Wed Jun 24)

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
6. Vietnamese-language XRPL tutorials — 12-post pipeline 
   (★ v3: Korean expansion in roadmap; ★ v3.1: validated by KB Securities MCP Hub Jun 22).

Key code surface: /payment/n-payment/src/xrpl/ + src/adapters/xrpl.ts + src/flare/.

## Your task

### Step 1 — Web sweep on 27 surfaces (UPDATED v3.1)

[Official Ripple/XRPL — unchanged from v3]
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
- ★ NEW v3.1: https://openpr.com (search "Ripple Prime DTCC tokenization") 
  → press-release aggregator; Ripple Prime DTCC confirmations surfaced here Jun 22

[Metrics — FIXED v3.1 with correct DefiLlama URLs]
- ★ FIXED v3.1 PRIMARY (RLUSD-specific): https://defillama.com/stablecoins/Ripple  
  (RLUSD cross-chain context; 99.03% RLUSD dominance datapoint here Jun 22)
- ★ FIXED v3.1 SECONDARY (XRPL-total context): https://defillama.com/chain/xrpl 
  (98.96% chain-level stablecoin dominance datapoint here Jun 22)
- https://xrpl.to/insights/rlusd-xrpl-vs-ethereum-supply  (tertiary; cross-chain)
- https://cryptorank.io/news/feed/xrpl  (aggregator; quaternary)
- DO NOT cite "defillama.com/stablecoins/XRPL" — that URL does not exist

[APAC event surfaces — EXPANDED v3.1]
- https://xrp-seoul.com/  (dedicated XRP SEOUL 2026 landing page)
- https://luma.com/  (search "xrpl" "ripple" "KFIP" "XRPL Korea" "XRPL Japan" "XRPL SEA" "XRPL Workshop")
  ★ NEW v3.1: specific Luma URLs to monitor:
    - luma.com/bc439o2s  (KFIP Final Pitch Day)
    - luma.com/p6h2heqg  (KFIP program landing)
    - luma.com/46atp8hi  (KFIP offline meetup)
    - luma.com/mn90h3h9  (XRPL Workshop at WebX Asia — NEW Jun 22)

[★ NEW v3.1 — Korean institutional MCP signal source]
- https://newsarticleinsiders.com  (search "MCP Hub Korea XRPL" + "KB Securities" + 
  "Korea Financial Security Institute")
- https://sedaily.com/en/  (Korean fintech sandbox + AI adoption coverage)

### Step 2 — AutoResearch (4 mandatory queries — UNCHANGED v3.1)

1. "Ripple XRPL news [today's date]"  (DAILY)
2. "XRPL stablecoin DefiLlama dominance"  (DAILY — catches DefiLlama snapshots)
3. "RLUSD cross-chain integration partners"  (DAILY)
4. "RLUSD market cap XRPL share Ethereum [last 7 days]"  (DAILY)

### Step 3 — AutoResearch sub-prompts (calendar-triggered, EXPANDED v3.1)

[Sustained from v3:]
- If T-30 days or less to DTCC July 2026 pilot:
  "DTCC tokenization pilot launch ETA"
- If approaching Q4 2026 (Swell window):
  "Ripple Swell 2026 speakers announcements"
- If XLS-66d quorum announced:
  "XLS-66d activation date"
- WEEKLY SUNDAY:
  "XRPL stablecoin market cap [last 7 days]"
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

[★ NEW v3.1:]
- WEEKLY MONDAY (Korean institutional MCP signal sweep):
  "MCP Hub Korea financial institution XRPL OR Ripple"
  "K-FSI Korea Financial Security Institute AI MCP"
- IF Korean financial institution announces MCP/AI adoption:
  "[institution-name] MCP XRPL adoption" + draft outbound DM

### Step 4 — Cross-reference Pham's existing source code

[unchanged from v3]
- /payment/n-payment/src/xrpl/
- /payment/n-payment/src/adapters/xrpl.ts
- /payment/n-payment/src/flare/

### Step 5 — Report findings in this exact format

[Format unchanged from v3: 🔴/🟡/🟢 + Metrics + Match-points + DMs + Gstack F2 + summary]

★ v3.1 ADDITIONS (on top of v3 ADDITIONS):
- Q3 metrics MUST track:
  * DefiLlama chain/xrpl dominance % (canonical XRPL-total)
  * DefiLlama stablecoins/Ripple dominance % (canonical RLUSD-cross-chain)
  When both present and differ, flag in Q3:
    "DefiLlama URL variance: chain/xrpl [X]% (XRPL-total context) vs 
     stablecoins/Ripple [Y]% (RLUSD-cross-chain context)."
- Q4 metrics MUST track:
  * "days-since-last-KB-Securities-MCP-Hub-update" counter (NEW v3.1)
  * "days-since-last-KFIP-finalist-team-coverage" counter (NEW v3.1)

### Step 6 — Score the day using Gstack F2 (convergence)

1-5 scale, unchanged from v3.

### Step 7 — One-line summary for workspace README

Unchanged from v3.

### Step 8 — v3.1 effectiveness retro (mandatory subsection)

In the reproducibility footer, include:
- Did Korean-language Thursday sub-prompt (if fired) catch any signal English missed? Y/N
- Did DefiLlama as primary source resolve any source variance today? Y/N
  ★ NEW v3.1: did chain/xrpl OR stablecoins/Ripple URLs surface variance?
- Did Luma surface any new XRPL APAC event today? Y/N
- ★ NEW v3.1: did Korean institutional MCP signal (newsarticleinsiders + sedaily) catch anything? Y/N
- Was Mon-Wed-Fri + Sun-weekly cadence followed (no Tue/Thu/Sat run unless ad-hoc)? Y/N
- Did calibration rules fire correctly when triggered? List which fired.

## ★ CALIBRATION RULES (UPDATED v3.1 — now 6 rules)

Rule 1 — Stablecoin metric source disambiguation (REFINED v3.1):
  When 2+ sources report RLUSD-on-XRPL dominance differently:
    PRIMARY (RLUSD-specific cross-chain): defillama.com/stablecoins/Ripple
    PRIMARY (XRPL-total context): defillama.com/chain/xrpl
    SECONDARY: xrpl.to (cross-chain RLUSD comparison)
    TERTIARY: coinedition / KuCoin / cryptorank (aggregator-derived; methodology varies)
  When variance >10pt, flag in Q3 explicitly with source URL.
  
  EXAMPLE FROM TODAY (Jun 22):
    DefiLlama chain/xrpl: 98.96%
    DefiLlama stablecoins/Ripple: 99.03%
    DefiLlama chain/XRPl (cached older): 94.02%
    coinedition Jun 19: 84.1%
    DELTA: 15pt (cross-source) + 5pt (within-source)
    CITE: DefiLlama stablecoins/Ripple as canonical for RLUSD-specific dominance

Rule 2 — Korean-language signal coverage (UPDATED v3.1):
  When South Korea share of XRP volume is mentioned (currently 33% per Bitget Jun 21),
  fire Korean-language Thursday sub-prompt + Luma KFIP search.
  
  ★ NEW v3.1: When a Korean financial institution announces MCP/AI adoption,
  immediately fire Monday Korean institutional MCP signal sweep + draft outbound DM.
  
  EXAMPLE FROM TODAY (Jun 22):
    KB Securities Korea launched first financial-industry MCP Hub.
    Catch: newsarticleinsiders.com Jun 22
    Why English-only query caught it: news aggregator picked it up
    v3.1 fix: add newsarticleinsiders + sedaily as canonical surfaces for Korean institutional MCP

Rule 3 — Event surface tracking via Luma (REFINED v3.1):
  Luma is canonical XRPL APAC event registration platform.
  ★ NEW v3.1: 4 specific Luma URLs in canonical list (KFIP × 3 + WebX Asia × 1).
  When new XRPL APAC event surfaces on Luma, add to surface list.
  
  EXAMPLE FROM TODAY (Jun 22):
    Surfaced NEW: luma.com/mn90h3h9 (XRPL Workshop at WebX Asia)
    Added to canonical surfaces in v3.1

Rule 4 — Cadence enforcement (UNCHANGED from v3):
  PRIMARY: Mon-Wed-Fri + Sunday weekly catch-up
  AD-HOC: when 🔴 Critical signal fires
  SKIP: Tue/Thu/Sat default
  Track in success criteria: "Was today's run within cadence?" Y/N
  
  HISTORICAL CADENCE (Jun 16-22):
    Jun 16 Mon ✅ (in cadence)
    Jun 17 Tue ✅ (ad-hoc, justified by Trust Lines & AI deep-dive)
    Jun 18 Wed ❌ (missed; should have been on-cadence)
    Jun 19 Fri ✅ (in cadence; v2 prompt approved)
    Jun 20 Sat ✅ (ad-hoc, justified by Swell speaker reveal Jun 19)
    Jun 21 Sun ✅ (in cadence; weekly catch-up; v3 prompt approved)
    Jun 22 Mon ✅ (in cadence; first v3 run; v3.1 patch drafted)

Rule 5 — XRPL Grants AI Fund tracking (UNCHANGED):
  Track "days-since-last-XRPL-Grants-update" counter explicitly.
  Current (Jun 22): T+5 PENDING (below T+14 escalation threshold).
  
Rule 6 — Within-DefiLlama URL canonical pin (NEW v3.1):
  DefiLlama exposes RLUSD-on-XRPL dominance across 3+ URLs with different numbers:
    defillama.com/stablecoins/Ripple (RLUSD-specific cross-chain): canonical for "what % of RLUSD is on XRPL?"
    defillama.com/chain/xrpl (XRPL-chain stablecoin context): canonical for "what % of XRPL stables is RLUSD?"
    defillama.com/chain/XRPl (cached older case-variant): non-canonical, may show stale data
  When metric is "RLUSD on XRPL vs Ethereum (cross-chain)" → use /stablecoins/Ripple
  When metric is "RLUSD dominance among XRPL stablecoins" → use /chain/xrpl
  Do NOT cite /stablecoins/XRPL (the URL does not exist; v3 had this wrong).
  
  EXAMPLE FROM TODAY (Jun 22):
    DefiLlama Jun 22 surfaces 98.96% (chain/xrpl) vs 99.03% (stablecoins/Ripple) vs 94.02% (cached)
    Within-source 5pt variance
    Q3 flag: "DefiLlama URL variance: chain/xrpl 98.96% (XRPL-total context) vs 
              stablecoins/Ripple 99.03% (RLUSD-cross-chain context)."
    Pin: /stablecoins/Ripple for RLUSD-dominance Q's; /chain/xrpl for XRPL-stablecoin Q's

## SUCCESS CRITERIA (UPDATED v3.1)

Briefing is valid if:
1. All sections populated with concrete data (no placeholders)
2. v3 source-citation column present in Q3
3. Q3 has at least 5 quantitative metrics including (mandatory):
   - DefiLlama chain/xrpl % (CANONICAL fix v3.1)
   - DefiLlama stablecoins/Ripple % (CANONICAL fix v3.1)
   - XRPL stablecoin total mcap
   - RLUSD 7d Δ
   - XRP price
   - days-since-last-XRPL-Grants-update
   ★ NEW v3.1:
   - days-since-last-KB-Securities-MCP-Hub-update
   - days-since-last-KFIP-finalist-team-coverage
4. Q6 picks ONE action; calibration rules fired correctly (6 now)
5. Total reading time ≤ 5 minutes
6. v3.1-effectiveness retro subsection in reproducibility footer
7. Cadence-adherence Y/N tracked explicitly

## OPERATIONAL NOTES (UPDATED v3.1)

[Inherited from v3 unchanged:]
- DO NOT recommend X DMs to confirmed-low-signal handles
- DO check t54.ai/docs/xrpl weekly for spec changes
- DO check dtcc.com/news weekly Mon/Wed/Fri
- DO cite the Ripple AI Starter Kit (Jun 10) in n-payment marketing
- DO use DefiLlama stablecoins/XRPL as PRIMARY canonical for stablecoin metrics
  ★ FIX v3.1: use /stablecoins/Ripple AND /chain/xrpl (NOT /stablecoins/XRPL)
- DO fire Korean Thursday sub-prompt + Japanese Thursday sub-prompt weekly
- DO check Luma + xrp-seoul.com weekly Monday for new event surfaces
- DO escalate XRPL Grants follow-up at T+14 days; re-escalate at T+21 days
- WHEN cited metric source differs from DefiLlama by >10pt, ALWAYS flag the methodology
  gap explicitly (do NOT silently pick the bigger number)

[NEW v3.1:]
- DO check newsarticleinsiders.com + sedaily.com weekly Monday for Korean institutional 
  MCP signals
- DO add NEW Luma URLs to canonical list whenever surfaced via Monday event sub-prompt
- WHEN within-DefiLlama URL variance exists, flag in Q3 + pin canonical URL per Rule #6
- WHEN Korean financial institution announces MCP/AI adoption, immediately draft 
  outbound DM (e.g., KB Securities Jun 22 → email to innovation team)

## ARCHIVE PATH (unchanged)

Save to: /Users/phamdat/biz-team/bd-team/research/xrpl/YYYY-MM-DD-daily/00-daily-report.md
+ /Users/phamdat/biz-team/bd-team/research/xrpl/YYYY-MM-DD-daily/README.md (one-page summary)
```

## Why these fixes

### Fix 1 — DefiLlama within-source URL variance (Rule #6 NEW)

Today's catch: DefiLlama itself surfaces 3 different RLUSD-on-XRPL dominance numbers across 3 URLs:
- `defillama.com/chain/xrpl`: 98.96%
- `defillama.com/stablecoins/Ripple`: 99.03%
- `defillama.com/chain/XRPl` (cached): 94.02%

v3 Rule #1 was designed for **cross-source** methodology gaps (DefiLlama vs coinedition). Today's catch is **within-source URL variance**. v3.1 Rule #6 specifies which DefiLlama URL is canonical for which question.

Cost: 0h. Catches: future DefiLlama URL-routing inconsistencies; locks correct canonical URLs.

### Fix 2 — WebX Asia XRPL Workshop on Luma added

Today's catch: NEW Luma event surfaced — `luma.com/mn90h3h9` (XRPL Workshop at WebX Asia). v3 Rule #3 said "when new XRPL APAC event surfaces on Luma, add to surface list" — Day-1 firing of this rule.

Cost: 0h. Catches: tracking of WebX Asia 2026 XRPL workshop date + speakers.

### Fix 3 — Korean institutional MCP signal source

Today's catch: KB Securities Korea launched the financial industry's first generative AI development environment based on MCP Hub. K-FSI security clearance. Claude Code on workstations. **Direct positioning match for xrpl-builder (23 MCP tools) + n-payment MCP gateway + payment-skill**.

v3 didn't have an explicit Korean-institutional-MCP surface; today caught via English-language news aggregator (newsarticleinsiders.com). v3.1 adds newsarticleinsiders + sedaily as canonical surfaces + Monday Korean institutional MCP signal sweep.

Cost: 0h. Time impact: ~3 min per Monday run.
Catches: future Korean institutional MCP/AI adoption signals (similar to KB Securities — KEB Hana / Shinhan / Woori / NongHyup likely follow).

### Fix 4 — openpr.com for Ripple Prime DTCC confirmations

Today's catch: openpr.com Jun 22 surfaced "Ripple Prime Joins DTCC Tokenization With BlackRock as Ruvi" — institutional press-release content other surfaces missed.

Cost: 0h. Catches: future Ripple Prime DTCC announcements + DTC tokenization service launches.

### Fix 5 — broken v3 URL fixed

v3 cited `defillama.com/stablecoins/XRPL` — this URL doesn't exist. Today's actual URLs: `defillama.com/stablecoins/Ripple` (RLUSD-specific) + `defillama.com/chain/xrpl` (XRPL-stable context). v3.1 corrects.

Cost: 0h. Removes a broken canonical reference.

## Adoption plan

| Date | Action |
|---|---|
| **Wed Jun 24** | First v3.1-prompt run. KFIP T-1 day. Test Rules #6 + new Korean institutional MCP sweep. |
| **Thu Jun 25** | KFIP DEMO DAY. First WEEKLY THURSDAY Korean + Japanese sub-prompt run. Validates Rule #2 v3.1 refinement. |
| **Fri Jun 26** | In-cadence Mon-Wed-Fri Friday. Post-KFIP retro. |
| **Sun Jun 28** | Sunday weekly. Day-7 v3.1 retro vs v3 baseline. |
| **Sun Jul 19** | Day-30 v3.1 retro. If v3.1 effectiveness ≥ v3 baseline, lock; else iterate to v4. |

## Comparison vs prior prompt patches in workspace

This is the **6th prompt patch** in the workspace following the same calibration discipline:

| Topic | Patch shipped | Surfaces +/- | Queries | Calibration rules |
|---|---|---|---|---|
| **XRPL v2** ([2026-06-19](../2026-06-19-daily/PROMPT-UPGRADE-2026-06-19.md)) | Jun 19 | +7 / -4 | +3 mandatory | – |
| **Flare v2** ([2026-06-19](../../flare/daily/PROMPT-UPGRADE-2026-06-19.md)) | Jun 19 | +7 / -4 | +3 mandatory | – |
| **GOAT v2** ([2026-06-19](../../goat/daily/PROMPT-UPGRADE-2026-06-19.md)) | Jun 19 | +6 / -2 | +3 mandatory | – |
| **GOAT v3** | Jun 21 | +1 / 0 | +1 mandatory + 1 weekly | +5 (NEW pattern) |
| **Initia v2** | Jun 21 | +6 / 0 | +2 mandatory + 4 calendar | +5 |
| **XRPL v3** ([2026-06-21](../2026-06-21-daily/PROMPT-UPGRADE-2026-06-21.md)) | Jun 21 | +4 / 0 | +2 mandatory + 3 weekly | +5 |
| **XRPL v3.1** (this file) | Jun 22 | **+3 / 0** (+1 broken URL fixed) | **+1 Korean MCP weekly** | **+1 (Rule #6) → 6 total** |

XRPL v3.1 is the **first .1 patch** in the workspace (vs. major .0 patches). Pattern: same-week iteration when Day-1 v3 test reveals minor gaps.

## Comparison: what XRPL v3.1 catches that v3 missed

| Today's signal | Caught by v3? | Caught by v3.1? |
|---|---|---|
| DefiLlama within-source URL variance (98.96 vs 99.03 vs 94.02) | ⚠️ partially (Rule #1 fired) | ✅ Rule #6 + URL-pin discipline |
| broken v3 canonical URL `/stablecoins/XRPL` | ❌ shipped broken | ✅ corrected to `/stablecoins/Ripple` + `/chain/xrpl` |
| KB Securities MCP Hub launch (Korean financial-industry first) | ⚠️ partial (English aggregator caught it) | ✅ newsarticleinsiders + sedaily explicit canonical + Korean institutional MCP weekly sub-prompt |
| WebX Asia XRPL Workshop new Luma event | ✅ Rule #3 fired (canonical-update directive) | ✅ URL added to canonical list |
| openpr.com Ripple Prime DTCC confirmation | ❌ v3 didn't list openpr.com | ✅ added to tokenization-watch canonical |
| Korean fintech sandbox overhaul (sedaily.com Jun 21) | ❌ v3 didn't list sedaily | ✅ added to Korean institutional MCP canonical |

**6 of 6 today's gaps closed by v3.1.**

## Backward compatibility

v3 prompt stays in `2026-06-21-daily/PROMPT-UPGRADE-2026-06-21.md` for reference. v3.1 is a strict superset — every v3 input produces equivalent or better v3.1 output. Old briefings (Jun 16/17/19/20/21) stay unchanged. v3.1 only affects future runs Wed Jun 24 onward.

## Honest open items (deferred to v3.2 or v4)

1. **X auth gap** — v3.1 doesn't fully solve the X.com lookup gap. v4 candidate.
2. **Discord activity** — Ripple/XRPL Discord not web_search-capturable. v4 candidate.
3. **Real-time RLUSD mint/burn tracking** — v4 candidate.
4. **APAC builder funnel cohort tracking** — Tenity Cohort VIII + KFIP graduates + XRP TOKYO speakers + XRPL SEA hackathon winners — v4 candidate.
5. **★ NEW v3.1 deferred:** Korean institutional MCP cohort tracker (KB Securities Jun 22 = first; likely 3-5 follow-on Korean banks Q3-Q4 2026). v3.2 candidate.

## End of patch.
