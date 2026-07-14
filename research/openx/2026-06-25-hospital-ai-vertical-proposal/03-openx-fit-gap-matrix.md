# 03 — OpenX × hospital pain-point fit matrix

> **Per-primitive analysis** of which OpenX capability solves which hospital workflow pain point. 7 OpenX primitives (rows) × 7 load-bearing hospital workflows (columns) = 49 cells. Each cell scored ✅ (strong fit) / ✓ (partial fit) / ❌ (no fit).

## The 7 OpenX primitives (all shipped or in-flight)

| # | OpenX primitive | Status | What it provides |
|---|---|---|---|
| OP1 | **Phala TEE attestation per query** | shipped (`services/chat.ts`) | Cryptographic execution proof; attestation hash returned with every inference |
| OP2 | **x402 USDC per-query paywall** | shipped (`paymentGate.ts` + `paidCallLedger.ts`) | Per-call settlement; sub-cent gas on Base; on-chain receipt |
| OP3 | **ERC-8004 verified agent identity** | shipped (`agent-kya.ts`) | Cryptographic identity for agents; bindable to NPI/DEA |
| OP4 | **Self-hosted endpoint (`agents.endpoint_url`)** | shipped (mig 031, Jun 22) | Hospital can self-host inference inside their VPC; OpenX never sees PHI |
| OP5 | **PRD-G ASST bearer token + skill.md ingest** | sprint Jul 1-9 | Hospital developers register clinical agents in 1 curl POST |
| OP6 | **MCP discovery (4 tools + 5th in PRD-G2)** | shipped + extending | Clinicians discover OpenX agents from Claude Desktop / Cursor |
| OP7 | **SMART on FHIR adapter** | to build (~600 LOC, 6-day) | EHR-embedded UX via Epic/Cerner integration |

## The 7 load-bearing hospital workflows

(From [`02-hospital-workflow-pain-points.md`](./02-hospital-workflow-pain-points.md))

| Code | Workflow | Annual ROI per hospital |
|---|---|---|
| W1 | Prior authorization automation | $1.5-2M time + $2-8M revenue |
| W2 | Claims denial management | $500K-$3M revenue |
| W3 | Clinical decision support | $200K-$1M |
| W4 | Radiology read assistance | $300K-$1M |
| W5 | Discharge summary generation | $50-200K |
| W6 | Nurse handoff / shift change | safety + insurance |
| W7 | Eligibility verification | $100-500K |

## The 7×7 fit matrix

| Primitive ↓ / Workflow → | W1 PA | W2 Denial | W3 CDS | W4 Radiology | W5 Discharge | W6 Handoff | W7 Eligibility |
|---|---|---|---|---|---|---|---|
| **OP1 TEE attestation** | ✅ critical (OCR audit) | ✅ critical | ✅ critical (HTI-1) | ✅ critical (legal record) | ✅ critical (legal record) | ✅ critical (safety record) | ✓ helpful (audit) |
| **OP2 x402 USDC paywall** | ✅ critical (variable util.) | ✅ critical | ✅ helpful | ✅ critical (per-read) | ✓ per-discharge | ✓ per-handoff | ✅ critical (sub-cent at scale) |
| **OP3 ERC-8004 identity** | ✓ NPI bind for clinician sig | ✓ NPI bind | ✅ critical (NPI for orders) | ✅ critical (radiologist ID) | ✅ critical (attending physician sig) | ✓ nurse identity | ❌ N/A |
| **OP4 Self-hosted endpoint** | ✅ critical (PHI in letters) | ✅ critical (PHI in appeals) | ✅ critical (lab values) | ✅ critical (DICOM PHI) | ✅ critical (full chart PHI) | ✅ critical (clinical events) | ✓ partial (eligibility data is less sensitive) |
| **OP5 ASST bearer token** | ✓ enables developer onboard | ✓ enables | ✓ enables | ✅ enables 3rd-party radiology AI listing | ✓ enables | ✓ enables | ✓ enables |
| **OP6 MCP discovery** | ✓ Claude Desktop chart-side | ✓ chart-side | ✅ EHR-embedded chat assistant | ✓ via Cursor for image review | ✓ chart-side | ❌ shift-change UX in EHR, not MCP host | ❌ N/A |
| **OP7 SMART on FHIR** | ✅ critical (Epic Resolute) | ✅ critical (Epic Resolute) | ✅ critical (Hyperdrive) | ✅ critical (radiology workflow) | ✅ critical (DocumentReference.write) | ✅ critical (Communication.write) | ✅ critical (Coverage + Patient.read) |

**Reading the matrix**: 5 of 7 workflows have ≥ 5 ✅ critical fits across the 7 primitives. **W1 + W2 + W3 + W4 + W5 are the load-bearing 5-pack for Day-30 launch.**

## Primitive-by-primitive analysis

### OP1 — Phala TEE attestation per query (the structural moat)

**Wins**: W1, W2, W3, W4, W5, W6 (6 of 7).

**Why it's load-bearing**: every clinical workflow that produces a record subject to OCR audit (HIPAA) or CMS audit (claims) or HTI-1 audit (CDS) benefits from cryptographic execution proof. The attestation hash + on-chain receipt = audit-grade evidence chain.

**Competitive moat**: Phala TEE is one of <5 production confidential-compute providers (Intel SGX/TDX/AMD SEV-SNP/Apple PCC/AWS Nitro Enclaves/NVIDIA Confidential Compute). Microsoft Agent 365 + DAX + Abridge + Suki + Hippocratic ALL rely on standard cloud audit logs (verbose but not cryptographic). **OpenX is 12-18 months ahead** of the inevitable industry shift to TEE-attestation-by-default.

**ROI math**: HIPAA penalty tier 4 = $50K per violation up to $1.5M/year. Cryptographic audit reduces investigation time + civil-monetary-penalty exposure. **TEE attestation is insurance-grade value** even before clinical-workflow-ROI.

### OP2 — x402 USDC per-query paywall (the economic moat)

**Wins**: W1, W2, W4, W7 (4 of 7 critical; W3 + W5 + W6 partial).

**Why it matters**: hospitals resist per-seat SaaS for variable-utilization workflows. Nature 2026 paper explicit: *"widespread resistance to purely usage-based pricing"* BUT *"strong preferences for transparency and predictability"*. **x402 USDC = both**. Every call has a transparent price + on-chain receipt. Monthly budget cap = predictable max.

**Competitive moat**: nobody else has per-query sub-cent settlement. Hippocratic charges per-hour. DAX charges per-clinician. OpenX is the **only sub-cent-per-call rail in healthcare AI**.

**ROI math**: hospital running prior auth at 5K PA/month + claims denial at 1K denial/month + CDS at 100K orders/month + eligibility at 150K/month = 256K total monthly OpenX calls × $0.05 avg = **$12.8K/month total**. vs Microsoft Agent 365 E7 at $30-60/clinician/mo × 200 clinicians = $6-12K/month. **OpenX comparable price + cryptographic audit free.**

### OP3 — ERC-8004 verified agent identity (the trust graph moat)

**Wins**: W3 (orders), W4 (radiologist sig), W5 (attending physician sig).

**Why it's first-mover**: ERC-8004 (Trustless Agents) is the on-chain identity standard for AI agents. **Novel in healthcare**. Mapping clinician NPI/DEA to ERC-8004 verified agent identity creates a **portable, cryptographically-verifiable clinical credential** — auditor can trace every AI-augmented clinical action to the verified clinician identity that authorized it.

**Competitive moat**: nobody else has this. Microsoft has clinician identity (via AD/Entra), DAX has clinician identity (via Epic SSO), Hippocratic has clinician oversight roles — but none expose the identity as a verifiable on-chain attestation.

**Day-60 partnership opportunity**: NPI Registry API + DEA Diversion Control API integration → automated ERC-8004 attestation issuance for verified clinicians. ~80 LOC TypeScript adapter.

### OP4 — Self-hosted endpoint `agents.endpoint_url` (the procurement moat)

**Wins**: W1, W2, W3, W4, W5, W6 (6 of 7 critical).

**Why it's the deal-closer**: the #1 hospital procurement objection to AI vendors is *"we don't trust the vendor's cloud with patient data"*. `agents.endpoint_url` (mig 031, Jun 22) lets the hospital point OpenX to their own HTTPS endpoint → all paid calls route to hospital's inference (running their own LLM on their own GPUs inside their VPC). **OpenX never touches PHI.**

Hospital pays per-call to OpenX for the **payment + audit + identity + discovery infrastructure**; runs the actual inference themselves.

**Competitive moat**: nobody else productizes this. Hippocratic offers on-prem but at premium pricing and not as a self-serve config. DAX/Abridge/Suki are cloud-only.

**The pitch line**: *"PHI never leaves your firewall. OpenX provides the marketplace, the payment rail, the audit trail, and the cryptographic identity — your IT team provides the inference. Same agent, three orders of magnitude less procurement friction."*

### OP5 — PRD-G ASST bearer token + skill.md ingest (the developer moat)

**Wins**: W4 (3rd-party radiology AI listing) is the killer use case; W1+W2+W3+W5+W6+W7 all benefit.

**Why it matters**: hospital developers can deploy a clinical AI agent on OpenX Health in **1 curl POST** (PRD-G Jul 1-9 sprint). This is **5 minutes** vs **6-18 months** for Epic App Orchard certification.

**Specific scenario**: a hospital data-science team builds a sepsis-prediction model in-house. They want to deploy it as an EHR-callable agent. With OpenX Health + PRD-G:
1. Write SKILL.md describing the agent
2. `curl -X POST openx.health/v3/agents/register-ai -d '{"name":"hospital-sepsis-v1"}'` → bearer token
3. `curl -X POST openx.health/v3/agents/me/skill-ingest -d @sepsis-skill.md` → agent live
4. Configure `endpoint_url` to point at their internal sepsis-model HTTP service
5. Wire SMART on FHIR adapter into Epic → in-EHR usable

**Total time: ~30 minutes for the data-science team.** Same flow on Microsoft Agent 365 = weeks of certification + procurement.

### OP6 — MCP discovery (the chart-side UX moat)

**Wins**: W3 critical (in-EHR conversational CDS); W1+W2+W4+W5 partial (chart-side).

**Why it matters**: clinicians increasingly want AI tools accessible in their existing workflow — not as a separate web tool. MCP-host integration (Claude Desktop / Cursor / Codex) lets clinicians invoke OpenX Health agents from inside their existing tools.

**Specific scenario**: cardiologist reading a chart in Claude Desktop → asks *"summarize the patient's last 3 admissions and identify any drug-interaction risks with the new prescription"* → Claude Desktop sees `openx_agent_invoke` tool available (via MCP) → calls OpenX Health drug-interaction agent → returns answer in 8 seconds, with TEE attestation hash + paid_calls receipt.

**Competitive moat**: Microsoft Scout has Microsoft Copilot integration; nobody else has MCP-host-side discovery.

### OP7 — SMART on FHIR adapter (the integration moat — to build)

**Wins**: all 7 workflows (every workflow requires EHR-side integration).

**This is the single largest engineering deliverable of OpenX Health.** ~600 LOC TypeScript on top of existing OpenX agent infrastructure.

**Components** (mirrors tactionsoft Jun 2026 6-component pattern):
1. **SMART launch context handler** — receives Epic Hyperspace launch URL parameters
2. **OAuth 2.0 client** — exchanges authorization code for FHIR access token
3. **FHIR R4 read** — patient + encounter + conditions + medications + observations + AllergyIntolerance + ServiceRequest
4. **FHIR R4 write-back** — DocumentReference + Observation + Communication + ServiceRequest
5. **Audit log** — every FHIR call + every OpenX paid call paired with timestamp + clinician identity
6. **App Orchard certification packet** (Day-90 follow-up, not Day-30) — security questionnaire + technical review docs

**Build estimate**: ~6 day Pham work (~36h), ~600 LOC TypeScript, single new file `packages/api/src/routes/v3-fhir.ts` + small extensions to existing routes.

**Critical Day-30 milestone**: SMART on FHIR adapter prototype passes integration test against Epic sandbox (open public sandbox available at fhir.epic.com).

## Cross-primitive synergy (the 5-pillar combination)

The OpenX Health "5-pillar combination" from `00-tldr.md` maps to specific primitive subsets:

| Pillar | Primitives that deliver it | What hospital sees |
|---|---|---|
| **P1 — BAA-eligible** | (legal, not a primitive) | Pre-signed BAA template; standard HIPAA Security Rule controls |
| **P2 — TEE attestation per query** | OP1 + on-chain `paid_calls` (from OP2) | Audit-grade execution proof for every inference |
| **P3 — Per-query x402 USDC** | OP2 | Usage-based billing; transparent per-call cost |
| **P4 — Self-hosted inference** | OP4 | PHI stays inside hospital VPC |
| **P5 — ERC-8004 verified clinician identity** | OP3 | Cryptographic credential check; on-chain trust graph |

**Plus 2 enabler primitives** (P5 and P6 implementation):
- OP5 ASST: lets hospital developers deploy custom clinical agents in 5 minutes
- OP6 MCP: lets clinicians invoke OpenX agents from their existing chart-side tools

**OP7 SMART on FHIR**: the integration layer making P1-P5 actually usable in clinical workflow.

## Primitive build vs reuse summary

| Primitive | Status | Sprint required? |
|---|---|---|
| OP1 Phala TEE | shipped | none |
| OP2 x402 paywall | shipped | none |
| OP3 ERC-8004 KYA | shipped | none |
| OP4 Self-hosted endpoint | shipped Jun 22 | none |
| OP5 PRD-G ASST | sprint Jul 1-9 (PRD-G) | parallel sprint |
| OP6 MCP discovery | 4 tools shipped + 5th in PRD-G2 | parallel sprint |
| OP7 SMART on FHIR | to build | **6-day sprint Day-7 to Day-14** |

**Net new OpenX Health work**: 6 days for OP7 SMART on FHIR adapter. Everything else is **vertical positioning + landing page + BAA template + GTM**.

## The 1-sentence summary of fit

> *"OpenX has 6 of 7 hospital-AI primitives already shipped or in flight; the 7th (SMART on FHIR adapter) is a 6-day build. Five of those 7 primitives are structural moats no competitor satisfies. The other 2 (BAA + EHR-embedded UX) are table-stakes the proposal must ship. With all 7 in place, OpenX Health is the only platform that satisfies all 5 pillars (BAA + TEE + per-query + self-hosted + ERC-8004) simultaneously in 2026 — 12-18 months ahead of Microsoft Agent 365 + DAX adding TEE attestation."*

End.
