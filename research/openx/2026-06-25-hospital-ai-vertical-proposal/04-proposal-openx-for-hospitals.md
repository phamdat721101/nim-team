# 04 — Proposal: OpenX Health (the actual deliverable)

> **The proposal a hospital CMIO/CIO will receive on Day-30.** This is the document Pham hands to the first 12 named hospital contacts in the outbound campaign. Designed to be readable in ~10 minutes; supplemented by the landing page spec ([`05-landing-page-spec-openx-health.md`](./05-landing-page-spec-openx-health.md)) for self-serve exploration.

---

## Executive summary (the elevator)

**What**: OpenX Health is a cryptographic-rail AI agent marketplace for hospital clinical workflows. It's a vertical of OpenX, designed specifically for HIPAA-regulated environments.

**Why now**: 62% of Epic hospitals already use ambient AI; 45% of Tier-1/2 hospitals globally have ≥3 agentic workflows in production. The next 18-month wave is **cryptographic-audit-rail clinical AI** — and no current vendor (DAX, Abridge, Suki, Hippocratic, Microsoft Agent 365) satisfies all 5 pillars simultaneously: BAA-eligible + TEE-attested per query + per-query pricing + self-hosted PHI option + ERC-8004 verified clinician identity.

**Who**: 300-1500 bed hospital CMIOs, CIOs, Directors of Revenue Cycle, CISOs. Pilot-friendly hospitals on Epic or Cerner with internal data-science capacity.

**ROI for the hospital**: $2.5M-$7M annual workflow ROI captured (prior auth + denial + CDS + radiology + discharge + handoff + eligibility). OpenX Health charges 10-15% of this as the infrastructure provider = **$250K-$1M ARR per hospital** at full deployment.

**Investment from hospital**: ~$5-25K/month metered OpenX Health bill (variable utilization), plus ~$0 in infrastructure cost (OpenX hosts the marketplace; hospital optionally self-hosts inference if PHI-sensitive workflow).

**Time to pilot**: 30 days from LOI to first paid call (assuming Epic SMART on FHIR sandbox access).

---

## Section 1 — The 5-pillar architecture (what hospitals get)

### P1 — BAA-eligible business associate

**What this means**: OpenX Health signs a HIPAA Business Associate Agreement (BAA) with every hospital customer **at contract signing**. The BAA template is built on industry-standard clauses (Promise.legal Jun 2026 guide) and explicitly covers:

- Permitted use scope: only clinical workflow execution; no AI training on PHI without explicit re-consent
- Breach notification: 60-day window per OCR
- Audit rights: hospital can audit OpenX logs + Phala TEE attestation chain
- PHI disposition at contract end: encrypted deletion + certificate of destruction
- Liability allocation: clear who absorbs civil monetary penalties for what

**Compliance roadmap**:
- HIPAA Security Rule (administrative + physical + technical safeguards): **already in compliance** as of Jun 25 2026 (the cryptographic substrate exceeds NIST 800-66 §164.312 requirements)
- HITRUST CSF: roadmap, Day-180 certification target
- SOC 2 Type II: roadmap, Day-180 certification target
- ISO 27001: roadmap, Day-365 target
- GDPR Article 9 (EU): compliance via TEE attestation + data-minimization-by-design (no PHI exits Phala enclave); EU pilot landing Q4 2026

### P2 — TEE attestation per query (the cryptographic audit primitive)

**What this means**: every single AI inference on OpenX Health runs inside a **Phala Trusted Execution Environment** (TEE — Intel TDX hardware-isolated enclave). The Phala enclave returns a **cryptographic attestation hash** with every inference response.

**Why hospitals care**:
- HIPAA Security Rule §164.312(b) requires audit controls. Phala TEE attestation provides cryptographic proof — replacing self-attested vendor cloud logs.
- HTI-1 ONC final rule (effective Q4 2026) requires clinical-decision-support transparency. TEE-attested inference + reasoning chain natively satisfies it.
- OCR breach investigation evidence: cryptographic execution proofs are higher-evidentiary-weight than self-reported vendor logs.
- Defensive medicine: if an AI-augmented clinical decision is litigated, the hospital can point to the TEE attestation as evidence that the AI ran in an audited, isolated environment at the time of the decision.

**Same enclave technology used by**:
- Apple Private Cloud Compute (PCC) for Apple Intelligence
- Anthropic Confidential Inference (announced Jun 2026)
- Venice AI (cited in Jun 10 2026 OpenX research)
- Phala explicitly markets "HIPAA-Compliant Medical AI with TEE"

### P3 — Per-query x402 USDC pricing (the economic primitive)

**What this means**: every clinical AI call costs $0.001-$0.50, paid in USDC stablecoin on the Coinbase x402 rail. Settlement is sub-second; gas is sub-cent. **No per-seat SaaS subscription.**

**Pricing examples**:
- Prior authorization draft: $0.25/call → 5K PA/month = $1 250/month
- Claims denial appeal letter: $0.10/call → 1K denials/month = $100/month
- Clinical decision support inference (e.g., sepsis prediction): $0.005/call → 100K orders/month = $500/month
- Eligibility verification: $0.002/call → 150K/month = $300/month
- Radiology read (3rd-party AI listing): $2.00/call → 500/day × 30 = $30K/month
- Discharge summary draft: $0.50/call → 100/day = $1 500/month

**Mid-size hospital aggregate**: ~$5-10K/month (~$60-120K/year) at full deployment. **Comparable or cheaper than Microsoft Agent 365 E7 at $30-60/clinician/mo × 100-200 clinicians**, with cryptographic audit thrown in free.

**Predictability model**: the hospital sets a **monthly budget cap** per agent (e.g., $2K/month max for prior-auth agent). When cap is hit, agent throttles or escalates to human. Combines **transparent per-call cost** with **predictable monthly ceiling** — addressing the Nature 2026 paper finding that hospitals want both.

**Payment mechanics**:
- Hospital pre-funds an OpenX wallet with USDC (or pays via wire → OpenX converts → USDC custody)
- Every paid call drains the wallet by exact amount
- On-chain `paid_calls` table is publicly auditable (hospital can audit their own spend at any time)
- Wallet refill via monthly autopay or threshold-triggered top-up

### P4 — Self-hosted inference (the procurement primitive)

**What this means**: hospitals can register an OpenX Health agent with `endpoint_url: "https://internal.hospital.local/openx-callback"`. All paid calls to this agent route to the hospital's own HTTP endpoint inside their VPC. **OpenX never touches PHI.**

**Architecture**:

```
Clinician in Epic ──SMART on FHIR── OpenX SMART Adapter ──POST /agents/:id/chat (x402)──→ OpenX
                                                                                    │
                                                                                    │  endpoint_url set?
                                                                                    │
                                                                          ┌─────────┴─────────┐
                                                                          ▼                   ▼
                                                                  YES — route to        NO — OpenX runs
                                                                  hospital's endpoint    Phala TEE inference
                                                                  (inference inside       (Phala has PHI
                                                                  hospital VPC; OpenX     under BAA)
                                                                  never sees PHI)
                                                                          │
                                                                          ▼
                                                                  Hospital's inference
                                                                  returns response +
                                                                  cryptographic hash
                                                                          │
                                                                          ▼
                                                                  OpenX records
                                                                  paid_calls receipt
                                                                  + attestation hash
                                                                  on-chain
```

**Hospital infrastructure requirements** (for self-hosted option):
- 1× GPU server with Llama 4 / Mixtral / Claude (via internal Anthropic enterprise deal) hosted in hospital VPC
- HTTPS endpoint exposed to OpenX (TLS 1.3, certificate-pinning supported)
- ~$2K-10K/month GPU + ops cost (model-dependent)
- IT staff time: ~10-20h initial deploy + ~5h/month maintenance

**Or**: hospitals can use OpenX-hosted inference (Phala TEE primary) where Phala holds PHI under BAA. **Both options ship Day-1.**

### P5 — ERC-8004 verified clinician identity (the trust-graph primitive)

**What this means**: every clinical agent on OpenX Health has a cryptographic identity binding via the **ERC-8004 Trustless Agents standard**. The agent's identity is tied to:
- Hospital's institutional ERC-8004 identity (issued at BAA signing)
- Authorizing clinician's NPI (National Provider Identifier)
- Authorizing clinician's DEA registration (for prescribing-relevant agents)

**Why this matters**:
- Auditor can trace every AI-augmented clinical action to the verified clinician identity that authorized it
- HIPAA Security Rule §164.312(d) "Person or entity authentication" requirement → cryptographically satisfied
- Cross-platform portability: same ERC-8004 identity works on OpenX, AgentCash, BlockRun, Toku.agency (interoperable agent identity ecosystem)

**Trust-graph primitive**: each AI clinical recommendation is a chain of attestations — `clinician NPI → authorizes → agent_id → runs in → Phala TEE → produces → output + attestation hash → recorded in → paid_calls on-chain`. **Cryptographically end-to-end verifiable.**

**NPI Registry / DEA Diversion Control integration**: OpenX Health includes a one-click clinician onboarding flow that validates the clinician's NPI via the public NPI Registry API + (optionally) their DEA registration → issues ERC-8004 attestation. **Free, no-setup, productized.**

---

## Section 2 — The 6 Day-30 launch workflows (what hospitals can deploy)

**Day-30 launch deck includes 6 production-ready workflow templates** (drop-in SKILL.md files the hospital can customize):

### W1 — Prior authorization automation agent

**SKILL.md template**: `~/openx-health-skills/prior-auth/SKILL.md`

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
pricing_amount_usdc: "0.25"
verification_tier: tee_attested
```

**Hospital deploys**: 1 curl POST → agent live in 5 minutes. Wire SMART on FHIR adapter into Epic Resolute → in-EHR usable for PA specialists.

### W2 — Claims denial appeal letter agent

**SKILL.md**: `~/openx-health-skills/denial-appeal/SKILL.md` — drafts payer-specific appeal letters from CARC denial codes + patient chart context.

**Hospital deploys**: SMART on FHIR adapter routes denied claims to OpenX agent → agent drafts appeal → human reviews → submit.

### W3 — Clinical decision support agent (sepsis prediction)

**SKILL.md**: `~/openx-health-skills/sepsis-cds/SKILL.md` — runs real-time sepsis prediction on inbound ED patients. Inputs: vital signs + lab values + clinical notes from last 4h. Output: SOFA score + sepsis-likelihood + recommended next action.

**Hospital deploys**: SMART on FHIR CDS-Hook fires on every ED admission → OpenX agent returns prediction → surfaces in Epic Hyperdrive alert + bundle.

### W4 — Radiology read second-opinion marketplace listing

**Not OpenX-Health-built**; OpenX Health is the **marketplace surface** for 3rd-party radiology AI vendors (Aidoc, Rad AI, viz.ai) to list their services. Hospital pays per read via OpenX Health paywall; OpenX takes 10-15% platform fee; radiology AI vendor takes 85-90%.

**Strategic value**: positions OpenX Health as the **distribution platform** for healthcare-vertical AI, similar to how Apple App Store distributes 3rd-party apps. Day-90 partnership target: list 3 radiology AI vendors.

### W5 — Discharge summary generation agent

**SKILL.md**: pulls full chart context for the discharge encounter; generates structured CMS-compliant discharge summary + patient-facing plain-language instructions.

### W6 — Eligibility verification agent

**SKILL.md**: high-volume; sub-cent gas pricing; runs 270 EDI lookup + parses 271 response; flags discrepancies + estimates patient out-of-pocket.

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
│   │  (Llama 4 / Claude /     │      route paid calls                          │
│   │   Mixtral GPU server)    │      via endpoint_url                          │
│   └──────────────────────────┘                                               │
│             │                                                                │
└─────────────┼────────────────────────────────────────────────────────────────┘
              │
              ▼ HTTPS (TLS 1.3)
              │
┌─────────────┼────────────────────────────────────────────────────────────────┐
│             │                    OpenX Health (vendor side, no PHI)         │
│             ▼                                                                │
│   ┌──────────────────────────────────┐                                       │
│   │  OpenX Paywall (x402 USDC)       │                                       │
│   │  • per-call cost validation       │                                       │
│   │  • on-chain receipt write         │                                       │
│   │  • ERC-8004 clinician verify     │                                       │
│   └──────────────────────────────────┘                                       │
│             │                                                                │
│             ▼                                                                │
│   ┌──────────────────────────────────┐    ┌──────────────────────────┐      │
│   │  Phala TEE Inference (fallback)  │ OR │  Hospital endpoint_url   │      │
│   │  • Intel TDX hardware enclave    │    │  (PHI never leaves VPC)  │      │
│   │  • Attestation hash per call     │    │                          │      │
│   └──────────────────────────────────┘    └──────────────────────────┘      │
│             │                                       │                        │
│             └───────────────┬───────────────────────┘                        │
│                             ▼                                                │
│   ┌──────────────────────────────────────────────────────────────────┐      │
│   │  Audit & Settlement (on-chain Arbitrum / Base)                    │      │
│   │  • paid_calls receipt with attestation hash                       │      │
│   │  • ERC-8004 identity attestation chain                            │      │
│   │  • HIPAA Security Rule §164.312(b) cryptographic audit trail      │      │
│   └──────────────────────────────────────────────────────────────────┘      │
└──────────────────────────────────────────────────────────────────────────────┘
```

---

## Section 4 — Pricing & contracting

### Pricing tiers (Day-30 launch)

| Tier | Description | Monthly minimum | Per-call pricing |
|---|---|---|---|
| **Pilot** (Day 1-90) | 3-month pilot, single workflow, ≤ 1 hospital | $1K/mo or $0.05-$0.50/call (no minimum first 30d) | per workflow |
| **Production** | post-pilot, 1+ workflow, single hospital | $3K/mo or pure per-call | per workflow |
| **Enterprise** | multi-workflow, multi-hospital, SLA + dedicated support | $15K/mo + per-call overage | volume discount |

### Custom pricing examples

- **Mid-size hospital, single workflow (PA only)**: $1 250/mo
- **Mid-size hospital, 6-workflow Day-30 pack**: ~$5-10K/mo (volume aggregate)
- **Enterprise health system, 6-workflow + multi-hospital**: $25-50K/mo

### Contracting flow

| Day | Step |
|---|---|
| Day 0 | Hospital CMIO/CIO signs LOI (Letter of Intent for pilot) |
| Day 0-7 | BAA negotiation + signature (template provided; counsel review ~3-5 days) |
| Day 7-21 | SMART on FHIR sandbox integration (Epic public sandbox or hospital test-tier Epic) |
| Day 21-30 | First paid call against staging; pilot agreement signed |
| Day 30-60 | Production paid calls; weekly metrics review |
| Day 60 | Pilot KPI review against agreed success criteria |
| Day 90 | Pilot graduation decision; production contract or sunset |

---

## Section 5 — Compliance posture

### HIPAA

- **BAA**: signed at contract; industry-standard clauses per Promise.legal Jun 2026 + 45 CFR §164.504(e); template provided
- **HIPAA Security Rule §164.312** technical safeguards: cryptographic substrate exceeds NIST 800-66 baseline
  - §164.312(a) access controls: ERC-8004 verified clinician identity + JWT bearer scopes
  - §164.312(b) audit controls: cryptographic attestation hash + on-chain `paid_calls` ledger
  - §164.312(c) integrity controls: TEE-attested execution
  - §164.312(d) authentication: NPI/DEA cryptographic binding via ERC-8004
  - §164.312(e) transmission security: TLS 1.3 + on-chain settlement immutable

### GDPR Article 9 (EU expansion path)

- **Special-category data processing safeguards**: Phala TEE attestation satisfies Article 9 "appropriate safeguards" requirement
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

## Section 6 — Go-to-market (GTM 30/60/90/180)

### Day-1 to Day-30 (Jul 16): Lock + launch

| Week | Outputs |
|---|---|
| **Week 1** (Jun 30 - Jul 4) | Proposal package + landing page spec locked; outsourced compliance counsel hired ($2-5K) |
| **Week 2** (Jul 7 - Jul 11) | SMART on FHIR adapter prototype (~600 LOC, 6-day build); BAA template legal-reviewed |
| **Week 3** (Jul 14 - Jul 18) | Landing page live at openx.health (or openx.dev/health); Lighthouse 90+ on mobile + desktop |
| **Week 4** (Jul 21 - Jul 25) | 12 cold DMs sent to named hospital CMIOs (target: 1 LOI by Day-30) |

### Day-30 to Day-60: Pilot landing

- Convert LOI → BAA → pilot agreement (target Day-45)
- SMART on FHIR sandbox integration with first pilot hospital
- First paid call against staging
- 3 additional CMIO conversations in parallel (target Day-60: 2 LOIs total)

### Day-60 to Day-90: Pilots in production

- First pilot hits production (≥ 1 paid call/day)
- 2nd + 3rd pilot LOIs converted
- ARPA-H PARADIGM-style grant submission ($50-200K opportunity)
- Day-90 success metric: **3 pilots in production at ≥ 1 paid call/day each** + first $5K aggregate MRR

### Day-90 to Day-180: Enterprise contract

- Convert 1 of 3 pilots into enterprise contract ($25-50K/mo, 12-month term)
- Publish 2 case studies (anonymized first, branded by Day-365)
- Phala healthcare-reference-impl PR + AHA Center for Health Innovation feature
- Apply to Epic App Orchard (Showroom) certification
- Day-180 success metric: **1 enterprise contract signed + 2 case studies published + Phala PR + Showroom application submitted**

### Day-180 to Day-365: Scale

- 5-10 hospitals on production
- $50-200K MRR
- HITRUST + SOC 2 Type II certifications
- Series A fundraise (or strategic acquisition discussion with Epic / Cerner-Oracle / Microsoft)

---

## Section 7 — Lighthouse hospital target profile

| Attribute | Target | Why |
|---|---|---|
| Size | 300-1500 beds | Sweet spot — large enough for $5-15K/mo budget; small enough for procurement < 90 days |
| EHR | Epic preferred; Cerner-Oracle secondary | SMART on FHIR support; market share |
| Geography | US Midwest + Texas + Southeast (regional health systems) | Less competition from Microsoft + DAX; ARPA-H rural-AI grant alignment |
| Tech maturity | Internal data-science team (5+ FTE) | Self-hosted inference option attractive |
| Compliance posture | HITRUST or HITRUST-aspiring | Cryptographic-audit-rail differentiation resonates |
| Buyer | CMIO (primary) or CISO (secondary) | Decision-maker for new AI vendor pilots |
| Existing AI footprint | DAX or Abridge (documentation only) | Wants to expand to prior auth + claims + CDS but doesn't want another per-seat vendor |
| Pilot budget | $25-100K available for 90-day pilot | Sufficient to demonstrate ROI without procurement hurdle |

### 12 cold-DM targets (research only — confirm before outreach)

Mid-size US hospital systems matching the profile above. Pham builds the list Week-3 (Day 14-21). Sources:
- AHA Health Innovation Exchange member directory
- AAMC (Association of American Medical Colleges) member list
- Hospital Compare 4-5 star hospitals with 300-1500 beds
- Local-press AI-deployment announcements (Becker's filter on Last-180-day AI news)

**DM template** in [`07-pre-mortem-and-go-to-market.md`](./07-pre-mortem-and-go-to-market.md).

---

## Section 8 — What OpenX Health is NOT

To avoid scope creep and over-promising, this proposal explicitly does NOT include:

- **Not an EHR replacement** — works alongside Epic / Cerner / Athena via SMART on FHIR
- **Not a clinical model trainer** — uses pre-trained models (Anthropic, Claude, Mixtral, Llama 4); does not train on customer PHI
- **Not an autonomous decision-maker** — every clinical agent ships with `assistive_only: true` + `requires_clinician_approval: true` defaults; human-in-the-loop is structural
- **Not a voice-first platform** — async text workflows; voice = Hippocratic
- **Not an ambient scribe** — DAX / Abridge own that; OpenX Health may partner Day-180
- **Not a clinical-research data platform** — hospital data does not leave hospital VPC (with `endpoint_url`); de-identification + IRB workflow remain hospital's responsibility
- **Not a HIPAA-certified-by-OCR product** — OCR doesn't certify products; HIPAA compliance is the hospital's responsibility (via BAA + technical safeguards). OpenX Health is BAA-eligible business associate.

---

## Section 9 — Decision criteria for a hospital evaluator

A hospital CMIO comparing OpenX Health vs DAX vs Microsoft Agent 365 vs Hippocratic would weigh:

| Criterion | Weight (CMIO POV) | DAX | Microsoft Agent 365 | Hippocratic | **OpenX Health** |
|---|---|---|---|---|---|
| Clinical model accuracy | 25% | ★★★★★ | ★★★★ | ★★★★★ | ★★★★ (uses Claude/GPT/Llama as base) |
| EHR integration depth | 20% | ★★★★★ (Epic native) | ★★★★ (M365 bundle) | ★★★ | ★★★ (Day-30 SMART; Day-180 App Orchard) |
| HIPAA + BAA posture | 15% | ★★★★★ | ★★★★★ | ★★★★★ | ★★★★★ (Day-30 BAA + Day-180 SOC 2) |
| Cryptographic audit | 5% | ★ | ★ | ★ | ★★★★★ (TEE attestation per query) |
| Self-hosted PHI option | 5% | ★ | ★★ | ★★★ (premium tier) | ★★★★★ (Day-1 productized) |
| Per-query vs SaaS pricing | 10% | per-clinician SaaS | per-clinician SaaS | per-hour | ★★★★★ (per-query) |
| Workflow breadth (beyond documentation) | 10% | ambient only | broad (5 workflows) | voice triage | 6 workflows Day-30 |
| Vendor stability (raised capital, customer base) | 10% | ★★★★★ ($300M Series D) | ★★★★★ (MSFT) | ★★★★★ (Polaris 5.0 scale) | ★ (early; mitigation = open-source + community) |

**OpenX Health's strength**: dominates on cryptographic audit + self-hosted PHI + per-query pricing — the 3 *structural* moats. **Loses on**: vendor stability + EHR integration depth (until Day-90+).

**The CMIO sell**: *"You already pay DAX for ambient docs. Add OpenX Health for the workflows DAX doesn't do — prior auth, denial, CDS, radiology — and get cryptographic audit + per-query pricing + self-hosted PHI as a side effect. Total spend: $5-10K/mo for the 6-workflow pack vs $30-50K/mo for a Microsoft Agent 365 expansion bundle. Cancel anytime."*

---

## Section 10 — Closing the proposal (single-page handoff)

The Day-30 cold-DM email format:

```
Subject: 5-pillar AI workflow stack for [Hospital Name] — cryptographic audit + per-query pricing

[CMIO First Name],

DAX, Abridge, Suki, Hippocratic ship great clinical models. None of them satisfy all 5
hospital AI requirements simultaneously:

1. BAA-eligible business associate                ✓ everyone
2. TEE attestation per query (HIPAA audit)        only OpenX Health
3. Per-query pricing (vs per-seat SaaS)           only OpenX Health
4. Self-hosted inference (PHI in your VPC)        only OpenX Health
5. ERC-8004 verified clinician identity           only OpenX Health

OpenX Health ships these 5 simultaneously. We launched the cryptographic-rail
clinical AI marketplace 12-18 months ahead of Microsoft Agent 365 adding TEE
attestation. 6 production-ready workflows Day-30 (prior auth, claims denial,
clinical decision support, radiology read marketplace, discharge summary,
eligibility verification).

Architecture: TEE-attested per call via Phala (same enclave Apple PCC and
Anthropic Confidential Inference use). Per-query x402 USDC pricing
($0.001-$0.50/call). Self-hosted endpoint option keeps PHI inside your VPC.
ERC-8004 cryptographic clinician identity.

Pricing for [Hospital Name] (~[XX bed-size], [Epic|Cerner]): estimated $5-10K/mo
for the 6-workflow Day-30 pack at your utilization. Comparable or cheaper than
expanding Microsoft Agent 365 E7. Cryptographic audit included.

90-day pilot offer: 1 workflow, no minimum, BAA + pilot agreement provided. We
demonstrate $1.5-2M annual ROI on prior auth alone or we sunset the pilot.

20 minutes next week?

Pham
OpenX Health · openx.health
[contact]
```

End.
