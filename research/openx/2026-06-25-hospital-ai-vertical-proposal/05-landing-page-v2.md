# 05 — Landing page spec v2 · `openx.health` (AI-solution-only)

> **v2 reframing**: same structure as v1 ([`05-landing-page-spec-openx-health.md`](./05-landing-page-spec-openx-health.md)); healthcare-IT vocabulary throughout. Zero blockchain/web3/crypto references in customer-facing copy. Per `_reframing-dictionary.md`.

## Page architecture (9 sections + footer — unchanged structure)

Same 9-section structure as v1. Only customer-facing **copy** changes; section blocks, wireframes, technical implementation, and analytics events are identical to v1.

---

## SECTION 1 — Hero (above the fold)

### Headline

**Hospital-grade AI agents with hardware-attested compliance.**

### Sub-headline (1 line)

*Confidential computing per inference. Per-query metered billing. Your PHI never leaves your VPC.*

### Tagline (italic, smaller)

*The HIPAA-eligible AI marketplace for prior authorization, claims denial, clinical decision support, and 4 more workflows. Built on the same confidential computing technology Apple Private Cloud Compute and Anthropic Confidential Inference use.*

### 3 hero CTAs (horizontal row)

| CTA | Style | Target |
|---|---|---|
| **Schedule a demo** | Primary (filled, prominent) | `/schedule` calendar booking embed |
| **View architecture** | Secondary (outlined) | Scrolls to Section 4 |
| **Try free** | Tertiary (text link) | `/try` (sandbox; clinician-developer can integration-test) |

### Hero visual

Animated diagram:

```
[Clinician in Epic] ──→ [SMART on FHIR Adapter] ──→ [OpenX Health Metering]
                                                              │
                                                              ▼
                                                    [Confidential Computing
                                                     Enclave (Intel TDX)]
                                                              │
                                                              ▼
                                              [Cryptographic execution proof]
                                              [Tamper-evident audit ledger]
                                              [HIPAA Security Rule §164.312(b)]
```

### Trust signals immediately below hero (8-icon row)

| Icon | Label |
|---|---|
| 🔐 | BAA-eligible |
| 🛡️ | HIPAA Security Rule §164.312 |
| 🇪🇺 | GDPR Article 9 ready |
| 📋 | SOC 2 Type II (Q4 2026) |
| 🏥 | Epic + Cerner via SMART on FHIR |
| ⚡ | <1s inference latency |
| 🔬 | Confidential computing (Intel TDX) |
| 🪪 | Verifiable clinician credentials |

---

## SECTION 2 — The 5-pillar differentiator

### Section headline

**Five pillars. One platform. No current vendor satisfies all five.**

### Sub-headline

*DAX, Abridge, Suki, Microsoft Agent 365, and Hippocratic AI ship great clinical models. None of them ships all 5 hospital AI requirements simultaneously. OpenX Health is the only marketplace that does.*

### 5 pillar cards (horizontal row, equal width)

#### Card 1 — BAA-eligible

**Icon**: 📄

**Title**: BAA-eligible business associate

**Body**: Standard HIPAA BAA template signed at contract. Industry-standard clauses cover AI training prohibition on PHI, 60-day breach notification, full audit rights, encrypted deletion at term-end.

**Bottom text**: *Same compliance posture as DAX, Abridge, Microsoft.*

#### Card 2 — Confidential computing per inference

**Icon**: 🔒

**Title**: Confidential computing per inference

**Body**: Every clinical AI call runs in a hardware-isolated Trusted Execution Environment (Intel TDX). Returns a cryptographic execution proof with every response — verifiable independently by your CISO and OCR auditors.

**Bottom text**: *Same confidential computing technology Apple Private Cloud Compute and Anthropic Confidential Inference use. No other clinical AI vendor ships this.*

#### Card 3 — Per-query metered billing

**Icon**: 💵

**Title**: Per-query metered billing

**Body**: $0.001-$0.50 per call. Monthly fiat invoicing (USD, NET-30). No per-seat SaaS lock-in. No utilization waste on prior auth + claims denial + CDS workflows that spike. Transparent per-call cost + predictable monthly budget cap.

**Bottom text**: *3-5x cheaper than per-clinician SaaS at variable utilization workloads.*

#### Card 4 — Self-hosted inference

**Icon**: 🏥

**Title**: Self-hosted inference

**Body**: Your PHI never leaves your VPC. Point OpenX Health to your own HTTPS endpoint; we provide marketplace + metering + audit + identity + discovery; you run the inference on your GPU cluster behind your firewall.

**Bottom text**: *The procurement objection that kills most AI deals — eliminated by configuration.*

#### Card 5 — Verifiable clinician credentials

**Icon**: 🪪

**Title**: Verifiable clinician credentials

**Body**: Every clinical agent binds cryptographically to authorizing clinician's NPI / DEA via the W3C Verifiable Credentials Data Model. Auditor traces every AI action to verified clinician. Cross-platform portable. Novel in healthcare.

**Bottom text**: *Replaces ad-hoc HR-verified-clinician workflows with cryptographically-verifiable credential checks.*

### CTA at end of section

**"See how the 5 pillars work →"** link to Architecture (Section 4)

---

## SECTION 3 — 6 workflows we automate (Day-30 launch)

### Section headline

**Six production-ready workflows. Deploy in 5 minutes.**

### Sub-headline

*Each workflow ships as a SKILL.md template you can customize. Wire SMART on FHIR into your Epic/Cerner instance, point at your inference, and your clinicians have a new AI tool in their workflow.*

### 6 workflow cards (3×2 grid) — same as v1 but v2 wording

#### W1 — Prior authorization

- **Hospital pain**: 5K-15K PA/month at 30-60 min each
- **OpenX automates**: structured request ingestion + payer-policy RAG + citation-grounded letter drafting + denial-appeal auto-handling
- **ROI per hospital**: **$1.5-2M time + $2-8M revenue**
- **Per-call**: $0.25 typical
- **Integration time**: 5 days (existing SMART on FHIR adapter)
- **Audit footprint**: cryptographic execution proof per draft; tamper-evident audit ledger for OCR + CMS audit

#### W2 — Claims denial appeal

- **Hospital pain**: 35-60% of denials never resubmitted
- **OpenX automates**: real-time denial classification + payer-specific appeal letter drafting + root-cause surfacing + priority routing
- **ROI per hospital**: **$500K-$3M revenue recovered**
- **Per-call**: $0.10 typical
- **Integration time**: 3 days (same EHR integration as W1)
- **Audit footprint**: appeal-letter generation traceable to verifiable clinician credentials

#### W3 — Clinical decision support (sepsis, drug interaction, risk strat)

- **Hospital pain**: sepsis kills 270K Americans/year; HTI-1 mandate effective Q4 2026
- **OpenX automates**: real-time sepsis prediction on ED admission + drug-interaction check on every order + discharge risk stratification
- **ROI per hospital**: **$200K-$1M**
- **Per-call**: $0.005 typical
- **Integration time**: 7 days (CDS-Hook integration with Epic)
- **Audit footprint**: attested reasoning chain native HTI-1 satisfaction

#### W4 — Radiology read marketplace

- **Hospital pain**: radiologist shortage; second-read by AI is becoming standard
- **OpenX provides**: marketplace surface for 3rd-party radiology AI vendors (Aidoc, Rad AI, viz.ai) with cryptographic audit + per-read pricing
- **ROI per hospital**: $300K-$1M (variable by use case)
- **Per-call**: $0.50-$5.00 per read
- **Integration time**: ≤ 14 days (vendor + hospital + OpenX 3-way integration)
- **Audit footprint**: every read traceable to radiology AI vendor verifiable credential + hospital clinician approval

#### W5 — Discharge summary generation

- **Hospital pain**: 30-60 min/discharge attending physician time
- **OpenX automates**: chart-context pull + CMS-compliant summary draft + patient plain-language instructions
- **ROI per hospital**: **$50-200K + reduced 30-day readmission**
- **Per-call**: $0.50 typical
- **Integration time**: 4 days
- **Audit footprint**: discharge summary is the legal record — hardware-attested execution is defensive medicine

#### W6 — Eligibility verification

- **Hospital pain**: bad-debt write-offs from eligibility errors
- **OpenX automates**: 270 EDI lookup + 271 response parsing + discrepancy flagging + out-of-pocket estimation
- **ROI per hospital**: **$100-500K recovered bad-debt**
- **Per-call**: $0.002 typical (sub-cent at scale)
- **Integration time**: 3 days (high-volume; well-defined SMART on FHIR endpoint)
- **Audit footprint**: structured EDI receipt + immutable audit ledger entry

### CTA at end of section

**"View all 6 workflow SKILL.md templates →"** link to `/workflows`

---

## SECTION 4 — Architecture diagram

### Section headline

**Your PHI never leaves your firewall.**

### Sub-headline

*OpenX Health hosts the marketplace, the metering, the cryptographic audit. Your IT team hosts the inference. Same agent, three orders of magnitude less procurement friction.*

### Full-width architecture diagram

Same as `04-proposal-v2.md` Section 3 — with **HOSPITAL VPC** clearly delineated as a labeled box; **OpenX Health (no PHI)** as a separate box; arrows showing SMART on FHIR + per-query metering + confidential computing enclave + tamper-evident audit ledger flow.

### Side annotations (right column, 4 callouts)

1. **OAuth 2.0 + SMART launch context** — your Epic/Cerner stays the source of truth
2. **Hardware-attested execution proof** — cryptographic proof of execution included with every response (verifiable independently by your CISO)
3. **`endpoint_url` config** — point us at your own inference; we provide everything else
4. **Tamper-evident audit ledger** — HIPAA Security Rule §164.312(b) audit trail; cryptographically immutable

### CTA at end of section

**"See the full integration guide (PDF) →"** link to `/integration-guide.pdf`

---

## SECTION 5 — Compliance posture (same as v1)

### Section headline

**Compliance built into the technology substrate.**

### Sub-headline

*HIPAA + GDPR + SOC 2 + HITRUST + ISO 27001 — at every layer of the stack. BAA signed at contract. Self-hosted inference option for highest-PHI workflows. OCR-grade audit trail by construction.*

### Compliance table (unchanged from v1)

| Standard | Posture | Roadmap |
|---|---|---|
| **HIPAA Security Rule §164.312** | ✅ Technical safeguards in production | Ongoing |
| **HIPAA BAA** | ✅ Template signed at contract | Day-30 from LOI |
| **GDPR Article 9 (EU)** | ✅ Compliance via confidential computing attestation | EU pilot Q4 2026 |
| **SOC 2 Type II** | 🟡 Audit in progress | Day-180 target |
| **HITRUST CSF** | 🟡 Gap assessment ready | Day-365 target |
| **ISO 27001** | 🟡 Pre-audit prep | Day-365 target |
| **FedRAMP (federal hospitals)** | ⚪ Considering | Day-540+ |
| **EHR App Orchard / Showroom** | 🟡 Day-90 submission | Day-180 certification |

### Notable compliance differentiators

> **Hardware-attested audit trail** — every clinical AI inference returns a cryptographic execution proof, recorded in a tamper-evident audit ledger. Higher evidentiary weight than vendor-self-attested cloud logs. **Industry first.**

> **Data minimization by design** — with `endpoint_url` configured, OpenX servers never see PHI. The hospital's BAA scope is correspondingly narrower.

> **AI training prohibition on PHI** — OpenX Health does NOT train models on hospital PHI under any circumstances. BAA clause is explicit; technical architecture (confidential computing + tamper-evident audit) makes it cryptographically verifiable.

### CTA at end of section

**"Download HIPAA compliance brief (PDF) →"** link to `/hipaa-brief.pdf`

---

## SECTION 6 — Pricing

### Section headline

**Per-query pricing that scales with utilization.**

### Sub-headline

*No per-seat SaaS lock-in. No 12-month minimum. Pay $0.001-$0.50 per call; cap your monthly spend; cancel anytime. Monthly fiat invoicing.*

### 3-tier pricing table (unchanged from v1)

| Tier | Monthly Min | Per-Call | Best for | Pricing Model |
|---|---|---|---|---|
| **Pilot** | $0 (first 30 days) → $1K/mo | $0.05-$0.50 | 90-day single-workflow proof | Pure metered |
| **Production** | $3K/mo | $0.05-$0.50 (volume discount) | 1+ workflow, single hospital | Metered + minimum |
| **Enterprise** | $15K/mo | volume discount (~50% off) | 6-workflow + multi-hospital + SLA | Committed + overage |

### Per-call calculator widget (interactive)

Visitor inputs:
- **Workflow**: dropdown (Prior auth / Claims denial / CDS / Eligibility / Radiology / Discharge / Custom)
- **Hospital size**: dropdown (100 / 300 / 500 / 1000 / 1500 / 2000+ beds)
- **Monthly volume**: number input (auto-fills based on hospital size + workflow defaults)

Output:
- **Estimated monthly cost**: e.g., "$1,250/month for 5K PA at $0.25/call"
- **Comparison vs Microsoft Agent 365 E7**: "$6-12K/month for 100-200 clinicians at $30-60/clinician/mo"
- **Annual savings**: "$56-130K/year on this workflow alone"

### Notable pricing differentiators

> **No 12-month minimum** — production tier is month-to-month. Pilot is no-minimum first 30 days.

> **Transparent per-call billing** — every metered call appears on your monthly invoice. CSV export of all calls available in dashboard.

> **Volume discounts unlock at $10K/month** — automatic, no negotiation required.

> **Fiat invoicing** — standard USD invoices, NET-30 terms. No cryptocurrency, no token management.

### CTA at end of section

**"See full pricing detail →"** link to `/pricing`

---

## SECTION 7 — Comparison table

### Section headline

**Why hospitals choose OpenX Health.**

### Sub-headline

*The 5-pillar combination no current vendor matches.*

### Full-width comparison table (v2 reframing)

| | OpenX Health | DAX Copilot | Microsoft Agent 365 | Hippocratic AI |
|---|---|---|---|---|
| **Pricing model** | per-query metered, fiat-invoiced | per-clinician SaaS | per-clinician SaaS (E7 bundle) | per-hour |
| **HIPAA BAA** | ✅ | ✅ | ✅ | ✅ |
| **Confidential computing per inference** | ✅ first-mover | ❌ | ❌ | ❌ |
| **Self-hosted PHI option** | ✅ (Day-1) | ❌ | ❌ (rare in practice) | ⚪ premium tier only |
| **Verifiable clinician credentials** | ✅ first-mover in healthcare | ❌ | ❌ | ❌ |
| **EHR integration (SMART on FHIR)** | ✅ Day-30 | ✅ deep Epic | ✅ M365 bundle | ⚪ partial |
| **Workflow breadth** | 6 Day-30 + marketplace | ambient only | ~5 workflows | voice triage only |
| **Time to deploy** | 5 min (per agent) | 30+ days | 60+ days | 21+ days |
| **Hospital procurement timeline** | 30-60 days | 90-180 days | 90+ days | 60-90 days |
| **Vendor maturity** | early (2025-2026) | mature ($300M Series D) | mature (MSFT) | mature ($141M Series A) |
| **Open source** | ✅ MIT | ❌ | ❌ | ❌ |
| **Cryptographic audit trail** | ✅ tamper-evident audit ledger | ❌ self-attested cloud logs | ❌ Azure audit logs | ❌ |
| **Sub-cent transaction overhead** | ✅ ($0.001-$0.50/call) | ❌ | ❌ | ❌ |
| **Workflow expansion via 3rd-party listing** | ✅ marketplace | ❌ | ⚪ limited | ❌ |

### Notable comparison points

> **OpenX Health is the only platform with hardware-attested audit + self-hosted inference + per-query metered pricing.** These three are *structural* differentiators — replicating requires confidential-computing hardware + usage-based billing + verifiable-credential primitives that fewer than 5 vendors can ship within 18 months.

> **Plus**: OpenX Health is the only **marketplace** model in clinical AI — third-party AI vendors can list specialized models (radiology, pathology, drug-interaction) and the hospital pays per query at OpenX's BAA + audit layer.

### CTA at end of section

**"Compare against your current AI stack →"** link to `/comparison`

---

## SECTION 8 — FAQ (8 questions — v2 reframing)

### FAQ headline

**Frequently asked questions.**

### Q1 — How does the BAA work?

**A**: At contract signing, OpenX Health signs a HIPAA Business Associate Agreement template covering permitted use (clinical workflow execution only), 60-day breach notification, encrypted deletion at term-end, full audit rights, and AI-training-on-PHI prohibition. Counsel review typically takes 3-5 business days. Template available for redline.

### Q2 — Does OpenX Health see our PHI?

**A**: Only if you choose. With `endpoint_url` configured to your VPC inference, OpenX servers see only the metadata (metered call records, attestation hashes, FHIR resource IDs) — never the underlying PHI. Without `endpoint_url`, OpenX routes inference to our confidential computing enclave under BAA terms.

### Q3 — What's the integration timeline?

**A**: 30 days from LOI to first metered call against staging. Breakdown:
- BAA signature: 3-5 days
- SMART on FHIR sandbox integration: 5-7 days
- First workflow agent configuration: 1 day
- Test metered calls: 1-2 days
- Pilot agreement signature: 5-7 days

### Q4 — What happens if the confidential computing enclave has an outage?

**A**: Automatic fallback to AWS Bedrock for inference (still BAA-covered). Inference continues with reduced attestation guarantees during outage; restored when the primary enclave recovers. Outage events are flagged in your audit log explicitly.

### Q5 — Can we audit your code?

**A**: Yes. OpenX Health is open-source MIT-licensed. Source at `github.com/openx-dev/openx`. Hospital security team can run their own audit; we facilitate questions via dedicated solutions engineer during pilot.

### Q6 — How does verifiable credential identity work for clinicians?

**A**: At onboarding, hospital binds clinician's NPI (via public NPI Registry API) to a verifiable credential issued by the hospital institution. Subsequent AI agent actions reference this credential. Auditor can trace every AI action to verified clinician identity via the cryptographic credential chain. NPI Registry integration is free + productized. Based on the W3C Verifiable Credentials Data Model.

### Q7 — What if we want to cancel after the pilot?

**A**: 30-day notice. PHI disposition: encrypted deletion + certificate of destruction within 60 days of contract end. No long-term commitments at Production tier (month-to-month).

### Q8 — How is this different from Microsoft Agent 365?

**A**: Microsoft Agent 365 is excellent if you're already on the M365 E7 bundle. OpenX Health wins on:
- Hardware-attested audit trail per query (Microsoft doesn't have this — uses Azure audit logs)
- Self-hosted PHI option (Microsoft uses Azure cloud)
- Per-query metered pricing (Microsoft bundles into per-clinician SaaS)
- Workflow breadth via 3rd-party marketplace (Microsoft is closed)

Plus: OpenX Health is MIT open-source. You can audit our code; you can't audit Microsoft's.

---

## SECTION 9 — CTA (unchanged from v1)

### Section headline

**Schedule a demo or apply for the pilot program.**

### 2 CTA forms (side by side)

#### Form 1 — "Schedule a demo" (left)

- Name *
- Title *
- Hospital name *
- Hospital size (dropdown)
- Email *
- LinkedIn (optional)
- Workflows of interest (checkboxes — 6 workflows)
- [Schedule demo →] button

#### Form 2 — "Apply for pilot" (right)

- Name *
- Title *
- Hospital name *
- Hospital size *
- EHR (dropdown: Epic / Cerner / Athena / Allscripts / Other)
- Current AI vendor (multi-select: DAX / Abridge / Suki / Hippocratic / Microsoft / None / Other)
- Pilot interest (text area, optional)
- [Apply →] button

### Bottom CTA

> **Skeptical? Try the live sandbox.**
> *Test the per-query metered API against a public OpenX Health agent. No registration. No PHI. ~10 minutes.*
>
> **[Try the sandbox →]** link to `/try` (live demo against staging)

---

## FOOTER (unchanged from v1)

[Same as v1 — see [`05-landing-page-spec-openx-health.md`](./05-landing-page-spec-openx-health.md) Footer section]

---

## 8 SEO target keywords (v2 reframing)

These should appear naturally across the page (no keyword stuffing) to rank for hospital-CMIO Google queries:

1. **HIPAA AI agent marketplace** (Sections 1, 5)
2. **Confidential computing healthcare AI** (Sections 1, 2, 4)
3. **Prior authorization AI automation** (Section 3)
4. **Clinical decision support HIPAA compliant** (Sections 3, 5)
5. **AI hospital workflow automation 2026** (Section 3)
6. **Per-query AI pricing healthcare** (Sections 1, 6)
7. **SMART on FHIR AI integration** (Sections 3, 4)
8. **Verifiable clinician credentials NPI** (Sections 1, 2, 5)

## Technical implementation notes (unchanged from v1)

[Same Next.js 14 + Tailwind + React Hook Form + Cal.com + PostHog + Vercel stack — see [`05-landing-page-spec-openx-health.md`](./05-landing-page-spec-openx-health.md) Technical implementation section]

## Day-21 launch checklist (unchanged from v1)

- [ ] Domain `openx.health` registered (or `openx.dev/health` path used)
- [ ] DNS pointed to Vercel
- [ ] Page deployed; Lighthouse 90+ mobile + desktop
- [ ] 6 workflow detail pages live
- [ ] Pricing calculator functional
- [ ] Demo + pilot forms submit + email notifications working
- [ ] PostHog + GA4 events firing
- [ ] All 8 FAQ items written and clear
- [ ] HIPAA brief + BAA template PDFs uploaded
- [ ] `/try` sandbox working (creates self-service onboarding token)
- [ ] Mobile testing on iOS Safari + Android Chrome
- [ ] Accessibility audit (axe-core CI test passing)
- [ ] Cross-link from OpenX main site (openx.dev) to OpenX Health

End.
