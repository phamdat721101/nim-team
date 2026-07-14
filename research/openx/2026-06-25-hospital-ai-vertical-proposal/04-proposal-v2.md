# 04 — Proposal v2: OpenX Health (AI-solution-only positioning)

> **v2 reframing**: same deliverable as v1 ([`04-proposal-openx-for-hospitals.md`](./04-proposal-openx-for-hospitals.md)); healthcare-IT vocabulary throughout. Zero blockchain/web3/crypto references in customer-facing copy. Underlying technology + security model identical. Per `_reframing-dictionary.md`.

---

## Executive summary (the elevator)

**What**: OpenX Health is a HIPAA-eligible AI agent marketplace for hospital clinical workflows. Every clinical inference runs in a confidential computing enclave with a cryptographic execution proof; every paid query is metered transparently; every clinician action carries verifiable credentials. We're a vertical of OpenX, designed specifically for HIPAA-regulated environments.

**Why now**: 62% of Epic hospitals already use ambient AI; 45% of Tier-1/2 hospitals globally have ≥3 agentic workflows in production. The next 18-month wave is **verifiable AI compliance** — and no current vendor (DAX, Abridge, Suki, Hippocratic, Microsoft Agent 365) ships all 5 hospital AI requirements simultaneously: BAA-eligible + hardware-attested execution + per-query metered pricing + self-hosted PHI option + verifiable clinician credentials.

**Who**: 300-1500 bed hospital CMIOs, CIOs, Directors of Revenue Cycle, CISOs. Pilot-friendly hospitals on Epic or Cerner with internal data-science capacity.

**ROI for the hospital**: $2.5M-$7M annual workflow ROI captured (prior auth + denial + CDS + radiology + discharge + handoff + eligibility). OpenX Health charges 10-15% of this as the infrastructure provider = **$250K-$1M ARR per hospital** at full deployment.

**Investment from hospital**: ~$5-25K/month metered OpenX Health bill (fiat invoicing, variable utilization), plus ~$0 in infrastructure cost (OpenX hosts the marketplace; hospital optionally self-hosts inference for PHI-sensitive workflow).

**Time to pilot**: 30 days from LOI to first metered call against staging (assuming Epic SMART on FHIR sandbox access).

---

## Section 1 — The 5-pillar architecture (what hospitals get)

### P1 — BAA-eligible business associate

**What this means**: OpenX Health signs a HIPAA Business Associate Agreement (BAA) with every hospital customer **at contract signing**. The BAA template is built on industry-standard clauses (Promise.legal Jun 2026 guide) and explicitly covers:

- Permitted use scope: only clinical workflow execution; no AI training on PHI without explicit re-consent
- Breach notification: 60-day window per OCR
- Audit rights: hospital can audit OpenX logs + confidential computing attestation chain
- PHI disposition at contract end: encrypted deletion + certificate of destruction
- Liability allocation: clear who absorbs civil monetary penalties for what

**Compliance roadmap**:
- HIPAA Security Rule (administrative + physical + technical safeguards): **already in compliance** (the underlying technology exceeds NIST 800-66 §164.312 requirements)
- HITRUST CSF: roadmap, Day-180 certification target
- SOC 2 Type II: roadmap, Day-180 certification target
- ISO 27001: roadmap, Day-365 target
- GDPR Article 9 (EU): compliance via confidential computing + data-minimization-by-design (with self-hosted inference, no PHI exits hospital VPC); EU pilot landing Q4 2026

### P2 — Confidential computing per inference

**What this means**: every single clinical AI call on OpenX Health runs inside a **hardware-isolated Trusted Execution Environment** (Intel TDX hardware enclaves). The enclave returns a **cryptographic execution proof** with every inference response — verifiable independently by your CISO, by an OCR auditor, or by any third party with the public attestation key.

**Same confidential-computing technology used by**:
- **Apple Private Cloud Compute (PCC)** — Apple Intelligence runtime
- **Anthropic Confidential Inference** — released Jun 2026
- **Google Cloud Confidential Computing** — production since 2023
- **AWS Nitro Enclaves** — production since 2020

**Why hospitals care**:
- **HIPAA Security Rule §164.312(b) audit controls** become hardware-verifiable instead of self-attested vendor cloud logs. Higher evidentiary weight when OCR investigates.
- **HTI-1 ONC final rule** (effective Q4 2026) requires clinical-decision-support transparency. Attested execution + reasoning chain natively satisfies the requirement.
- **OCR breach investigation evidence**: cryptographic execution proofs from hardware-isolated enclaves are forensic-grade evidence. Vendor self-reported logs are not.
- **Defensive medicine**: if an AI-augmented clinical decision is litigated, the hospital points to the cryptographic execution proof as evidence that the AI ran in an audited, isolated, hardware-verified environment at the time of the decision.

### P3 — Per-query metered billing

**What this means**: every clinical AI call costs $0.001-$0.50, **invoiced in fiat USD monthly**. **No per-seat SaaS subscription.** No 12-month minimum at the production tier.

**Pricing examples**:
- Prior authorization draft: $0.25/call → 5K PA/month = $1,250/month
- Claims denial appeal letter: $0.10/call → 1K denials/month = $100/month
- Clinical decision support inference (e.g., sepsis prediction): $0.005/call → 100K orders/month = $500/month
- Eligibility verification: $0.002/call → 150K/month = $300/month
- Radiology read (3rd-party AI listing): $2.00/call → 500/day × 30 = $30K/month
- Discharge summary draft: $0.50/call → 100/day = $1,500/month

**Mid-size hospital aggregate**: ~$5-10K/month (~$60-120K/year) at full deployment. **Comparable or cheaper than Microsoft Agent 365 E7 at $30-60/clinician/mo × 100-200 clinicians**, with hardware-attested execution included free.

**Predictability model**: hospital sets a **monthly budget cap** per agent (e.g., $2K/month max for prior-auth agent). When cap is hit, agent throttles or escalates to human. Combines **transparent per-call cost** with **predictable monthly ceiling** — addressing the Nature 2026 paper finding that hospitals want both.

**How billing works**:
- Hospital wires fiat USD to OpenX Health (NET-30 standard terms)
- Every metered call adds to the monthly invoice
- Monthly invoice itemized per agent per workflow per day
- Hospital can audit every metered call in their account dashboard (CSV export available)
- No cryptocurrency wallets, no token management — fiat in, fiat invoiced

### P4 — Self-hosted inference (PHI stays in your VPC)

**What this means**: hospitals can register an OpenX Health agent with `endpoint_url: "https://internal.hospital.local/openx-callback"`. All metered calls to this agent route to the hospital's own HTTPS endpoint inside their VPC. **OpenX Health servers never touch PHI.**

**Architecture**:

```
Clinician in Epic ──SMART on FHIR── OpenX SMART Adapter ──POST /agents/:id/chat (metered)──→ OpenX Health
                                                                                          │
                                                                                          │  endpoint_url set?
                                                                                          │
                                                                            ┌─────────────┴─────────────┐
                                                                            ▼                           ▼
                                                                  YES — route to                NO — OpenX runs
                                                                  hospital's endpoint           confidential
                                                                  (inference inside              computing
                                                                  hospital VPC; OpenX            enclave
                                                                  never sees PHI)                (Phala TDX
                                                                                                 under BAA)
                                                                            │
                                                                            ▼
                                                                  Hospital's inference
                                                                  returns response +
                                                                  cryptographic hash
                                                                            │
                                                                            ▼
                                                                  OpenX records
                                                                  metered-call receipt
                                                                  + attestation hash
                                                                  in tamper-evident
                                                                  audit ledger
```

**Hospital infrastructure requirements** (for self-hosted option):
- 1× GPU server with Llama 4 / Mixtral / Claude (via internal Anthropic enterprise deal) hosted in hospital VPC
- HTTPS endpoint exposed to OpenX (TLS 1.3, certificate-pinning supported)
- ~$2K-10K/month GPU + ops cost (model-dependent)
- IT staff time: ~10-20h initial deploy + ~5h/month maintenance

**Or**: hospitals can use OpenX-hosted inference where the OpenX Health confidential computing enclave holds PHI under BAA terms. **Both options ship Day-1.**

### P5 — Verifiable clinician credentials

**What this means**: every clinical agent on OpenX Health has a **cryptographic identity binding** via the W3C Verifiable Credentials Data Model. The agent's identity is tied to:
- Hospital's institutional credential (issued at BAA signing)
- Authorizing clinician's NPI (National Provider Identifier)
- Authorizing clinician's DEA registration (for prescribing-relevant agents)

**Why this matters**:
- Auditor can trace every AI-augmented clinical action to the verified clinician identity that authorized it
- HIPAA Security Rule §164.312(d) "Person or entity authentication" requirement → cryptographically satisfied
- Cross-platform portability: same verifiable credential works on OpenX, future healthcare-AI marketplaces, and any system that supports the W3C VC standard

**Cryptographic credential chain**: each AI clinical recommendation produces a chain — `clinician NPI → authorizes → agent_id → runs in → confidential computing enclave → produces → output + attestation hash → recorded in → tamper-evident audit ledger`. **Cryptographically end-to-end verifiable.**

**NPI Registry / DEA Diversion Control integration**: OpenX Health includes a one-click clinician onboarding flow that validates the clinician's NPI via the public NPI Registry API + (optionally) their DEA registration → issues a verifiable credential. **Free, no setup, productized.**

---

## Section 2 — The 6 Day-30 launch workflows (what hospitals can deploy)

**Day-30 launch deck includes 6 production-ready workflow templates** (drop-in SKILL.md files the hospital can customize):

### W1 — Prior authorization automation agent

**Template**: `~/openx-health-skills/prior-auth/SKILL.md`

```yaml
---
name: prior-auth-drafter
description: |
  Drafts prior authorization request letters for major payers. Pulls patient chart
  context via SMART on FHIR, maps clinical justification against payer policy
  documents, generates structured letter with citation-grounded clinical claims.
tools:
  - fhir_read_patient
  - fhir_read_encounter
  - fhir_read_conditions
  - fhir_read_medications
  - rag_payer_policies
  - llm_generate_letter
endpoint_url: "https://internal.hospital.local/openx-pa-callback"
pricing_amount_usd: "0.25"
verification_tier: hardware_attested
---
```

**Hospital deploys**: 1 API POST → agent live in 5 minutes. Wire SMART on FHIR adapter into Epic Resolute → in-EHR usable for PA specialists.

### W2 — Claims denial appeal letter agent

**Template**: `~/openx-health-skills/denial-appeal/SKILL.md` — drafts payer-specific appeal letters from CARC denial codes + patient chart context.

**Hospital deploys**: SMART on FHIR adapter routes denied claims to OpenX agent → agent drafts appeal → human reviews → submit.

### W3 — Clinical decision support agent (sepsis prediction)

**Template**: `~/openx-health-skills/sepsis-cds/SKILL.md` — runs real-time sepsis prediction on inbound ED patients. Inputs: vital signs + lab values + clinical notes from last 4h. Output: SOFA score + sepsis-likelihood + recommended next action.

**Hospital deploys**: SMART on FHIR CDS-Hook fires on every ED admission → OpenX agent returns prediction → surfaces in Epic Hyperdrive alert + bundle.

### W4 — Radiology read second-opinion marketplace listing

**Not OpenX-Health-built**; OpenX Health is the **marketplace surface** for 3rd-party radiology AI vendors (Aidoc, Rad AI, viz.ai) to list their services. Hospital pays per read via OpenX Health metered billing; OpenX takes 10-15% platform fee; radiology AI vendor takes 85-90%.

**Strategic value**: positions OpenX Health as the **distribution platform** for healthcare-vertical AI, similar to how Apple App Store distributes 3rd-party apps. Day-90 partnership target: list 3 radiology AI vendors.

### W5 — Discharge summary generation agent

**Template**: pulls full chart context for the discharge encounter; generates structured CMS-compliant discharge summary + patient-facing plain-language instructions.

### W6 — Eligibility verification agent

**Template**: high-volume; sub-cent pricing; runs 270 EDI lookup + parses 271 response; flags discrepancies + estimates patient out-of-pocket.

---

## Section 3 — Architecture diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          HOSPITAL VPC (PHI boundary)                         │
│                                                                              │
│   Epic Hyperspace / Hyperdrive  ←──────────  SMART on FHIR Adapter           │
│             │                                       (OpenX Health)           │
│             │ launch context                                                 │
│             │ OAuth 2.0                                                      │
│             ▼                                                                │
│   FHIR R4 (read/write)                                                       │
│             │                                                                │
│             ▼                                                                │
│   ┌──────────────────────────┐                                               │
│   │  Hospital's Inference    │ ◄──── (optional)                              │
│   │  (Llama 4 / Claude /     │      route metered calls                       │
│   │   Mixtral GPU server)    │      via endpoint_url                          │
│   └──────────────────────────┘                                               │
│             │                                                                │
└─────────────┼────────────────────────────────────────────────────────────────┘
              │
              ▼ HTTPS (TLS 1.3)
              │
┌─────────────┼────────────────────────────────────────────────────────────────┐
│             │              OpenX Health (vendor side, no PHI)               │
│             ▼                                                                │
│   ┌──────────────────────────────────┐                                       │
│   │  OpenX Per-Query Metering        │                                       │
│   │  • per-call cost validation       │                                       │
│   │  • audit ledger entry write       │                                       │
│   │  • verifiable credential check   │                                       │
│   └──────────────────────────────────┘                                       │
│             │                                                                │
│             ▼                                                                │
│   ┌──────────────────────────────────┐    ┌──────────────────────────┐      │
│   │  Confidential Computing Enclave  │ OR │  Hospital endpoint_url   │      │
│   │  (Intel TDX hardware-isolated)   │    │  (PHI never leaves VPC)  │      │
│   │  • Attestation hash per call     │    │                          │      │
│   └──────────────────────────────────┘    └──────────────────────────┘      │
│             │                                       │                        │
│             └───────────────┬───────────────────────┘                        │
│                             ▼                                                │
│   ┌──────────────────────────────────────────────────────────────────┐      │
│   │  Audit & Settlement (tamper-evident immutable audit ledger)       │      │
│   │  • Metered-call receipt with attestation hash                     │      │
│   │  • Verifiable clinician credential attestation                    │      │
│   │  • HIPAA Security Rule §164.312(b) cryptographic audit trail      │      │
│   └──────────────────────────────────────────────────────────────────┘      │
└──────────────────────────────────────────────────────────────────────────────┘
```

---

## Section 4 — Pricing & contracting

### Pricing tiers (Day-30 launch)

| Tier | Description | Monthly minimum | Per-call pricing |
|---|---|---|---|
| **Pilot** (Day 1-90) | 3-month pilot, single workflow, ≤ 1 hospital | $1K/mo or pure metered (no minimum first 30d) | per workflow |
| **Production** | post-pilot, 1+ workflow, single hospital | $3K/mo or pure metered | per workflow |
| **Enterprise** | multi-workflow, multi-hospital, SLA + dedicated support | $15K/mo + metered overage | volume discount |

### Custom pricing examples

- **Mid-size hospital, single workflow (PA only)**: $1,250/mo
- **Mid-size hospital, 6-workflow Day-30 pack**: ~$5-10K/mo (volume aggregate)
- **Enterprise health system, 6-workflow + multi-hospital**: $25-50K/mo

### Billing mechanics

- **Fiat invoicing**: monthly invoice in USD, NET-30 terms (standard hospital procurement)
- **No cryptocurrency**: hospital wires fiat; OpenX handles all back-end settlement
- **Per-call audit trail**: itemized invoice per agent per workflow per day; CSV export available
- **Volume discounts**: automatic at $10K/month aggregate spend
- **Budget caps**: per-agent monthly cap configurable in OpenX Health dashboard

### Contracting flow

| Day | Step |
|---|---|
| Day 0 | Hospital CMIO/CIO signs LOI (Letter of Intent for pilot) |
| Day 0-7 | BAA negotiation + signature (template provided; counsel review ~3-5 days) |
| Day 7-21 | SMART on FHIR sandbox integration (Epic public sandbox or hospital test-tier Epic) |
| Day 21-30 | First metered call against staging; pilot agreement signed |
| Day 30-60 | Production metered calls; weekly metrics review |
| Day 60 | Pilot KPI review against agreed success criteria |
| Day 90 | Pilot graduation decision; production contract or sunset |

---

## Section 5 — Compliance posture

### HIPAA

- **BAA**: signed at contract; industry-standard clauses per Promise.legal Jun 2026 + 45 CFR §164.504(e); template provided
- **HIPAA Security Rule §164.312** technical safeguards: cryptographic substrate exceeds NIST 800-66 baseline
  - §164.312(a) access controls: verifiable credential authentication + JWT bearer scopes
  - §164.312(b) audit controls: cryptographic attestation hash + tamper-evident audit ledger
  - §164.312(c) integrity controls: hardware-attested execution in isolated enclave
  - §164.312(d) authentication: NPI/DEA cryptographic binding via verifiable credentials
  - §164.312(e) transmission security: TLS 1.3 + tamper-evident audit ledger immutable

### GDPR Article 9 (EU expansion path)

- **Special-category data processing safeguards**: confidential computing enclaves satisfy Article 9 "appropriate safeguards" requirement
- **Data minimization**: with `endpoint_url` set, OpenX never sees PHI → minimal-by-design
- **Explicit consent**: hospital's existing patient-consent workflow remains the ground truth; OpenX Health respects opt-out via FHIR `Consent` resource
- **EU pilot landing**: Q4 2026 (post US Day-180 milestone)

### SOC 2 Type II

- **Roadmap**: Day-180 audit target
- **Pre-audit prep**: Day-90 (gap assessment + remediation)
- **Auditor selected**: TBD (RFP at Day-30 if budget allocated)

### Other certifications (Day-365+)

- HITRUST CSF
- ISO 27001
- FedRAMP (if pursuing federal hospital pilots — VA, DoD)

### Incident response

- **Breach notification**: within 5 days to hospital + within 60 days to OCR per HIPAA + within 72 hours under GDPR
- **Tabletop exercises**: quarterly, joint with pilot hospitals
- **24/7 on-call**: Day-90 milestone (currently Pham solo; on-call rotation requires 2-3 person team)

---

## Section 6 — Go-to-market (GTM 30/60/90/180) — unchanged from v1

[Same as v1 — see [`04-proposal-openx-for-hospitals.md`](./04-proposal-openx-for-hospitals.md) Section 6]

---

## Section 7 — Lighthouse hospital target profile (unchanged from v1)

[Same as v1 — see [`04-proposal-openx-for-hospitals.md`](./04-proposal-openx-for-hospitals.md) Section 7]

---

## Section 8 — What OpenX Health is NOT (unchanged from v1)

[Same as v1 — see [`04-proposal-openx-for-hospitals.md`](./04-proposal-openx-for-hospitals.md) Section 8]

---

## Section 9 — Decision criteria for a hospital evaluator (v2 reframing)

A hospital CMIO comparing OpenX Health vs DAX vs Microsoft Agent 365 vs Hippocratic would weigh:

| Criterion | Weight (CMIO POV) | DAX | Microsoft Agent 365 | Hippocratic | **OpenX Health** |
|---|---|---|---|---|---|
| Clinical model accuracy | 25% | ★★★★★ | ★★★★ | ★★★★★ | ★★★★ (uses Claude/GPT/Llama as base) |
| EHR integration depth | 20% | ★★★★★ (Epic native) | ★★★★ (M365 bundle) | ★★★ | ★★★ (Day-30 SMART; Day-180 App Orchard) |
| HIPAA + BAA posture | 15% | ★★★★★ | ★★★★★ | ★★★★★ | ★★★★★ (Day-30 BAA + Day-180 SOC 2) |
| Hardware-attested execution audit | 5% | ★ | ★ | ★ | ★★★★★ (Intel TDX confidential computing per query) |
| Self-hosted PHI option | 5% | ★ | ★★ | ★★★ (premium tier) | ★★★★★ (Day-1 productized) |
| Per-query metered vs SaaS pricing | 10% | per-clinician SaaS | per-clinician SaaS | per-hour | ★★★★★ (per-query metered + monthly fiat invoice) |
| Workflow breadth (beyond documentation) | 10% | ambient only | broad (5 workflows) | voice triage | 6 workflows Day-30 |
| Vendor stability (raised capital, customer base) | 10% | ★★★★★ ($300M Series D) | ★★★★★ (MSFT) | ★★★★★ (Polaris 5.0 scale) | ★ (early; mitigation = open-source + community) |

**OpenX Health's strength**: dominates on hardware-attested audit + self-hosted PHI + per-query metered pricing — the 3 *structural* differentiators. **Loses on**: vendor stability + EHR integration depth (until Day-90+).

**The CMIO sell**: *"You already pay DAX for ambient docs. Add OpenX Health for the workflows DAX doesn't do — prior auth, denial, CDS, radiology — and get hardware-attested audit + per-query pricing + self-hosted PHI as a side effect. Total spend: $5-10K/mo for the 6-workflow pack vs $30-50K/mo for a Microsoft Agent 365 expansion bundle. Cancel anytime."*

---

## Section 10 — Closing the proposal (v2 cold-DM template)

```
Subject: 5-pillar AI workflow stack for [Hospital Name] — hardware-attested audit + per-query pricing

[CMIO First Name],

DAX, Abridge, Suki, Hippocratic ship great clinical models. None of them satisfy all 5
hospital AI requirements simultaneously:

1. BAA-eligible business associate                  ✓ everyone
2. Confidential computing per inference (audit)     only OpenX Health
3. Per-query metered pricing (vs per-seat SaaS)     only OpenX Health
4. Self-hosted inference (PHI in your VPC)          only OpenX Health
5. Verifiable clinician credentials (NPI/DEA-bound) only OpenX Health

OpenX Health ships these 5 simultaneously. We're using the same confidential computing
technology Apple Private Cloud Compute, Anthropic Confidential Inference, and Google
Cloud Confidential Computing use — but for clinical AI workflows. 6 production-ready
workflows Day-30: prior authorization, claims denial, clinical decision support,
radiology read marketplace, discharge summary, eligibility verification.

Architecture: every inference runs in an Intel TDX hardware-isolated enclave; returns
a cryptographic execution proof recorded in a tamper-evident audit ledger. Per-query
metered billing ($0.001-$0.50/call, monthly fiat invoicing). Self-hosted endpoint
option keeps PHI inside your VPC. NPI/DEA-bound verifiable clinician credentials.

Pricing for [Hospital Name] (~[XX bed-size], [Epic|Cerner]): estimated $5-10K/mo for
the 6-workflow Day-30 pack at your utilization. Comparable or cheaper than expanding
Microsoft Agent 365 E7. Hardware-attested audit included.

90-day pilot offer: 1 workflow, no minimum, BAA + pilot agreement provided. We
demonstrate $1.5-2M annual ROI on prior auth alone or we sunset the pilot.

20 minutes next week?

Pham
OpenX Health · openx.health
[contact]
```

End.
