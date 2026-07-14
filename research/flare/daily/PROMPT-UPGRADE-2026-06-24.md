# Daily Flare Research Prompt v3.1 — Patch (2026-06-24)

> **What changed vs v3 (Jun 23):** today's first in-cadence v3 run (Wed Jun 24, 2 days early vs scheduled Fri Jun 26 adoption) caught **3 NEW Critical signals** AND **4 NEW gaps** v3 spec did not fully cover:
>
> 1. **Linux Foundation Confidential Computing Summit 2026 happening Jun 23-24 SF** — the canonical industry FCC event with Apple/Anthropic/Google/Intel/Microsoft/NVIDIA/AMD speakers + 400+ attendees. Recurring annual June event. v3 had no industry-event surface; only ecosystem-specific FlareDevHub Sessions.
> 2. **DigiCert + Google Cloud third-party validation for confidential computing** announced Jun 23 T0 — Flare-Google Cloud partnership target (Flare already partnered with Google Cloud Feb 2026). v3 had no third-party-validation signal class.
> 3. **Cloudflare Flue framework launched Jun 17 + Cloudflare Agents SDK v0.16.1 Jun 16** — adjacent competitive surface for flare-ai-kit's verifiable agent SDK. v3 had no Cloudflare AI Agents tracking.
> 4. **flare-ai-kit release-tag check** should be a weekly cadence rule, not just an on-commit-cadence-change trigger. v3 had a release-tag trigger but no weekly explicit cadence.
>
> **Verification:** v3 Day-1 retro shows 6 of 8 testable rules fired correctly + 4 NEW gaps caught (all addressed below). v3.1 is a strict superset of v3.
>
> **Adoption:** effective **Fri Jun 26** in-cadence run (v3 sustained today as pre-Fri-adoption test). v3.1 only affects future runs Fri Jun 26 onward.

## Summary of changes vs prompt v3

| Action | Item | Rationale |
|---|---|---|
| **ADD canonical surface** | `https://events.linuxfoundation.org/confidential-computing-summit/program/schedule/` + `https://confidentialcomputing.io` + `https://sessionize.com/confidential-computing-summit-*` | Today's catch: Linux Foundation CC Summit Jun 23-24 SF (400+ attendees; Apple/Anthropic/Google/Intel/Microsoft/NVIDIA/AMD/OPAQUE speakers). **Canonical industry FCC event**; annual June cadence; CFP Apr 8 standard. v3 missed this. |
| **ADD canonical surface** | `https://x.com/digicert` + `https://x.com/googlecloud` (filter for confidential-compute) | Today's catch: DigiCert + Google Cloud third-party validation Jun 23 T0. Flare-Google Cloud partnership already exists (Feb 2026); DigiCert layered on top creates trust triangle. **Direct partnership target for Flare**. |
| **ADD canonical surface** | `https://blog.cloudflare.com/agents-*` + `https://developers.cloudflare.com/agents/` + `https://developers.cloudflare.com/changelog/product-group/ai/` | Today's catch: Cloudflare Flue framework Jun 17 + Cloudflare Agents SDK v0.16.1 Jun 16 (Browser Run + Codemode + Think delegation). **Adjacent competitive surface for flare-ai-kit**. v3 had no Cloudflare AI Agents tracking. |
| **REFINE** | flare-ai-kit release-tag check → **EVERY MONDAY** (weekly cadence) instead of "on commit-cadence change" | Today's gap: v3 had release-tag as commit-cadence trigger; today's run showed sustained 0 releases despite 297 commits. Weekly Monday check ensures the v1.0 milestone catches same-week. |
| **ADD calibration rule** | **Rule #8 — industry-event recurrence tracking** | Today's catch: CC Summit is annual; CFP Apr 8 standard; 2027 talk submission is high-leverage. v3 didn't anticipate annual industry events as a signal class. Rule #8 mandates tracking CC Summit / DefCon AI track / ETHCC / Devcon / Mobile World Congress confidential-compute panels. |
| **ADD calibration rule** | **Rule #9 — third-party validation partnership signal class** | Today's catch: DigiCert + Google Cloud is a NEW signal class. Flare's FCC story is stronger with independent third-party validators. Rule #9 mandates watching for DigiCert + similar verifiable-compute infra partners (Crypto.com Verify? Microsoft Verified Identity?). |
| **ADD mandatory query** | "Linux Foundation Confidential Computing Summit Flare [year]" + "Flare DigiCert OR Google Cloud OR third-party validation [last 14 days]" (BOTH WEEKLY MONDAY) | Today's catches were both ad-hoc surfacings. Weekly Monday query ensures both signal classes are systematic. |
| **ADD metrics** | "weeks-since-last-flare-ai-kit-release-tag" + "days-since-CC-Summit-2026" + "Flare team CC Summit attendance status" | Track weekly Monday. Today's NEW datapoints: 0 releases sustained for ? weeks; CC Summit Day-0 (today); Flare team attendance unknown today. |

## v3.1 prompt (full text — copy/paste effective Fri Jun 26)

```
You are bd-team's daily Flare Network research agent. Today is [DATE].

CADENCE: Mon-Wed-Fri primary + Sunday weekly catch-up + ad-hoc on Critical signal.
Skip Tue/Thu/Sat unless trigger fired. When ad-hoc, document trigger source explicitly 
(user request / Critical signal cascade / pre-event T-2 day / etc).
★ v3.1 sustained: in-cadence days also document trigger source for audit trail.

## Context (what we are) — sustained from v3

We build 6 products that intersect Flare:
1. n-payment SDK — only third-party agentic-payment SDK with prod Flare integration. 
   8 files ~84K LOC at src/flare/.
2. xrpl-builder MCP — exposes Flare Smart Accounts ops as paid MCP tools.
3. OpenLoop (Sui) + arb-loop (Arbitrum) — both use Phala TEE; ready to compose 
   with Flare Confidential Compute Q3 2026.
4. OpenX — agent marketplace; FTSO can serve as price oracle.
5. Kinetic — prediction-card agentic-DeFi product. CONFIRMED NAMED in flare-ai-kit 
   Ecosystem Engine architecture diagram alongside SparkDEX/OpenOcean/Cyclo.
6. bd-team — Vietnamese-language DevRel + daily prompts + HyperMove × GOAT funded 
   (Jun 16 2nd Builder Grant project).

v3.1 awareness: flare-foundation/flare-ai-kit GitHub repo — 297 commits / 26 stars / 
0 releases as of Jun 24 (sustained from Jun 23). Weekly Monday release-tag check.

## Your task

### Step 1 — Web sweep on 20 surfaces (UPDATED v3.1: +4 = CC Summit + CCC + DigiCert + Cloudflare AI)

[Official Flare — sustained from v3]
- https://flare.network/
- https://flare.network/news
- https://flare.network/grants
- https://dev.flare.network/
- https://dev.flare.network/fdc/guides/  ← reference-dApp watch
- https://dev.flare.network/fcc/  ← reference-dApp watch
- https://flare-systems-explorer.flare.network/smart-accounts

[GitHub — sustained from v3]
- https://github.com/flare-foundation
- https://github.com/flare-foundation/flare-ai-kit  ← ★ v3.1 WEEKLY MONDAY release-tag check
- https://github.com/flare-foundation/developer-hub
- https://github.com/flare-foundation/flare-vtpm-attestation

[Metrics — v3 fallback chain]
- PRIMARY: https://dune.com/flare/flare-network-overview
- PRIMARY: https://dune.com/flare/tokenomics  
- PRIMARY: https://dune.com/flare/fxrp-defi
- FALLBACK: https://messari.io/project/flare-network + https://defillama.com/protocol/sparkdex-v4 + @FlareNetworks feed

[X / official — sustained]
- https://x.com/Flarenetworks
- https://x.com/FlareDevHub
- https://x.com/HugoPhilion (REPLY-not-DM strategy)

[X / ecosystem partners — sustained]
- https://x.com/Firelightfi
- https://x.com/ConnorSullie
- https://x.com/Burstnodes

[★ NEW v3.1 — Confidential Computing industry surface]
- https://events.linuxfoundation.org/confidential-computing-summit/program/schedule/
- https://confidentialcomputing.io
- https://sessionize.com/confidential-computing-summit-*
  → annual June event; CFP Apr 8 standard; 2027 talk submission target

[★ NEW v3.1 — Third-party validation partnership signal class]
- https://x.com/digicert (filter for confidential-compute / Flare / Google Cloud)
- https://x.com/googlecloud (filter for Flare / DigiCert / Confidential Space)

[★ NEW v3.1 — Cloudflare AI Agents competitive surface]
- https://blog.cloudflare.com/agents-* (Flue + Agents Week + AI Labyrinth)
- https://developers.cloudflare.com/agents/
- https://developers.cloudflare.com/changelog/product-group/ai/

### Step 2 — AutoResearch (6 mandatory queries — UPDATED v3.1: +2)

1. "Flare Network FLR XRPFi FXRP news [today's date]" (sustained v3 with collision filter)
2. "Flare ecosystem agentic AI dApps flare-ai-kit [today's date]" (sustained v3)
3. "Hugo Philion Flare press cycle [last 7 days]" (sustained v3)
4. "FlareDevHub Session [next number] Confidential Compute" (sustained v3)
5. ★ NEW v3.1 WEEKLY MONDAY: "Linux Foundation Confidential Computing Summit Flare [year]"
6. ★ NEW v3.1 WEEKLY MONDAY: "Flare DigiCert OR Google Cloud OR third-party validation [last 14 days]"

### Step 3 — AutoResearch sub-prompts (calendar-triggered — UPDATED v3.1)

[Sustained from v3]
- T-30 / T-7 / T-1 days to FAssets Incentive Program deadline: "FAssets Incentive grant award announcement"
- Approaching Q3 2026: "FCC mainnet announcement timeline"
- WEEKLY SUNDAY: "Flare ecosystem dApp TVL ranking [date]"
- On any flare-ai-kit commit cadence change: "flare-ai-kit release v[N]"

[★ NEW v3.1]
- ★ WEEKLY MONDAY (NEW): "flare-ai-kit release v[N]" — explicit weekly cadence regardless of commit-cadence change
- ★ WEEKLY MONDAY (Confidential Computing industry): "Confidential Computing Summit OR Confidential Computing Consortium Flare partnership announcement"
- ★ MONTHLY FIRST MONDAY: "Cloudflare AI Agents SDK Flue agent harness flare-ai-kit competitive"

### Step 4 — Cross-reference Pham's existing source code (sustained from v3)

- /payment/n-payment/src/flare/ (8 files)
- /payment/n-payment/src/chains.ts (chain 14 + 114)

### Step 5 — Report findings in this exact format

[Format unchanged from v3]

★ v3.1 ADDITIONS:
- Q3 metrics MUST include:
  * weeks-since-last-flare-ai-kit-release-tag (Monday check; today Day-0 for v3.1)
  * days-since-last-CC-Summit (annual; reset each June)
  * Flare team CC Summit attendance status (when known)
- Q5 DMs section MUST flag if any drafted DM targets a CC Summit speaker (NEW partnership signal class)
- 🆕 NEW Q section: "Industry-event watch list" with upcoming confidential-compute / agentic-AI conferences

### Step 6 — Score the day using Gstack F2 (convergence)

Sustained from v3.

### Step 7 — One-line summary for workspace README

Sustained from v3.

### Step 8 — v3.1 effectiveness retro (mandatory subsection)

In the reproducibility footer, include:
- v3 retro tests sustained
- ★ NEW v3.1: Did Rule #8 (industry-event recurrence tracking) fire today?
- ★ NEW v3.1: Did Rule #9 (third-party validation partnership) catch any new partner signal?
- ★ NEW v3.1: Did weekly Monday flare-ai-kit release-tag check fire (if Monday)?
- ★ NEW v3.1: Did Cloudflare AI Agents competitive watch surface anything?

## ★ CALIBRATION RULES (UPDATED v3.1 — now 9 rules; v3 had 7)

Rules #1-#7 sustained from v3 (DM routing / Dune fallback / name-collision filter / 
weekly release-tag check / event-RSVP same-day / reference-dApp watch / parallel-grant tracking).

★ NEW v3.1 Rule #8 — Industry-event recurrence tracking:

  WHEN any industry event (Linux Foundation Confidential Computing Summit, DefCon AI 
  track, ETHCC, Devcon, Mobile World Congress confidential-compute panels) is within 
  ±60 days:
    1. Fetch event schedule + speaker list
    2. Check whether Flare team (Hugo Philion / Naïri Usher / Sean Rowan / Filip 
       Koprivec / Max Luck) attended or spoke
    3. If yes → escalate to Critical (post-event quote opportunity)
    4. If no → escalate to Important (2027/next-year talk submission target)
    5. Track CFP deadline (typically 6-9 months pre-event)
  
  RECURRING EVENT REGISTRY (initial v3.1):
  - Linux Foundation Confidential Computing Summit: annual June; CFP ~Apr 8
  - DefCon AI Village: annual August
  - ETHCC: annual July (Cannes/Brussels)
  - Devcon: annual Nov/Dec
  - Mobile World Congress: annual Feb/Mar (Barcelona)
  - RSA Conference: annual May (SF)

★ NEW v3.1 Rule #9 — Third-party validation partnership signal class:

  WHEN any third-party-validation infrastructure provider (DigiCert / Crypto.com 
  Verify / Microsoft Verified Identity / etc.) announces a confidential-compute 
  integration with a cloud or hardware provider (Google Cloud / AWS / Azure / Intel 
  TDX / AMD SEV / NVIDIA H100):
    1. Check if Flare has an existing or planned partnership with the cloud/hardware 
       provider (Flare-Google Cloud confirmed Feb 2026)
    2. If yes → flag as Critical partnership target
    3. Draft a 2-line outreach paragraph for next Substack #N
    4. Watch for Flare's own integration announcement at Swell + Apex (Q4 2026) or 
       earlier

  EXAMPLE FROM TODAY (Jun 24):
    DigiCert + Google Cloud third-party validation announced Jun 23 T0.
    Flare-Google Cloud partnership: confirmed Feb 2026 (Hugo Philion quote).
    Action: track Flare-DigiCert integration announcement; reference in 
    Substack #15 + watch Swell + Apex 2026 NYC Oct 27-29 for announcement.

## SUCCESS CRITERIA (UPDATED v3.1)

Briefing is valid if v3 criteria + the following:
1. ★ NEW v3.1: Q3 metrics include weeks-since-last-flare-ai-kit-release-tag (Monday check)
2. ★ NEW v3.1: Industry-event watch list included if any event within ±60 days
3. ★ NEW v3.1: Third-party validation partnership signal class checked weekly Monday
4. ★ NEW v3.1: Cloudflare AI Agents competitive surface checked weekly

## OPERATIONAL NOTES (UPDATED v3.1)

[Inherited from v3 unchanged.]

★ NEW v3.1:
- DO check Linux Foundation Confidential Computing Summit schedule weekly Monday 
  (annual June event; 2027 CFP opens ~Apr 2027)
- DO track DigiCert + similar third-party-validation providers as partnership 
  signal class
- DO track Cloudflare Flue / Agents SDK / AI Labyrinth as adjacent competitive 
  surface for flare-ai-kit
- DO check flare-ai-kit release tag every Monday regardless of commit-cadence change
- DO add post-CC-Summit recap to weekly Sunday catch-up if event was in past 7 days
- DO consider Flare 2027 CC Summit talk submission (CFP ~Apr 2027): "FCC mainnet 
  retrospective — lessons from Q3 2026 deployment of the first blockchain-side 
  confidential compute layer." This is a high-leverage talk only Flare can author.

## ARCHIVE PATH (unchanged)

Save to: /Users/phamdat/biz-team/bd-team/research/flare/daily/YYYY-MM-DD-flare-briefing.md
+ append row to research/flare/daily/INDEX.md
```

## Why these fixes

### Fix 1 — Linux Foundation Confidential Computing Summit / CCC surface

Today's catch: CC Summit Jun 23-24 SF is the canonical industry FCC event. v3 had no industry-event surface; only FlareDevHub Sessions. Rule #8 adds annual industry-event recurrence tracking. **Cost**: ~10 min/year for CFP windows + 20 min during event week. **Catches**: 2027 talk submission opportunity + Flare team attendance + post-event press cycle.

### Fix 2 — DigiCert third-party validation partnership signal

Today's catch: DigiCert + Google Cloud confidential-compute integration Jun 23 T0. v3 had no third-party-validation signal class. Rule #9 mandates tracking. **Cost**: weekly Monday query (~30 sec). **Catches**: Flare partnership opportunities with neutral validators (DigiCert / Microsoft Verified Identity / Crypto.com Verify) layered on top of confidential-compute infrastructure.

### Fix 3 — Cloudflare AI Agents competitive surface

Today's catch: Cloudflare Flue framework Jun 17 + Agents SDK v0.16.1 Jun 16. Both are adjacent competitive surfaces for flare-ai-kit's verifiable agent SDK. v3 had no Cloudflare AI Agents tracking. **Cost**: monthly first-Mon query (~30 sec). **Catches**: competitive moves; potential composition opportunities (flare-ai-kit on Flare side + Cloudflare Flue on edge).

### Fix 4 — flare-ai-kit weekly release-tag explicit cadence

Today's catch: flare-ai-kit at 297 commits / 0 releases sustained from Jun 23 (24h delta). v3 had release-tag as on-commit-cadence-change trigger; today's run showed no commit-cadence change but the alpha → beta milestone is still imminent. Weekly Monday explicit cadence ensures the milestone catches same-week. **Cost**: 30 sec/week. **Catches**: v1.0 release (= bellwether milestone for FCC mainnet preparedness).

## Adoption plan

| Date | Action |
|---|---|
| **Thu Jun 25** | Ad-hoc trigger possible (CC Summit Day-2 wrap; flare-team post-event quotes); v3 still active |
| **Fri Jun 26** | First v3.1-prompt run (in-cadence Fri). Test Rule #8 + Rule #9 + new mandatory queries + weekly release-tag check |
| **Sun Jun 28** | Weekly catch-up. First v3.1 weekly Sunday: CC Summit recap + DigiCert integration check + Cloudflare Flue updates |
| **Mon Jun 29** | First v3.1 weekly Monday: explicit flare-ai-kit release-tag check + CC Summit / DigiCert weekly queries |
| **Sun Jul 26** | Day-30 v3.1 retro vs v3 baseline. If v3.1 effectiveness ≥ v3 baseline, lock; else iterate to v3.2 |

## Comparison vs prior prompt patches

This is the **6th workspace Flare prompt patch** (and **9th workspace prompt patch overall**, after 5 XRPL + 1 Flare v2 + 1 Flare v3):

| Topic | Patch | Surfaces +/- | Queries | Calibration rules |
|---|---|---|---|---|
| Flare v1 (Jun 15) | – | 13 base | 0 mandatory | – |
| Flare v2 (Jun 19) | – | +1 / 0 (14 total) | +3 mandatory | – |
| Flare v3 (Jun 23) | – | +2 / 0 (16 total) | +1 mandatory (Session N) | +7 (NEW pattern) |
| **Flare v3.1 (this file)** | – | **+4 (CC Summit + CCC + DigiCert + Cloudflare AI)** → 20 total | **+2 mandatory weekly Monday** | **+2 (Rule #8 + Rule #9) → 9 total** |

Flare v3.1 is the **first .1 patch in the Flare topic** (XRPL has 3 .1+ patches v3.1 + v3.2 + v3.3). Pattern: same-week iteration when Day-1 v3 test reveals minor gaps.

## Comparison: what Flare v3.1 catches that v3 missed

| Today's signal | Caught by v3? | Caught by v3.1? |
|---|---|---|
| Linux Foundation Confidential Computing Summit 2026 Jun 23-24 SF | ❌ no industry-event surface in v3 | ✅ Rule #8 industry-event recurrence tracking + 3 NEW surfaces |
| DigiCert + Google Cloud third-party validation Jun 23 T0 | ❌ no third-party-validation signal class | ✅ Rule #9 + 2 NEW surfaces |
| Cloudflare Flue framework Jun 17 + Agents SDK v0.16.1 Jun 16 | ❌ no Cloudflare AI Agents tracking | ✅ 3 NEW surfaces + monthly first-Monday query |
| flare-ai-kit 0 releases sustained Day-2 | ⚠️ partial — v3 had release-tag trigger on commit-cadence change only | ✅ explicit weekly Monday cadence regardless |
| Flare cross-chain FDC reference dApp at dev.flare.network/fdc/guides/foundry/cross-chain-fdc | ✅ caught via v3 reference-dApp watch rule | ✅ caught (no change) |
| FlareDevHub Session 22 LIVE TODAY | ✅ caught via v3 event-RSVP cadence rule | ✅ caught (no change) |

**4 of 4 v3 gaps closed by v3.1.**

## Backward compatibility

v3 prompt stays in [`./PROMPT-UPGRADE-2026-06-23.md`](./PROMPT-UPGRADE-2026-06-23.md) for reference. v3.1 is a strict superset. Old briefings (Jun 15-24) stay unchanged. v3.1 only affects future runs Fri Jun 26 onward.

## Honest open items (deferred to v3.2 or v4)

1. X auth gap (sustained from v2 → v3 → v3.1 deferred; v4 candidate)
2. Discord activity (sustained v4 candidate)
3. flare-ai-kit Discussions tracking (v3.2 candidate — when first community Discussion lands)
4. Japan / Korea / Vietnamese Flare DevRel surfaces (sustained v3 deferred; v3.2 candidate if KFIP Korean track surfaces Flare integration post-Jun 25)
5. ★ NEW v3.1 deferred: Confidential Compute hardware-vendor cohort tracking (Intel TDX + AMD SEV + NVIDIA H100/H200 + AWS Nitro + Apple PCC + Google Confidential Space) — v3.2 candidate
6. ★ NEW v3.1 deferred: Annual ethCC / Devcon / RSA Conference confidential-compute panel tracking — v3.2 candidate if 2027 talk submission is locked

## End of patch.
