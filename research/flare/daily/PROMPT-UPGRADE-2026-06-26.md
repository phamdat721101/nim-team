# Daily Flare Research Prompt v3.2 — Patch (2026-06-26)

> **What changed vs v3.1 (Jun 24):** First v3.1 in-cadence Fri Jun 26 run graded **A** — 9 of 9 testable rules fired correctly + 4 deferred per scheduled cadence (Monday explicit checks + monthly first-Monday + Session 23 event-RSVP + reference-dApp watch). **Zero blocking gaps caught**. But today's run surfaced **5 NEW v3.2 candidates** that benefit from formalization:
>
> 1. **Alpha Compute Corp (Nasdaq: ALP)** — CC Summit Jun 23-24 headliner; CEO Brittany Kaiser solo + panel sessions on hardware-enforced privacy + open-source foundations of agentic AI. **Direct adjacent competitor for Flare Confidential Compute**; publicly-listed AI Confidential Compute + GPU-as-a-Service company. v3.1 had no confidential-compute competitor cohort tracker.
> 2. **OC3 — Open Confidential Computing Conference 2026** at oc3.dev — **2nd canonical industry-event surface** alongside Linux Foundation CC Summit; focuses on public sector + healthcare confidential-compute use cases. Rule #8 cohort expansion candidate.
> 3. **Janus Dispatch Podcast (iheart) + janusthewatcher.substack.com** — independent Flare-ecosystem aggregator producing high-quality analysis (tracked Firelight $11M Mexican Standoff Jun 4 + Hugo Philion FIP-16 response analysis). NEW canonical ecosystem-coverage surface.
> 4. **Firelight utilization rate metric (TVL/cap %)** — Day-1 caught 99.6% (near-max); should be tracked weekly as institutional XRP demand indicator. NEW Q3 metric.
> 5. **Calendar-triggered T-30/T-7/T-1 sub-prompt for FCC mainnet Q3 2026 launch** — sustained as Critical metric but no explicit calendar trigger. NEW sub-prompt.
>
> Plus the DigiCert × Google Cloud Independent Trust Validation Jun 23 T0 catch (the largest Rule #9 fire of June) is **already formalized** in v3.1 — no v3.2 addition needed for that specific signal class.
>
> **Verification:** v3.1 Day-1 retro graded A with 9/9 testable rules firing correctly + 5 NEW candidates. v3.2 is a strict superset of v3.1.
>
> **Adoption:** effective **Mon Jun 29** in-cadence Mon-Wed-Fri run onward. Sun Jun 28 weekly catch-up still runs on v3.1.

## Summary of changes vs prompt v3.1

| Action | Item | Rationale |
|---|---|---|
| **ADD calibration rule** | **Rule #10 — Confidential Compute hardware/infra competitor cohort tracker** (mirrors XRPL v3.3 Rule #9 + GOAT v3.1 Rule #5 patterns) | NEW competitor cohort tracking: Alpha Compute (Nasdaq: ALP) + OPAQUE (CC Summit co-host) + Apple Private Cloud Compute + NVIDIA H100/H200 confidential AI deployments + Intel TDX + AMD SEV. Weekly Sunday sweep + escalation rule. |
| **ADD canonical surface** | `https://x.com/AlphaComputeAI` + `https://alphacomputecorp.com/` (Alpha Compute Corp; Nasdaq: ALP) | Today's catch: Brittany Kaiser CEO headlining CC Summit Jun 23-24 (hardware-enforced privacy + open-source agentic AI). Publicly-listed Nasdaq company = SEC-disclosed press cycle + earnings calls = high-fidelity competitive signal. |
| **ADD canonical surface** | `https://www.oc3.dev/` (Open Confidential Computing Conference) | **2nd canonical industry-event surface** alongside Linux Foundation CC Summit. Annual; not same-week as LF CC Summit; covers public sector + healthcare confidential-compute use cases. Rule #8 cohort expansion. |
| **ADD canonical surface** | `https://www.iheart.com/podcast/1333-janus-dispatch-podcast-334429095/` + `https://janusthewatcher.substack.com/` (Janus Dispatch Podcast + companion Substack) | NEW canonical ecosystem-coverage aggregator. Tracked Firelight $11M Mexican Standoff Jun 4 + Hugo Philion FIP-16 tokenomics response Mar 13 + ongoing high-quality independent analysis. |
| **ADD Q3 metric** | "Firelight utilization rate (TVL/cap %)" — weekly Monday check; escalate to Critical if ≥95% (near-max) OR ≤50% (sustained underutilization signal) | Today's catch: 99.6% (Jun 26) up from 85.4% (Jun 24) = institutional XRP demand inflection signal. Watch weekly for cap raise announcements. |
| **ADD calendar-triggered sub-prompt** | **T-30 / T-7 / T-1 to FCC mainnet Q3 2026 launch**: "Flare Confidential Compute mainnet launch announcement OR FCC v1.0 release OR FCE v1.0" (estimated T-30 = ~Aug 2 / T-7 = ~Aug 25 / T-1 = ~Aug 31 if Q3 = Sep 1 baseline) | Sustained as Critical metric but no explicit calendar trigger. T-30 sub-prompt catches pre-launch announcement; T-7 catches imminent launch; T-1 catches same-day announcement. |
| **ADD mandatory query** | **WEEKLY SUNDAY (NEW): "Alpha Compute Corp OR OPAQUE OR Apple PCC OR Confidential Compute hardware vendor [last 7 days]"** | Rule #10 sweep query. Mirrors XRPL v3.3 Rule #9 weekly Sunday cohort sweep pattern. |
| **ADD industry-event surface (Rule #8 expansion)** | OC3 added to RECURRING EVENT REGISTRY: annual event; CFP timing TBD. Adjacent to LF CC Summit. | v3.1 had only Linux Foundation CC Summit + DefCon AI Village + ETHCC + Devcon + MWC + RSA in registry; OC3 is the 7th. |

## v3.2 prompt (full text — copy/paste effective Mon Jun 29)

```
You are bd-team's daily Flare Network research agent. Today is [DATE].

CADENCE: Mon-Wed-Fri primary + Sunday weekly catch-up + ad-hoc on Critical signal.
Skip Tue/Thu/Sat unless trigger fired. When ad-hoc, document trigger source explicitly.
★ v3.2 sustained: in-cadence days also document trigger source for audit trail.

## Context (what we are) — sustained from v3.1 + 1 v3.2 refinement

We build 6 products that intersect Flare:
1. n-payment SDK — only third-party agentic-payment SDK with prod Flare integration.
   8 files ~84K LOC at src/flare/. v0.27 sprint Sep 1-7 = FCC adapter + LayerZero DVN.
2. xrpl-builder MCP — exposes Flare Smart Accounts ops as paid MCP tools.
3. OpenLoop (Sui) + arb-loop (Arbitrum) — both use Phala TEE; ready to compose
   with Flare Confidential Compute Q3 2026.
4. OpenX — agent marketplace; FTSO can serve as price oracle.
5. Kinetic — prediction-card agentic-DeFi product. CONFIRMED NAMED in flare-ai-kit
   Ecosystem Engine architecture diagram.
6. bd-team — Vietnamese-language DevRel + daily prompts + HyperMove × GOAT funded.

★ v3.2 NEW awareness: Alpha Compute Corp (Nasdaq: ALP) is the closest publicly-listed
adjacent competitor for FCC. CEO Brittany Kaiser headlined CC Summit Jun 23-24 SF.
Track via SEC filings + earnings calls.

## Your task

### Step 1 — Web sweep on 23 surfaces (UPDATED v3.2: +3 = Alpha Compute + OC3 + Janus Dispatch)

[Official Flare — sustained]
- https://flare.network/
- https://flare.network/news
- https://flare.network/grants
- https://dev.flare.network/
- https://dev.flare.network/fdc/guides/  ← reference-dApp watch
- https://dev.flare.network/fcc/  ← reference-dApp watch
- https://flare-systems-explorer.flare.network/smart-accounts

[GitHub — sustained]
- https://github.com/flare-foundation
- https://github.com/flare-foundation/flare-ai-kit  ← WEEKLY MONDAY release-tag check
- https://github.com/flare-foundation/developer-hub
- https://github.com/flare-foundation/flare-vtpm-attestation

[Metrics — sustained]
- PRIMARY: https://dune.com/flare/flare-network-overview + /tokenomics + /fxrp-defi
- FALLBACK: https://messari.io/project/flare-network + https://defillama.com/protocol/sparkdex-v4 + @FlareNetworks feed

[X / official + ecosystem partners — sustained]
- https://x.com/Flarenetworks · https://x.com/FlareDevHub · https://x.com/HugoPhilion (REPLY-only)
- https://x.com/Firelightfi · https://x.com/ConnorSullie · https://x.com/Burstnodes

[Confidential Computing industry — sustained v3.1]
- https://events.linuxfoundation.org/confidential-computing-summit/program/schedule/
- https://confidentialcomputing.io
- https://sessionize.com/confidential-computing-summit-*

[Third-party validation partnership — sustained v3.1]
- https://x.com/digicert · https://x.com/googlecloud

[Cloudflare AI Agents competitive — sustained v3.1]
- https://blog.cloudflare.com/agents-* · https://developers.cloudflare.com/agents/ · https://developers.cloudflare.com/changelog/product-group/ai/

[★ NEW v3.2 — Confidential Compute hardware/infra competitor cohort (Rule #10)]
- ★ https://x.com/AlphaComputeAI (handle to verify; Alpha Compute Corp Nasdaq: ALP)
- ★ https://alphacomputecorp.com/ (corporate site; SEC filings)
- ★ https://www.oc3.dev/ (Open Confidential Computing Conference — 2nd industry-event surface)

[★ NEW v3.2 — Independent Flare-ecosystem coverage aggregator]
- ★ https://www.iheart.com/podcast/1333-janus-dispatch-podcast-334429095/ (Janus Dispatch Podcast)
- ★ https://janusthewatcher.substack.com/ (Janus Dispatch companion Substack)

### Step 2 — AutoResearch (7 mandatory queries — UPDATED v3.2: +1)

1. "Flare Network FLR XRPFi FXRP news [today's date]" (sustained v3 with Rule #3 name-collision filter)
2. "Flare ecosystem agentic AI dApps flare-ai-kit [today's date]" (sustained)
3. "Hugo Philion Flare press cycle [last 7 days]" (sustained)
4. "FlareDevHub Session [next number] Confidential Compute" (sustained)
5. WEEKLY MONDAY: "Linux Foundation Confidential Computing Summit Flare [year]" (sustained v3.1)
6. WEEKLY MONDAY: "Flare DigiCert OR Google Cloud OR third-party validation [last 14 days]" (sustained v3.1)
7. ★ NEW v3.2 WEEKLY SUNDAY: "Alpha Compute Corp OR OPAQUE OR Apple PCC OR Confidential Compute hardware vendor [last 7 days]"

### Step 3 — AutoResearch sub-prompts (calendar-triggered — UPDATED v3.2: +1)

[Sustained from v3.1]
- T-30 / T-7 / T-1 days to FAssets Incentive Program deadline (Jul 31 2026)
- Approaching Q3 2026: "FCC mainnet announcement timeline"
- WEEKLY SUNDAY: "Flare ecosystem dApp TVL ranking [date]"
- WEEKLY MONDAY: explicit flare-ai-kit release-tag check
- WEEKLY MONDAY: CC Summit / DigiCert weekly queries
- MONTHLY FIRST MONDAY: "Cloudflare AI Agents SDK Flue agent harness flare-ai-kit competitive"

[★ NEW v3.2]
- ★ T-30 / T-7 / T-1 to FCC mainnet Q3 2026 launch (estimated T-30 = ~Aug 2 / T-7 = ~Aug 25 / T-1 = ~Aug 31 if Sep 1 baseline):
  "Flare Confidential Compute mainnet launch announcement OR FCC v1.0 release OR FCE v1.0"
  → catches pre-launch + imminent + same-day announcement signals
- ★ WEEKLY SUNDAY: Rule #10 cohort sweep (per mandatory query 7)

### Step 4 — Cross-reference Pham's existing source code (sustained)

- /payment/n-payment/src/flare/ (8 files)
- /payment/n-payment/src/chains.ts (chain 14 + 114)

### Step 5 — Report findings (sustained v3.1 + v3.2 ADDITIONS)

★ v3.2 ADDITIONS:
- Q3 metrics MUST include:
  * Firelight utilization rate (TVL/cap %) — weekly Monday check
  * Alpha Compute Corp competitive signal (any new product launch / press)
  * OC3 Open Confidential Computing Conference date when announced
  * Days-since FCC mainnet T0 (Q3 2026 baseline; track once launch date confirmed)
- Q5 DMs section MUST flag if any drafted DM targets a Rule #10 cohort member
  (Alpha Compute / OPAQUE / Apple PCC / NVIDIA H100/H200 partnership angle)

### Step 6 — Score the day using Gstack F2 (convergence)

Sustained from v3.1.

### Step 7 — One-line summary for workspace README

Sustained from v3.1.

### Step 8 — v3.2 effectiveness retro (mandatory subsection)

In the reproducibility footer, include:
- v3.1 retro tests sustained
- ★ NEW v3.2: Did Rule #10 (Confidential Compute hardware/infra competitor cohort) fire?
- ★ NEW v3.2: Did NEW v3.2 canonical surfaces (Alpha Compute + OC3 + Janus Dispatch) return data?
- ★ NEW v3.2: Did Firelight utilization rate metric tracking surface anything?
- ★ NEW v3.2: Did T-30/T-7/T-1 FCC mainnet sub-prompt fire (if within window)?

## ★ CALIBRATION RULES (UPDATED v3.2 — now 10 rules)

Rules #1-#9 sustained from v3.1.

★ NEW v3.2 Rule #10 — Confidential Compute hardware/infra competitor cohort tracker
                       (mirrors XRPL v3.3 Rule #9 XRPL-DeFi-cohort + GOAT v3.1 Rule #5
                        BTCFi-competitor-cohort patterns):

  WEEKLY SUNDAY: sweep for Confidential Compute hardware/infrastructure competitor
  cohort via:
    1. Alpha Compute Corp (Nasdaq: ALP) — publicly-listed; AI GPU-as-a-Service +
       AI Confidential Compute; CEO Brittany Kaiser CC Summit headliner Jun 23-24
    2. OPAQUE — CC Summit co-host (with Linux Foundation); confidential AI
       infrastructure
    3. Apple Private Cloud Compute (PCC) — production confidential AI deployment
    4. NVIDIA H100/H200 confidential compute deployments — adjacent hardware
    5. Intel TDX + AMD SEV — TEE hardware foundations
    6. Google Confidential Space — Flare's existing partnership; track Google-side
       moves

  IF any cohort member announces:
    (a) Mainnet launch OR product GA → escalate to Critical (competitive timing)
    (b) Partnership with cloud / hardware provider → flag for Flare composability
        opportunity
    (c) Customer win / case study → flag for Flare counter-narrative
    (d) SEC filing / earnings call (Alpha Compute Corp) → flag if cites Confidential
        Compute revenue or roadmap

  Cohort baseline: 4 named competitors + 2 hardware foundations + 1 Flare-partner
  cloud (Google) = 7 cohort members Day-1.

  EXAMPLE FROM JUN 23-24 (v3.1 Day-1 catch):
    Alpha Compute Corp CEO Brittany Kaiser headlined CC Summit hardware-enforced
    privacy session + open-source agentic AI panel.
    Action: track Alpha Compute Corp SEC filings + earnings calls; cite as
    competitive surface for FCC Q3 2026 mainnet positioning.

## SUCCESS CRITERIA (UPDATED v3.2)

Briefing is valid if v3.1 criteria + the following:
1. ★ NEW v3.2: Q3 metrics include Firelight utilization rate + Alpha Compute Corp
   signal + OC3 conference date + Days-since FCC mainnet T0
2. ★ NEW v3.2: Rule #10 (Confidential Compute competitor cohort) weekly Sunday
   sweep completed OR daily if cohort member signals active
3. ★ NEW v3.2: T-30/T-7/T-1 FCC mainnet sub-prompt executed if within window

## OPERATIONAL NOTES (UPDATED v3.2)

[Inherited from v3.1 unchanged.]

★ NEW v3.2:
- DO sweep Rule #10 cohort weekly Sunday + escalate any cohort member mainnet
  launch / partnership / earnings disclosure
- DO track Alpha Compute Corp as the closest publicly-listed adjacent competitor;
  monitor Nasdaq disclosures for Confidential Compute revenue or product roadmap
- DO track OC3 Open Confidential Computing Conference as 2nd industry-event
  alongside LF CC Summit
- DO cite Janus Dispatch Podcast as independent Flare-ecosystem coverage in
  Substack / grant submission narratives
- DO track Firelight utilization rate weekly Monday; escalate ≥95% (near-max) or
  ≤50% (sustained underutilization) to Critical
- DO fire T-30/T-7/T-1 FCC mainnet sub-prompt during Aug 2 → Aug 31 window
  (assuming Sep 1 Q3 launch baseline)

## ARCHIVE PATH (unchanged)

Save to: /Users/phamdat/biz-team/bd-team/research/flare/daily/YYYY-MM-DD-flare-briefing.md
+ append row to research/flare/daily/INDEX.md
```

## Why these fixes

### Fix 1 — Rule #10 Confidential Compute competitor cohort tracker

Today's catch: Alpha Compute Corp (Nasdaq: ALP) CEO Brittany Kaiser headlined CC Summit Jun 23-24 (hardware-enforced privacy + open-source agentic AI sessions). This is the closest publicly-listed adjacent competitor for FCC. v3.1 had no competitor cohort tracker for Confidential Compute infrastructure. Rule #10 mirrors XRPL v3.3 Rule #9 + GOAT v3.1 Rule #5 patterns; 7-member cohort baseline.

**Cost:** +3 surface URLs (Alpha Compute + OC3 + Janus Dispatch) + 1 weekly Sunday sub-prompt.
**Catches:** Future confidential-compute infrastructure announcements + Alpha Compute Corp SEC disclosures + partnership signals from cohort members.

### Fix 2 — OC3 conference as 2nd industry-event surface

Today's catch: OC3 — Open Confidential Computing Conference — at oc3.dev is the 2nd canonical industry-event surface alongside Linux Foundation CC Summit. Focuses on public sector + healthcare use cases. Annual; not same-week as LF CC Summit. Rule #8 cohort expansion.

**Cost:** +1 surface URL.
**Catches:** Secondary industry-event coverage; Flare team attendance opportunities; 2027 CFP submission target.

### Fix 3 — Janus Dispatch Podcast + companion Substack

Today's catch: Janus Dispatch Podcast (iheart) + janusthewatcher.substack.com — independent Flare-ecosystem aggregator producing high-quality coverage (Firelight $11M Mexican Standoff Jun 4 + Hugo Philion FIP-16 response analysis). NEW canonical ecosystem-coverage surface.

**Cost:** +1 surface URL + 1 Substack feed.
**Catches:** Independent ecosystem coverage; investor + analyst commentary on Flare governance + tokenomics.

### Fix 4 — Firelight utilization rate Q3 metric

Today's catch: 99.6% utilization (Jun 26) up from 85.4% (Jun 24) = institutional XRP demand inflection signal. Should be tracked weekly Monday; escalate ≥95% (near-max) or ≤50% (sustained underutilization).

**Cost:** 0h (refinement of existing Firelight TVL metric).
**Catches:** Institutional XRP demand inflection signals; cap raise announcement timing; cohort behavior post-cap-raise.

### Fix 5 — T-30/T-7/T-1 FCC mainnet calendar-triggered sub-prompt

Today's context: FCC Q3 2026 launch sustained as Critical metric but no explicit calendar trigger. Sustained from Jun 24 briefing as "approaching Q3 2026: FCC mainnet announcement timeline" sub-prompt; v3.2 makes it explicit calendar-triggered.

**Cost:** 1 calendar-triggered sub-prompt (~30 sec when active).
**Catches:** Pre-launch + imminent + same-day FCC mainnet announcement signals.

## Adoption plan

| Date | Action |
|---|---|
| **Sun Jun 28** | Weekly catch-up runs on v3.1 (last v3.1 run before v3.2 effective Mon Jun 29). |
| **Mon Jun 29** | First v3.2-prompt run (in-cadence Mon). Test NEW Rule #10 + 3 NEW surfaces + NEW weekly Sunday sub-prompt + Firelight utilization rate refresh. |
| **Wed Jul 1** | **Quadruple-trigger day** (DTCC T0 + Stacks Q2 funding + hypermove.dev Sprint 1 + Substack #17). Flare side: continue normal cadence. |
| **Sun Jul 5** | First v3.2 weekly Sunday Rule #10 cohort sweep. |
| **Mon Jul 6** | First first-Monday Cloudflare AI Agents competitive watch + first-Monday Ripple GenAI roadmap (v3.1 cadence). |
| **Sun Aug 2** | T-30 FCC mainnet sub-prompt fires (estimated based on Sep 1 baseline). |
| **Mon Aug 25** | T-7 FCC mainnet sub-prompt fires. |
| **Mon Aug 31** | T-1 FCC mainnet sub-prompt fires. |
| **Wed Sep 1** | T0 FCC mainnet launch (estimated; cohort tracking peaks). |
| **Sun Sep 27** | Day-90 v3.2 retro vs v3.1 baseline. If v3.2 effectiveness ≥ v3.1 baseline, lock; else iterate to v3.3. |

## Comparison vs prior prompt patches

This is the **7th workspace Flare prompt patch** (and **15th workspace prompt patch overall**, after 5 XRPL + 6 Flare + 2 GOAT + 1 OpenX session-level patches):

| Topic | Patch | Surfaces +/- | Queries | Calibration rules |
|---|---|---|---|---|
| Flare v1 (Jun 15) | – | 13 base | 0 mandatory | – |
| Flare v2 (Jun 19) | – | +1 / 0 (14 total) | +3 mandatory | – |
| Flare v3 (Jun 23) | – | +2 / 0 (16 total) | +1 mandatory (Session N) | +7 (NEW pattern) |
| Flare v3.1 (Jun 24) | – | +4 (CC Summit + CCC + DigiCert + Cloudflare AI) → 20 total | +2 mandatory weekly Monday | +2 (Rule #8 + Rule #9) → 9 total |
| **Flare v3.2 (this file)** | – | **+3 (Alpha Compute + OC3 + Janus Dispatch)** → **23 total** | **+1 mandatory weekly Sunday Rule #10 + 1 calendar-triggered T-30/T-7/T-1 FCC mainnet** | **+1 (Rule #10) → 10 total** |

Flare v3.2 is the **second .X patch** in the Flare topic (v3.1 + v3.2). Pattern: same-week iteration when Day-1 run reveals additional non-blocking but value-adding signal classes.

## Comparison: what Flare v3.2 catches that v3.1 missed

| Today's signal | Caught by v3.1? | Caught by v3.2? |
|---|---|---|
| Alpha Compute Corp (Nasdaq: ALP) competitive surface (Jun 23-24 CC Summit speaker) | ⚠️ partial — captured today via general CC Summit query | ✅ explicit Rule #10 competitor cohort tracker + Alpha Compute surface |
| OC3 — Open Confidential Computing Conference (annual event) | ❌ Rule #8 v3.1 had only LF CC Summit + DefCon + ETHCC + Devcon + MWC + RSA | ✅ Rule #8 expanded to include OC3 + canonical oc3.dev surface |
| Janus Dispatch Podcast (independent Flare ecosystem aggregator) | ❌ no Flare-ecosystem-coverage aggregator surface | ✅ canonical surface added |
| Firelight utilization rate (99.6% near-max) | ⚠️ Firelight TVL tracked but utilization rate not | ✅ explicit Q3 metric "Firelight utilization rate" with weekly Monday + ≥95% / ≤50% escalation thresholds |
| T-30/T-7/T-1 FCC mainnet calendar trigger | ⚠️ sustained as Critical metric; no explicit sub-prompt | ✅ explicit calendar-triggered sub-prompt |

**5 of 5 v3.1 gaps closed by v3.2.**

## Backward compatibility

v3.1 prompt stays in [`./PROMPT-UPGRADE-2026-06-24.md`](./PROMPT-UPGRADE-2026-06-24.md) for reference. v3.2 is a strict superset. Old briefings (Jun 15-26) stay unchanged. v3.2 only affects future runs Mon Jun 29 onward.

## Honest open items (deferred to v3.3 or v4)

1. X auth gap (sustained v4 candidate)
2. Discord activity (sustained v4 candidate)
3. flare-ai-kit Discussions tracking (sustained v3.3 candidate)
4. Japan / Korea / Vietnamese Flare DevRel surfaces (sustained v3.3 candidate)
5. ★ NEW v3.2 deferred: **Hardware-vendor cohort tracking** (Intel TDX + AMD SEV + NVIDIA H100/H200 + AWS Nitro) as separate cohort beyond Rule #10 — v3.3 candidate.
6. ★ NEW v3.2 deferred: **OC3 conference annual cadence date** when announced — v3.3 candidate.
7. ★ NEW v3.2 deferred: **Alpha Compute Corp earnings calendar** (quarterly SEC filings) — v3.3 candidate when first quarterly filing surfaces.
8. ★ NEW v3.2 deferred: **Flare team CC Summit attendance verification** via direct contact (DM Max Luck or @fassko) — manual investigation in next session.

## End of patch.
