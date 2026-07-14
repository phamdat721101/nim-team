# 00 — TL;DR v2 · OpenX Health (AI-solution-only positioning)

> **v2 reframing**: same product as v1; healthcare-IT vocabulary throughout. Hospital CMIO/CISO/CFO never sees the words "blockchain", "web3", "crypto", "wallet", "stablecoin", "on-chain". Full reframing dictionary at [`_reframing-dictionary.md`](./_reframing-dictionary.md). v1 docs archived for internal reference.

**Date:** 2026-06-25 (Thu, late evening) · **Session:** OpenX Health v2 — AI-only positioning · **Owner:** Pham · **Status:** doc-only sprint; GTM starts Mon Jul 14.

## The 5-line summary

1. **Hospital AI adoption hit critical mass mid-2026**: 62% of Epic hospitals run ambient AI; 45% of Tier-1/2 hospitals globally have 3+ agentic workflows in production; Hippocratic AI alone hit 180M patient interactions across Cleveland Clinic + Northwestern + Ochsner + UHS.
2. **The unmet need is verifiable AI compliance**: existing vendors (DAX + Abridge + Suki + Hippocratic) ship great clinical models BUT (a) require BAA signing, (b) lack hardware-verified execution proofs, (c) charge per-clinician SaaS that scales wrong for utilization-variable workflows like prior auth, (d) hold PHI in their own cloud.
3. **OpenX Health already has the missing 5-pillar substrate**: confidential computing per inference (Intel TDX enclaves) + per-query metered billing + verifiable clinician credentials + self-hosted PHI inference option + open-source MIT-licensed code.
4. **OpenX Health is the vertical positioning + 3 small additions**: HIPAA BAA template + SMART on FHIR adapter (~600 LOC, 6-day build) + landing page at openx.health. **Zero new core infrastructure.**
5. **30-day pipeline target**: ship landing + sign 1 LOI from hospital CMIO. **90-day**: 3 pilots in production. **180-day**: 1 enterprise contract $25-50K/mo + 2 case studies + 1 ARPA-H grant submission ($50-200K).

## Top action today (2026-06-25)

**Lock the v2 proposal + landing page spec.** Doc-only — no code touched today.

**~3h Pham time today:**
1. Build reframing dictionary (done; canonical at `_reframing-dictionary.md`)
2. Rewrite 5-pillar pitch in healthcare-IT vocabulary (this file)
3. Rewrite proposal v2 with AI-only language (`04-proposal-v2.md`)
4. Rewrite landing page spec v2 (`05-landing-page-v2.md`)
5. Light-edit 06-gstack F12 framing
6. Update workspace README + topic README

Build sprints unchanged from v1: SMART on FHIR adapter Week-2 (Jul 7-12); landing page build Week-3 (Jul 14-18); outbound DM campaign Week-4 (Jul 21-25).

## The 5-pillar pitch (v2 wording)

| Pillar | Hospital pain solved | Existing vendor gap |
|---|---|---|
| **P1 — BAA-eligible business associate** | Legal precondition for any AI vendor to touch PHI | Table-stakes; everyone has it |
| **P2 — Confidential computing per inference** (Intel TDX hardware-isolated enclaves) | Hardware-verified execution proof for HIPAA Security Rule §164.312(b) audit; defensive medicine evidence when AI-augmented decision is litigated | None — DAX/Abridge/Suki/Hippocratic all rely on standard cloud audit logs (which are self-attested, not hardware-verified) |
| **P3 — Per-query metered billing** ($0.001-$0.50/call, monthly fiat invoicing) | Avoid $50-100K/yr per-seat SaaS lock-in; pay only for actual utilization (variable across prior-auth + denial + radiology workflows) | DAX/Suki charge $30-60/clinician/mo; Hippocratic charges $9-20/hr; **OpenX Health is the only sub-cent-per-call rail** |
| **P4 — Self-hosted inference option** (`agents.endpoint_url` config) | PHI never crosses your firewall; OpenX provides marketplace + payment + audit + identity infrastructure, your IT runs the inference on your GPUs | DAX/Abridge cloud-only; Hippocratic premium tier only (not productized) |
| **P5 — Verifiable clinician credentials** (W3C VC-style; NPI/DEA-bound) | Cryptographic identity for every clinical AI action; auditor traces every recommendation to verified clinician identity | None — verifiable-credential standards are novel in healthcare; OpenX Health is first-mover |

**Combination claim**: *"Only platform that satisfies all 5 simultaneously in 2026. The confidential-computing + per-query metering + verifiable-credential + self-hosted-inference combination is structural — replicating requires confidential-computing hardware + usage-based billing + W3C VC + on-prem inference primitives that fewer than 5 vendors can ship within 18 months."*

## Aggregate Gstack: 43/45 (preview — unchanged from v1)

Per-frame analysis in [`06-gstack-15-frame-scoring.md`](./06-gstack-15-frame-scoring.md) with v2 F12 framing.

| Frame | Score | v2 framing note |
|---|---|---|
| F1 cash flow | 3/3 | Per-query metered billing already in production |
| F2 convergence | 3/3 | 7 datapoints same 30-day window (Hippocratic 180M / Microsoft Agent 365 / Mayo PARADIGM / 62% Epic ambient / Polaris 5.0 + Apple PCC + Anthropic Confidential Inference) |
| F3 only-X | 3/3 | Only platform combining all 5 v2 pillars above |
| F4 leader-in-growing-space | 2/3 | DAX + Abridge lead ambient documentation; OpenX leads the (empty) verifiable-AI-compliance sub-segment |
| F5 anti-establishment | 3/3 | Open-source + anti-vendor-cloud-PHI + anti-per-seat-SaaS by construction |
| F6 reflexive loop | 3/3 | Every BAA-eligible deployment becomes a reference case |
| F7 burden-of-proof | 3/3 | Cryptographic execution proof flips audit burden from "trust the vendor" to "verify the enclave attestation" |
| F8 tail optionality | 3/3 | 7 tail options stack on the same platform infrastructure |
| F9 structural forcing | 3/3 | HIPAA + GDPR Article 9 + Medicare WISeR errors + ONC HTI-1 — 4 forcing functions same 18-month window |
| F10 convenience moat | 3/3 | 5-min agent deploy via PRD-G self-service onboarding API |
| F11 composability | 3/3 | 5 open-standard compositions (SMART on FHIR + per-query metered billing + W3C VC + Confidential Compute + Anthropic MCP) |
| F12 contrarian-defensible | 3/3 | Confidential computing + per-query billing + verifiable credentials + SMART + BAA combination requires fewer than 5 vendors to ship within 18 months |
| F13 low-float / contrarian pre-cohort | 2/3 | No token; climbs to 3/3 once 3 hospital pilots in production with ≥ $5K MRR |
| F14 rebalancing | 3/3 | Healthcare ACV is 5-10x generalist agents; rebalances OpenX seller mix |
| F15 anti-establishment open-source | 3/3 | MIT + npm + MCP + open standards stack |

**Pessimistic floor**: 38/45 if 3 specific Tigers fire (Microsoft confidential-compute / pilots stall / BAA legal risk).
**Day-90 climb**: 44/45 once F4 → 3/3 with 3 pilots live.
**Day-180 climb**: 45/45 once F13 → 3/3 with cohort stabilized at ≥ $5K MRR.

## 90-day weighted pipeline (unchanged from v1)

| Source | $ ceiling | Probability | Weighted |
|---|---|---|---|
| 1 mid-size US hospital pilot (300-1500 beds) | $25K/mo × 12 = $300K | 15% (Day-90 stage) | $45K |
| ARPA-H PARADIGM-style grant (rural healthcare AI) | $200K | 25% | $50K |
| EU regulated-industry pilot (GDPR Article 9 framing) | $50K/mo × 6 = $300K | 8% | $24K |
| Confidential AI Cloud Showcase (healthcare reference impl) | $25K | 50% | $12.5K |
| Substack #19 ad-sponsored variant | $5K | 50% | $2.5K |
| **Day-90 weighted total** | | | **~$134K cash** |

Plus in-kind: Mayo Clinic Innovation Exchange listing + healthcare-reference-impl PR + Anthropic Healthcare Skill Catalog + AHA Center for Health Innovation feature.

## 30/60/90/180 milestone roadmap (unchanged)

| Day | Date | Milestone | Owner |
|---|---|---|---|
| Day 0 | Thu Jun 25 (today) | Proposal v2 + landing page spec v2 locked | Pham doc-only |
| Day 7 | Thu Jul 2 | SMART on FHIR adapter prototype (~600 LOC) | Pham + 1 review |
| Day 14 | Thu Jul 9 | BAA template + SOC 2 Type II roadmap doc | Pham + outsourced compliance counsel ($2-5K) |
| Day 21 | Thu Jul 16 | Landing page live at openx.health (or openx.dev/health) | Pham builds; ~16h Next.js work |
| Day 30 | Sun Jul 25 | 12 cold DMs sent to named hospital CMIOs + 1 LOI signed | Pham outbound |
| Day 60 | Tue Aug 25 | 1 pilot in production (≥ 1 paid call/day) + ARPA-H grant submitted | Pham + clinical advisor |
| Day 90 | Wed Sep 23 | 3 pilots in production + first $5K MRR aggregate | Pham + clinical advisor |
| Day 180 | Mon Dec 22 | 1 enterprise contract $25-50K/mo signed + 2 case studies published + Confidential AI healthcare ref-impl PR | Pham + clinical advisor + comm counsel |

## Day-21 ship-gate (Thu Jul 16) — unchanged

Decision rule: if fewer than 3 of 5 are true → freeze Week-4 outreach + write 1-page retro:
1. SMART on FHIR adapter ships with passing tests
2. BAA template legal-reviewed (or outsourced-counsel agreement signed)
3. Landing page live and passing Lighthouse 90+ on mobile + desktop
4. ≥ 5 of 12 cold-DM CMIO targets identified by name + LinkedIn confirmed
5. PRD-G self-service onboarding API shipped + producing bearer tokens for hospital developers to register clinical agents

## What this v2 proposal does NOT do (unchanged)

- **No new OpenX core infrastructure work.** Confidential computing + per-query metering + verifiable credentials + self-hosted endpoint + self-service onboarding API — all already shipped or in flight.
- **No head-on compete with ambient documentation.** DAX + Abridge + Suki own that segment; OpenX Health targets adjacent workflows (prior auth + claims denial + decision support + radiology + trials + nurse handoff + eligibility).
- **No direct EHR vendor partnership Day-1.** Ship against open SMART on FHIR spec; Epic App Orchard certification = Day-90+ milestone.
- **No autonomous clinical decision-making.** Every clinical agent ships with `assistive_only: true` + `requires_clinician_approval: true` defaults; human-in-the-loop is structural.

## Locked sentence v2 (the one-line pitch)

*"OpenX Health is the only HIPAA-eligible AI marketplace where every clinical inference runs in a confidential computing enclave (Intel TDX — same hardware-isolation technology Apple Private Cloud Compute, Anthropic Confidential Inference, and Google Cloud Confidential Computing use), every inference produces a cryptographic execution proof recorded in a tamper-evident audit ledger for HIPAA audit, every clinical agent action is cryptographically bound to verifiable clinician credentials (NPI/DEA-attested), every workflow is priced per-query with monthly fiat invoicing (no per-seat SaaS lock-in), and your hospital can self-host inference so PHI never leaves your firewall. Same proven AI infrastructure that already serves the broader agentic-AI marketplace — repositioned for healthcare, with HIPAA BAA, SMART on FHIR integration, and SOC 2 Type II roadmap built in."*

## Pre-mortem one-page — same risks, v2 phrasing

**5 Tigers (real risks)**:
- T1 (35%): Microsoft Agent 365 ships hardware-attested clinical agents within 60 days → F12 → 2; mitigation = positioning shift to "the open alternative to Microsoft Agent 365"
- T2 (40%): No hospital CMIO responds to outbound DM by Day-30 → F4 sticks at 2; mitigation = warm intros via Pham's network + Mayo Clinic Innovation Exchange listing
- T3 (50%): Pham calendar overflow → 1-week slip; mitigation = doc-only delivery this session
- T4 (25%): BAA legal liability surfaces in proposal review → reputation risk; mitigation = outsource legal review + industry-standard BAA template
- T5 (30%): Hospital procurement timeline is 9-18 months → Day-90 pilot milestone unrealistic; mitigation = redefine "pilot in production" as "1 paid call/day in non-production EHR sandbox"

**5 Paper Tigers** (overblown concerns): full Epic App Orchard Day-1 / hospitals don't pay per-call / confidential computing isn't HIPAA-recognized / per-query pricing too unpredictable / AI-marketplace too novel for healthcare buyers — all dismantled.

**5 Elephants** (uncomfortable but real): Pham single-point-of-failure / clinical liability for AI errors / hospital sales cycle 9-18 months / HIPAA technical compliance depth / brand reputation if BAA terms get litigated — all flagged for explicit investigation.

**Weighted-risk score: 5.20/15** (acceptable "ship-it" zone < 6/15 per Gstack methodology); slightly higher than PRD-G (4.05) due to T5 hospital procurement timeline reality.

## Cross-product impact (unchanged from v1)

- **PRD-G ASST** (Jul 1-9 sprint, sister PRD this morning): provides the bearer-token API primitive that lets hospital developers register clinical AI agents in 1 API POST (vs 5-step wizard); OpenX Health's developer-onboarding flow depends on it
- **n-payment**: the per-query metered billing protocol underneath; OpenX Health is a buyer of n-payment-routed outbound paid services (e.g., medical literature search APIs)
- **xrpl-builder MCP**: 23 → 27 MCP tools; OpenX Health agents installable in Claude Desktop / Cursor at chart-side for SOAP-note synthesis
- **hypermove.dev**: Sprint 1 Aug 1 lighthouse demo can cite OpenX Health as the "regulated-industry vertical" example
- **bd-team workspace**: clinical-workflow SKILL.md files become a new category in `~/.kiro/skills/`

## What to read next

- [`_reframing-dictionary.md`](./_reframing-dictionary.md) — term-by-term translation rules
- [`04-proposal-v2.md`](./04-proposal-v2.md) — the customer-facing proposal in healthcare-IT vocabulary
- [`05-landing-page-v2.md`](./05-landing-page-v2.md) — section-by-section landing page spec
- (v1 internal reference: `00-tldr.md`, `04-proposal-openx-for-hospitals.md`, `05-landing-page-spec-openx-health.md`)

End.
