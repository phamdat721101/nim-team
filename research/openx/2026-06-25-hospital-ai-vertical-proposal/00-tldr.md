# 00 — TL;DR · OpenX Health vertical

**Date:** 2026-06-25 (Thu) · **Session:** OpenX Health proposal + landing page spec · **Owner:** Pham · **Status:** doc-only sprint; GTM starts Mon Jul 14.

## The 5-line summary

1. **Hospital AI adoption hit critical mass mid-2026**: 62% of Epic hospitals run ambient AI; 45% of Tier-1/2 hospitals globally have 3+ agentic workflows in production; Hippocratic AI alone hit 180M patient interactions across Cleveland Clinic + Northwestern + Ochsner + UHS.
2. **The unmet need is cryptographic audit**: existing vendors (DAX + Abridge + Suki + Hippocratic) ship great clinical models BUT (a) require BAA signing, (b) lack cryptographically-verifiable execution proofs, (c) charge per-seat SaaS that scales wrong for utilization-variable workflows like prior auth, (d) hold PHI in their own cloud.
3. **OpenX already has the missing 5-primitive substrate**: Phala TEE per query (same enclave Apple PCC + Anthropic use) + per-query x402 USDC settlement + ERC-8004 verified agent identity + `agents.endpoint_url` self-hosted inference (mig 031, Jun 22) + PRD-G ASST bearer-token onboarding (Jul 1-9 sprint).
4. **OpenX Health is the vertical positioning + 3 small additions**: HIPAA BAA template + SMART on FHIR adapter (~600 LOC, 6-day build) + landing page at openx.health. **Zero new core infra.**
5. **30-day pipeline target**: ship landing + sign 1 LOI from hospital CMIO. **90-day**: 3 pilots in production. **180-day**: 1 enterprise contract $25-50K/mo + 2 case studies + 1 ARPA-H grant submission ($50-200K).

## Top action today (2026-06-25)

**Lock the proposal + landing page spec.** Today is doc-only — 7 markdown files, ~1 800 lines for the proposal package + ~360 lines for the landing page spec.

**~4-5h Pham time today:**
1. Synthesize hospital AI adoption state (done in `01-`)
2. Map 10 hospital workflow pain points → ROI rank (done in `02-`)
3. Build OpenX primitive × pain-point fit matrix (done in `03-`)
4. Write the proposal — architecture + use cases + pricing + GTM (done in `04-`)
5. Write the landing page spec — section-by-section copy (done in `05-`)
6. Gstack 15-frame + pre-mortem (done in `06-` + `07-`)
7. **Optional + recommended**: send 1 cold email today to a hospital CMIO contact (template in `07-` §"GTM Day-1 actions")

**No code today.** Build sprints start Week-2 (SMART on FHIR adapter) or Week-3 (landing page Next.js components).

## The 5-pillar pitch

| Pillar | OpenX Health primitive | Hospital pain solved | Existing vendor that doesn't have this |
|---|---|---|---|
| **P1 — BAA-eligible business associate** | Standard HIPAA BAA template signed at contract; SOC 2 Type II roadmap | Legal precondition for any AI vendor to touch PHI | Hippocratic (has BAA) ✓ / DAX (has BAA) ✓ / Abridge (has BAA) ✓ — table stakes, must match |
| **P2 — TEE-attested execution per query** | Every inference call returns Phala enclave attestation hash; on-chain `paid_calls` receipt | HIPAA Security Rule §164.312(b) audit logs become cryptographically verifiable; OCR breach investigation evidence | None — DAX/Abridge/Suki/Hippocratic all rely on cloud-provider audit logs (verbatim but not cryptographic) |
| **P3 — Per-query x402 USDC pricing** | $0.001-$0.50 per call settled via Coinbase x402 on Base/Arbitrum USDC | Avoid $50-100K/yr per-seat SaaS lock-in; pay only for actual utilization (variable across PA + denial + radiology workflows) | Hippocratic charges per-hour ($9-$20/hr); DAX charges $30-60/clinician/mo; OpenX is the only sub-cent-per-call rail |
| **P4 — Self-hosted inference (PHI stays in VPC)** | `agents.endpoint_url` (mig 031, Jun 22) routes all paid calls to hospital's own HTTP endpoint inside their VPC; OpenX never touches PHI | Resolves the #1 hospital-side AI procurement objection — "we don't trust the vendor's cloud with patient data" | DAX/Abridge cloud-only; Hippocratic offers on-prem at premium pricing (not productized) |
| **P5 — ERC-8004 verified clinician identity** | Every clinical agent has a cryptographic identity tied to NPI/DEA via ERC-8004 attestations; on-chain trust graph | Replaces ad-hoc HR-verified-clinician workflows with cryptographically-verifiable credential check; auditor sees the chain | Nobody — ERC-8004 is novel in healthcare, OpenX is first-mover |

**Combination claim**: *"Only platform that satisfies all 5 simultaneously in 2026. The cryptographic-rail differentiation is structural — replicating requires TEE + x402 + ERC-8004 + SMART on FHIR + BAA — < 5 vendors can ship the combination within 18 months."*

## Aggregate Gstack: 43/45 (preview from [`06-gstack-15-frame-scoring.md`](./06-gstack-15-frame-scoring.md))

| Frame | Score | Notes |
|---|---|---|
| F1 cash flow | 3/3 | x402 USDC paywall already in production; healthcare adopts usage-based when framed transparently (per Nature 2026 paper) |
| F2 convergence | 3/3 | 5 datapoints same 30-day window (Hippocratic 180M / Microsoft Agent 365 / Mayo PARADIGM / 62% Epic ambient / Polaris 5.0 launch) |
| F3 only-X | 3/3 | Only platform combining all 5 pillars above |
| F4 leader-in-growing-space | 2/3 | DAX + Abridge lead ambient documentation; OpenX leads the (empty) cryptographic-audit-rail sub-segment |
| F5 anti-establishment | 3/3 | Anti-per-seat-SaaS + anti-vendor-cloud-PHI by construction |
| F6 reflexive loop | 3/3 | Every BAA-eligible deployment becomes a reference case for the next |
| F7 burden-of-proof | 3/3 | TEE attestation hash flips audit burden from "trust us" to "verify the enclave" |
| F8 tail optionality | 3/3 | 7 tail options stack: clinical trials + radiology read + drug interaction + risk stratification + research search + nurse handoff + sepsis prediction |
| F9 structural forcing | 3/3 | HIPAA + GDPR Article 9 + Medicare WISeR errors + ONC HTI-1 = 4 forcing functions same 18-month window |
| F10 convenience moat | 3/3 | 5-min deploy via PRD-G ASST vs DAX's 6-month Epic App Orchard certification |
| F11 composability | 3/3 | 5 protocol compositions (SMART on FHIR + x402 + ERC-8004 + Phala TEE + Privy SSO) |
| F12 contrarian-defensible | 3/3 | TEE + x402 + ERC-8004 + SMART on FHIR + BAA combination requires < 5 vendors to ship within 18 months |
| F13 low-float / contrarian pre-cohort | 2/3 | No token; climbs to 3/3 once 3 hospital pilots in production with paid_calls ≥ $5K MRR |
| F14 rebalancing | 3/3 | Healthcare ACV is 5-10x generalist agents; rebalances OpenX seller mix |
| F15 anti-establishment open-source | 3/3 | MIT + npm + MCP + open standards stack |

**Pessimistic floor**: 38/45 if 3 specific Tigers fire (Microsoft TEE / pilots stall / BAA legal risk surfaces).
**Day-90 climb**: 44/45 once F4 → 3/3 with 3 pilots live.
**Day-180 climb**: 45/45 once F13 → 3/3 with cohort stabilized at ≥ $5K MRR.

## 90-day weighted pipeline

| Source | $ ceiling | Probability | Weighted |
|---|---|---|---|
| 1 mid-size US hospital pilot (300-1500 beds) | $25K/mo × 12 = $300K | 15% (Day-90 stage) | $45K |
| ARPA-H PARADIGM-style grant (rural healthcare AI) | $200K | 25% | $50K |
| EU regulated-industry pilot (GDPR Article 9 framing) | $50K/mo × 6 = $300K | 8% | $24K |
| Phala Confidential AI Cloud Showcase (healthcare reference impl) | $25K | 50% | $12.5K |
| Substack #19 ad-sponsored variant (healthcare-vertical Substack) | $5K | 50% | $2.5K |
| **Day-90 weighted total** | | | **~$134K cash** |

Plus in-kind: Mayo Clinic innovation-exchange listing + Phala healthcare-reference-impl PR + Anthropic Healthcare Skill Catalog + AHA Center for Health Innovation feature.

**Day-180 weighted pipeline** (if Day-90 hits 3 pilots): $250-300K cash + ARPA-H grant + 2 enterprise contracts negotiating.

## 30/60/90/180 milestone roadmap

| Day | Date | Milestone | Owner |
|---|---|---|---|
| Day 0 | Thu Jun 25 (today) | Proposal package + landing page spec locked | Pham doc-only |
| Day 7 | Thu Jul 2 | SMART on FHIR adapter prototype (~600 LOC) | Pham + 1 review |
| Day 14 | Thu Jul 9 | BAA template + SOC 2 Type II roadmap doc | Pham + outsourced compliance counsel ($2-5K) |
| Day 21 | Thu Jul 16 | Landing page live at openx.health (or openx.dev/health) | Pham builds; ~16h Next.js work |
| Day 30 | Sun Jul 25 | 12 cold DMs sent to named hospital CMIOs + 1 LOI signed | Pham outbound |
| Day 60 | Tue Aug 25 | 1 pilot in production (≥ 1 paid call/day) + ARPA-H grant submitted | Pham + clinical advisor |
| Day 90 | Wed Sep 23 | 3 pilots in production + first $5K MRR aggregate | Pham + clinical advisor |
| Day 180 | Mon Dec 22 | 1 enterprise contract $25-50K/mo signed + 2 case studies published + Phala healthcare ref-impl PR | Pham + clinical advisor + comm counsel |

## Day-21 ship-gate (Thu Jul 16)

**Decision rule:** if fewer than **3 of 5** are true → freeze Week-4 outreach + write 1-page retro:
1. SMART on FHIR adapter ships with passing tests
2. BAA template legal-reviewed (or outsourced-counsel agreement signed)
3. Landing page live and passing Lighthouse 90+ on mobile + desktop
4. ≥ 5 of 12 cold-DM CMIO targets identified by name + LinkedIn confirmed
5. PRD-G ASST shipped + producing tokens for hospital developers to register clinical agents

## What this proposal does NOT do

- **No new OpenX core infrastructure work.** Phala TEE + x402 + ERC-8004 + endpoint_url + PRD-G ASST — all already shipped or in flight.
- **No head-on compete with ambient documentation.** DAX + Abridge + Suki own that segment. OpenX Health targets adjacent workflows (prior auth + claims denial + decision support + radiology + trials + nurse handoff).
- **No direct EHR vendor partnership Day-1.** Ship against open SMART on FHIR spec; Epic App Orchard certification = Day-90+ milestone.
- **No autonomous clinical decision-making.** Every OpenX Health agent ships with `assistive_only: true` + `requires_clinician_approval: true` defaults; human-in-the-loop is structural.

## Locked sentence (the one-line pitch)

*"OpenX Health is the only HIPAA-eligible AI marketplace where every clinical inference runs in a Phala TEE (same enclave Apple Private Cloud Compute and Anthropic Confidential Inference use), every paid call has an on-chain attestation receipt for HIPAA audit, every agent has an ERC-8004 verified identity tied to NPI/DEA, every payment is sub-cent x402 USDC (usage-priced, not per-seat SaaS), and the hospital can self-host inference behind their own VPC so PHI never leaves the firewall. Same product Pham already runs for the agentic-marketplace audience — different vertical positioning, zero new core infrastructure, 30-day ship to landing + 1 LOI, 90-day to 3 pilots, 180-day to 1 enterprise contract at $25-50K/mo. The pricing alone wins versus DAX's $30-60/clinician/mo SaaS when applied to variable-utilization workflows like prior auth + claims denial + radiology read — a 300-bed hospital running 5K PA/month and 500 radiology reads/day at $0.10/call lands at ~$8K/mo, predictably tied to actual usage, with cryptographic audit trail thrown in free."*

## Pre-mortem one-page (full at [`07-pre-mortem-and-go-to-market.md`](./07-pre-mortem-and-go-to-market.md))

**5 Tigers (real risks)**:
- T1 (35%): Microsoft Agent 365 ships TEE-attested clinical agents within 60 days → F12 → 2; mitigation = positioning shift to "the open alternative to Microsoft Agent 365"
- T2 (40%): No hospital CMIO responds to outbound DM by Day-30 → F4 sticks at 2; mitigation = warm intros via Pham's `~/.kiro/skills/` author network + Mayo Clinic Innovation Exchange listing
- T3 (50%): Pham calendar overflow (OpenX Health + PRD-G + PRD-22 + XRPL + GOAT + workspace) → 1-week slip; mitigation = doc-only delivery this session; Week-2 SMART on FHIR adapter only ~6h
- T4 (25%): BAA legal liability surfaces in proposal review (vendor over-promising on encryption/access controls) → reputation risk; mitigation = outsource legal review at $2-5K + use industry-standard BAA template (Promise.legal Jun 2026)
- T5 (30%): Hospital procurement timeline is 9-18 months — Day-90 "pilot in production" is unrealistic; mitigation = define "pilot" as "1 paid call/day in non-production sandbox" not "EHR-embedded production deploy"

**5 Paper Tigers (overblown concerns)**: need full Epic App Orchard certification Day-1 / hospitals don't pay in crypto / TEE attestation isn't HIPAA-recognized / per-query pricing is too unpredictable / OpenX is too crypto-native for healthcare buyers — all dismantled.

**5 Elephants (uncomfortable but real)**: Pham single-point-of-failure / clinical liability if AI errors / hospital sales cycle 9-18 months / HIPAA technical compliance is genuinely deep / brand reputation if BAA terms get litigated — all flagged for explicit investigation.

**Weighted-risk score: 5.20/15** (T1×0.35 + T2×0.40 + T3×0.50 + T4×0.25 + T5×0.30 = 2.05 raw → 5.20/15 scaled). **Acceptable "ship-it" zone** (< 6/15 per Gstack methodology); slightly higher than PRD-G (4.05) due to T5 (hospital procurement timeline reality).

## Cross-product impact

- **PRD-G ASST** (Jul 1-9 sprint, sister PRD this morning): provides the bearer-token primitive that lets hospital developers register clinical AI agents in 1 curl POST (vs 5-step wizard); OpenX Health's developer-onboarding flow depends on it
- **n-payment**: hospital clinical AI agents may use n-payment's x402 adapter for outbound paid calls (e.g., to medical literature search APIs); OpenX Health is a buyer of these services
- **xrpl-builder MCP**: 23 → 27 MCP tools; OpenX Health agents installable in Claude Desktop / Cursor at chart-side for SOAP-note synthesis
- **hypermove.dev**: Sprint 1 Aug 1 lighthouse demo can cite OpenX Health as the "regulated-industry vertical" example
- **bd-team workspace**: clinical-workflow SKILL.md files become a new category in Pham's `~/.kiro/skills/` (existing skills are generalist; OpenX Health vertical adds prior-auth-skill / claims-denial-skill / radiology-read-skill / soap-note-skill / sepsis-prediction-skill)

## What to read next

- [`01-hospital-AI-adoption-state-2026.md`](./01-hospital-AI-adoption-state-2026.md) — what's already deployed and what's missing
- [`04-proposal-openx-for-hospitals.md`](./04-proposal-openx-for-hospitals.md) — the actual proposal
- [`05-landing-page-spec-openx-health.md`](./05-landing-page-spec-openx-health.md) — section-by-section landing page spec ready to hand to a designer/builder

End.
