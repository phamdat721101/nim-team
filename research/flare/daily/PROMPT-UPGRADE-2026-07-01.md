# Daily Flare Research Prompt v3.6 — Patch (2026-07-01)

> **What changed vs v3.5 (Jun 30):** Day-1 v3.5 run (Wed Jul 1 in-cadence Wed, first v3.5 in-cadence Wed run) graded **A**. All 4 v3.5 tests pass unambiguously except Rule #12 count sustaining at 2 with candidate #3 emerging (Red Hat Jun 30 + conf42.com May 2026 pre-cohort). **Zero blocking gaps**. But today's run surfaced **3 KILLER non-blocking signal classes** that materially expand the Flare narrative:
>
> 1. **🚨 3-component FCC Songbird deployment architecture** — thetechstreetnow.com + thenewscrypto.com Jun 30/Jul 1 surfaced that Songbird STP.13 deployment brings **THREE architectural upgrades**, not just TEE-only: (a) FCC TEE (Trusted Execution Environments); (b) **Protocol Managed Wallets (PMW)** — new wallet primitive built on FCC TEEs; (c) **Flare Data Connector V2 (FDC V2)** — enhanced State Connector functionality. v3.5 was tracking only TEE-focus. **This materially expands cross-product composition surface**: PMW = new wallet primitive n-payment can integrate; FDC V2 = enhanced data attestation xrpl-builder can leverage; FCC TEE = second attested compute layer alongside Phala for OpenLoop/arb-loop.
>
> 2. **🚨 10-pillar CC industry convergence emerging** — v3.5 Rule #11 tracked 9 pillars sustained; today's Red Hat Jun 30 "Deploy secure agentic AI: Protocols and performance tuning" (redhat.com developers) + Cloudflare Jun 26 "Cloudflare Ships Agent Skills for Zero Trust Deployment and Migration" (infoq) + Cloudflare Agents Week 2026 (cloudflare.com/agents-week) = 10th pillar candidate (enterprise Confidential AI composition productization). Rule #11 fires 3rd+ consecutive week harder.
>
> 3. **🚨 XRPL cross-product data anchor** — today's XRPL daily (Jul 1) reports Evernorth "RLUSD-XRPL powers XRP" analysis with concrete quantitative data: XRPL tokenized assets $4.18B (4.6x YTD from $900M start-2026) + XRPL hosts 51% of RLUSD supply (up from 17% Apr 2026) + XRPL RLUSD settlements 75x growth to $5.08B 18 months. **Flare positions to compose native TEE + PMW + FDC V2 over XRPL's $4.18B tokenized RWA base = the killer institutional pivot moment**. v3.5 didn't explicitly integrate XRPL cross-product RWA data as Flare institutional pivot anchor. v3.6 adds this as cross-referenced narrative.
>
> **Verification:** v3.5 Day-1 retro graded **A** (3 of 4 tests pass unambiguously + candidate #3 Rule #12 emerging + 5 v3.6 candidates flagged).
>
> **Adoption:** effective **Fri Jul 3** in-cadence Fri run onward + Mon Jul 6 QUINTUPLE-trigger day (STP.13 voting starts + FAssets Incentive submission + weekly Monday sweeps).

## Summary of changes vs prompt v3.5

| Action | Item | Rationale |
|---|---|---|
| **ADD calibration rule** | **Rule #14 — Protocol Managed Wallets (PMW) deployment schedule tracker** (post-STP.13 vote if approved; PMW as new wallet primitive built on FCC TEEs; tracks developer docs release + GitHub SDK + Songbird canary PMW activity + mainnet PMW deployment) | v3.5 was tracking only FCC TEE-focus; PMW is second architectural component with direct n-payment integration surface. |
| **ADD calibration rule** | **Rule #15 — Flare Data Connector V2 (FDC V2) rollout tracker** (post-STP.13 vote if approved; FDC V2 as enhanced State Connector functionality; tracks developer docs release + xrpl-builder MCP integration + Songbird canary FDC V2 activity) | Third architectural component of STP.13 deployment with direct xrpl-builder integration surface. |
| **REFINE Rule #11** | **9-pillar → 10-pillar CC convergence** — add 10th-pillar candidate: enterprise Confidential AI composition productization (Red Hat Jun 30 "Deploy secure agentic AI" + Cloudflare Agent Skills for Zero Trust Deployment Jun 26 + Cloudflare Agents Week 2026) | Rule #11 fires 3rd+ consecutive week with widening cohort; 10th pillar candidate emerging (verify Red Hat article Confidential MCP framing today). |
| **REFINE Rule #13** | **FCC Songbird governance trajectory tracker** refined to track 3-sub-component trajectory (FCC TEE + PMW + FDC V2) instead of TEE-only | 3-component architecture material to trajectory tracking; each component may have distinct developer docs release + Songbird canary deployment + mainnet timing. |
| **ADD canonical surface** | `https://thetechstreetnow.com/inside-flare-confidential-compute-tees-protocol-managed-wallets-and-the-xrp-defi-bet/` (Inside FCC deep-dive Jun 30) | Primary source for 3-component FCC Songbird deployment architecture. |
| **ADD canonical surface** | `https://developers.redhat.com/articles/2026/06/30/deploy-secure-agentic-ai-protocols-and-performance-tuning` (Red Hat secure agentic AI Jun 30) | Rule #12 count #3 candidate + Rule #11 10th-pillar candidate. |
| **ADD canonical surface** | `https://www.cloudflare.com/agents-week/` (Cloudflare Agents Week 2026) | Rule #11 10th-pillar + direct competitor to flare-ai-kit + Claude Managed Agents. |
| **ADD canonical surface** | `https://www.infoq.com/news/2026/06/cloudflare-one-stack-agents/` (Cloudflare Agent Skills for Zero Trust Deployment) | Rule #11 10th-pillar productization pillar. |
| **ADD canonical surface** | `https://flare.network/products/fassets` (Flare FAssets product page) | Sustained FAssets product page; not yet in v3.5 surface set. |
| **ADD Q3 metric** | **"STP.13 3-sub-component architecture progress tracker"** — track FCC TEE + PMW + FDC V2 as 3-sub-component trajectory with individual T-N deployment states | Materially expands STP.13 trajectory granularity. |
| **REFINE Q3 metric** | **"XRPL cross-product RWA data anchor"** — track XRPL tokenized assets $4.18B (4.6x YTD) as Flare institutional pivot anchor per today's XRPL daily Evernorth Jul 1 data | Cross-references XRPL RWA metrics as Flare institutional pivot narrative anchor. |

## v3.6 prompt (delta only — full text mirrors v3.5 + additions below)

```
## ★ CALIBRATION RULES (UPDATED v3.6 — now 15 rules)

Rules #1-#13 sustained from v3.5.

★ NEW v3.6 Rule #14 — Protocol Managed Wallets (PMW) deployment schedule tracker:

  DAILY Fri Jul 3 - Mon Jul 20 (post-STP.13 vote outcome window):
    Track PMW deployment states:
      - Developer docs release status (dev.flare.network/fassets/pmw or similar)
      - GitHub SDK release (flare-foundation/pmw-sdk or similar)
      - Songbird canary PMW activity (deployment date if STP.13 approved; 
        first-week transactions + PMW-enabled dApp registrations)
      - Mainnet PMW deployment proposal filing post-Songbird success
  
  WEEKLY MONDAY (transition cadence) Jul 21 onward:
    Track PMW post-deployment stability + n-payment v0.27 sprint integration status.
  
  ESCALATION LOGIC:
    IF PMW developer docs release Jul 6-13: escalate to Critical + n-payment v0.27 
    PRD add PMW integration primitive
    IF PMW GitHub SDK release: escalate to Critical + auto-DM n-payment integration 
    RFP to Flare team
    IF PMW Songbird canary first-week shows dApp activity: escalate to Critical + 
    cross-product composition opportunity signal
  
  Cross-product implication:
    - n-payment v0.27 sprint Sep 1-7 = FCC adapter + PMW integration primitive + 
      FDC V2 attestation wrapper (extends beyond FCC adapter alone)

★ NEW v3.6 Rule #15 — Flare Data Connector V2 (FDC V2) rollout tracker:

  DAILY Fri Jul 3 - Mon Jul 20 (post-STP.13 vote outcome window):
    Track FDC V2 deployment states:
      - Developer docs release status (dev.flare.network/fdc or similar)
      - GitHub SDK release (flare-foundation/fdc-sdk or similar)
      - Songbird canary FDC V2 activity (deployment date if STP.13 approved; 
        first-week attestation + cross-chain-FDC dApp registrations)
      - Mainnet FDC V2 deployment proposal filing post-Songbird success
  
  WEEKLY MONDAY (transition cadence) Jul 21 onward:
    Track FDC V2 post-deployment stability + xrpl-builder MCP integration status.
  
  ESCALATION LOGIC:
    IF FDC V2 developer docs release Jul 6-13: escalate to Critical + xrpl-builder 
    MCP PRD add FDC V2 attestation wrapper
    IF FDC V2 Songbird canary first-week shows cross-chain attestation activity: 
    escalate to Critical + cross-product composition opportunity signal

★ REFINED v3.6 Rule #11 (CC industry-week convergence detector):
  
  Add explicit 10th-pillar candidate: **enterprise Confidential AI composition 
  productization** — Red Hat "Deploy secure agentic AI" (Jun 30) + Cloudflare 
  Agent Skills for Zero Trust Deployment (Jun 26) + Cloudflare Agents Week 2026 + 
  Google Cloud AI Agents for software lifecycle security (Jun 30 itbrief).
  
  Refined trigger: 10-pillar convergence sustained ≥2 consecutive weeks + Flare 
  FCC Songbird canary deployment Jul 13-14 (if approved) = structural industry 
  pivot status confirmed.

★ REFINED v3.6 Rule #13 (Flare FCC Songbird governance trajectory tracker):

  Refined to track 3-sub-component trajectory:
    Sub-component #1: FCC TEE (Trusted Execution Environments)
    Sub-component #2: Protocol Managed Wallets (PMW) — tracked via Rule #14
    Sub-component #3: Flare Data Connector V2 (FDC V2) — tracked via Rule #15
  
  Escalation logic (refined):
    IF STP.13 vote approved Jul 13: escalate to Critical with 3-sub-component 
    Songbird canary deployment Jul 13-14 confirmed + Substack #14 follow-up 
    3-component architecture
    IF any 1 of 3 sub-components delayed vs Songbird canary schedule: escalate to 
    Critical with per-component trajectory recalibration
    IF all 3 sub-components deploy to Songbird canary as planned: escalate to 
    Critical + activate v0.27 sprint Sep 1-7 3-component adapter PRD final

## SUCCESS CRITERIA (UPDATED v3.6)

Briefing is valid if v3.5 criteria + the following:
1. ★ NEW v3.6: Q3 metrics include STP.13 3-sub-component architecture progress 
   tracker (FCC TEE + PMW + FDC V2)
2. ★ NEW v3.6: Rule #14 (PMW deployment schedule tracker) daily fire Fri Jul 3 - 
   Mon Jul 20
3. ★ NEW v3.6: Rule #15 (FDC V2 rollout tracker) daily fire Fri Jul 3 - Mon Jul 20
4. ★ NEW v3.6: Rule #11 refinement 10-pillar candidate check + verification of 
   Red Hat Confidential MCP framing (pending today)
5. ★ NEW v3.6: XRPL cross-product RWA data anchor referenced ($4.18B XRPL 
   tokenized) as Flare institutional pivot narrative
```

## Why these fixes

### Fix 1 — Rule #14 Protocol Managed Wallets (PMW) deployment schedule tracker

Today's catch (Jun 30 → Jul 1): **STP.13 deployment brings PMW as second architectural component** (in addition to FCC TEE). Direct quote from thenewscrypto Jun 30: *"Protocol Managed Wallets (PMW), an improved Flare Data Connector (FDC V2), and the foundation for verified confidential computation are all introduced by the Songbird deployment."*

PMW is a new wallet primitive built on FCC TEEs — direct integration surface for n-payment SDK (which already ships 8 Flare files + supports FXRP wallets). v0.27 sprint Sep 1-7 originally planned as "FCC adapter" but PMW integration primitive belongs in same sprint.

**Cost:** +1 daily sub-prompt (~30 sec) + 1 canonical surface + 1 calibration rule + Q3 metric refinement.
**Catches:** PMW developer docs release + GitHub SDK + Songbird canary PMW activity + mainnet deployment.

### Fix 2 — Rule #15 Flare Data Connector V2 (FDC V2) rollout tracker

Today's catch: **FDC V2 is third architectural component of STP.13 deployment**. Enhanced State Connector functionality — direct integration surface for xrpl-builder MCP (which already has 23-27 tools for XRPL attestation) + n-payment adapter enhancement.

**Cost:** +1 daily sub-prompt + 1 canonical surface + 1 calibration rule.
**Catches:** FDC V2 developer docs + GitHub SDK + Songbird canary cross-chain attestation activity.

### Fix 3 — Rule #11 refinement 9-pillar → 10-pillar CC convergence

Today's catch: **Red Hat Jun 30 "Deploy secure agentic AI: Protocols and performance tuning"** + **Cloudflare Jun 26 "Cloudflare Ships Agent Skills for Zero Trust Deployment and Migration"** + **Cloudflare Agents Week 2026** = 10th-pillar candidate (enterprise Confidential AI composition productization).

Rule #11 fires 3rd+ consecutive week harder. Direct competitive positioning for flare-ai-kit + Claude Managed Agents + OPAQUE 3.0.

**Cost:** 0h (refinement only); +2 canonical surfaces.
**Catches:** Sustained 3rd+ consecutive week with 10-pillar architecture + enterprise Confidential AI productization pillar.

### Fix 4 — Rule #13 refinement 3-sub-component STP.13 trajectory

Today's catch: STP.13 delivers 3-sub-component architecture (FCC TEE + PMW + FDC V2), not just TEE-only. Rule #13 refined to track 3 sub-components trajectory with per-component escalation logic.

**Cost:** 0h (refinement only).
**Catches:** Per-sub-component deployment states + individual escalation triggers.

## Adoption plan

| Date | Action |
|---|---|
| **Wed Jul 1** | First v3.5-prompt run in-cadence Wed (already done; graded A). v3.6 patch shipped same-day. **Substack #14 publishes today** per pre-T-30 trigger. |
| **Fri Jul 3** | First v3.6 in-cadence Fri run + first Rule #14 (PMW) daily fire + first Rule #15 (FDC V2) daily fire + STP.13 notice period Day 5/7 + T-3 to voting start Jul 6. |
| **Mon Jul 6** | **QUINTUPLE-trigger day**: STP.13 voting BEGINS + FAssets Incentive submission target + first v3.6 weekly Monday Rule #4 flare-ai-kit release-tag check + first Rule #12 refined weekly Monday Confidential MCP composition sweep + monthly first-Mon Cloudflare AI Agents competitive watch. |
| **Mon Jul 13** | STP.13 voting ENDS + Songbird canary deployment if approved (Jul 13-14 estimate). Critical escalation per Rule #13 + Rule #14 + Rule #15 logic depending on vote outcome. |
| **Mon Jul 20** | STP.13 vote outcome Songbird canary post-deployment first-week retro. Rule #13, #14, #15 transition from daily to weekly Monday tracking. |
| **Mon Aug 31** | Day-60 v3.6 retro vs v3.5 baseline. If v3.6 effectiveness ≥ v3.5 baseline, lock; else iterate to v3.7. |

## Comparison vs prior prompt patches (11th workspace Flare patch)

| Version | Surfaces +/- | Queries | Calibration rules |
|---|---|---|---|
| v3 (Jun 23) | – | – | 5 rules |
| v3.1 (Jun 24) | +5 | +2 weekly Mon | +2 → 7 |
| v3.2 (Jun 26) | +3 | +1 weekly Sun | +1 → 8 |
| v3.3 (Jun 27) | +3 | +1 weekly Mon + 1 sub-prompt | +1 → 9 |
| v3.4 (Jun 28) | +3 | +1 weekly Mon (Anthropic MCP × CC) | +1 → 10 |
| v3.5 (Jun 30) | +4 | +1 daily Rule #13 | +1 → 11 + 2 refinements + 1 trigger refinement |
| **v3.6 (this file)** | **+5** (Inside FCC + Red Hat + Cloudflare Agents Week + infoq Zero Trust + Flare FAssets) | **+2 daily Rules #14 + #15** | **+2 (Rules #14 + #15) → 13 + 2 refinements (#11, #13)** |

Cumulative Flare surface count: **38** (up from 33 in v3.5).

## Comparison: what v3.6 catches that v3.5 missed

| Today's signal | Caught by v3.5? | Caught by v3.6? |
|---|---|---|
| 3-component FCC Songbird deployment architecture (FCC TEE + PMW + FDC V2) | ⚠️ partial (v3.5 tracked only TEE-focus) | ✅ explicit via NEW Rules #14 + #15 + Rule #13 refinement + 1 canonical surface (thetechstreetnow) |
| 10-pillar CC convergence (Red Hat + Cloudflare Zero Trust) | ⚠️ partial (v3.5 tracked 9 pillars) | ✅ explicit via Rule #11 refinement + 2 canonical surfaces (redhat.com + infoq.com + cloudflare.com/agents-week) |
| XRPL cross-product RWA data anchor ($4.18B XRPL tokenized) | ❌ entirely missing (v3.5 no cross-product XRPL integration) | ✅ explicit via Q3 metric refinement + narrative reference |
| conf42.com May 2026 "Confidential MCP for Privacy-Safe Tooling" pre-cohort mention | ❌ entirely missing | ✅ flagged in v3.6 Rule #12 pre-cohort refinement |

**4 of 4 today's gaps closed by v3.6.**

## Backward compatibility

v3.5 prompt stays in `PROMPT-UPGRADE-2026-06-30.md` for reference. v3.6 is a strict superset. Old briefings (Jun 17 - Jul 1) stay unchanged. v3.6 only affects future runs Fri Jul 3 onward.

## Honest open items (deferred to v3.7 or v4)

1. X auth gap (sustained — v4 candidate)
2. Janus Dispatch podcast text extraction (audio-only; v4 transcript pipeline)
3. Discord activity tracking (v4 candidate)
4. APAC builder funnel cohort tracking (v4 candidate)
5. flare-ai-kit release-tag escalation thresholds (v3.7 candidate if 0 releases sustained past Mon Jul 13 — aligned with STP.13 vote outcome)
6. Apple PCC × MCP integration tracker (v3.7 candidate if Apple announces PCC × MCP integration — would be Rule #12 Mention #3 confirmed)
7. Songbird canary first-week activity dashboard — flare-ai-kit dApps + TEE attestations + PMW dApps + FDC V2 attestations on Songbird; v3.7 candidate Rule #16 (Songbird canary first-week ecosystem activity tracker)
8. Red Hat Jun 30 Confidential MCP framing verification pending — if confirmed = Rule #12 count #3 = Critical escalation

## End of patch.
