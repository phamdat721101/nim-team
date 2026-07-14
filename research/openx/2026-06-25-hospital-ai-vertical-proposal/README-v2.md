# OpenX Health vertical proposal — v2 canonical (AI-solution-only positioning)

> **v2 update (Thu Jun 25 evening)**: customer-facing docs reframed to strip blockchain/web3/crypto language. Same product underneath; healthcare-IT vocabulary throughout. Reframing dictionary at [`_reframing-dictionary.md`](./_reframing-dictionary.md).

## v2 canonical docs (use these for hospital outreach)

| # | File | Purpose | Lines |
|---|---|---|---|
| 0 | [`00-tldr-v2.md`](./00-tldr-v2.md) | **v2** TL;DR + 5-pillar pitch + locked sentence | 143 |
| 4 | [`04-proposal-v2.md`](./04-proposal-v2.md) | **v2** customer-facing proposal in healthcare-IT vocabulary | 409 |
| 5 | [`05-landing-page-v2.md`](./05-landing-page-v2.md) | **v2** landing page spec for `openx.health` | 485 |

## v1 internal-reference docs (unchanged; for research lineage)

| # | File | Purpose |
|---|---|---|
| – | [`_reframing-dictionary.md`](./_reframing-dictionary.md) | **v1 → v2 translation rules** (technology unchanged; vocabulary shifted) |
| 0 | [`00-tldr.md`](./00-tldr.md) | v1 TL;DR (mentions TEE / x402 / ERC-8004 / on-chain — internal reference) |
| 1 | [`01-hospital-AI-adoption-state-2026.md`](./01-hospital-AI-adoption-state-2026.md) | Hospital AI vendor landscape Jun 2026 (Abridge / DAX / Suki / Hippocratic / Mayo / Epic AI) — internal research |
| 2 | [`02-hospital-workflow-pain-points.md`](./02-hospital-workflow-pain-points.md) | 10 hospital workflows ranked by ROI × adoption-readiness — internal research |
| 3 | [`03-openx-fit-gap-matrix.md`](./03-openx-fit-gap-matrix.md) | 7×7 OpenX primitive × workflow fit matrix — internal research |
| 4 | [`04-proposal-openx-for-hospitals.md`](./04-proposal-openx-for-hospitals.md) | **v1 proposal** (internal reference; superseded by `04-proposal-v2.md`) |
| 5 | [`05-landing-page-spec-openx-health.md`](./05-landing-page-spec-openx-health.md) | **v1 landing page spec** (internal reference; superseded by `05-landing-page-v2.md`) |
| 6 | [`06-gstack-15-frame-scoring.md`](./06-gstack-15-frame-scoring.md) | Per-frame 43/45 + climb path to 45/45 — internal scoring (F12 reframing applies) |
| 7 | [`07-pre-mortem-and-go-to-market.md`](./07-pre-mortem-and-go-to-market.md) | 5 Tigers + 5 Paper Tigers + 5 Elephants + 30/90/180 GTM — internal review |

**Total: 11 markdown files (~2 750 lines).**

## The v2 reframing in one paragraph

Same technology underneath: Phala TEE still attests every inference, per-query x402 metering still settles, ERC-8004 verifiable credentials still bind clinician → NPI. **The customer-facing vocabulary changes** — hospital CMIOs hear "confidential computing per inference" + "per-query metered billing" + "verifiable clinician credentials" + "tamper-evident audit ledger" + "self-hosted inference" instead of "TEE" + "x402 USDC" + "ERC-8004" + "on-chain" + "wallet". The 5 pillars are identical; the words are healthcare-IT-native.

**This is the same reframing Pham did on Jun 6 for the OpenX YC pitch deck v2** (generalist VC audience). Pattern is locked. Hospital CMIO sees the AI solution; the cryptographic substrate is invisible plumbing.

## The locked sentence v2

*"OpenX Health is the only HIPAA-eligible AI marketplace where every clinical inference runs in a confidential computing enclave (Intel TDX — same hardware-isolation technology Apple Private Cloud Compute, Anthropic Confidential Inference, and Google Cloud Confidential Computing use), every inference produces a cryptographic execution proof recorded in a tamper-evident audit ledger for HIPAA audit, every clinical agent action is cryptographically bound to verifiable clinician credentials (NPI/DEA-attested), every workflow is priced per-query with monthly fiat invoicing (no per-seat SaaS lock-in), and your hospital can self-host inference so PHI never leaves your firewall. Same proven AI infrastructure that already serves the broader agentic-AI marketplace — repositioned for healthcare, with HIPAA BAA, SMART on FHIR integration, and SOC 2 Type II roadmap built in."*

## The 5-pillar pitch v2

| Pillar | Hospital pain solved | Existing vendor gap |
|---|---|---|
| **P1 — BAA-eligible business associate** | Legal precondition for any AI vendor to touch PHI | Table stakes; everyone has it |
| **P2 — Confidential computing per inference** (Intel TDX) | HIPAA Security Rule §164.312(b) audit; defensive medicine evidence | None — DAX/Abridge/Suki/Hippocratic use self-attested cloud logs |
| **P3 — Per-query metered billing** ($0.001-$0.50/call, fiat-invoiced) | Avoid per-seat SaaS lock-in; variable utilization workflows priced accurately | Only OpenX Health |
| **P4 — Self-hosted inference** (`agents.endpoint_url`) | PHI never leaves hospital VPC; resolves #1 procurement objection | Only OpenX Health (productized Day-1) |
| **P5 — Verifiable clinician credentials** (W3C VC-style; NPI/DEA-bound) | Cryptographic credential check for every clinical AI action | First-mover in healthcare |

## Aggregate Gstack: 43/45 (unchanged)

Same scoring as v1 ([`06-gstack-15-frame-scoring.md`](./06-gstack-15-frame-scoring.md)). F12 narrative reframed but score unchanged:

**v1 F12 framing**: *"TEE + x402 + ERC-8004 + SMART on FHIR + BAA combination requires < 5 vendors to ship within 18 months"*

**v2 F12 framing**: *"Confidential computing + per-query metered billing + verifiable credentials + SMART on FHIR + BAA combination requires fewer than 5 vendors to ship within 18 months"*

Same vendor list (Microsoft Agent 365 + DAX + Abridge + Hippocratic). Same 18-month structural lead. Same defensibility math.

## 30/60/90/180 milestones (unchanged from v1)

- **Day-30** (Sun Jul 25): OpenX Health landing live + 1 LOI signed from hospital CMIO
- **Day-60** (Tue Aug 25): 1 pilot in production + ARPA-H grant submitted
- **Day-90** (Wed Sep 23): 3 pilots in production at ≥1 paid call/day + $5K aggregate MRR
- **Day-180** (Mon Dec 22): 1 enterprise contract $25-50K/mo signed + 2 case studies + reference impl PR

## Q3 2026 weighted pipeline (unchanged from v1)

~$134K cash floor (hospital pilot $45K + ARPA-H grant $50K + EU pilot $24K + Confidential AI Cloud Showcase $12.5K + Substack #19 ad $2.5K) + in-kind (Mayo Innovation Exchange + healthcare-reference-impl PR + Anthropic Healthcare Skill Catalog + AHA Center for Health Innovation feature).

## Day-1 actions (unchanged from v1)

1. Register `openx.health` domain
2. Send 1 cold email today using v2 CMIO template from `04-proposal-v2.md` Section 10
3. Identify 3-5 warm-net contacts (hospital IT / data-science / clinical-informatics)
4. Schedule outsourced compliance counsel call (~$2-5K) for BAA review
5. Draft Substack #19 outline: *"Why every clinical AI vendor needs hardware-attested execution by 2027"*

## Magic verb

**audit** (same as v1) — preserves the compliance-vocabulary semantic. Hospitals audit everything; OpenX Health makes the audit hardware-attested.

## The one-line pitch v2 (for VC / CMIO conversations)

> *"OpenX Health is the only HIPAA-eligible AI marketplace where every clinical inference runs in a confidential computing enclave with a cryptographic execution proof, every paid call is metered per-query (fiat-invoiced monthly) at $0.001-$0.50, every clinical agent is cryptographically bound to verified clinician credentials, and your PHI never leaves your firewall when you self-host inference. Same hardware-attestation technology Apple Private Cloud Compute and Anthropic Confidential Inference use — but for clinical AI workflows. Six production-ready workflows Day-30 (prior auth, claims denial, clinical decision support, radiology marketplace, discharge summary, eligibility verification). 12-18 months ahead of Microsoft Agent 365 adding confidential computing."*

End.
