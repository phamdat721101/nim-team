# 01 — Hospital AI adoption state (June 2026)

> **AutoResearch snapshot from 6 parallel web searches** Jun 25 2026. Source primary surfaces: Mass General Brigham + JAMA + AHA + Mayo Innovation Exchange + Hippocratic AI + Microsoft (Dragon Copilot, Agent 365, Scout) + Beckers Hospital Review + KFF/CBS (Medicare WISeR) + Becker + Stanford HAI + Promise.legal + Phala + arXiv + tactionsoft + insighthealth + nature.

## 1. The headline: hospital AI adoption crossed the chasm in 2026

The numbers from primary research:

| Metric | Value (mid-2026) | Source |
|---|---|---|
| % Epic hospitals running ambient AI | **62%** | Beckers Hospital Review + AJMC + Eurekalert Jan 2026 |
| % Tier-1/2 hospitals globally w/ ≥3 agentic workflows | **45%** | Accio.com industry-guide Jun 2026 |
| Hippocratic AI patient interactions (cumulative) | **180M+** across 1000+ use cases | hippocraticai.com + aiwiki.ai Jun 2026 |
| Hippocratic AI patient calls @ 99.9% clinical safety | **10M+** Jun 2026 | DigitalOcean investor PR Jun 2026 |
| Hippocratic AI partner hospitals | **60+** incl. Cleveland Clinic, Northwestern, Ochsner, Universal Health Services | aiwiki.ai Jun 2026 |
| AI scribe documentation-time saved | **16 min less charting + 13 min less EHR time per 8-hour day** | JAMA / Mass General Brigham study, 8 581 clinicians, 5 academic systems |
| AI prior-auth time reduction | **50%** (from 30-60min → 15min/PA) | tactionsoft Jun 2026 build guide |
| AI prior-auth approval-rate lift | **5-15%** | same source |
| Annual revenue capture per 5K-PA/month hospital | **$1.5-2M time savings + $2-8M denial-overturn revenue** | same source |
| Global voice-AI healthcare market (early 2026) | **$650M+** | dialora.ai Jun 2026 |
| Conversational AI healthcare pricing range | **$0.002-$2.00 per minute** OR $500-3K/mo subscription | insighthealth.ai + getprosper.ai |
| Healthcare AI prototype cost (custom build) | **$35-180K** depending on complexity | tactionsoft Jun 2026 |

**Interpretation:** the question hospitals were asking 18 months ago (*"should we use AI?"*) is now answered. The question they're asking today (*"which compliance regime, which pricing model, which audit-trail story"*) is unanswered for the cryptographic-rail sub-segment OpenX targets.

## 2. The 4 archetype vendors hospitals already pay (the competitive landscape)

### 2.1 Microsoft Dragon Copilot + Microsoft Agent 365 (clinical workflow)

**Position**: integrated bundle within Microsoft 365 E7 enterprise license. **The default for any hospital already on the Microsoft stack** (which is most of them).

**What ships**: Dragon Copilot for ambient documentation; Microsoft Agent 365 + Scout for multi-agent orchestration across EHR + Outlook + Teams; native Nuance DAX integration.

**Strength**: enterprise-bundle pricing absorbed into existing licensing; SOC 2 Type II + HITRUST + BAA-eligible.

**Gap (for OpenX positioning)**:
- Per-seat licensing (E7 SKU per clinician) → mismatched economics for variable-utilization workflows
- Microsoft cloud holds PHI; on-prem option exists but rare in practice
- No cryptographically-verifiable execution proofs — relies on Microsoft cloud audit logs
- Locked into Microsoft Azure AI stack

**Source**: Microsoft TechCommunity Healthcare blog Jun 2026 + Dragon Copilot landing.

### 2.2 Abridge (ambient clinical documentation specialist)

**Position**: best-of-breed ambient AI scribe; $300M Series D raised end of 2025; partners with Epic for native Hyperdrive integration.

**What ships**: real-time ambient clinical conversation → SOAP note in <60 seconds; specialty-fit for cardiology + oncology + emergency medicine; deep Epic App Orchard certification.

**Strength**: clinical accuracy benchmarks + deep Epic integration + clinician-facing UI in Hyperdrive.

**Gap (for OpenX positioning)**:
- Per-clinician SaaS pricing (~$30-60/clinician/mo)
- Abridge cloud holds the audio + transcript + note (PHI in vendor cloud)
- No cryptographic audit beyond Abridge's own logging
- Limited to ambient documentation (single use case); doesn't extend to prior auth / claims / radiology

**Source**: forasoft.com Jun 2026 + s10.ai Jun 2026.

### 2.3 Suki AI (assistant + Epic-deep)

**Position**: AI assistant for clinicians; cross-EHR (Epic, Cerner, Athena, eClinicalWorks); voice-first interface.

**What ships**: voice-driven ambient scribe + structured charting + order entry assistance; tens of thousands of clinicians on platform.

**Strength**: cross-EHR (not Epic-only); voice-first interface; supports primary care + specialty.

**Gap (for OpenX positioning)**: similar to Abridge — per-clinician pricing + vendor cloud PHI + no cryptographic audit + ambient-only scope.

### 2.4 Hippocratic AI Polaris (voice agents for patient interaction)

**Position**: voice-AI agents replacing human-staffed nursing call centers; per-hour pricing model.

**What ships**: Polaris 5.0 (180M+ patient interactions; 99.9% clinical safety; 10M+ real patient calls; 7 500+ clinical staff in human-eval loop); partnered with Cleveland Clinic, Northwestern, Ochsner, UHS.

**Strength**: scale + clinical safety scores + brand recognition; uses NVIDIA Blackwell Ultra GPUs on DigitalOcean.

**Gap (for OpenX positioning)**:
- **Per-hour pricing** ($9-20/hr per agent) → cheaper than human nursing staff but still volume-discount unfriendly for spike workloads
- Hippocratic cloud holds patient conversation transcripts (PHI)
- Self-hosted alternative explicitly marketed by competitors (ibl.ai's *"self-hosted alternative to Hippocratic AI where the health system owns the agents, the model, and the PHI outright"* — that's the wedge OpenX hits)
- Voice-only; doesn't extend to async workflows like prior auth + claims

**Source**: hippocraticai.com + investors.digitalocean.com + aiwiki.ai + ibl.ai Jun 2026.

### 2.5 Mayo Clinic (the institutional reference + ARPA-H grants)

**Position**: not a vendor — the *reference institution*. Mayo's Innovation Exchange publishes generative AI clinical adoption frameworks; partner with vendors.

**What ships**: ARPA-H PARADIGM Program funding (rural healthcare AI delivery) — referenced by Mayo Clinic Jun 2026 PR.

**Why it matters for OpenX**: Mayo's seal of approval is the single most valuable hospital reference in the US market. ARPA-H PARADIGM is a $50-200K grant pool for rural-healthcare AI — direct match for OpenX Health's cryptographic-rail positioning (rural hospitals can't afford Microsoft E7).

**Source**: mayoclinic.org Innovation Exchange + ARPA-H PARADIGM PR Jun 2026.

## 3. The 4 forcing functions driving 2026 adoption

### F1 — HIPAA Security Rule + BAA compliance (regulatory floor)

Every AI vendor touching PHI MUST sign a BAA per 45 CFR §§ 164.308(b), 164.502(e), 164.504(e). **The BAA is where deals live or die** (Promise.legal Jun 2026): allocates liability when PHI is mishandled; controls who absorbs OCR civil monetary penalties.

**OpenX positioning gap**: must ship a BAA template Day-1 of OpenX Health launch. Industry-standard clauses cover:
- Permitted use scope (clinical workflow only; no AI training on PHI without explicit re-consent)
- Breach notification (60-day window per OCR)
- Audit rights (hospital can audit OpenX logs)
- PHI disposition at contract end (encrypted deletion + cert of destruction)

### F2 — GDPR Article 9 special-category data (EU expansion)

EU hospitals fall under GDPR Article 9 special-category processing for health data. Even stricter than HIPAA: explicit-consent or vital-interests basis required for every processing.

**OpenX positioning advantage**: TEE attestation per query satisfies Article 9 *"appropriate safeguards"* requirement (data processed inside hardware-isolated enclave, even cloud provider can't access). Phala's Jun 2026 landing explicitly cites this: *"Confidential computing with TEE enables HIPAA-compliant AI deployments where even cloud providers cannot access patient data."*

### F3 — Medicare WISeR program errors (the "AI prior-auth is broken" narrative)

CBS News + KFF Jun 24 2026 coverage of Medicare's WISeR program (Wasteful and Inappropriate Service Reduction Model) shows AI prior-authorization is producing errors and delays at scale. *"Patients and doctors snarled in errors and delays"* — direct quote.

**OpenX positioning gap**: cryptographic audit trail per query becomes the answer to *"how do we know WHY the AI denied this claim?"* The TEE attestation hash + on-chain receipt is regulator-grade evidence; Microsoft cloud audit logs are not.

### F4 — ONC HTI-1 final rule (mandate for clinical decision support transparency)

ONC HTI-1 (Health Data, Technology, and Interoperability) final rule requires clinical-decision-support tools to surface their reasoning + uncertainty + source attribution. Coming into effect for hospital certifications in Q4 2026.

**OpenX positioning advantage**: OpenX `agents.persona.system_prompt` + the TEE-attested execution path naturally supports HTI-1 transparency requirements (every clinical recommendation has a verifiable reasoning chain).

## 4. The integration layer: SMART on FHIR (the open standard)

The 2026 hospital integration standard for AI vendors is **SMART on FHIR** — an open spec embedding third-party apps inside Epic / Cerner / Athena EHRs via OAuth + FHIR R4 APIs. 6 production-grade engineering components:

1. **SMART on FHIR launch context** — operates inside Epic Hyperspace / Hyperdrive UI
2. **OAuth 2.0 authorization** with appropriate scopes (`patient/*.read`, `user/DocumentReference.write`, etc.)
3. **FHIR R4 read** — patient + encounter + conditions + medications + observations
4. **FHIR R4 write-back** — DocumentReference (SOAP notes), Observation, ServiceRequest, QuestionnaireResponse
5. **App Orchard certification** for production deployment (Epic side)
6. **Audit logging** across the full launch-context-write cycle

**Critical metric**: **EHR-embedded UX = 70-90% clinician adoption; standalone web tools = <30%** (tactionsoft Jun 2026). Adoption hinges on the integration layer, not the model quality.

**OpenX positioning**: must ship a SMART on FHIR adapter Day-30. ~600 LOC TypeScript on top of existing OpenX agent infrastructure. Adapter sits between the EHR (Epic/Cerner) and the OpenX agent — translates FHIR resources to/from OpenX paid-call payloads. This is the **single largest engineering deliverable** of OpenX Health.

## 5. The TEE / Confidential Computing standard hospitals are watching

Confidential computing via TEEs (Intel SGX, Intel TDX, AMD SEV-SNP, NVIDIA Confidential Computing) is emerging as the cryptographic standard for healthcare AI. arXiv Jun 2026 paper *"A Zero-Trust Architecture Powered by Confidential Computing on Google Cloud"* explicitly addresses the **data-in-use gap**: *"sensitive patient data and proprietary AI models are exposed during active processing"* — TEE solves this.

**Industry datapoints**:
- Oracle OCI confidential computing healthcare landing (Jun 2026): explicit hospital positioning
- Google Cloud confidential computing attestation docs
- Apple Private Cloud Compute (PCC): consumer-side TEE for Apple Intelligence
- Anthropic Confidential Inference (announced Jun 2026, Phala-backed)
- **Phala (OpenX's TEE primary)**: explicitly markets *"HIPAA-Compliant Medical AI with TEE"*

**OpenX positioning advantage**: OpenX's `services/chat.ts` already runs every inference through Phala TEE primary → Bedrock fallback. The substrate hospitals are *adopting* in 2026-2027 is already in production at OpenX in 2025-2026. **First-mover by 12-18 months** on the cryptographic-audit-rail sub-segment.

## 6. The economic gap nobody has filled

Nature 2026 paper *"Pricing models for diagnostic AI based on qualitative insights from healthcare decision makers"* (17 hospital/outpatient/lab interviewees) found:

- **Widespread resistance to purely usage-based pricing** (too unpredictable)
- **BUT strong preferences for transparency + predictability** over per-seat SaaS
- **Per-seat SaaS scales wrong for utilization-variable workflows** (prior auth = bursty; claims denial = end-of-month spikes; radiology = volume-variable)

**The unfilled sweet spot**: usage-based pricing with predictable monthly cap + transparent per-call cost + cryptographic receipt per call.

**OpenX positioning advantage**: x402 USDC per-query settlement is exactly this. Hospital can see every paid_call receipt on-chain (transparent); set a monthly cap on agent.pricing budget (predictable); pay $0.001-$0.50/call (per-call cost visible). **Closes the gap Nature 2026 explicitly identified.**

## 7. The vendor categories with their economic ROI

From AHA + tactionsoft + telehealth.org + zingtree + agentman:

| Category | Adoption maturity | ROI per hospital (300-1500 beds) | OpenX fit |
|---|---|---|---|
| **Ambient clinical documentation** | 62% Epic adoption | $40-50K/month time-savings via 13-16 min/clinician/day | ❌ DAX/Abridge own — OpenX skips |
| **Prior authorization automation** | early adopter | **$1.5-2M annual time savings + $2-8M denial-overturn revenue** | ✅✅✅ best fit — variable utilization, cryptographic audit, sub-cent gas |
| **Claims denial management** | early adopter | $500K-$3M annual recovery | ✅✅ excellent fit |
| **Patient triage (ED + voice)** | Hippocratic owns | $20K-50K/mo voice-staff savings | ❌ Hippocratic owns — OpenX skips |
| **Clinical decision support** | early adopter | hard to quantify; risk-stratification | ✅✅ excellent fit (HTI-1 forcing function) |
| **Radiology read assistance** | growing | $100-500/read at scale | ✅ good fit (variable volume, high-accuracy required) |
| **Nurse handoff / shift change** | nascent | hard to quantify; safety-driven | ✅ good fit |
| **Discharge summary generation** | nascent | $10-30/discharge | ✅ good fit |
| **Patient intake / scheduling** | growing | conversational AI replaces 1-2 FTE | ❌ Hippocratic + getprosper own |
| **Eligibility verification** | mature | $0.50-2.00 per verification | ✅ good fit (high-volume, sub-cent gas matters) |

**5 of 10 workflows are excellent OpenX fits.** Detailed pain-point analysis in [`02-hospital-workflow-pain-points.md`](./02-hospital-workflow-pain-points.md).

## 8. The 5 hospital buyer personas Pham must address

From hospital-AI research (Beckers + AHA + insighthealth):

| Persona | Title | What they care about | OpenX pitch hook |
|---|---|---|---|
| **CMIO** (Chief Medical Information Officer) | physician with informatics MBA | clinical adoption + workflow integration + clinician burnout reduction | TEE attestation = audit confidence; SMART on FHIR = clinician adoption |
| **CIO** (Chief Information Officer) | IT operations leader | uptime + integration + procurement + security | Self-hosted endpoint = PHI never leaves VPC; HIPAA BAA pre-signed |
| **CFO** (Chief Financial Officer) | finance | predictable cost + ROI + grant alignment | Usage-based pricing transparent; ARPA-H + grant submission roadmap |
| **Director of Revenue Cycle** | revenue-cycle leadership | prior-auth + claims denial + bad-debt write-offs | $1.5-2M PA savings + $2-8M denial-overturn = direct CFO ROI |
| **CISO** (Chief Information Security Officer) | security + compliance | HIPAA + GDPR + SOC 2 + audit trail | TEE attestation + cryptographic receipts + ERC-8004 identity = audit-grade |

**Primary outbound target**: CMIO (top of the demand funnel). Secondary: CISO (cryptographic-audit framing resonates). Tertiary: Director of Revenue Cycle (prior-auth ROI).

## 9. What's currently MISSING in the hospital AI market (the white space)

After mapping the 4 archetype vendors + 5 forcing functions + integration standards + economics:

| Missing piece | Vendors that have it | Vendors that don't | OpenX position |
|---|---|---|---|
| Cryptographically-verifiable execution audit | none (vendor cloud logs only) | DAX, Abridge, Suki, Hippocratic | ✅ **OpenX leads — first-mover** |
| Self-hosted PHI option (inference inside hospital VPC) | partial (Hippocratic premium) | DAX, Abridge cloud-only | ✅ **OpenX leads via `agents.endpoint_url`** |
| Per-query sub-cent pricing rail | none (per-seat or per-minute only) | all | ✅ **OpenX leads via x402 USDC** |
| ERC-8004 verified clinician identity | none | all | ✅ **OpenX leads — novel in healthcare** |
| BAA + SOC 2 + HIPAA-eligible AI marketplace | DAX, Abridge, Suki, Hippocratic all match | — | 🔵 OpenX must match (Day-30 BAA template) |
| SMART on FHIR integration | DAX, Abridge, Suki, Hippocratic all match | — | 🔵 OpenX must build (Day-30 SMART adapter) |
| AI training prohibition on PHI | DAX, Abridge match | — | 🔵 OpenX matches (BAA clause + TEE means OpenX can't see PHI anyway) |

**The white space**: cryptographic-audit-rail clinical AI is empty. **OpenX wins the sub-segment if it ships before Microsoft Agent 365 adds TEE attestation** (T1 Tiger in pre-mortem — 35% probability within 60 days; mitigation = ship landing Jul 16 + LOI by Day-30).

## 10. The 1-sentence summary of the hospital AI market mid-2026

> *"Hospital AI moved from pilot to production in 2026 — 62% of Epic hospitals run ambient documentation, 45% of Tier-1/2 hospitals globally have 3+ agentic workflows, Hippocratic AI alone hit 180M patient interactions. The remaining unmet need isn't model quality (Polaris 5.0 + Claude Opus 4.7 + GPT-5 are all clinically adequate); it's the **5-pillar combination** of BAA-eligibility + TEE attestation per query + per-query pricing + EHR-embedded UX + self-hosted PHI option, which no current vendor satisfies simultaneously. OpenX has the cryptographic substrate already shipped (Phala TEE + x402 + ERC-8004 + endpoint_url + PRD-G ASST). One BAA template + one SMART on FHIR adapter + one landing page → OpenX Health is the first marketplace to ship all 5 simultaneously, 12-18 months ahead of Microsoft Agent 365 + DAX adding TEE attestation."*

End.
