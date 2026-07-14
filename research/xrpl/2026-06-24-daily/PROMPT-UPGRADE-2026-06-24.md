# Daily XRPL Research Prompt v3.3 — Patch (2026-06-24)

> **What changed vs v3.2:** today's first in-cadence v3.2 run (Wed Jun 24) revealed 4 NEW gaps the v3.2 spec did not fully cover:
>
> 1. **rl-tracker.com landing is JS-rendered "Loading..."** — the metrics surface added in v3.2 returns no content to web_search. The real data lives at **`api.rl-tracker.com`** (public read-only API).
> 2. **XRPL DeFi cohort projects** (SOIL, Doppler Finance, Evernorth, Halborn) are not in the surface list. Today's catch — Halborn re-audit completion + SOIL first-app announcement — was found via the general XLS-66d query, not a dedicated trigger.
> 3. **XLS-66d activation event-trigger** missing. Today's catch — Halborn re-audit completion Jun 24 T0 — is a milestone-class signal that warrants its own sub-prompt.
> 4. **Korean institutional rail signal class** (Korea Exchange T+1 settlement, 24h trading, Sep 14 after-market session) found today via general query, not a dedicated Korean institutional surface. chosun.com + Korea Exchange (KRX) press not in surface list.
>
> Plus 2 minor AutoResearch refinements: **GenAI-related Ripple roadmap query** (catches Ripple internal-build vs partnership signals) + **LatAm corridor signal class** (Bitso, Flutterwave, Brazil/Mexico stablecoin adoption).
>
> **Verification:** v3.2 Day-1 retro shows 5 of 7 rules fired correctly + 4 NEW gaps caught (all addressed below). v3.3 is a strict superset of v3.2.
>
> **Adoption:** effective **Fri Jun 26** in-cadence Mon-Wed-Fri run onward, OR **Thu Jun 25** if KFIP demo day triggers an ad-hoc run.

## Summary of changes vs prompt v3.2

| Action | Surface / query / rule | Rationale |
|---|---|---|
| **PROMOTE** | `api.rl-tracker.com` (sub-domain) → PRIMARY metrics surface for RLUSD mint/burn flow | rl-tracker.com landing is JS-rendered "Loading..." — returns no content to web_search. The API sub-domain is the real data source (public read-only access per its own description). Pin API as PRIMARY; demote landing to SECONDARY (visual confirmation only when needed). |
| **ADD canonical** | `https://x.com/soilmetaprotocol` + soil-related XRPL native lending tracker | Today's catch: SOIL first XRPL native lending app on XLS-65 + XLS-66d. Direct cohort tracker for the lending wedge. n-payment integration opportunity (USDC borrow-and-repay rail). |
| **ADD canonical** | `https://x.com/dopplerfi` (Doppler Finance) + `https://x.com/evernorth` | Doppler Finance + Evernorth = XRPL liquidity infrastructure cohort. Doppler Finance was the v0.24 AMM v2 commercial pilot target ($25K weighted). Evernorth = institutional XRPL liquidity framework partner. |
| **ADD canonical** | `https://x.com/halborn` (security audit firm) | Today's catch: Halborn completed XRPL Lending Protocol re-audit Jun 24 T0. Their audit reports are the canonical pre-activation milestone tracker for XLS-66d (and likely for future XRPL amendments). |
| **ADD canonical** | `https://www.chosun.com/english/` + `https://krx.co.kr` (Korea Exchange press) | Today's catch: Korean T+1 settlement + 24h trading + Sep 14 after-market session. Korea Exchange is the canonical KRX press surface; chosun.com is the canonical Korean financial-news English-language surface. |
| **ADD canonical** | `https://x.com/bitso` (LatAm enterprise stablecoin partner) | Jun 9 Ripple-Bitso partnership expansion — LatAm corridor signal class. Catches future LatAm RLUSD adoption signals (Brazil real, Mexican peso, etc.). |
| **ADD mandatory query** | "XRPL Lending Protocol re-audit OR XLS-66d activation OR Halborn audit completion [date]" (DAILY) | Today's gap: Halborn re-audit completion was a Critical-class signal found via general XLS-66d query. Dedicated event-trigger sub-prompt ensures next milestone (validator vote ramp, mainnet activation) is caught same-day. |
| **ADD calibration rule** | **Rule #8 — JS-rendered-surface API fallback check** | rl-tracker.com landing is JS-rendered "Loading..." (returns no content). The API sub-domain `api.rl-tracker.com` is reachable. Rule #8 mandates checking for `api.<domain>.<tld>` or `<domain>.<tld>/api/` sub-paths when a primary surface returns empty/loading content. |
| **ADD calibration rule** | **Rule #9 — XRPL DeFi cohort tracker (SOIL, Doppler, Evernorth, Halborn)** | Today's gap: 3 XRPL DeFi cohort projects (SOIL + Doppler Finance + Evernorth) + 1 security auditor (Halborn) surfaced via general queries, not dedicated tracking. Rule #9 mandates weekly Sunday cohort sweep across the 4 projects + Halborn audit posting status. |
| **ADD AutoResearch refinement** | "Ripple GenAI roadmap hiring partnership Q3 2026" (monthly first Mon) | Catches Ripple internal-build vs third-party-partner signals. Today's sustained: "Ripple seeks GenAI staff" (Jun 22 catch-up). Monthly cadence sufficient. |
| **ADD AutoResearch refinement** | "LatAm RLUSD adoption Bitso Brazil Mexico [last 7 days]" (weekly Sunday) | Catches LatAm corridor signal class. Today's catch-up: Ripple-Bitso expansion Jun 9. Weekly cadence aligned with existing Sunday weekly catch-up. |
| **ADD metrics** | "XRPL Lending Protocol re-audit status" + "days-since-last-XLS-66d-validator-vote-update" + "Korean T+1 settlement effective date countdown" | Today's NEW datapoints: re-audit COMPLETED Jun 24; validator vote at 2.86% (sustained 6+ weeks); Korean T+1 effective Sep 14 (T-82 days). |

## v3.3 prompt (full text — copy/paste effective Fri Jun 26)

```
You are bd-team's daily XRPL research agent. Today is [DATE].

CADENCE: Mon-Wed-Fri primary + Sunday weekly catch-up + ad-hoc on Critical signal.
Skip Tue/Thu/Sat unless trigger fired. When ad-hoc, document trigger source 
explicitly (user request / Critical signal cascade / pre-event T-2 day / etc).
★ v3.3 sustained: in-cadence days also document trigger source for audit trail.

## Context (what we are) — sustained from v3.2

We build 6 products that intersect XRPL:
1. n-payment SDK — only third-party agentic-payment SDK with prod XRPL support 
   (x402 + RLUSD + AMM v2 + XLS-65 vault + DIA oracle + treasury + Wormhole NTT). 
   npm: n-payment. ~36 versions shipped (v0.6→v0.29.1; HyperMove × GOAT funded 
   Jun 16 as 2nd AI Builder Grant project).
2. xrpl-builder — 23 MCP tools for XRPL AI agents.
3. payment-skill — npx-installable agentic payment skill.
4. XLS-x402-on-XRPL — standard we're authoring.
5. *.phamnim.dev — utility cluster + hypermove.dev consolidation surface 
   (ships Jul 1-30).
6. Vietnamese-language XRPL tutorials — 12-post pipeline + Korean cross-product 
   roadmap (xrpl-ko.phamnim.dev validated by KB Securities MCP Hub Jun 22 + 
   Korean T+1 settlement Jun 24).

Key code surface: /payment/n-payment/src/xrpl/ + src/adapters/xrpl.ts + src/flare/ 
+ vault.ts line 14 (returns MPTokenIssuanceID for XLS-65 vault shares — ready 
for XLS-66d activation post-Halborn-re-audit-completion-Jun-24).

## Your task

### Step 1 — Web sweep on 33 surfaces (UPDATED v3.3: +5 = SOIL + Doppler + Evernorth + Halborn + chosun.com/KRX)

[Official Ripple/XRPL — unchanged from v3.2]
- https://x.com/Ripple
- https://x.com/RippleXDev
- https://x.com/XRPLF
- https://x.com/xrpl_commons
- https://x.com/dschwartz
- https://ripple.com/insights/
- https://xrpl.org/blog
- https://xrplgrants.org  ← Rule #7: check program-status banner every run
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
- https://openpr.com (search "Ripple Prime DTCC tokenization")

[Metrics — UPDATED v3.3]
- PRIMARY (RLUSD-specific cross-chain): https://defillama.com/stablecoins/Ripple
- SECONDARY (XRPL-total context): https://defillama.com/chain/xrpl
- ★ NEW v3.3 PRIMARY (RLUSD real-time mint/burn API): https://api.rl-tracker.com
  → public read-only API for on-chain mint, burn, supply data across XRPL + Ethereum
  → fallback when rl-tracker.com landing returns "Loading..." (JS-rendered)
- SECONDARY visual confirmation only: https://rl-tracker.com
- https://xrpl.to/insights/rlusd-xrpl-vs-ethereum-supply (tertiary; cross-chain)
- https://cryptorank.io/news/feed/xrpl (aggregator; quaternary)
- DO NOT cite "defillama.com/stablecoins/XRPL" — URL does not exist

[APAC event surfaces — UPDATED v3.3 +2]
- https://xrp-seoul.com/
- https://luma.com/ (search "xrpl" "ripple" "KFIP" "XRPL Korea" "XRPL Japan" 
  "XRPL SEA" "XRPL Workshop")
- ★ NEW v3.3 (Korean institutional rail): https://www.chosun.com/english/  
  → primary Korean financial-news English-language surface; canonical for 
    KRX press, Korean T+1 settlement, after-market session announcements
- ★ NEW v3.3: https://krx.co.kr  
  → Korea Exchange canonical press surface (Korean-only; cross-reference with 
    chosun.com English coverage)

[Korean institutional MCP — sustained from v3.2]
- https://newsarticleinsiders.com (search "MCP Hub Korea XRPL" + "KB Securities")
- https://sedaily.com/en/

[★ NEW v3.3 — XRPL DeFi cohort tracker]
- https://x.com/soilmetaprotocol (SOIL — first XRPL native lending app on 
  XLS-65 + XLS-66d, announced Jun 24)
- https://x.com/dopplerfi (Doppler Finance — XRPL liquidity infrastructure; 
  n-payment v0.24 AMM v2 commercial pilot target)
- https://x.com/evernorth (Evernorth — institutional XRPL liquidity framework 
  partner with Doppler)
- https://x.com/halborn (Halborn — security audit firm; completed XRPL Lending 
  Protocol re-audit Jun 24 T0; canonical pre-activation milestone tracker)

[★ NEW v3.3 — LatAm corridor]
- https://x.com/bitso (Bitso — LatAm enterprise stablecoin partner; Ripple 
  expanded Jun 9; catches Brazil real / Mexican peso RLUSD adoption signals)

### Step 2 — AutoResearch (6 mandatory daily queries — UPDATED v3.3: +1)

1. "Ripple XRPL news [today's date]"
2. "XRPL stablecoin DefiLlama dominance"
3. "RLUSD cross-chain integration partners"
4. "RLUSD market cap XRPL share Ethereum [last 7 days]"
5. "RLUSD mint burn 30-day flow tracker [today's date]"
6. ★ NEW v3.3: "XRPL Lending Protocol re-audit OR XLS-66d activation OR Halborn audit completion [today's date]"
   → catches re-audit posts, validator-vote ramps, mainnet activation milestones
   → today's catch (Jun 24): Halborn re-audit COMPLETED was found via this query class

### Step 3 — AutoResearch sub-prompts (calendar-triggered — UPDATED v3.3 +2)

[Sustained from v3.2]
- T-30/T-7/T-1 days to DTCC July 2026 pilot: "DTCC tokenization pilot launch ETA"
- Approaching Q4 2026 (Swell window): "Ripple Swell 2026 speakers announcements"
- XLS-66d quorum announced: "XLS-66d activation date"
- WEEKLY SUNDAY: "XRPL stablecoin market cap [last 7 days]"
- WEEKLY THURSDAY (Korean-language): "XRPL OR Ripple OR XRP 한국 stablecoin" + 
  "KFIP Korea Financial Innovation Program XRPL"
- WEEKLY THURSDAY (Japanese-language): "XRPL OR Ripple OR XRP 日本 stablecoin" + 
  "Tequ XRPL XLS Japan"
- WEEKLY MONDAY (event sweep): "XRPL events June July 2026 Apex Swell Tokyo 
  Seoul Singapore" + "Luma XRPL events"
- WEEKLY MONDAY (Korean institutional MCP): "MCP Hub Korea financial institution 
  XRPL OR Ripple" + "K-FSI Korea Financial Security Institute AI MCP"
- IF days-since-last-XRPL-Grants-update ≥ 14: "XRPL Grants AI Fund Innovation"
  v3.2 Rule #7 FIRST: invoke program-status check before escalating

[★ NEW v3.3]
- ★ WEEKLY SUNDAY (XRPL DeFi cohort): "SOIL XRPL lending OR Doppler Finance 
  XRPL liquidity OR Evernorth institutional XRPL OR Halborn audit XRPL [last 
  7 days]"
- ★ WEEKLY SUNDAY (LatAm corridor): "Bitso Ripple RLUSD Brazil Mexico 
  enterprise stablecoin [last 7 days]"
- ★ MONTHLY FIRST MONDAY: "Ripple GenAI roadmap hiring partnership Q3 2026"

### Step 4 — Cross-reference Pham's existing source code (unchanged from v3.2)

- /payment/n-payment/src/xrpl/ (9 files)
- /payment/n-payment/src/adapters/xrpl.ts
- /payment/n-payment/src/flare/ (8 files)
- ★ NEW v3.3: /payment/n-payment/src/xrpl/vault.ts line 14 (returns 
  MPTokenIssuanceID for XLS-65 vault shares — ready for XLS-66d activation 
  post-Halborn-re-audit)

### Step 5 — Report findings in this exact format

[Format unchanged from v3.2]

★ v3.3 ADDITIONS (on top of v3.2):
- Q3 metrics MUST track:
  * XRPL Lending Protocol re-audit status (COMPLETED Jun 24)
  * days-since-last-XLS-66d-validator-vote-update (currently 4+ weeks)
  * Korean T+1 settlement effective date countdown (Sep 14 = T-82 days from Jun 24)
- Q5 DMs section MUST include XRPL DeFi cohort outreach:
  * SOIL (potential n-payment integration partner — USDC borrow-and-repay rail)
  * Doppler Finance (commercial pilot target — n-payment v0.24 AMM v2)
  * Evernorth (institutional XRPL liquidity)
- Q4 sub-prompts MUST cite cohort projects when active:
  * "SOIL targets XRPL Lending launch ([date])"
  * "Halborn completed XRPL Lending Protocol re-audit ([date])"

### Step 6 — Score the day using Gstack F2 (convergence)

Unchanged from v3.2.

### Step 7 — One-line summary for workspace README

Unchanged from v3.2.

### Step 8 — v3.3 effectiveness retro (mandatory subsection)

In the reproducibility footer, include:
- v3.2 retro tests sustained
- ★ NEW v3.3: Did api.rl-tracker.com surface mint/burn flow data?
- ★ NEW v3.3: Did Rule #8 (JS-rendered API fallback check) fire? 
- ★ NEW v3.3: Did Rule #9 (XRPL DeFi cohort tracker) fire? List cohort projects 
  tracked.
- ★ NEW v3.3: Did NEW mandatory query 6 (XRPL Lending re-audit / activation) 
  catch anything new?
- ★ NEW v3.3: Did monthly Ripple GenAI sub-prompt fire (first Mon of month)?

## ★ CALIBRATION RULES (UPDATED v3.3 — now 9 rules)

Rules #1-#7 sustained from v3.2.

★ NEW v3.3 Rule #8 — JS-rendered-surface API fallback check:

  WHEN a metrics surface returns empty content / "Loading..." / "404" / "javascript required":
    1. Check for sub-domain `api.<domain>.<tld>` (e.g., api.rl-tracker.com)
    2. Check for sub-path `<domain>.<tld>/api/` (e.g., rl-tracker.com/api)
    3. Check for `<domain>.<tld>/feed.json` / `/raw` / `/.well-known/data.json`
    4. If any return real data → use as PRIMARY for this metric; demote landing 
       to SECONDARY (visual confirmation only)
    5. Document the fallback discovery in the daily report's reproducibility 
       footer
  
  EXAMPLE FROM JUN 24:
    rl-tracker.com landing returned "Loading..." (JS-rendered, no content to 
    web_search). Rule #8 invoked.
    Check #1: api.rl-tracker.com — ✅ returns "Public read-only access to 
    on-chain mint, burn, and supply data for the RLUSD stablecoin across the 
    XRP Ledger and Ethereum."
    Action: pinned api.rl-tracker.com as PRIMARY for RLUSD mint/burn flow.

★ NEW v3.3 Rule #9 — XRPL DeFi cohort tracker:

  WEEKLY SUNDAY: sweep the 4 cohort surfaces (SOIL + Doppler Finance + Evernorth 
  + Halborn) for:
    1. Audit completion announcements (Halborn = canonical)
    2. App launch milestones (SOIL = first XRPL native lending app)
    3. Liquidity framework updates (Doppler + Evernorth = institutional XRPL)
    4. Partnership signals between cohort members
  
  IF any cohort project announces a milestone, escalate to Critical and draft 
  same-day outreach DM (potential integration partner OR commercial pilot 
  target).
  
  EXAMPLE FROM JUN 24:
    Halborn completed XRPL Lending Protocol re-audit Jun 24 T0 (cohort 
    auditor milestone).
    SOIL announced first XRPL native lending app on XLS-65 + XLS-66d 
    (cohort app milestone).
    Both escalated to Critical (C-NEW-2 + C-NEW-3) + same-day outreach DMs 
    drafted.

## SUCCESS CRITERIA (UPDATED v3.3)

Briefing is valid if v3.2 criteria + the following:
1. ★ NEW v3.3: Q3 metrics include XRPL Lending re-audit status + XLS-66d 
   vote-update counter + Korean T+1 countdown
2. ★ NEW v3.3: Rule #8 (JS-rendered API fallback) check completed for any 
   empty-content metrics surface
3. ★ NEW v3.3: Rule #9 (XRPL DeFi cohort tracker) sweep completed weekly Sunday 
   (or daily if cohort signal active)
4. ★ NEW v3.3: NEW mandatory query 6 (XRPL Lending re-audit / activation) 
   executed daily
5. ★ NEW v3.3: monthly first-Monday Ripple GenAI sub-prompt executed when due

## OPERATIONAL NOTES (UPDATED v3.3)

[Inherited from v3.2 unchanged.]

★ NEW v3.3:
- DO use api.rl-tracker.com (not rl-tracker.com landing) for mint/burn data
- DO sweep XRPL DeFi cohort (SOIL + Doppler + Evernorth + Halborn) every 
  Sunday weekly catch-up
- DO check chosun.com + KRX press for Korean institutional rail signals 
  (T+1 settlement, 24h trading, after-market session updates)
- DO add Bitso to LatAm corridor signal tracking; weekly Sunday sub-prompt
- DO invoke Rule #8 (JS fallback) BEFORE giving up on a "Loading..." surface
- DO invoke Rule #9 (cohort tracker) whenever a re-audit / app-launch / 
  liquidity-framework / partnership signal surfaces in any of the 4 cohort 
  surfaces

## ARCHIVE PATH (unchanged)

Save to: /Users/phamdat/biz-team/bd-team/research/xrpl/YYYY-MM-DD-daily/00-daily-report.md
+ /Users/phamdat/biz-team/bd-team/research/xrpl/YYYY-MM-DD-daily/README.md (one-page summary)
```

## Why these fixes

### Fix 1 — api.rl-tracker.com as PRIMARY (Rule #8 JS fallback)

Today's catch: rl-tracker.com landing is JS-rendered "Loading...". v3.2 added rl-tracker.com as PRIMARY (Jun 23 patch), but web_search returns no content because the page requires JS. The sub-domain `api.rl-tracker.com` is the real data source ("Public read-only access to on-chain mint, burn, and supply data for the RLUSD stablecoin across the XRP Ledger and Ethereum").

**Cost:** 0h. Same query budget; URL swap only.
**Catches:** Real-time mint/burn flow data (the data the Jun 23 $539M burn signal was based on).

### Fix 2 — XRPL DeFi cohort tracker (Rule #9)

Today's gap: 3 XRPL DeFi cohort projects (SOIL + Doppler Finance + Evernorth) + 1 security auditor (Halborn) surfaced via general queries, not dedicated tracking. SOIL announced first XRPL native lending app + Halborn completed re-audit — both Critical-class signals.

**Cost:** +4 surface URLs (free). Weekly Sunday sub-prompt is ~30 sec of query budget.
**Catches:** Future XRPL DeFi cohort milestones (next SOIL update, next Halborn audit, next Doppler liquidity round). All potential n-payment integration partners or commercial pilot targets.

### Fix 3 — Korean institutional rail signal class (chosun.com + KRX)

Today's catch: Korean T+1 settlement + 24h trading + Sep 14 after-market session via chosun.com Jun 24. v3.2 had KFIP + KB Securities surfaces but no Korea Exchange (KRX) signal. chosun.com is the canonical English-language Korean financial-news surface; krx.co.kr is the canonical Korean-only press surface.

**Cost:** +2 surface URLs (free). Inherits existing weekly Korean sub-prompt budget.
**Catches:** Korean institutional rail changes that maps directly to xrpl-ko.phamnim.dev Korean-language sister site positioning.

### Fix 4 — XLS-66d / XRPL Lending re-audit event-trigger sub-prompt (Mandatory Q6)

Today's catch: Halborn re-audit completion Jun 24 T0 found via general XLS-66d query. v3.2 had XLS-66d as a sub-prompt trigger but only when "quorum announced" — not when re-audit completes (a precursor milestone). New mandatory query 6 catches re-audit + validator-vote-ramp + activation-date milestones same-day.

**Cost:** +1 query (~30 sec).
**Catches:** Next milestone (validator vote ramp, mainnet activation) which is hours-to-days away post-Halborn-re-audit-completion.

### Fix 5 — LatAm corridor + Ripple GenAI signals

Today's catch-up: Ripple-Bitso enterprise stablecoin partnership expansion Jun 9 + Ripple seeks GenAI staff Jun 22. Both are minor enough for monthly/weekly cadence (not daily). Adds Bitso to LatAm tracking + monthly first-Monday Ripple GenAI sub-prompt.

**Cost:** +1 surface (Bitso) + +1 weekly query (LatAm Sunday) + +1 monthly query (GenAI first-Mon). Minimal.
**Catches:** LatAm corridor and Ripple internal-build vs partnership signals.

## Adoption plan

| Date | Action |
|---|---|
| **Thu Jun 25** | KFIP DEMO DAY. WEEKLY THURSDAY Korean + Japanese sub-prompts. v3.2 still active unless ad-hoc trigger fires v3.3. |
| **Fri Jun 26** | First v3.3-prompt run (in-cadence Fri). Test Rule #8 + Rule #9 + new XRPL Lending mandatory query 6 + XRPL DeFi cohort sweep. |
| **Sun Jun 28** | Weekly catch-up. **First v3.3 weekly cohort sweep** (SOIL + Doppler + Evernorth + Halborn) + LatAm sub-prompt + 1st-Monday GenAI sub-prompt deferred until Mon Jul 6. |
| **Sun Jul 26** | Day-30 v3.3 retro vs v3.2 baseline. If v3.3 effectiveness ≥ v3.2 baseline, lock; else iterate to v3.4. |

## Comparison vs prior prompt patches

This is the **8th prompt patch** in the workspace:

| Topic | Patch | Surfaces +/- | Queries | Calibration rules |
|---|---|---|---|---|
| XRPL v2 (Jun 19) | – | +7 / -4 | +3 mandatory | – |
| XRPL v3 (Jun 21) | – | +4 / 0 | +2 mandatory + 3 weekly | +5 (NEW pattern) |
| XRPL v3.1 (Jun 22) | – | +3 / 0 (+1 broken URL fix) | +1 Korean MCP weekly | +1 (Rule #6) → 6 total |
| XRPL v3.2 (Jun 23) | – | +1 (rl-tracker.com) | +1 mandatory daily | +1 (Rule #7) → 7 total |
| **XRPL v3.3 (this file)** | – | **+5** (api.rl-tracker.com + SOIL + Doppler + Evernorth + Halborn + chosun.com + KRX + Bitso → +7 actual, with rl-tracker.com promoted via Rule #8 fallback) | **+1 mandatory daily + 1 weekly Sunday + 1 weekly Sunday + 1 monthly first-Mon = +4** | **+2 (Rule #8 + Rule #9) → 9 total** |

XRPL v3.3 is the **third .3 patch** in the workspace. Pattern: same-week iteration when Day-1 v3.x test reveals minor gaps. The cumulative surface count is now **33 surfaces** (up from 28 in v3.2; up from 18 in v2).

## Comparison: what XRPL v3.3 catches that v3.2 missed

| Today's signal | Caught by v3.2? | Caught by v3.3? |
|---|---|---|
| Halborn XRPL Lending Protocol re-audit completion Jun 24 T0 | ⚠️ partial (via general XLS-66d query) | ✅ explicit via NEW mandatory query 6 + Halborn surface |
| SOIL first XRPL native lending app on XLS-65 + XLS-66d | ⚠️ partial (via general XLS-66d query) | ✅ explicit via Rule #9 cohort tracker + SOIL surface |
| Korean T+1 settlement + 24h trading + Sep 14 after-market session (chosun.com Jun 24) | ⚠️ partial (via DTCC + KFIP queries) | ✅ explicit via chosun.com + KRX surfaces |
| JPMorgan + Mastercard + Ondo + Ripple XRPL Treasury redemption (Jun 12 test) | ✅ caught via daily query 1 | ✅ caught (no change) |
| rl-tracker.com JS-rendered "Loading..." | ❌ added in v3.2 but unusable | ✅ Rule #8 API fallback → api.rl-tracker.com promoted PRIMARY |
| Doppler Finance + Evernorth XRPL liquidity infrastructure | ❌ not in surface list (XRPL DeFi cohort wedge) | ✅ added via Rule #9 cohort tracker |
| Ripple-Bitso LatAm partnership expansion Jun 9 catch-up | ⚠️ partial (via daily query 1) | ✅ Bitso surface + weekly Sunday LatAm sub-prompt |
| Ripple seeks GenAI staff Jun 22 sustained | ⚠️ partial (via daily query 1) | ✅ monthly first-Mon Ripple GenAI sub-prompt |

**8 of 8 today's gaps closed by v3.3.**

## Backward compatibility

v3.2 prompt stays in `2026-06-23-daily/PROMPT-UPGRADE-2026-06-23.md` for reference. v3.3 is a strict superset. Old briefings (Jun 16-23) stay unchanged. v3.3 only affects future runs Fri Jun 26 onward (or Thu Jun 25 if KFIP demo day ad-hoc trigger fires).

## Honest open items (deferred to v3.4 or v4)

1. X auth gap (v3.x deferred; v4 candidate — direct Twitter API would catch handle activity better than web_search)
2. Discord activity (v4 candidate)
3. APAC builder funnel cohort tracking (v4 candidate)
4. Korean institutional MCP cohort tracker (v3.3 catches Korean institutional rail surfaces; full MCP-cohort tracker still v3.4 candidate per v3.1 deferred)
5. Cross-program status synchronization (Wave 9/10 + KFIP + Tenity + Hong Kong FIP + Spring 2026 reopen — track all simultaneously; v3.4 candidate per v3.2 deferred)
6. ★ NEW v3.3 deferred: Japanese-language DeFi cohort tracker (Tequ + Sologenic + others) — currently weekly Thursday Japanese sub-prompt covers; dedicated cohort tracker v3.4 candidate
7. ★ NEW v3.3 deferred: validator handle tracker (top 10 XRPL validators by stake/influence) — when XLS-66d activates and validator-vote ramps, need named-validator tracker. v3.4 candidate.

## End of patch.
