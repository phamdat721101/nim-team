# 02 — Hospital workflow pain points (ranked by ROI × adoption-readiness)

> **10 specific hospital workflows ranked by ROI × adoption-readiness for OpenX Health.** Each workflow has: current state, AI agent automation opportunity, ROI estimate per hospital (300-1500 beds), competitive incumbents, and OpenX Health fit score (0-5).

## Ranking summary

| # | Workflow | ROI/year (mid-size hospital) | Adoption-readiness | OpenX fit (0-5) | Plan slot |
|---|---|---|---|---|---|
| W1 | **Prior authorization automation** | **$1.5-2M time + $2-8M revenue** | early adopter, accelerating | **5** ⭐⭐⭐⭐⭐ | Day-1 anchor |
| W2 | **Claims denial management** | $500K-$3M | early adopter | **5** ⭐⭐⭐⭐⭐ | Day-1 anchor |
| W3 | **Clinical decision support** (risk strat, sepsis prediction, drug interaction) | $200K-$1M | early-mid | **5** ⭐⭐⭐⭐⭐ | Day-30 |
| W4 | **Radiology read assistance** (second-read, normal-finding flagging) | $300K-$1M | growing | **4** ⭐⭐⭐⭐ | Day-60 |
| W5 | **Discharge summary generation** | $50-200K | nascent | **4** ⭐⭐⭐⭐ | Day-60 |
| W6 | **Nurse handoff / shift change** | safety-driven (qualitative) | nascent | **4** ⭐⭐⭐⭐ | Day-60 |
| W7 | **Eligibility verification** | $100-500K | mature (rule-based) | **4** ⭐⭐⭐⭐ | Day-30 |
| W8 | **Ambient clinical documentation** | $40-50K/month time-savings | mature (62% Epic) | **2** ⭐⭐ — DAX owns | skip / partner |
| W9 | **Patient triage (ED + voice)** | $20-50K/mo voice-staff | mature (Hippocratic) | **2** ⭐⭐ — Hippocratic owns | skip / partner |
| W10 | **Patient intake / scheduling** | $30-100K | mature (conversational AI) | **2** ⭐⭐ — getprosper / sully own | skip |

**Top 5 OpenX Health load-bearing workflows**: W1 + W2 + W3 + W4 + W7. **3 of these (W1 + W2 + W3) ship Day-30** as the "OpenX Health for Revenue Cycle + Clinical Decision Support" launch surface.

---

## W1 — Prior authorization automation (highest ROI, best fit)

### Current state (without AI agent)

- US hospitals run avg 5K-15K prior auths/month at mid-size (300-1500 beds)
- Each PA takes 30-60 minutes of PA specialist + occasional clinician time
- Approval rate baseline: 65-75% first-pass; 35-60% of denials are NEVER resubmitted (revenue lost on the table)
- Total cost: $1.5-3M/year per mid-size hospital in PA specialist FTE + denied-revenue write-offs

### What an AI agent does

1. **Structured ingestion** of clinical request + patient chart context
2. **RAG over payer policy documents** (each payer has 100-500 page policy docs)
3. **RAG over institutional clinical justification templates**
4. **Citation-grounded letter drafting** — every clinical claim mapped to chart evidence
5. **Policy-criterion-by-criterion mapping** — covers every required field
6. **Integration with revenue cycle system** (Epic Resolute, Cerner Patient Accounting)
7. **Automated denial-handling** — appeal letter drafted when denial fires

### ROI (per tactionsoft Jun 2026 build guide)

- **50% reduction in PA time** at 5K PA/month = **$1.5-2M annual recovered staff time** (at $40K avg PA-specialist fully-loaded cost × ~20 FTE saved)
- **5-15% approval-rate lift** = **$2-8M additional revenue capture annually** (recovered denials)
- **Total: $3.5-10M/year** for a 300-1500 bed hospital running 5K PA/month

### Why OpenX fits

- **Variable utilization**: PA volume is bursty (3x weekday morning vs weekend). Per-seat SaaS pricing wastes 60% of budget. Per-query x402 USDC = pay for actual utilization.
- **High audit stakes**: AI prior-auth IS the regulator flashpoint (CBS / KFF coverage of Medicare WISeR program errors Jun 24 2026). **TEE attestation hash per query** = cryptographically-verifiable audit trail when OCR investigates a denied claim.
- **PHI sensitivity**: PA letters carry full clinical justification (diagnosis + medication + treatment history). **Self-hosted endpoint (mig 031)** = letter generation happens inside hospital VPC; OpenX server only sees redacted metadata.
- **Workflow is async** — fits OpenX's HTTP POST / paid-call model perfectly (vs Hippocratic's voice-real-time)

### Competition

- **agentman.ai** — generic PA copilot, per-seat SaaS, cloud-only
- **ventus.ai** — RCM-focused, per-seat SaaS
- **innovaccer** — enterprise platform, predict-and-route model
- **Microsoft Agent 365** — bundled into E7 license, cloud-only

**OpenX differentiator (P2 + P4 + P3 pillars from `00-tldr.md`)**: cryptographic audit + self-hosted PHI + per-query pricing. **None of the 4 competitors above ship all three.**

### Pricing model

- Per call: $0.10-$0.50 per prior-auth draft
- Mid-size hospital: 5K PA/month × $0.25 avg = **$1 250/month** total OpenX bill
- vs Microsoft Agent 365 E7: ~$30-60/clinician/mo × 100 clinicians using PA = $3K-6K/mo
- **OpenX is 3-5x cheaper at scale + cryptographic audit thrown in free**

### Lighthouse case study (target)

300-bed regional hospital running 4K PA/month → pilot OpenX PA agent → target Day-90 metrics: 200 PAs/month routed through OpenX (5% pilot), $50 OpenX bill, 30 min/PA saved × 200 = 100h saved/month (= ~$5K labor savings).

---

## W2 — Claims denial management

### Current state

- US hospitals see 10-15% claims denial rate avg; ~35-60% of denied claims never resubmitted
- Denial appeal letter takes 30-90 minutes per claim
- Mid-size hospital: 5-15K denials/month → 500-2K/month require appeal letter → 50-100 staff hours/month
- Cost: $250K-$1M/year in denied-revenue write-offs + appeal-staff FTE

### What an AI agent does

1. Real-time denial classification (CARC code → root cause)
2. Auto-generate payer-specific appeal letter draft
3. Surface root causes across payer × service-line combinations
4. Route priority denials to right team
5. Predict which claims at-risk before submission (preventive)

### ROI

- **$500K-$3M annual recovery** for mid-size hospital (innovaccer benchmark)
- **5-10x ROI** on AI denial-management investment

### Why OpenX fits

Same fits as W1 (variable utilization + audit-grade + self-hosted PHI + async). **W1 and W2 share the same OpenX agent infrastructure** — just different prompt + different EHR integration point (Epic Resolute revenue cycle module).

### Pricing model

- Per claim review: $0.05-$0.20
- 1K denials/month × $0.10 avg = **$100/month** total OpenX bill
- vs per-seat $30-60/clinician/mo × 20 denial specialists = $600-1.2K/mo
- **OpenX is 6-12x cheaper at scale**

---

## W3 — Clinical decision support (sepsis prediction, drug interaction, risk stratification)

### Current state

- Sepsis kills 270K Americans/year; hospital sepsis bundle compliance ~50-60%
- Sepsis-related claims denial: 8-12% (CMS aggressively audits sepsis coding)
- Drug-drug interaction errors: leading cause of preventable harm
- Risk stratification (readmission risk, mortality risk) drives discharge planning

### What an AI agent does

1. Real-time sepsis prediction on inbound ED patients (vital signs + lab values + clinical notes)
2. Real-time drug-interaction check on every order entry
3. Discharge risk-stratification (readmission likelihood, mortality risk, follow-up urgency)
4. SOFA score calculation, qSOFA, NEWS2 score

### ROI

- $200K-$1M/year mid-size hospital (reduced LOS + reduced denial + reduced harm)
- HTI-1 forcing function (Q4 2026): CDS tools MUST surface reasoning + uncertainty + source attribution → cryptographic-audit-rail wins by construction

### Why OpenX fits

- **HTI-1 compliance** = TEE-attested reasoning chain + on-chain receipt natively satisfies ONC's transparency requirement
- **Real-time inference**: every order entry triggers a paid call; per-query x402 at $0.001-$0.01/call works for 50-500/hour
- **PHI ingestion**: lab values + vital signs are PHI; self-hosted endpoint solves the procurement objection

### Pricing model

- Per inference: $0.005-$0.02
- Mid-size hospital: 100K orders/month × $0.01 = **$1K/month**
- vs Epic's built-in CDS (free but limited) — OpenX adds the "explainable + auditable" layer
- vs commercial CDS (Wolters Kluwer UpToDate $$$): OpenX is comparable at fraction of per-clinician cost

---

## W4 — Radiology read assistance

### Current state

- US radiologists shortage; reads stacking up; second-read by AI is becoming standard
- Mid-size hospital: 500-2K radiology studies/day
- Common AI workloads: normal-finding flagging (CT chest, mammography), nodule detection, fracture detection, hemorrhage flagging

### What an AI agent does

1. Receive DICOM image (or DICOM accession number)
2. Run image classification against pre-trained medical-imaging model
3. Generate structured report finding (normal/abnormal/uncertain + heatmap)
4. Cross-reference with prior imaging (longitudinal context)
5. Emit `Observation` resource via FHIR write-back

### ROI

- $300K-$1M/year (reduced miss rate + reduced radiologist time)
- Aidoc, Rad AI, viz.ai own segments; OpenX would partner not compete head-on

### Why OpenX fits

- **Specialist AI agents shipped by 3rd parties** (radiology AI is its own deep vertical) can list on OpenX marketplace
- Hospital pays per read via OpenX paywall; OpenX takes 10-15% platform fee; radiology AI vendor takes 85-90%
- **This is the OpenX marketplace play**: not building radiology AI ourselves, but providing the BAA + payment + audit substrate for 3rd-party radiology AI vendors

### Pricing model

- Per read: $0.50-$5.00 (varies by study type)
- Mid-size: 500 reads/day × $2 avg = $1K/day = $30K/month total
- OpenX platform fee: $3-4.5K/month
- vs full-service Aidoc/Rad AI bundle: $50-150K/year subscription = $4-12K/month

---

## W5 — Discharge summary generation

### Current state

- Discharge summary = the document that closes an inpatient stay; required by CMS within 24-48h of discharge
- Currently written by attending physician at end of shift; 30-60 min per summary
- Mid-size: 50-200 discharges/day

### What an AI agent does

1. Pull full chart context for the discharge encounter (admit, course of treatment, results, meds, follow-up)
2. Generate structured discharge summary with required CMS sections
3. Highlight medication reconciliation discrepancies
4. Generate patient-facing discharge instructions (separate document, plain language)
5. Push back via FHIR `DocumentReference.write`

### ROI

- $50-200K/year (recovered physician time + reduced 30-day readmission via better instructions)

### Why OpenX fits

- Async workflow; per-discharge pricing
- HIPAA audit important (discharge summary IS the legal record of the encounter)
- TEE attestation = "this discharge summary was generated by an attested LLM agent on [date]" — defensive medicine value

### Pricing model

- Per summary: $0.20-$1.00
- Mid-size: 100 discharges/day × $0.50 = $50/day = $1.5K/month

---

## W6 — Nurse handoff / shift change

### Current state

- 12-hour nursing shifts; 2-3 handoffs/day per nurse
- Handoff is verbal + paper; SBAR (Situation, Background, Assessment, Recommendation) format common
- Communication failures during handoff = leading cause of preventable adverse events
- The Joint Commission identifies handoff as Patient Safety Goal #2

### What an AI agent does

1. Pull patient's chart for the shift just ending
2. Generate structured SBAR handoff note
3. Highlight high-acuity events from the shift (rapid response, medication changes, code blue, family decisions)
4. Generate questions for incoming nurse to ask
5. Submit as a `Communication` FHIR resource

### ROI

- Hard to quantify in $; primarily safety-driven
- Joint Commission compliance + medical-error reduction = insurance premium reduction (~5-10% on med-mal premiums)

### Why OpenX fits

- Async + structured + PHI-heavy = OpenX core fit
- Safety-critical = TEE attestation per handoff note becomes part of the legal record

### Pricing model

- Per handoff: $0.10-$0.30
- Mid-size: 100 nurses × 2 handoffs/shift × 365 days = 73K handoffs/year × $0.20 = ~$15K/year

---

## W7 — Eligibility verification (high-volume, mature)

### Current state

- Every patient encounter starts with insurance eligibility verification
- 270 / 271 EDI HIPAA-mandated transactions; mostly automated already
- Edge cases (out-of-network, Medicare Secondary Payer, coordination of benefits) = manual

### What an AI agent does

1. Patient checks in → AI agent runs 270 to insurance + parses 271 response
2. Cross-reference with patient's stated coverage
3. Flag discrepancies + suggest follow-up questions
4. Estimate patient out-of-pocket cost based on benefits + service codes
5. Surface in patient-access workflow before service

### ROI

- $100-500K/year recovered bad-debt via accurate upfront patient-responsibility estimates
- Reduced eligibility-related denials at back-end

### Why OpenX fits

- **High-volume** (every patient encounter); sub-cent gas matters at 5K/day × 30 days = 150K calls/month
- Mature workflow; commodity-pricing pressure exists; OpenX competes on volume + cryptographic audit

### Pricing model

- Per verification: $0.001-$0.01 (sub-cent gas critical)
- Mid-size: 5K verifications/day × 30 days × $0.005 = **$750/month**
- vs commercial vendors (Waystar, Experian Health) — $$$, per-seat pricing

---

## W8 — Ambient clinical documentation (DAX owns — OpenX skips)

**Current incumbents**: DAX Copilot + Abridge + Suki + ThinkAndor. **62% Epic hospital penetration.**

**Why OpenX skips**: ambient documentation is a single-purpose specialist market with deep clinical-accuracy benchmarks + speech-recognition tuning. OpenX would compete from zero against vendors with hundreds of millions in ML investment. **Better play**: partner with one of them to list their service on OpenX marketplace at the BAA + TEE + per-query layer.

**Partnership angle**: approach Abridge or Suki — *"We provide the cryptographic-audit infrastructure; you provide the speech recognition + clinical synthesis; hospitals get BAA + TEE attestation + per-call pricing on top of your model."* Day-180 partnership conversation.

---

## W9 — Patient triage (Hippocratic owns — OpenX skips on voice)

**Current incumbent**: Hippocratic AI Polaris 5.0. **180M+ patient interactions, 99.9% safety.**

**Why OpenX skips on voice**: Hippocratic has the brand + scale + clinical safety scores + voice-AI pipeline that costs $$$. OpenX would lose.

**But OpenX can win the async-triage adjacent surface**:
- Telehealth pre-visit intake → SOAP-note synthesis (text-based, async)
- After-hours symptom-checker triage (text-based, async)
- Post-visit follow-up Q&A (text-based, async)

**The split**: voice (real-time) = Hippocratic; async text triage = OpenX.

---

## W10 — Patient intake / scheduling (commodity — OpenX skips)

**Current incumbents**: getprosper.ai + sully.ai + S10.ai + insighthealth.ai. Mature market; per-minute pricing $0.07-$2.00.

**Why OpenX skips**: commodity workflow; voice-first; price-compressed. OpenX would gain nothing strategic.

---

## Cross-workflow summary: the OpenX Health "Day-30 5-pack"

Based on the rank, the load-bearing 5 workflows to launch Day-30 are:

1. **W1 prior auth** — anchor (highest ROI; cryptographic audit relevance peaks here)
2. **W2 claims denial** — companion to W1; same EHR integration
3. **W3 clinical decision support** — HTI-1 forcing function
4. **W4 radiology read marketplace** — 3rd-party AI listing play
5. **W7 eligibility verification** — high-volume sub-cent-gas showcase

**These 5 workflows fit on the same OpenX agent architecture**: prompt + RAG + FHIR adapter + TEE attestation + per-query x402 paywall + self-hosted endpoint option. **Zero new core infrastructure required.**

## The cross-workflow architectural pattern

Every OpenX Health agent follows the same shape:

```
EHR (Epic/Cerner) ─SMART on FHIR── OpenX SMART Adapter ─POST─→ OpenX Paywall (x402)
                                          │                          │
                                          │                          ▼
                                          │                   TEE-attested LLM
                                          │                   (Phala primary,
                                          │                    Bedrock fallback)
                                          │                          │
                                          │                          ▼
                                          ├──── Self-hosted endpoint? Yes ──→ Hospital VPC inference
                                          │                          │
                                          ▼                          ▼
                                     FHIR write-back        On-chain attestation hash
                                     (Observation,          + paid_calls receipt
                                      DocumentReference,    + ERC-8004 clinician
                                      ServiceRequest)         identity binding
```

**One architecture; 7 workflows; per-call pricing; cryptographic audit.**

## Pain-point → workflow mapping summary

| Hospital pain | Workflow this maps to | Annual hospital cost |
|---|---|---|
| "Our PA specialists are drowning" | W1 | $1.5-2M staff cost |
| "Our denial-overturn rate is too low" | W2 | $500K-3M revenue lost |
| "We're missing sepsis early-warning" | W3 | hard to quantify; safety + denial |
| "Our radiologists are overwhelmed" | W4 | $300K-1M staffing + miss-rate |
| "Discharge summaries delay billing" | W5 | $50-200K cycle-time |
| "Handoff communication failures kill patients" | W6 | safety + insurance + reputational |
| "Bad-debt write-offs from eligibility errors" | W7 | $100-500K |

**Total addressable workflow ROI per mid-size hospital: $2.5M-7M annual.** OpenX Health captures 10-15% as the infrastructure provider (TEE + payment + audit) on top of vendor-specific implementation = **$250K-$1M ARR per hospital** at full deployment.

End.
