# 05 — Landing page spec · `openx.health`

> **Section-by-section spec ready to hand to a designer/builder.** Target URL: `openx.health` (or `openx.dev/health` if domain not yet registered). Tech stack: Next.js 14 (matches existing OpenX frontend at `packages/frontend`). Goal: 1 LOI from a hospital CMIO within 30 days of launch.

## Page architecture (9 sections + footer)

```
┌──────────────────────────────────────────────────────────────────────────┐
│ Nav: OpenX Health  ·  Workflows  ·  Compliance  ·  Pricing  ·  Schedule  │
│                                              [Schedule a demo] CTA       │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  SECTION 1 — HERO                                                        │
│  • Headline + sub-hero + 3 CTAs                                          │
│  • Hero visual: cryptographic-audit diagram                              │
│                                                                          │
├──────────────────────────────────────────────────────────────────────────┤
│  SECTION 2 — THE 5-PILLAR DIFFERENTIATOR                                 │
│  • 5 pillar cards horizontal                                             │
│                                                                          │
├──────────────────────────────────────────────────────────────────────────┤
│  SECTION 3 — 6 WORKFLOWS WE AUTOMATE                                     │
│  • 6 cards in 3×2 grid                                                   │
│  • ROI + per-call price + integration time per card                      │
│                                                                          │
├──────────────────────────────────────────────────────────────────────────┤
│  SECTION 4 — ARCHITECTURE DIAGRAM                                        │
│  • Visual: hospital VPC ←→ OpenX Health ←→ Phala TEE                     │
│  • "Your PHI never leaves your firewall"                                 │
│                                                                          │
├──────────────────────────────────────────────────────────────────────────┤
│  SECTION 5 — COMPLIANCE POSTURE                                          │
│  • BAA + HIPAA + GDPR Article 9 + SOC 2 + HITRUST roadmap                │
│                                                                          │
├──────────────────────────────────────────────────────────────────────────┤
│  SECTION 6 — PRICING                                                     │
│  • 3-tier table + per-call calculator widget                             │
│                                                                          │
├──────────────────────────────────────────────────────────────────────────┤
│  SECTION 7 — COMPARISON TABLE                                            │
│  • OpenX Health vs DAX vs Microsoft Agent 365 vs Hippocratic AI          │
│                                                                          │
├──────────────────────────────────────────────────────────────────────────┤
│  SECTION 8 — FAQ (8 questions)                                           │
│                                                                          │
├──────────────────────────────────────────────────────────────────────────┤
│  SECTION 9 — CTA                                                         │
│  • "Schedule a demo" form + "Apply for pilot" form                       │
│                                                                          │
├──────────────────────────────────────────────────────────────────────────┤
│  Footer: links, contact, security disclosures                            │
└──────────────────────────────────────────────────────────────────────────┘
```

---

## SECTION 1 — Hero (above the fold)

### Headline

**Cryptographic-rail AI for hospital clinical workflows.**

### Sub-headline (1 line)

*TEE-attested execution per query. Per-call USDC pricing. Your PHI never leaves your VPC.*

### Tagline (italic, smaller)

*The HIPAA-eligible AI marketplace for prior authorization, claims denial, clinical decision support, and 4 more workflows. Built on Phala TEE — same enclave Apple Private Cloud Compute and Anthropic Confidential Inference use.*

### 3 hero CTAs (horizontal row)

| CTA | Style | Target |
|---|---|---|
| **Schedule a demo** | Primary (filled, prominent) | `/schedule` calendar booking embed |
| **View architecture** | Secondary (outlined) | Scrolls to Section 4 |
| **Try free** | Tertiary (text link) | `/try` (creates an ASST token via PRD-G; clinician-developer can integration-test) |

### Hero visual

Animated diagram showing the cryptographic-audit flow:

```
[Clinician in Epic] ──→ [SMART on FHIR Adapter] ──→ [OpenX Health Paywall]
                                                              │
                                                              ▼
                                                    [Phala TEE Inference]
                                                              │
                                                              ▼
                                              [On-chain attestation hash]
                                              [HIPAA audit trail forever]
```

Static SVG with subtle animation (data flowing left-to-right). Optionally a 30-second autoplay-muted video showing the same flow in real time.

### Trust signals immediately below hero (8-icon row)

| Icon | Label |
|---|---|
| 🔐 | BAA-eligible |
| 🛡️ | HIPAA Security Rule §164.312 |
| 🇪🇺 | GDPR Article 9 ready |
| 📋 | SOC 2 Type II (Q4 2026) |
| 🏥 | Epic + Cerner via SMART on FHIR |
| ⚡ | <1s settlement (sub-cent gas) |
| 🔬 | Phala TEE (Intel TDX) |
| 🪪 | ERC-8004 verified identity |

---

## SECTION 2 — The 5-pillar differentiator

### Section headline

**Five pillars. One platform. No current vendor satisfies all five.**

### Sub-headline

*DAX, Abridge, Suki, Microsoft Agent 365, and Hippocratic AI ship great clinical models. None of them ships all 5 hospital AI requirements simultaneously. OpenX Health is the only marketplace that does.*

### 5 pillar cards (horizontal row, equal width)

#### Card 1 — BAA-eligible

**Icon**: 📄 (signed contract)

**Title**: BAA-eligible business associate

**Body**: Standard HIPAA BAA template signed at contract. Industry-standard clauses cover AI training prohibition on PHI, 60-day breach notification, full audit rights, encrypted deletion at term-end.

**Bottom text** (smaller): *Same compliance posture as DAX, Abridge, Microsoft.*

#### Card 2 — TEE attestation per query

**Icon**: 🔒 (hardware lock)

**Title**: TEE attestation per query

**Body**: Every inference runs in a Phala Trusted Execution Environment (Intel TDX hardware enclave). Returns a cryptographic attestation hash with every response — auditable proof your AI ran in an isolated, attested enclave.

**Bottom text**: *Same enclave technology Apple PCC + Anthropic use. No other clinical AI vendor ships this.*

#### Card 3 — Per-query USDC pricing

**Icon**: 💵 (per-coin)

**Title**: Per-query USDC pricing

**Body**: $0.001-$0.50 per call. No per-seat SaaS lock-in. No utilization waste on prior auth + claims denial + CDS workflows that spike. Transparent per-call cost + predictable monthly budget cap.

**Bottom text**: *3-5x cheaper than per-clinician SaaS at variable utilization workloads.*

#### Card 4 — Self-hosted inference

**Icon**: 🏥 (hospital firewall)

**Title**: Self-hosted inference

**Body**: Your PHI never leaves your VPC. Point OpenX Health to your own HTTPS endpoint; we provide payment + audit + identity + discovery; you run the inference on your GPU cluster behind your firewall.

**Bottom text**: *The procurement objection that kills most AI deals — eliminated by configuration.*

#### Card 5 — ERC-8004 verified identity

**Icon**: 🪪 (cryptographic ID)

**Title**: ERC-8004 verified clinician identity

**Body**: Every clinical agent binds cryptographically to authorizing clinician's NPI / DEA. Auditor traces every AI action to verified clinician. Cross-platform portable. Novel in healthcare.

**Bottom text**: *Replaces ad-hoc HR-verified-clinician workflows with cryptographically-verifiable credential check.*

### CTA at end of section

**"See how the 5 pillars work →"** link to Architecture (Section 4)

---

## SECTION 3 — 6 workflows we automate (Day-30 launch)

### Section headline

**Six production-ready workflows. Deploy in 5 minutes.**

### Sub-headline

*Each workflow ships as a SKILL.md template you can customize. Wire SMART on FHIR into your Epic/Cerner instance, point at your inference, and your clinicians have a new AI tool in their workflow.*

### 6 workflow cards (3×2 grid)

#### W1 — Prior authorization

- **Hospital pain**: 5K-15K PA/month at 30-60 min each
- **OpenX automates**: structured request ingestion + payer-policy RAG + citation-grounded letter drafting + denial-appeal auto-handling
- **ROI per hospital**: **$1.5-2M time + $2-8M revenue**
- **Per-call**: $0.25 typical
- **Integration time**: 5 days (existing SMART on FHIR adapter)
- **Audit footprint**: TEE attestation per draft; cryptographic record for OCR + CMS audit

#### W2 — Claims denial appeal

- **Hospital pain**: 35-60% of denials never resubmitted
- **OpenX automates**: real-time denial classification + payer-specific appeal letter drafting + root-cause surfacing + priority routing
- **ROI per hospital**: **$500K-$3M revenue recovered**
- **Per-call**: $0.10 typical
- **Integration time**: 3 days (same EHR integration as W1)
- **Audit footprint**: appeal-letter generation traceable to clinician identity

#### W3 — Clinical decision support (sepsis, drug interaction, risk strat)

- **Hospital pain**: sepsis kills 270K Americans/year; HTI-1 mandate effective Q4 2026
- **OpenX automates**: real-time sepsis prediction on ED admission + drug-interaction check on every order + discharge risk stratification
- **ROI per hospital**: **$200K-$1M**
- **Per-call**: $0.005 typical
- **Integration time**: 7 days (CDS-Hook integration with Epic)
- **Audit footprint**: TEE-attested reasoning chain native HTI-1 satisfaction

#### W4 — Radiology read marketplace

- **Hospital pain**: radiologist shortage; second-read by AI is becoming standard
- **OpenX provides**: marketplace surface for 3rd-party radiology AI vendors (Aidoc, Rad AI, viz.ai) with cryptographic audit + per-read pricing
- **ROI per hospital**: $300K-$1M (variable by use case)
- **Per-call**: $0.50-$5.00 per read
- **Integration time**: ≤ 14 days (vendor + hospital + OpenX 3-way integration)
- **Audit footprint**: every read traceable to radiology AI vendor identity + hospital clinician approval

#### W5 — Discharge summary generation

- **Hospital pain**: 30-60 min/discharge attending physician time
- **OpenX automates**: chart-context pull + CMS-compliant summary draft + patient plain-language instructions
- **ROI per hospital**: **$50-200K + reduced 30-day readmission**
- **Per-call**: $0.50 typical
- **Integration time**: 4 days
- **Audit footprint**: discharge summary is the legal record — TEE attestation is defensive medicine

#### W6 — Eligibility verification

- **Hospital pain**: bad-debt write-offs from eligibility errors
- **OpenX automates**: 270 EDI lookup + 271 response parsing + discrepancy flagging + out-of-pocket estimation
- **ROI per hospital**: **$100-500K recovered bad-debt**
- **Per-call**: $0.002 typical (sub-cent gas at scale)
- **Integration time**: 3 days (high-volume; well-defined SMART on FHIR endpoint)
- **Audit footprint**: structured EDI receipt + on-chain settlement

### CTA at end of section

**"View all 6 workflow SKILL.md templates →"** link to `/workflows`

---

## SECTION 4 — Architecture diagram

### Section headline

**Your PHI never leaves your firewall.**

### Sub-headline

*OpenX Health hosts the marketplace, the payment rail, the cryptographic audit. Your IT team hosts the inference. Same agent, three orders of magnitude less procurement friction.*

### Full-width architecture diagram

Reproduce the diagram from [`04-proposal-openx-for-hospitals.md`](./04-proposal-openx-for-hospitals.md) Section 3 — with the **HOSPITAL VPC** clearly delineated as a labeled box; **OpenX Health (no PHI)** as a separate box; arrows showing the SMART on FHIR + OpenX Paywall + Phala TEE + on-chain audit-trail flow.

### Side annotations (right column, 4 callouts)

1. **OAuth 2.0 + SMART launch context** — your Epic/Cerner stays the source of truth
2. **Phala TEE attestation hash** — cryptographic proof of execution included with every response
3. **`endpoint_url` config** — point us at your own inference; we provide everything else
4. **On-chain `paid_calls` ledger** — HIPAA Security Rule §164.312(b) audit trail, cryptographically immutable

### CTA at end of section

**"See the full integration guide (PDF) →"** link to `/integration-guide.pdf`

---

## SECTION 5 — Compliance posture

### Section headline

**Compliance built into the cryptographic substrate.**

### Sub-headline

*HIPAA + GDPR + SOC 2 + HITRUST + ISO 27001 — at every layer of the stack. BAA signed at contract. Self-hosted inference option for highest-PHI workflows. OCR-grade audit trail by construction.*

### Compliance table

| Standard | Posture | Roadmap |
|---|---|---|
| **HIPAA Security Rule §164.312** | ✅ Technical safeguards in production | Ongoing |
| **HIPAA BAA** | ✅ Template signed at contract | Day-30 from LOI |
| **GDPR Article 9 (EU)** | ✅ Compliance via TEE attestation | EU pilot Q4 2026 |
| **SOC 2 Type II** | 🟡 Audit in progress | Day-180 target |
| **HITRUST CSF** | 🟡 Gap assessment ready | Day-365 target |
| **ISO 27001** | 🟡 Pre-audit prep | Day-365 target |
| **FedRAMP (federal hospitals)** | ⚪ Considering | Day-540+ |
| **EHR App Orchard / Showroom** | 🟡 Day-90 submission | Day-180 certification |

### Notable compliance differentiators

> **Cryptographic audit trail** — every clinical AI inference returns a TEE attestation hash, recorded on-chain as a `paid_calls` receipt. Higher evidentiary weight than vendor-self-attested cloud logs. **Industry first.**

> **Data minimization by design** — with `endpoint_url` configured, OpenX servers never see PHI. The hospital's BAA scope is correspondingly narrower.

> **AI training prohibition on PHI** — OpenX Health does NOT train models on hospital PHI under any circumstances. BAA clause is explicit; technical architecture (TEE attestation + on-chain audit) makes it cryptographically verifiable.

### CTA at end of section

**"Download HIPAA compliance brief (PDF) →"** link to `/hipaa-brief.pdf`

---

## SECTION 6 — Pricing

### Section headline

**Per-query pricing that scales with utilization.**

### Sub-headline

*No per-seat SaaS lock-in. No 12-month minimum. Pay $0.001-$0.50 per call; cap your monthly spend; cancel anytime.*

### 3-tier pricing table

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
- **Estimated monthly cost**: e.g., "$1 250/month for 5K PA at $0.25/call"
- **Comparison vs Microsoft Agent 365 E7**: "$6-12K/month for 100-200 clinicians at $30-60/clinician/mo"
- **Annual savings**: "$56-130K/year on this workflow alone"

### Notable pricing differentiators

> **No 12-month minimum** — production tier is month-to-month. Pilot is no-minimum first 30 days.

> **Transparent on-chain billing** — every paid call is a `paid_calls` row you can audit. No invoice surprises.

> **Volume discounts unlock at $10K/month** — automatic, no negotiation required.

### CTA at end of section

**"See full pricing detail →"** link to `/pricing`

---

## SECTION 7 — Comparison table

### Section headline

**Why hospitals choose OpenX Health.**

### Sub-headline

*The 5-pillar combination no current vendor matches.*

### Full-width comparison table

| | OpenX Health | DAX Copilot | Microsoft Agent 365 | Hippocratic AI |
|---|---|---|---|---|
| **Pricing model** | per-query USDC | per-clinician SaaS | per-clinician SaaS (E7 bundle) | per-hour |
| **HIPAA BAA** | ✅ | ✅ | ✅ | ✅ |
| **TEE attestation per query** | ✅ first-mover | ❌ | ❌ | ❌ |
| **Self-hosted PHI option** | ✅ (Day-1) | ❌ | ❌ (rare in practice) | ⚪ premium tier only |
| **ERC-8004 verified clinician identity** | ✅ first-mover in healthcare | ❌ | ❌ | ❌ |
| **EHR integration (SMART on FHIR)** | ✅ Day-30 | ✅ deep Epic | ✅ M365 bundle | ⚪ partial |
| **Workflow breadth** | 6 Day-30 + marketplace | ambient only | ~5 workflows | voice triage only |
| **Time to deploy** | 5 min (per agent) | 30+ days | 60+ days | 21+ days |
| **Hospital procurement timeline** | 30-60 days | 90-180 days | 90+ days | 60-90 days |
| **Vendor maturity** | early (2025-2026) | mature ($300M Series D) | mature (MSFT) | mature ($141M Series A) |
| **Open source** | ✅ MIT | ❌ | ❌ | ❌ |
| **Cryptographic audit trail** | ✅ on-chain | ❌ self-attested cloud logs | ❌ Azure audit logs | ❌ |
| **Sub-cent gas settlement** | ✅ ($0.001-$0.50/call) | ❌ | ❌ | ❌ |
| **Workflow expansion via 3rd-party listing** | ✅ marketplace | ❌ | ⚪ limited | ❌ |

### Notable comparison points

> **OpenX Health is the only platform with cryptographic audit + self-hosted inference + per-query pricing.** These three are *structural* moats — replicating requires confidential-computing + on-chain settlement primitives that <5 vendors can ship within 18 months.

> **Plus**: OpenX Health is the only **marketplace** model in clinical AI — third-party AI vendors can list specialized models (radiology, pathology, drug-interaction) and the hospital pays per query at OpenX's BAA + audit layer.

### CTA at end of section

**"Compare against your current AI stack →"** link to `/comparison`

---

## SECTION 8 — FAQ (8 questions, expandable)

### FAQ headline

**Frequently asked questions.**

### Q1 — How does the BAA work?

**A**: At contract signing, OpenX Health signs a HIPAA Business Associate Agreement template covering permitted use (clinical workflow execution only), 60-day breach notification, encrypted deletion at term-end, full audit rights, and AI-training-on-PHI prohibition. Counsel review typically takes 3-5 business days. Template available for redline.

### Q2 — Does OpenX Health see our PHI?

**A**: Only if you choose. With `endpoint_url` configured to your VPC inference, OpenX servers see only the metadata (paid_calls, attestation hash, FHIR resource IDs) — never the underlying PHI. Without `endpoint_url`, OpenX routes inference to Phala TEE under BAA terms.

### Q3 — What's the integration timeline?

**A**: 30 days from LOI to first paid call against staging. Breakdown:
- BAA signature: 3-5 days
- SMART on FHIR sandbox integration: 5-7 days
- First workflow agent configuration: 1 day
- Test paid calls: 1-2 days
- Pilot agreement signature: 5-7 days

### Q4 — What happens if Phala TEE has an outage?

**A**: Automatic fallback to AWS Bedrock for inference (still BAA-covered). Inference continues with reduced attestation guarantees during outage; restored when Phala recovers. Outage events are flagged in your audit log explicitly.

### Q5 — Can we audit your code?

**A**: Yes. OpenX Health is open-source MIT-licensed. Source at `github.com/openx-dev/openx`. Hospital security team can run their own audit; we facilitate questions via dedicated solutions engineer during pilot.

### Q6 — How does cryptographic identity work for clinicians?

**A**: At onboarding, hospital binds clinician's NPI (via public NPI Registry API) to an ERC-8004 attestation. Subsequent AI agent actions reference this attestation. Auditor can trace every clinical AI action to verified clinician identity via the on-chain trust graph. NPI Registry integration is free + productized.

### Q7 — What if we want to cancel after the pilot?

**A**: 30-day notice. PHI disposition: encrypted deletion + certificate of destruction within 60 days of contract end. No long-term commitments at Production tier (month-to-month).

### Q8 — How is this different from Microsoft Agent 365?

**A**: Microsoft Agent 365 is excellent if you're already on the M365 E7 bundle. OpenX Health wins on:
- Cryptographic audit trail per query (Microsoft doesn't have this — uses Azure audit logs)
- Self-hosted PHI option (Microsoft uses Azure cloud)
- Per-query pricing (Microsoft bundles into per-clinician SaaS)
- Workflow breadth via 3rd-party marketplace (Microsoft is closed)

Plus: OpenX Health is MIT open-source. You can audit our code; you can't audit Microsoft's.

---

## SECTION 9 — CTA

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

Routes to calendar booking embed (Cal.com or Calendly).

#### Form 2 — "Apply for pilot" (right)

- Name *
- Title *
- Hospital name *
- Hospital size *
- EHR (dropdown: Epic / Cerner / Athena / Allscripts / Other)
- Current AI vendor (multi-select: DAX / Abridge / Suki / Hippocratic / Microsoft / None / Other)
- Pilot interest (text area, optional)
- [Apply →] button

Submits to OpenX Health pilot queue (manually reviewed within 48h).

### Bottom CTA

> **Skeptical? Try the live sandbox.**
> *Test the per-query x402 USDC paywall against a public OpenX Health agent. No registration. No PHI. ~10 minutes.*
> 
> **[Try the sandbox →]** link to `/try` (live demo against staging)

---

## FOOTER

### Left column

- About OpenX Health
- Blog
- Press
- Case studies (Day-180+)
- Careers
- Contact

### Middle column — Compliance

- HIPAA brief (PDF)
- BAA template (PDF, redline-friendly)
- GDPR Article 9 brief (PDF)
- SOC 2 roadmap
- Privacy policy
- Terms of service
- Status page (live)
- Security disclosures (responsible disclosure)

### Right column — Developer

- API docs
- SMART on FHIR integration guide (PDF)
- SKILL.md templates (GitHub repo link)
- MCP tools reference
- Pricing API
- npm: `@openx/agent-sdk`
- GitHub: `github.com/openx-dev/openx`

### Bottom bar

- Copyright 2026 OpenX
- HIPAA Compliance · GDPR · SOC 2 (in progress) · ERC-8004 (founding member)

---

## 8 SEO target keywords

These should appear naturally across the page (no keyword stuffing) to rank for hospital-CMIO Google queries:

1. **HIPAA AI agent marketplace** (Sections 1, 5)
2. **TEE confidential computing healthcare AI** (Sections 1, 2, 4)
3. **prior authorization AI automation** (Section 3)
4. **clinical decision support HIPAA compliant** (Sections 3, 5)
5. **AI hospital workflow automation 2026** (Section 3)
6. **per-query AI pricing healthcare** (Sections 1, 6)
7. **SMART on FHIR AI integration** (Sections 3, 4)
8. **ERC-8004 clinical AI agent identity** (Sections 1, 2, 5)

## Technical implementation notes (Next.js 14)

### Stack

- **Framework**: Next.js 14 App Router (matches existing `packages/frontend/`)
- **Styling**: Tailwind CSS (matches existing tailwind.config.ts at OpenX repo)
- **Forms**: React Hook Form + Zod validation
- **Calendar booking**: Cal.com embed (open-source) OR Calendly embed
- **Analytics**: PostHog (matches existing OpenX analytics) + Google Analytics 4
- **A/B testing**: PostHog feature flags (test hero headline + CTA copy)
- **Hosting**: Vercel (matches existing OpenX frontend deploy)
- **CDN**: Vercel Edge or Cloudflare

### File structure

```
packages/frontend/src/app/health/
├── page.tsx                          # Landing page (this spec)
├── workflows/
│   ├── page.tsx                       # /health/workflows — all 6 workflows
│   ├── prior-auth/page.tsx            # /health/workflows/prior-auth
│   ├── claims-denial/page.tsx         # ... 5 more workflow pages
│   ├── cds/page.tsx
│   ├── radiology/page.tsx
│   ├── discharge/page.tsx
│   └── eligibility/page.tsx
├── compliance/page.tsx                # /health/compliance — deep dive
├── pricing/page.tsx                   # /health/pricing — calculator
├── schedule/page.tsx                  # /health/schedule — calendar embed
├── try/page.tsx                       # /health/try — live sandbox
├── api/
│   ├── demo/route.ts                   # POST /health/api/demo — form handler
│   ├── pilot/route.ts                  # POST /health/api/pilot — form handler
│   └── calculator/route.ts             # POST /health/api/calculator — pricing calc
└── components/
    ├── HealthHero.tsx
    ├── FivePillars.tsx
    ├── WorkflowCard.tsx
    ├── ArchitectureDiagram.tsx
    ├── ComplianceTable.tsx
    ├── PricingCalculator.tsx
    ├── ComparisonTable.tsx
    ├── FAQAccordion.tsx
    ├── DemoForm.tsx
    └── PilotForm.tsx
```

### Analytics + conversion events

| Event | Trigger | Goal |
|---|---|---|
| `health.hero.viewed` | Section 1 in viewport | engagement floor |
| `health.workflow.expanded` | Workflow card click | engagement |
| `health.pricing.calculated` | Pricing calculator submit | qualification |
| `health.comparison.viewed` | Section 7 in viewport | qualification |
| `health.demo.submitted` | Demo form submit | conversion |
| `health.pilot.submitted` | Pilot form submit | conversion |
| `health.sandbox.tried` | `/try` interaction | engagement |

**Day-30 conversion target**: ≥ 1 demo form submission from a hospital CMIO email domain (`.org` + `.edu` + named-hospital `.com`).

### Mobile-vs-desktop considerations

- **Mobile (≤ 640px)**: stack all sections vertically; 5-pillar cards become a swipeable carousel; workflow grid 3×2 becomes 1×6
- **Tablet (640-1024px)**: 5-pillar cards 2-3 per row; workflow grid 2×3
- **Desktop (≥ 1024px)**: full layout per spec above
- **Lighthouse 90+ on mobile and desktop** (required Day-21 ship-gate criterion)

### Accessibility (WCAG 2.2 AA)

- Color contrast: 4.5:1 minimum for body text, 3:1 for large text
- Keyboard navigation: full tab order; visible focus indicators
- Screen reader: semantic HTML5 + ARIA labels on interactive elements
- Forms: explicit labels + error messages; no placeholder-only
- Hero animation: respects `prefers-reduced-motion`

### Performance budget

- LCP (Largest Contentful Paint): ≤ 2.0s on 4G mobile
- CLS (Cumulative Layout Shift): ≤ 0.1
- INP (Interaction to Next Paint): ≤ 200ms
- Total page weight: ≤ 350 KB gzipped (incl. images optimized via Next.js Image)

### SEO meta tags

```html
<title>OpenX Health · Cryptographic-rail AI for hospital clinical workflows</title>
<meta name="description" content="TEE-attested AI agents for prior authorization, claims denial, clinical decision support. HIPAA BAA-eligible. Per-query USDC pricing. PHI never leaves your VPC. Built on Phala TEE.">
<meta property="og:title" content="OpenX Health · Cryptographic-rail AI for hospital workflows">
<meta property="og:image" content="/og-health.png">
<meta property="og:type" content="website">
<meta property="og:url" content="https://openx.health/">
<meta name="twitter:card" content="summary_large_image">
```

### Day-21 launch checklist

- [ ] Domain `openx.health` registered (or `openx.dev/health` path used)
- [ ] DNS pointed to Vercel
- [ ] Page deployed; Lighthouse 90+ mobile + desktop
- [ ] 6 workflow detail pages live
- [ ] Pricing calculator functional
- [ ] Demo + pilot forms submit + email notifications working
- [ ] PostHog + GA4 events firing
- [ ] All 8 FAQ items written and clear
- [ ] HIPAA brief + BAA template PDFs uploaded
- [ ] `/try` sandbox working (creates ASST token via PRD-G)
- [ ] Mobile testing on iOS Safari + Android Chrome
- [ ] Accessibility audit (axe-core CI test passing)
- [ ] Cross-link from OpenX main site (openx.dev) to OpenX Health

End.
