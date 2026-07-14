# 2026-06-25 — OpenX Health Vertical Proposal + Landing Page Spec

> **⚠️ v5 VIETNAMESE NOW CANONICAL FOR CAN THO + VIETNAM MARKET (Thu Jun 25 late evening, Vietnam-market expansion)**: Vietnamese-language landing page for Can Tho (Mekong Delta) hospital outreach + Vietnamese AI Law 134/2025/QH15 compliance positioning. **NO pricing on landing page** per Vietnamese B2B norm. Use **[`05-landing-page-v5-vietnamese.md`](./05-landing-page-v5-vietnamese.md)** for openx.health/vi. Research context at **[`08-can-tho-vietnam-research.md`](./08-can-tho-vietnam-research.md)**.
>
> **v4 LANDING PAGE CANONICAL FOR US/ENGLISH MARKET**: plain English landing page at **[`05-landing-page-v4.md`](./05-landing-page-v4.md)** for openx.health (English). Technical depth (Liam methodology, confidential computing, SMART on FHIR, BAA legal clauses) moves to nested subpages (`/for-cio`, `/for-ciso`, `/for-it-team`, `/methodology`).
>
> **v3 PROPOSAL STAYS CANONICAL FOR BUYER CONVERSATIONS**: when a hospital books a call from the v4/v5 landing page, the conversation works through the v3 proposal document (`04-proposal-v3.md`). Different artifact, different audience: visitor (landing v4/v5) → call → buyer (proposal v3).
>
> **v3 services pivot**: OpenX Health is **AI workflow setup services**, not a marketplace product. Uses Liam Molly's 5-phase "AI Makeover" methodology from YouTube `lLrKuF0YDyw`. Marketplace deferred to Phase 2 (Day-365+). Methodology breakdown in [`_liam-methodology-applied.md`](./_liam-methodology-applied.md).
>
> *"Bệnh viện của Quý vị. Thông minh hơn. Trong 12 tuần. Chúng tôi xây dựng các công cụ AI để xử lý giấy tờ, giúp bác sĩ và điều dưỡng tập trung vào bệnh nhân. Tuân thủ Luật AI Việt Nam 134/2025. Đặt lịch tư vấn miễn phí 30 phút."*

## Files

| # | File | Purpose | Lines |
|---|---|---|---|
| 0 | [`00-tldr.md`](./00-tldr.md) | Top action + Gstack + Q3/Q4 metrics + locked sentence + 5-pillar pitch | ~280 |
| 1 | [`01-hospital-AI-adoption-state-2026.md`](./01-hospital-AI-adoption-state-2026.md) | AutoResearch — clinical AI vendor landscape Jun 2026 (Abridge / Microsoft DAX / Suki / Hippocratic / Mayo / Epic AI) | ~280 |
| 2 | [`02-hospital-workflow-pain-points.md`](./02-hospital-workflow-pain-points.md) | The 10 specific hospital workflows ranked by ROI + adoption maturity | ~260 |
| 3 | [`03-openx-fit-gap-matrix.md`](./03-openx-fit-gap-matrix.md) | OpenX primitive × hospital pain point fit matrix; identifies 6 load-bearing wins | ~240 |
| 4 | [`04-proposal-openx-for-hospitals.md`](./04-proposal-openx-for-hospitals.md) | The actual proposal — OpenX Health architecture + 6 use cases + pricing + compliance posture + 90-day GTM | ~360 |
| 5 | [`05-landing-page-spec-openx-health.md`](./05-landing-page-spec-openx-health.md) | Full landing page spec — wireframe + section-by-section copy + technical implementation + 8 SEO keywords | ~360 |
| 6 | [`06-gstack-15-frame-scoring.md`](./06-gstack-15-frame-scoring.md) | Per-frame analysis + 43/45 aggregate + climb path to 45 by Day-180 | ~210 |
| 7 | [`07-pre-mortem-and-go-to-market.md`](./07-pre-mortem-and-go-to-market.md) | 5 Tigers + 5 Paper Tigers + 5 Elephants + 30/90/180 GTM + weighted-risk score | ~230 |

**Total: ~2 220 lines · ~130 KB · proposal is doc-only (no engineering sprint required) · GTM starts Mon Jul 14.**

## The locked sentence

*"Hospitals don't need another AI vendor; they need an AI infrastructure layer that satisfies five constraints simultaneously — (1) BAA-eligible business associate, (2) TEE-attested execution per query for HIPAA audit, (3) usage-based pricing instead of per-seat SaaS lock-in, (4) EHR-embedded via SMART on FHIR, and (5) self-hostable so PHI never leaves the hospital's VPC. The first 4 are emerging table-stakes (DAX + Abridge + Suki + Hippocratic each solve 2-3); the 5th is the structural moat. OpenX already runs every inference in a Phala TEE (same enclave Apple PCC, Anthropic Confidential Inference, and Venice all use), already settles in per-query x402 USDC (usage-priced by construction), already supports `agents.endpoint_url` for self-hosted inference (mig 031, Jun 22), already issues bearer JWT tokens via PRD-G ASST (Jul 1-9 sprint) for autonomous clinical agent self-onboard. Add a HIPAA BAA template + SOC 2 Type II roadmap + an EHR-side SMART on FHIR adapter + a healthcare-vertical landing page at openx.health → OpenX Health is shipped on the existing cryptographic substrate with zero new core infrastructure work. The hospital pays per query for a Mayo-clinic-comparable inference quality, gets an on-chain attestation receipt for every clinical decision, and never sends a single byte of PHI to OpenX's servers. The same product Pham already runs serves 1100-agent agentic-marketplace buyers and 300-bed regional hospital CMIOs — different vertical positioning, same code."*

## What this delivers

### A — A proposal document (~1 800 lines across 7 PRD files)

7 sub-documents covering:
1. **The state of hospital AI adoption** — what 62% of Epic hospitals have already deployed; what's missing
2. **10 specific hospital workflow pain points** ranked by ROI and adoption-readiness
3. **OpenX primitive → pain-point fit matrix** — which OpenX capabilities are load-bearing for which workflow
4. **The OpenX Health proposal** — architecture, 6 use cases, pricing, compliance posture, 90-day GTM
5. **Gstack 15-frame scoring** — aggregate 43/45 with climb to 45 by Day-180
6. **Pre-mortem + go-to-market plan** — 5 Tigers / 5 Paper Tigers / 5 Elephants + weighted-risk score

### B — A landing page specification (~360 lines)

Section-by-section spec for `openx.health` (or `openx.dev/health`):
- Hero + sub-hero + 3 CTAs
- 9 content sections
- Copy for every block (headlines, body, CTA labels)
- Wireframe annotations
- Mobile-vs-desktop considerations
- 8 SEO target keywords
- Technical implementation notes (Next.js 14 conventions matching existing OpenX frontend)
- Analytics + conversion event plan

### C — A 30/90/180 GTM plan

| Window | Outcome | Headcount |
|---|---|---|
| Day-30 (Jul 25) | OpenX Health landing live + 1 LOI from hospital CMIO | Pham solo |
| Day-90 (Sep 23) | 3 hospital pilots in production (≥ 1 paid call/day each) | Pham + part-time clinical advisor |
| Day-180 (Dec 22) | 1 enterprise contract signed ($25-50K/mo) + 2 published case studies | Pham + clinical advisor + outsourced compliance counsel |

## Aggregate Gstack: 43/45

**Frame-by-frame** in [`06-gstack-15-frame-scoring.md`](./06-gstack-15-frame-scoring.md). Preview:

- **F1 cash-flow**: 3/3 (x402 USDC paywall already ships; healthcare adopts usage-based when properly framed)
- **F2 convergence**: 3/3 (62% Epic hospitals + 45% global Tier-1/2 + Hippocratic 180M interactions + Microsoft Agent 365 + Mayo PARADIGM ARPA-H = 5+ datapoints same window)
- **F3 only-X**: 3/3 (only HIPAA-eligible AI marketplace combining TEE attestation per query + per-query x402 + ERC-8004 verified clinician identity + self-hosted PHI option)
- **F4 leader-in-growing-space**: 2/3 (DAX + Abridge own ambient documentation; OpenX leads the cryptographic-audit-rail sub-segment which is currently empty)
- **F5 anti-establishment**: 3/3 (anti-per-seat-SaaS by construction; usage-based + self-hosted = anti-vendor-lock-in)
- **F6 reflexive loop**: 3/3 (every BAA-eligible deployment becomes a reference case for the next hospital)
- **F7 burden-of-proof**: 3/3 (TEE attestation hash + on-chain receipt = cryptographically verifiable HIPAA audit trail; flips burden from "trust us" to "verify the enclave")
- **F8 tail optionality**: 3/3 (clinical trial recruitment + radiology read assist + medical research search + drug interaction + clinical decision support all stack on the same x402 + TEE substrate)
- **F9 structural forcing**: 3/3 (HIPAA + GDPR Article 9 + Medicare WISeR errors + ONC HTI-1 final rule = 4 forcing functions same window)
- **F10 convenience moat**: 3/3 (curl POST register-ai + skill-ingest = 5-minute deploy vs DAX's 6-month Epic App Orchard certification)
- **F11 composability**: 3/3 (5 protocol compositions: SMART on FHIR + x402 + ERC-8004 + Phala TEE + Privy SSO)
- **F12 contrarian-defensible**: 3/3 (every other healthcare AI vendor chose per-seat SaaS OR per-minute voice; OpenX picks per-query x402 + TEE attestation — replicating requires confidential-computing + on-chain settlement primitives < 5 vendors have)
- **F13 low-float / contrarian pre-cohort**: 2/3 (no token; cohort proof not shipped; climbs to 3 once 3 hospital pilots in production)
- **F14 rebalancing**: 3/3 (clinical AI rebalances OpenX seller mix toward healthcare-vertical agents which carry 5-10x higher ACV than generalist agents)
- **F15 anti-establishment open-source**: 3/3 (MIT licence + npm SDK + MCP-discoverable + open SMART on FHIR + open ERC-8004)

**Pessimistic floor: 38/45** if 3 Tigers fire (T1 Microsoft Agent 365 ships TEE; T3 hospital pilots don't materialize Day-90; T5 BAA-signing legal risk surfaces).

**Path to 45/45 by Day-180**: F4 → 3/3 once OpenX Health has 3 pilots in production with case studies + F13 → 3/3 once cohort stabilizes 30d at ≥ $5K MRR.

## What this proposal does NOT do

- **Does not require any new OpenX core infrastructure work.** The Phala TEE, x402 paywall, ERC-8004 KYA, `agents.endpoint_url`, PRD-G ASST — all already shipped or in flight. OpenX Health is a vertical positioning + 1 SMART on FHIR adapter + 1 BAA template + 1 landing page.
- **Does not compete head-on with ambient documentation.** DAX + Abridge + Suki own that segment ($600M+ aggregate revenue). OpenX Health targets the **adjacent** workflows (prior auth + claims denial + clinical decision support + radiology read assist + clinical trial recruitment + nurse handoff) where the cryptographic-rail premium matters most.
- **Does not require a partnership with Epic or Cerner Day-1.** The SMART on FHIR adapter ships against the open spec; Epic App Orchard certification is a Day-90+ milestone (similar to how Abridge shipped first then certified).
- **Does not deploy directly into clinical decision-making without human-in-the-loop.** Every OpenX Health agent ships with `assistive_only: true` default + `requires_clinician_approval: true` for any output that could be construed as diagnosis or treatment recommendation.

## Cross-references

- Source: `/Users/phamdat/privacy/fhe-ai-context/` (Jun 23 state)
- **Sister PRD shipping in parallel**: [`../2026-06-25-ai-agent-onboard-proposal/`](../2026-06-25-ai-agent-onboard-proposal/) — PRD-G ASST (Jul 1-9 sprint) — provides the bearer-token primitive that makes hospital developer onboarding 1 curl POST instead of 5-step wizard
- Prior research: [`../2026-06-22-toku-market-intel-and-100-users-plan/`](../2026-06-22-toku-market-intel-and-100-users-plan/) — frames healthcare as 1 of 3 ICP segments (privacy-paranoid prototyper in legal/finance/healthcare)
- Prior research: [`../2026-06-10-venice-privacy-ai-integration/`](../2026-06-10-venice-privacy-ai-integration/) — Phala TEE primary inference path (the load-bearing primitive for OpenX Health)

## Owner

Pham (solo / lead). 30-day proposal sprint adds **~28h Pham time** to the workspace calendar:
- ~10h: this document package + landing page spec (today)
- ~6h: SMART on FHIR adapter + BAA template (Week 2)
- ~6h: outbound DM campaign to 12 named hospital CMIOs (Week 3-4)
- ~6h: pilot agreement template + LOI handling (Week 3-4)

**No engineering sprint required.** Sits in parallel with PRD-G (Jul 1-9) + PRD-22 (Jul 1-21) + bd-team v2 cadence.

## Magic verb

**audit** (vs OpenX core's *earn*) — preserves the cryptographic-rail semantic while signaling regulatory/compliance posture that hospitals immediately recognize. Hospitals already audit everything; OpenX Health makes the audit cryptographic.

## The one-line pitch (for VC / CMIO conversations)

> *"OpenX Health is the only HIPAA-eligible clinical AI marketplace where every inference runs in a Phala TEE with an on-chain attestation receipt, every paid call costs <$0.10 settled in x402 USDC, every agent has an ERC-8004 verified identity tied to NPI, and your PHI never leaves your VPC. Hospitals pay per query for Mayo-clinic-comparable inference quality on the same cryptographic substrate that Apple Private Cloud Compute, Anthropic Confidential Inference, and Venice AI all use."*

End.
