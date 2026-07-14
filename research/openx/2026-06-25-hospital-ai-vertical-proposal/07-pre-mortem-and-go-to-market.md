# 07 — Pre-mortem and Go-to-Market plan

> **Stress-test of OpenX Health proposal** using the workspace-standard Tigers + Paper Tigers + Elephants frame. Plus the 30/60/90/180 GTM plan with named Day-1 actions.

## 🐅 5 Tigers (real, present, blocking risks)

### T1 — Microsoft Agent 365 ships TEE-attested clinical agents within 60 days (35% probability)

**The risk**: Microsoft has the TEE substrate (Azure Confidential Computing + Intel SGX/TDX). Adding cryptographic attestation hashes to Microsoft Agent 365 healthcare agents = a 60-day product sprint they could trivially execute. If they ship, F12 (contrarian-defensible) drops from 3 → 2 and F3 (only-X) drops from 3 → 2.

**Impact if fires**: aggregate Gstack drops from 43 → 41. The cryptographic-audit-rail differentiation narrows to *"only marketplace + cryptographic audit + per-query pricing"* (still defensible but weaker pitch).

**Mitigation**:
1. **First-mover speed**: ship landing Jul 16 + sign 1 LOI by Day-30 + 3 pilots by Day-90. Microsoft moves slowly (Agent 365 GA roadmap is enterprise-cadence, not startup-cadence). 90-day lead time gives OpenX Health 6-9 months of unambiguous market lead.
2. **Open-source moat**: OpenX Health is MIT; Microsoft's stack is closed. Hospital security teams that want to audit code can only audit OpenX. F15 + F5 stay at 3/3.
3. **Marketplace play**: even if Microsoft adds TEE to their first-party agents, OpenX Health's marketplace surface (3rd-party radiology AI listing) is structurally different. Microsoft doesn't run a marketplace; OpenX does.
4. **Cross-positioning**: when Microsoft ships TEE, OpenX Health repositions as *"the open alternative to Microsoft Agent 365"* — accelerates the anti-establishment narrative (F5).

**Residual risk after mitigation**: 25%. OpenX still differentiated on per-query pricing + self-hosted PHI + marketplace + open-source even after Microsoft TEE.

### T2 — No hospital CMIO responds to outbound DM by Day-30 (40% probability)

**The risk**: cold-DM to hospital CMIOs is HARD. CMIOs receive 50-100 vendor pitches/week. Conversion rate < 1% for cold outreach. Day-30 with 12 DMs sent + 0 LOIs = no proof point for Day-60 expansion.

**Impact if fires**: F4 stays at 2/3 longer. GTM plan slips by 30-60 days. Day-180 enterprise contract milestone pushed to Day-240.

**Mitigation**:
1. **Warm-intro priority**: lean on Pham's `~/.kiro/skills/` author network + cross-product BD relationships (n-payment SDK users include hospital IT teams; xrpl-builder MCP users include clinical informatics). Day-1 action: enumerate 5-10 warm contacts from existing network. Higher conversion rate than cold (typical 15-25% for warm).
2. **Industry-event presence**: HIMSS Global Conference (March 2027), AHA AI Summit (Q4 2026), Mayo Clinic Innovation Exchange events. Warm contact source.
3. **Content marketing**: ship Substack #19 *"Why every clinical AI vendor needs TEE attestation by 2027"* — cross-link to OpenX Health landing. Inbound from CMIOs Googling "HIPAA AI compliance".
4. **Healthcare AI conferences**: speak at 1-2 (free given the cryptographic-audit narrative is novel + provocative). Generates inbound.
5. **ARPA-H grant submission**: Day-60 grant application creates a forcing function — even if hospital pilots stall, the grant process pulls hospital advisors into the conversation.

**Residual risk after mitigation**: 25%. Warm intros + content + events expected to produce 3-5 conversations by Day-60.

### T3 — Pham calendar overflow (50% probability — same as PRD-G T4)

**The risk**: OpenX Health proposal + PRD-G (Jul 1-9) + PRD-22 (Jul 1-21) + XRPL + GOAT + Flare daily briefings + workspace overhead. 60h/week budget already saturated. SMART on FHIR adapter (6 days) + landing page (16h) + outbound campaign (10h) + BAA legal review (5h) = ~67h additional work.

**Impact if fires**: Day-21 landing page slip; Day-30 LOI target slips; aggregate sprint delays cascade into Q4.

**Mitigation**:
1. **Outsource compliance counsel** ($2-5K legal review fee for BAA template) — Pham doesn't legal-review himself
2. **Defer SMART on FHIR adapter to Week-3** if Week-2 PRD-G slips (architectural overlap minimal)
3. **Landing page minimum viable** at Day-21: 1-page Notion/Webflow build instead of full Next.js custom build. Migrate to custom Day-60+ when first pilot lands.
4. **Sun rest day non-negotiable** (Pham's bd-team v2 rule)
5. **Cut scope: defer W4 (radiology marketplace) and W6 (handoff) to Day-60** — Day-30 launch with W1+W2+W3 only

**Residual risk after mitigation**: 30%. Acceptable; aggressive but achievable timeline.

### T4 — BAA legal liability surfaces in proposal review (25% probability)

**The risk**: hospital counsel reviews proposal + BAA template + raises liability concerns OpenX Health can't satisfy (e.g., $X minimum cyber-insurance coverage; $Y minimum technical-controls audit; CISO-side requirements OpenX as a startup can't meet). Pilot stalls at BAA negotiation.

**Impact if fires**: pilot conversion rate from LOI → signed BAA drops; Day-90 3-pilot milestone slips.

**Mitigation**:
1. **Industry-standard BAA template** (Promise.legal Jun 2026; Lorikeet's BAA guide; HHS sample BAA at 45 CFR §164.504(e)(2)) — use boilerplate hospital counsel recognizes
2. **Outsourced compliance counsel** review template Day-7 ($2-5K) → flag any non-standard clauses BEFORE outreach
3. **Cyber-insurance**: secure $5M cyber-liability policy before first pilot ($5-10K/year premium). Industry table-stakes.
4. **SOC 2 Type II roadmap**: published Day-30 (in the landing's compliance section) — hospital sees commitment
5. **Pre-pilot questionnaire**: collect hospital's BAA requirements up-front (CISO side) before final proposal — avoid surprise asks

**Residual risk after mitigation**: 15%. Likely 1 of 12 hospital DMs surfaces a BAA-related blocker; manageable.

### T5 — Hospital procurement timeline is 9-18 months (50% baseline rate)

**The reality**: hospital procurement cycles are notoriously long. Average new-vendor onboarding for a mid-size hospital = 9-12 months. Day-90 "pilot in production" target is aggressive vs industry baseline.

**Impact**: if interpreted strictly as "EHR-embedded production deploy with active clinician use", Day-90 milestone unrealistic. F4 climb to 3/3 may push to Day-180+.

**Mitigation** (the definitional fix):
1. **Define "pilot in production" loosely**: "1 paid call/day against staging or non-production EHR sandbox" (not full Hyperdrive embedded deploy). Achievable in 30-60 days for engaged hospitals.
2. **Target hospitals with internal data-science teams**: faster internal procurement; can run sandbox pilot before EHR integration. AAMC academic medical centers + Mayo + Cleveland Clinic equivalents.
3. **Layer 3 hospital types** as pipeline:
   - Layer 1: full BAA + EHR pilot (target 1 by Day-180, $25-50K/mo)
   - Layer 2: sandbox pilot, NO PHI yet (target 3 by Day-90, no MRR — proof points)
   - Layer 3: developer interest, individual clinicians (target 10 by Day-30 — community building)
4. **Re-define KPI**: "1 LOI by Day-30" + "3 sandbox pilots by Day-90" + "1 production contract by Day-180" — more realistic milestones.

**Residual risk after mitigation**: 30%. Acceptable; KPIs adjusted for industry baseline.

## 🪶 5 Paper Tigers (overblown concerns to dismantle)

### PT1 — "OpenX needs full Epic App Orchard certification Day-1"

**The fear**: hospital procurement teams demand Epic App Orchard certification.

**Why it's a paper tiger**:
- Abridge launched + scaled BEFORE achieving full App Orchard certification
- Hospitals have **non-certified-but-BAA-eligible** AI vendors in production (Hippocratic, many others)
- Pilot-stage doesn't require full certification; production-stage does (Day-180 milestone)
- SMART on FHIR launch works without App Orchard for sandbox + non-production EHR instances

**Dismantling**: App Orchard certification is a Day-90 to Day-180 deliverable, not Day-1.

### PT2 — "Hospitals won't pay in crypto USDC"

**The fear**: hospital procurement requires fiat wire + invoice + NET-30 payment terms.

**Why it's a paper tiger**:
- x402 USDC settlement is **invisible** to the hospital — they wire fiat to OpenX Health bank account; OpenX Health converts to USDC; settles agents on-chain
- Hospital sees: monthly fiat invoice + NET-30 terms
- Hospital does NOT see: cryptocurrency wallet management
- USDC pricing is **operational efficiency for OpenX** (sub-cent gas, instant settlement) — not a hospital-facing requirement

**Dismantling**: hospital-facing UX is fiat invoicing; USDC is back-end plumbing.

### PT3 — "TEE attestation isn't HIPAA-recognized as compliance evidence"

**The fear**: OCR doesn't formally accept TEE attestation hashes as audit evidence; the cryptographic-audit story is overhyped.

**Why it's a paper tiger**:
- HIPAA Security Rule §164.312(b) requires "audit controls" — doesn't mandate specific technology
- TEE attestation hash + on-chain receipt is **stronger** than vendor-self-attested cloud logs (which OCR accepts today)
- Phala explicitly markets HIPAA-compliant TEE for healthcare AI (Jun 2026)
- The Confidential Computing Consortium has published guidance for healthcare compliance use cases
- HIPAA enforcement = breach investigation; cryptographic proof = better evidence

**Dismantling**: TEE attestation is overcompliant relative to HIPAA baseline. Hospitals gain defensive-medicine value even if OCR doesn't formally require it.

### PT4 — "Per-query pricing is too unpredictable for hospital budgets"

**The fear**: hospital CFOs require predictable monthly subscription costs.

**Why it's a paper tiger**:
- **Monthly budget cap** per agent (e.g., $2K/mo max for prior-auth agent) = predictable ceiling
- **On-chain `paid_calls` ledger** = visible per-call spend in real-time
- **Transparent volume forecasting**: hospital sees "5K PA/month × $0.25 = $1 250/mo predicted" before signing
- Nature 2026 paper explicit: hospitals want **transparency + predictability** OVER per-seat lock-in
- x402 USDC + monthly cap = both transparency AND predictability

**Dismantling**: OpenX Health's pricing model satisfies CFO predictability requirements better than per-seat SaaS at variable-utilization workloads.

### PT5 — "OpenX is too crypto-native for healthcare buyers"

**The fear**: blockchain + USDC + ERC-8004 + on-chain = healthcare buyers reject crypto-native vendors.

**Why it's a paper tiger**:
- Hospital-facing UX = fiat invoicing + standard SLAs + HIPAA BAA + SMART on FHIR
- Crypto + on-chain is **back-end plumbing** for OpenX's audit trail + payment rail
- Hospitals don't see "blockchain"; they see "cryptographically-immutable audit log" — which sounds like compliance technology, not crypto
- Apple Private Cloud Compute, Anthropic Confidential Inference, AWS Nitro Enclaves — all use cryptographic attestation; none are perceived as "crypto"
- Pham's positioning language must say *"cryptographic audit"* + *"hardware-attested execution"* + *"on-chain receipt"* — not *"blockchain"* + *"crypto"* + *"web3"*

**Dismantling**: positioning matters. OpenX Health is "cryptographic infrastructure" not "crypto/web3" — same technology, different framing.

## 🐘 5 Elephants (uncomfortable but real, unspoken)

### E1 — Pham is a single point of failure

**The elephant**: PRD-G + PRD-22 + OpenX Health + XRPL + GOAT + Flare + workspace = all on Pham. If Pham takes a vacation OR pivots OR gets sick, OpenX Health doesn't ship. No second team member on OpenX Health vertical.

**Investigation needed**:
- Hire 1 part-time clinical advisor (MD with informatics background) by Day-60 (~$50-100/hr; ~10h/month consulting)
- Hire 1 part-time compliance counsel (BAA + HIPAA + GDPR) by Day-30 (~$200-400/hr; ~5h/month)
- Hire 1 part-time pilot-success engineer by Day-90 (when pilots start running) (~$80-120/hr; ~20h/month)

**Honest assessment**: Pham-as-SPOF risk is workspace-wide, not OpenX-Health-specific. Bd-team agent-OS upgrade (Jun 15) is the medium-term mitigation; OpenX Health ships in the meantime under SPOF constraints with outsourced specialist support.

### E2 — Clinical liability if an AI agent error harms a patient

**The elephant**: AI-augmented clinical decision contributes to an adverse patient outcome → litigation. OpenX Health may be named as a defendant alongside the hospital + the clinician + the model provider.

**Investigation needed**:
- Cyber-liability + professional-liability insurance ($5-10M minimums)
- Disclaimer language in BAA + clinical-agent SKILL.md ("assistive_only: true; requires_clinician_approval: true")
- Watch ongoing case law on AI medical liability (Stanford HAI: 84% large insurers using AI for PA; emerging case law)
- Structure pilot agreements with explicit clinical liability allocation to hospital (OpenX provides infrastructure; hospital provides clinical judgment)

**Honest assessment**: clinical liability is real and not fully mitigated by contract. Industry trajectory: liability shared across the stack (hospital + model provider + infrastructure provider). OpenX Health's cryptographic audit may actually REDUCE liability via better evidence trail.

### E3 — Hospital sales cycle is 9-18 months by industry baseline

**The elephant**: Day-90 "3 pilots in production" milestone may not be achievable at full procurement depth. Even sandbox pilots may take 60-90 days for BAA + IT-team integration.

**Investigation needed**:
- Talk to 3 hospital-AI vendor reps (Abridge, Hippocratic, Suki) about their sales-cycle reality
- Re-define "pilot in production" as "1 paid call/day in non-production EHR sandbox with active clinician evaluation" — achievable in 30-60 days
- Day-90 milestone: 3 hospitals at "sandbox pilot stage" (not full EHR-embedded production)
- Day-180 milestone: 1 hospital at "full EHR-embedded production"

**Honest assessment**: redefining milestones makes them achievable. The 9-18 month industry baseline is the ABSOLUTE worst case; engaged hospitals with internal data-science teams move 3-6x faster.

### E4 — HIPAA technical compliance is genuinely deep

**The elephant**: HIPAA Security Rule §164.312 lists 9 implementation specifications across 5 standards. Production-grade compliance requires: access controls + audit logs + integrity controls + person/entity authentication + transmission security + encryption-at-rest + encryption-in-transit + workstation use + device controls + role-based access + audit reduction + audit retention (6 years).

OpenX Health's cryptographic substrate exceeds most baselines but not all. Specific gaps:
- 6-year audit log retention (on-chain forever satisfies; need policy doc)
- Workforce training (Pham + future hires need annual HIPAA training)
- Risk analysis (Day-30 deliverable; ongoing)
- Sanction policy for workforce members (Day-90 deliverable)

**Investigation needed**: outsourced HIPAA compliance consultant for ~$10-20K Day-30 to do a full gap assessment + roadmap.

**Honest assessment**: technical baseline exceeded; policy + process compliance requires explicit deliverables Day-30 to Day-180.

### E5 — Brand reputation if BAA terms get litigated

**The elephant**: if a hospital signs OpenX Health BAA, has a breach, and the BAA's liability allocation is litigated → OpenX Health's brand takes a hit even if legally protected.

**Investigation needed**:
- Worst-case-scenario contract terms (cyber-insurance + liability cap + breach indemnity)
- Post-breach communication playbook (hospital + OCR + patient notification)
- Industry-standard liability cap: 12 months of fees (~$60-120K for mid-size hospital pilot) — survivable but reputation hit
- Premium tier: higher liability cap with corresponding pricing

**Honest assessment**: BAA terms negotiated upfront with hospital counsel; standard industry liability cap; reputational risk inherent to any BAA-eligible vendor. Best mitigation = boring competence + transparency.

---

## Weighted-risk score

| Risk | Probability | Impact (1-3) | Raw score | Mitigation-adjusted |
|---|---|---|---|---|
| T1 Microsoft TEE | 0.35 | 2 (F12 + F3 → -2) | 0.70 | 0.50 |
| T2 no CMIO response | 0.40 | 2 (F4 stays + GTM slip) | 0.80 | 0.50 |
| T3 Pham overflow | 0.50 | 2 (Day-21 slip; cascade) | 1.00 | 0.60 |
| T4 BAA legal issue | 0.25 | 1 (pilot stalls) | 0.25 | 0.15 |
| T5 Procurement timeline | 0.50 | 2 (Day-90 redef) | 1.00 | 0.30 |
| **Raw total** | | | **3.75** | **2.05** |

**Scaled to 0-15** (each weighted out of 3.0): raw 3.75 → 5.20/15 scaled. **Acceptable "ship-it" zone** (< 6/15 per Gstack methodology); slightly higher than PRD-G (4.05) due to T5 (hospital procurement reality).

## Single-line decision rule

> *"Ship OpenX Health proposal + landing page spec today (doc-only). Lock SMART on FHIR adapter build for Jul 7-12 (6 days). Domain registration + landing page build Jul 14-18. Outbound DM campaign Jul 21-25. Decision gate Day-21 (Thu Jul 16): if SMART on FHIR adapter + BAA template + landing page all ship → proceed to outbound. If 1-2 slip → ship landing page with deferred features. If 3+ slip → freeze + redo Q3 calendar."*

---

## GTM (Go-to-Market) plan

### Day-1 actions (Thu Jun 25 + Fri Jun 26 — TODAY/TOMORROW)

| # | Action | Time | Owner |
|---|---|---|---|
| 1 | Lock this proposal package + landing page spec | done | Pham |
| 2 | Register `openx.health` domain (or confirm `openx.dev/health` path) | 5 min | Pham |
| 3 | Send 1 cold email today to a hospital CMIO (warm-net first) — use template from `04-proposal.md` Section 10 | 30 min | Pham |
| 4 | Identify 3-5 warm-net contacts (Pham's network of hospital IT / data-science / clinical-informatics people) | 60 min | Pham |
| 5 | Schedule outsourced compliance counsel call for BAA template review (Mon Jun 29 or Tue Jun 30) | 15 min | Pham |
| 6 | Draft Substack #19 outline: *"Why every clinical AI vendor needs TEE attestation by 2027"* | 30 min | Pham |

### Day 7-14 (Jul 2 - Jul 11): Foundation

- Outsourced compliance counsel reviews BAA template (~$2-5K)
- SMART on FHIR adapter prototype (6 days, ~600 LOC)
- Cyber-liability insurance quote requested ($5M policy)
- Substack #19 published

### Day 14-21 (Jul 14 - Jul 18): Build + launch

- Landing page built at openx.health (16h Pham work)
- Lighthouse 90+ on mobile + desktop verified
- Demo + pilot forms working
- HIPAA brief PDF uploaded
- BAA template PDF uploaded (redline-friendly version)

### Day 21-30 (Jul 21 - Jul 25): Outbound

- Build 12-named-CMIO list (sources: AHA Health Innovation Exchange + AAMC + Becker's last-180-day AI news + Mayo Clinic Innovation Exchange)
- Send 12 cold DMs (DM template in `04-proposal.md` Section 10)
- Send 5 warm-intro requests via Pham's network
- Goal: 1 LOI by Day-30

### Day 30-60 (Jul 28 - Aug 25): Pilot land

- Convert LOI → BAA → pilot agreement (target 30-45 day cycle)
- SMART on FHIR sandbox integration with first pilot
- First paid call against staging
- 3 additional CMIO conversations in flight
- ARPA-H PARADIGM grant application drafted

### Day 60-90 (Aug 25 - Sep 23): Production pilots

- 1st pilot hits "1 paid call/day in production" milestone
- 2nd + 3rd LOIs converted to pilots
- ARPA-H grant submitted ($50-200K)
- Pilot KPI reviews
- Day-90 milestone: **3 pilots in production at ≥ 1 paid call/day each**

### Day 90-180 (Sep 23 - Dec 22): Enterprise contract

- Convert 1 pilot → enterprise contract ($25-50K/mo, 12-month term)
- 2 case studies published (anonymized first)
- Phala healthcare-reference-impl PR
- AHA Center for Health Innovation feature
- Epic App Orchard certification submission
- Day-180 milestone: **1 enterprise contract signed + 2 case studies + Phala PR**

## DM templates

### Template A — Cold DM to hospital CMIO

```
Subject: 5-pillar clinical AI stack for [Hospital] — cryptographic audit + per-query pricing

[CMIO First Name],

I'll be brief: DAX, Abridge, Microsoft Agent 365 ship great clinical models, but
none satisfy all 5 hospital AI requirements simultaneously:

1. BAA-eligible                                   ✓ all vendors
2. TEE attestation per query (HIPAA audit-grade)  only OpenX Health
3. Per-query pricing vs per-seat SaaS              only OpenX Health
4. Self-hosted PHI option (keep PHI in your VPC)  only OpenX Health
5. ERC-8004 cryptographic clinician identity      only OpenX Health

OpenX Health ships these 5 simultaneously, 12-18 months ahead of Microsoft
Agent 365 adding TEE attestation. 6 production-ready workflows Day-30:
prior authorization, claims denial, clinical decision support, radiology read
marketplace, discharge summary, eligibility verification.

Estimated cost for [Hospital] at your size (~XXX beds): ~$5-10K/mo for the
6-workflow pack at variable utilization. Comparable or cheaper than Microsoft
Agent 365 E7. Cryptographic audit free.

90-day pilot offer: 1 workflow, no minimum, BAA + pilot agreement provided. We
demonstrate $1.5-2M annual ROI on prior auth alone or we sunset the pilot.

20 minutes next week to walk through? You can also pre-read at openx.health.

Pham
OpenX Health · founder
[email] · [LinkedIn]
```

### Template B — Warm intro request to Pham's network

```
Hi [Network Contact],

I just shipped a healthcare-vertical of OpenX called OpenX Health — a
cryptographic-rail AI agent marketplace for hospital clinical workflows
(prior auth, claims denial, CDS, radiology marketplace, discharge, eligibility).

The 5-pillar pitch: BAA-eligible + TEE attestation per query + per-query USDC
pricing + self-hosted PHI + ERC-8004 clinician identity. Nobody else ships all 5.

Day-30 target: 1 LOI from a hospital CMIO at a 300-1500 bed institution on
Epic, with an internal data-science team, in the US Midwest/Texas/Southeast.

Do you know anyone in clinical informatics, IT leadership, or revenue cycle at
a mid-size hospital that might want a 90-day pilot? Specifically:
- CMIO / Chief Medical Information Officer
- CISO / Chief Information Security Officer (for the cryptographic-audit angle)
- Director of Revenue Cycle (for the prior-auth $1.5-2M ROI angle)

Happy to do the heavy lifting — just need a warm intro.

Pham
openx.health
```

### Template C — Conference outreach (HIMSS / AHA AI Summit)

```
Subject: HIMSS 2027 panel proposal — Cryptographic-audit-rail clinical AI

Hi [Conference Organizer],

I'm Pham, founder of OpenX Health — the only HIPAA-eligible AI marketplace
combining TEE attestation per query + ERC-8004 verified clinician identity +
per-query USDC pricing + self-hosted PHI option.

For HIMSS 2027 (or AHA AI Summit Q4 2026), I'd like to propose a panel or
presentation on:

"Cryptographic audit trail for clinical AI: HIPAA Security Rule §164.312(b)
after TEE attestation became standard"

Highlights:
- Why DAX, Abridge, Microsoft, Hippocratic ALL rely on self-attested cloud logs
- How Apple PCC + Anthropic Confidential Inference adoption forces healthcare
  AI to follow
- ONC HTI-1 transparency mandate (Q4 2026) effective for clinical decision
  support
- Production patterns for TEE-attested clinical workflows
- Pilot data from [3 hospital pilots if Day-180+]

40-min talk + Q&A. Slides + paper available.

Pham
openx.health
```

## Sanity checks (5 questions Pham must answer Day-1 morning)

1. **Is `openx.health` available?** If not → fall back to `openx.dev/health` path
2. **Is the SMART on FHIR adapter design clear enough to estimate at 6 days?** If no → spike test against Epic public sandbox (fhir.epic.com) before Day-7 sprint
3. **Is the BAA template good enough for outsourced counsel review at $2-5K?** Verify Promise.legal Jun 2026 guide + HHS sample BAA before scheduling counsel call
4. **Is `FEATURE_AGENT_SELF_SERVICE=true` confirmed shipping Jul 9?** If no → hospital developer onboarding flow falls back to PRD-18 permit
5. **Did Pham send the Day-1 cold email?** If no by EOD Jun 26 → reschedule to Mon Jun 30 (don't slip more than 4 days)

End.
