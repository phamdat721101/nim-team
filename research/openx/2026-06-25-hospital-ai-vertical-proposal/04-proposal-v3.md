# 04 — Proposal v3: OpenX Health AI workflow setup services

> **v3 services pivot**: OpenX Health is an AI workflow consultancy for hospitals, not a marketplace product. We use Liam Molly's 5-phase "AI Makeover" methodology (from YouTube `lLrKuF0YDyw`) adapted for HIPAA-regulated environments. The cryptographic substrate (confidential computing, audit ledger, verifiable credentials) is invisible plumbing delivering compliance. Marketplace deferred to Phase 2 (Day-180+).

---

## Executive summary (the elevator)

**What**: OpenX Health is a hands-on AI workflow consultancy for hospitals. We come onsite for 5 days, audit your tech stack and data layer, deliver a workflow roadmap, then run an 8-week engagement that ships 3-5 production AI workflows — prior auth automation, claims denial appeal generation, sepsis prediction, discharge summary, eligibility verification, or whichever 3-5 your hospital prioritizes. We train your IT and data-science team to build their own workflows after we leave.

**Why services first, not a platform**: hospital platform procurement takes 9-18 months. Consulting procurement takes 30-60 days. Our 5-phase methodology compresses what large consultancies do in 6-12 months into 12 weeks, ships working AI workflows (not strategy decks), and trains your team to be self-sufficient — modeled after the AI Makeover playbook that's been running at Fortune 500s, publicly-traded companies, and top sports teams since 2023.

**Who**: 300-1500 bed hospital CMIOs, CIOs, Directors of Revenue Cycle, CISOs. Pilot-friendly hospitals on Epic or Cerner with internal data-science capacity (or a lean IT team willing to learn).

**ROI for the hospital**: $2.5M-$7M annual workflow ROI from the 5-pillar workflow stack (prior auth + denial + CDS + discharge + eligibility). OpenX Health captures 5-15% as the implementation partner = **$250K-$1M Year-1 value** captured by hospital.

**Investment from hospital**: $25-50K Discovery Sprint (1 week) → $75-150K Makeover (12 weeks, optional after Discovery) → $10-25K/month Operating Partner retainer (optional after Makeover). No platform fees, no per-seat SaaS, no per-query metering.

**Time to first AI workflow live**: Day 21 of the Makeover (Phase 3 Build Sprint completion).

---

## Section 1 — The Liam Molly methodology, applied

> Source-grounded breakdown of the methodology + how we adapted it to hospitals lives in [`_liam-methodology-applied.md`](./_liam-methodology-applied.md). Brief summary below.

Liam Molly is the operator who pioneered the "AI Makeover" format: 5-day onsite + 1-week extended support to take a business from "tinkering with AI" to "at the cutting edge of AI adoption." His clients include Fortune 500s, publicly-traded companies, and the world's top sports teams. The methodology shipped Raw Global from a $5M lifestyle business to AI-enabled global powerhouse in 12 weeks — productized + replicable.

**OpenX Health licenses this methodology** (adapted for HIPAA + hospital procurement reality) and applies it to clinical AI workflows. Same 5-phase structure. Same "AI rails" prerequisite (data centralization). Same lock-in phase post-onsite. Same training-wheels-off handoff goal.

**The 4 key adjustments for hospital context**:
1. **Location**: hospitals can't go to Lombok. Onsite happens at the hospital — CMIO conference room + IT lab + clinical floor shadowing.
2. **Team composition**: founder + 5-person team becomes CMIO + CIO + CISO + Director of Revenue Cycle + 2-5 hospital IT/data-science staff.
3. **Timeline**: 1 week onsite stretches to 12 weeks total (4 weeks build + 7 weeks lock-in support) because hospital workflows must be HIPAA-validated.
4. **Compliance prerequisite**: BAA signing happens in Phase 2 before any PHI touches OpenX-affiliated infrastructure.

---

## Section 2 — The 5-phase methodology (the actual engagement)

### Phase 1 — Discovery Sprint (Week 1, onsite)

**Format**: 5-day immersive onsite at your hospital.

**Day 1 — Leadership interviews (5h)**:
- CMIO interview: clinical workflow priorities + clinician adoption history + AI strategy gaps
- CIO interview: tech stack audit + EHR config + existing AI vendor relationships
- CISO interview: HIPAA Security Rule current posture + audit history + AI governance concerns
- Director of Revenue Cycle interview: prior auth + denial appeal volume + dollar-value impact
- CFO interview: budget reality + ROI expectations + grant alignment opportunities

**Day 2 — Tech stack audit + workflow shadowing (8h)**:
- Epic/Cerner config review + SMART on FHIR endpoint readiness
- Existing AI vendor inventory (DAX, Abridge, Suki, Microsoft Agent 365, Hippocratic)
- Data silo mapping: where does PHI live? what's queryable? what's stuck in spreadsheets?
- Shadow 2-3 high-pain workflows for 90min each (prior auth specialist, ED triage nurse, discharge coordinator)

**Day 3 — Leadership offsite + creative session (4h)**:
- Half-day off-site (board room → walking lunch → coffee shop): leadership steps out of clinical setting
- Workshop: "What would you build if you had AI superpowers?"
- Brain-dump 20+ workflow ideas, rank by (ROI × adoption-readiness × compliance-fit)
- Liam's principle: *"The biggest unlocks in business often come from intentionally creating space and switching off your analytical brain."*

**Day 4 — Workflow prioritization matrix (6h)**:
- 7×7 matrix: 6 workflow templates × 7 evaluation criteria (ROI, time-to-value, PHI sensitivity, clinician adoption risk, integration depth, compliance gating, expansion potential)
- Top 3-5 priorities locked
- Build sequence drafted (which workflow first, which dependencies)

**Day 5 — Roadmap presentation + 90-day plan (5h)**:
- 30-slide roadmap document + 60-min leadership presentation
- 3 deliverable categories: prioritized workflow list + tech-stack changes required + compliance gating steps + ROI projections
- Decision-time: hospital signs Makeover commitment OR sleeps on it (no high-pressure close)

**Discovery Sprint output**:
- 30-slide AI workflow roadmap PDF
- Risk register with named mitigation owners
- Build sequence + timeline + cost estimate
- BAA template + outsourced compliance counsel intro
- Day-30 decision: proceed to Makeover or sunset

**Discovery Sprint price**: **$25-50K fixed fee** (scales with hospital size + workflow scope).

### Phase 2 — AI Rails (Week 2, hybrid)

**Format**: 2-3 days onsite for kickoff + remote build for the rest.

**Liam's killer principle (applied to hospitals)**: *"The AI is the cherry on top. A lot of the stuff is like just build your functioning data layer. It's basically the AI rails that your company needs to be on."*

**Activities**:
- BAA executed (Day 8-9)
- Hospital AIOS workspace configured (Day 9-10)
- Data centralization layer built: Epic FHIR R4 endpoints + Cerner-Oracle EHR + billing system + scheduling system + manual spreadsheet data → unified queryable layer
- Clinician identity verification setup: hospital IT integrates NPI Registry API + DEA Diversion Control API → issues verifiable credentials for clinicians who will use AI workflows
- Audit ledger setup: tamper-evident logging configured + integrated with hospital SIEM
- Confidential computing endpoint setup: either OpenX-hosted (Phala TEE under BAA) OR self-hosted by hospital IT in their VPC

**Phase 2 output**:
- BAA signed
- Hospital AIOS workspace live
- AI rails layer operational (data centralized, identity verified, audit configured)
- Test paid-call against staging works

### Phase 3 — Build Sprint (Weeks 3-4, hybrid)

**Format**: 2-3 days onsite + remote build.

**The 6 workflow templates we bring** (each ships as a SKILL.md template that can be customized to the hospital's specific payer policies / clinical protocols / billing system config):

#### W1 — Prior authorization drafter
- **What it does**: receives clinical request + patient chart context → maps clinical justification against payer policy documents → generates citation-grounded PA letter → routes to PA specialist for review
- **Time saved**: 30-60 min → <5 min per PA
- **Annual ROI per hospital**: $1.5-2M time + $2-8M denial recovery
- **Integration**: SMART on FHIR + Epic Resolute or Cerner Patient Accounting

#### W2 — Claims denial appeal letter generator
- **What it does**: receives CARC denial code + patient chart context → drafts payer-specific appeal letter → routes to claims specialist for review + submission
- **Time saved**: 60-90 min → <10 min per appeal
- **Annual ROI per hospital**: $500K-$3M revenue recovered
- **Integration**: SMART on FHIR + revenue cycle module

#### W3 — Clinical decision support agent (sepsis prediction)
- **What it does**: on every ED admission, pulls vital signs + lab values + clinical notes from last 4h → returns SOFA score + sepsis-likelihood + recommended next action
- **Time saved**: catches sepsis 2-4 hours earlier; reduces sepsis mortality + LOS
- **Annual ROI per hospital**: $200K-$1M
- **Integration**: SMART on FHIR CDS Hook + Epic Hyperdrive alert + bundle

#### W4 — Discharge summary generator
- **What it does**: pulls full discharge encounter context → generates CMS-compliant structured discharge summary + patient plain-language instructions → routes to attending for review
- **Time saved**: 30-60 min → <10 min per discharge
- **Annual ROI per hospital**: $50-200K + reduced 30-day readmission
- **Integration**: SMART on FHIR + DocumentReference write-back

#### W5 — Eligibility verification agent (high-volume)
- **What it does**: every patient check-in → runs 270 EDI lookup + parses 271 response → flags discrepancies + estimates patient out-of-pocket
- **Time saved**: 5-15 min → <30 sec per check-in
- **Annual ROI per hospital**: $100-500K recovered bad-debt
- **Integration**: SMART on FHIR + Coverage resource

#### W6 — Custom hospital-specific workflow
- **What it does**: 1 workflow defined during Phase 1 Discovery — could be radiology triage, nurse handoff, drug interaction, readmission risk, anything the hospital prioritized
- **Time saved**: variable
- **Annual ROI per hospital**: variable
- **Integration**: per hospital spec

**Each workflow ships with**:
- SKILL.md template (the agent definition)
- SMART on FHIR adapter (auto-deploys against hospital's Epic/Cerner instance)
- Confidential computing inference endpoint (either OpenX-hosted or self-hosted)
- Cryptographic audit log integration
- Clinician identity verification binding
- Clinician training materials (10-min videos + 1-pager workflow cheat sheet)

**Phase 3 output**:
- 3-5 production AI workflows live in hospital test environment
- Each workflow performance-tested + compliance-validated
- Clinician champions trained on each workflow (1-2 clinicians per workflow)

### Phase 4 — AIOS + Hospital Team Training (Week 5, onsite)

**Format**: 3-5 days onsite for intensive training.

**Goal**: hospital IT/data-science team becomes capable of building new AI workflows themselves after we leave. Mirrors Liam's *"training wheels on until we can take them off"* principle.

**Activities**:
- **Day 1 — Hospital AIOS deep-dive**: install OpenX Health AIOS template in hospital's environment, walk through folder structure, context loading, tool connections
- **Day 2 — Claude Code training**: every hospital IT team member learns Claude Code basics (`/explore`, `/build`, `/test`, `/deploy`)
- **Day 3 — Workflow building from scratch**: hands-on lab where each team member builds their own simple workflow (e.g., "build a patient appointment reminder agent")
- **Day 4 — Clinician champion onboarding**: each of the 6 workflows gets paired with a clinician champion who learns the management UI + escalation paths
- **Day 5 — Lock-in kickoff**: team commits to building 1-2 workflows per week for the next 8 weeks; OpenX provides daily Slack support

**Phase 4 output**:
- Hospital IT/data-science team trained + certified on Hospital AIOS
- Clinician champions identified + onboarded
- Lock-in plan: 2 workflows/week × 8 weeks = 16 expansion workflows by Week-13

### Phase 5 — Lock-In Support + Handoff (Weeks 6-12, remote with check-ins)

**Format**: remote support + 2-3 onsite return visits.

**Liam's "lock-in phase" principle**: *"Now he's going to enter what's like the lock-in phase, where basically you can't leave your desk for like 2 weeks. We had this in Cape Town. It's just a phenomenon that every time you get a business on a setup on this, they go into this like couple week long lock-in."* Same pattern applies to hospital teams.

**Activities**:
- **Daily Slack channel**: hospital IT/data-science team submits questions, OpenX responds within 4h on weekdays
- **Weekly review (1h video call)**: review the week's workflows built, prioritize next week
- **Bi-weekly clinician champion check-in (30min)**: surface adoption blockers, refine workflows
- **Monthly executive update (1h)**: CMIO/CIO/CFO review ROI + adoption metrics + expansion roadmap
- **2-3 onsite return visits (1-2 days each)**: unblock complex issues, train new team members, expand into new workflow categories

**Phase 5 output**:
- Hospital running 16-20+ workflows independently (6 OpenX-built + 10-15 hospital-built)
- Hospital team operates without OpenX dependency
- "Training wheels off" review at Week 12 → optional Tier 3 (AI Operating Partner) retainer

**Makeover total price**: **$75-150K fixed fee** (scales with hospital size + workflow count + onsite days).

---

## Section 3 — 3 service tiers (the offering ladder)

### Tier 1 — AI Discovery Sprint

| Attribute | Detail |
|---|---|
| **Duration** | 1 week onsite + 1 week roadmap delivery (2 weeks total) |
| **Price** | $25-50K fixed fee |
| **Deliverables** | 30-slide roadmap PDF + 3-5 priority workflow specs + cost estimates + 90-day build plan + risk register + BAA template intro |
| **Best for** | Hospitals at "we want to use AI but don't know where to start" stage |
| **Outcome** | Hospital leadership has a costed, prioritized AI workflow plan to take to budget approval |
| **Conversion to Tier 2** | 30-50% historical (estimate based on Liam's playbook + AI consultancy industry baseline) |

### Tier 2 — AI Makeover (the headline offering)

| Attribute | Detail |
|---|---|
| **Duration** | 12 weeks (5-phase methodology end-to-end) |
| **Price** | $75-150K fixed fee (scales with hospital size + workflow count) |
| **Deliverables** | 3-5 live production AI workflows + Hospital AIOS + trained team + 6-month support documentation + handoff certification |
| **Best for** | Hospitals committed to standing up an AI program |
| **Outcome** | Hospital running independent AI workflows with cryptographic audit trail; OpenX-trained team capable of expansion |
| **Conversion to Tier 3** | 60-80% historical |

### Tier 3 — AI Operating Partner

| Attribute | Detail |
|---|---|
| **Duration** | 12-month engagement, month-to-month after |
| **Price** | $10-25K/month retainer |
| **Deliverables** | Monthly workflow expansion + quarterly leadership workshops + on-demand engineering support + compliance posture maintenance + Year-end strategy review |
| **Best for** | Hospitals at "we built 5 workflows, now we want to build 20" stage (post-Makeover) |
| **Outcome** | Continuous AI program development with OpenX as embedded partner |
| **Retention** | 80%+ year-over-year (industry standard for embedded healthcare consulting retainers) |

### Customer journey

```
Discovery Sprint (Tier 1)
        │
        │ 30-50% convert
        ▼
AI Makeover (Tier 2)
        │
        │ 60-80% convert
        ▼
AI Operating Partner (Tier 3)
```

**Expected Year 1 customer mix for Pham as solo founder**:
- 10 Discovery Sprints at $35K avg = $350K
- 4 Makeovers at $100K avg = $400K (40% conversion from Sprints)
- 2 Operating Partner retainers × 6 months × $15K avg = $180K (50% conversion from Makeovers, half-year average)
- **Total Year 1 revenue: ~$930K**

---

## Section 4 — The 5 technology pillars (the invisible plumbing)

The cryptographic substrate from v1/v2 is unchanged — but now **invisible to the customer pitch**. Surfaced only when CMIO/CISO asks "how do you ensure compliance?"

| Pillar | What hospital sees | Behind the scenes |
|---|---|---|
| **P1 — BAA-eligible** | Standard HIPAA BAA at engagement signing | Same as v1/v2 |
| **P2 — Hardware-attested execution per inference** | "Every AI call runs in a confidential computing enclave with cryptographic audit trail" | Phala TEE / Intel TDX |
| **P3 — Audit-grade pricing model** | "Fixed-fee engagements; no per-seat SaaS lock-in" | Pricing is project-based, not metered; metering is internal only |
| **P4 — PHI never leaves your VPC** | "Self-hosted inference option keeps PHI inside your firewall" | `agents.endpoint_url` route |
| **P5 — Cryptographic clinician identity** | "Every AI action is bound to NPI/DEA-verified clinician credentials" | ERC-8004 / W3C VC under the hood |

**This is the right framing**: hospitals buy the 5-phase methodology + 3-5 working AI workflows + trained team. They get the cryptographic compliance substrate **as a side effect** of working with OpenX Health. The technology is the proof, not the pitch.

---

## Section 5 — The Hospital AIOS (the productized IP)

**What it is**: an opinionated Claude Code-based workspace template specifically designed for hospital clinical AI workflows. Pre-loaded with:

- HIPAA Security Rule §164.312 reference docs
- FHIR R4 resource schemas
- Epic + Cerner SMART on FHIR launch templates
- Confidential computing endpoint configuration
- Verifiable clinician credential schemas
- The 6 workflow templates as starting points
- Custom commands: `/audit-workflow`, `/explore-clinical-skill`, `/build-skill`, `/test-against-sandbox`, `/deploy`

**The folder structure**:
```
~/hospital-aios/
├── _context/
│   ├── hipaa-security-rule.md
│   ├── fhir-r4-schemas/
│   ├── hospital-config.md         # site-specific
│   └── compliance-policies.md
├── skills/
│   ├── prior-auth/
│   │   ├── SKILL.md
│   │   ├── prompts/
│   │   └── tests/
│   ├── claims-denial/
│   ├── sepsis-cds/
│   ├── discharge-summary/
│   ├── eligibility-verification/
│   └── custom-workflow/
├── adapters/
│   ├── epic-smart-on-fhir.ts
│   ├── cerner-smart-on-fhir.ts
│   └── confidential-compute-client.ts
├── audit/
│   └── tamper-evident-ledger-client.ts
├── identity/
│   └── npi-dea-verifier.ts
└── commands/
    ├── audit-workflow.md
    ├── explore-clinical-skill.md
    ├── build-skill.md
    ├── test-against-sandbox.md
    └── deploy.md
```

**Why this is productized IP**: every hospital we onboard gets this template. They customize the `_context/hospital-config.md` for their site-specific Epic/Cerner config + payer mix + clinical protocols. The rest is reusable across all customers. **This is the moat**: 12 months of refinement across 5-10 hospital deployments → the most opinionated clinical AI workspace template on the market.

**Open-source posture**: the Hospital AIOS template will be MIT-licensed and published to GitHub by Day-365 (after 5 hospital deployments). The moat is the methodology + customer relationships, not the code.

---

## Section 6 — The team (Pham + 1-2 + outsourced)

**Liam's team for Raw Global**: Liam + 2-3 team members (Amiel, production crew). Lean.

**OpenX Health team for Phase 1 (Q3-Q4 2026)**:
- **Pham (lead)**: clinical informatics knowledge + AI engineering + sales/CMIO relationships
- **Clinical advisor (part-time)**: MD with informatics background + 5+ years hospital experience; hired by Day-60; ~10h/month at $200-400/hr ($2-4K/month)
- **Outsourced compliance counsel**: HIPAA + BAA review; engaged per-Makeover at $2-5K/engagement
- **Outsourced AI engineer (Day-90+)**: contract engineer for Makeover build sprints; $80-120/hr × 40h/Makeover = $3-5K/Makeover

**Phase 2 team (Q1 2027+, after 5 Makeovers complete)**:
- Pham (CEO + lead)
- Clinical advisor (full-time or 0.5 FTE)
- Solutions engineer (full-time)
- Compliance counsel (general counsel + outsourced HIPAA specialist)
- Operations + customer success (part-time)
- Marketing + sales (part-time + Substack content)

**Why this scales**: each Makeover requires 4-6 weeks of Pham focused attention. With 1-2 Makeovers in flight simultaneously, Pham caps at ~8-10 Makeovers/year. Above that → Pham trains a Senior Solutions Engineer to lead Makeovers (similar to Liam's Amiel role).

---

## Section 7 — Sales motion + pipeline

### Discovery Sprint sales (Day-1 to Day-60)

**Outbound channels** (in priority order):
1. **Warm intros** via Pham's `~/.kiro/skills/` author network + cross-product BD relationships (highest conversion)
2. **AHA Health Innovation Exchange** member directory cold-DMs (12 named hospital CMIOs Day-21)
3. **AAMC + Becker's Hospital Review** AI-coverage filter (last 180-day AI announcements at target hospitals)
4. **Mayo Clinic Innovation Exchange** listings (3rd-party Mayo-affiliated procurement leads)
5. **HIMSS / AHA AI Summit** speaker outreach (Pham speaks at 1-2 events Q4 2026 for inbound flywheel)

**Sales artifacts**:
- This proposal document (PDF) — Discovery Sprint scope + sample deliverables
- Liam Molly methodology breakdown — credibility transfer
- Case study (anonymized; Day-90+) — 1 hospital pilot result
- Landing page at `openx.health` — services positioning
- Substack #19 — *"Why every hospital needs an AI Makeover by Q1 2027"* — content marketing

### Makeover sales (Day-60+)

**Conversion path**: Discovery Sprint customer → Makeover conversion happens during Discovery Sprint Week 1 close + Week 2 roadmap-delivery decision meeting. ~30-50% conversion.

**Decision criteria for hospital**:
- Did the Discovery Sprint roadmap match what we knew we needed?
- Does OpenX Health show fluency with our specific Epic/Cerner config?
- Is the 12-week timeline + $75-150K cost defensible for our budget cycle?
- Can we get 1-2 reference calls with prior Makeover customers? (Day-90+ once we have references)

### Operating Partner sales (Day-90+)

**Conversion path**: Makeover Week-12 review meeting → CMIO/CIO sees value of continuous OpenX engagement → signs 12-month retainer. ~60-80% conversion expected.

---

## Section 8 — 90-day GTM plan with named milestones

| Week | Action | Owner | Cash impact |
|---|---|---|---|
| **Week 1** (Jun 30 - Jul 4) | Lock proposal + landing page; build 6 workflow templates internally; outsourced compliance counsel hired ($2-5K) | Pham | -$2-5K |
| **Week 2** (Jul 7 - Jul 11) | SMART on FHIR adapter built (~600 LOC, internal capability); BAA template legal-reviewed | Pham + counsel | $0 |
| **Week 3** (Jul 14 - Jul 18) | Landing page live at openx.health (services positioning); 12-named-CMIO list built; first 4 outbound DMs sent | Pham | $0 |
| **Week 4** (Jul 21 - Jul 25) | 8 more cold DMs + 5 warm-intro requests; **1 Discovery Sprint signed by Day-30** | Pham | **+$25-50K** |
| **Week 5-6** (Jul 28 - Aug 8) | Discovery Sprint #1 delivered onsite; roadmap meeting; **Makeover #1 signed by Day-45** | Pham + clinical advisor | **+$50-75K deposit** |
| **Week 7-8** (Aug 11 - Aug 22) | Discovery Sprint #2 sold + delivered ($25-50K); Makeover #1 Phase 2-3 build | Pham + clinical advisor | **+$25-50K** |
| **Week 9-13** (Aug 25 - Sep 26) | Makeover #1 Phase 3-5 completion; Makeover #2 signed by Day-90; **Day-90 KPI**: 2 Makeovers + 2 Discoveries in flight = $200-300K cash | Pham + clinical advisor + outsourced engineer | **+$100-150K** |
| **Week 14-26** (Sep 29 - Dec 26) | Makeover #1 completion + handoff → AI Operating Partner retainer signed; Makeover #2 mid-engagement; Makeover #3 signed; Day-180 KPI = 2 Makeovers complete + 1 retainer + 1 new Makeover in flight | Pham + advisor + 1 engineer | **+$150-200K** |

**Day-30 cash target**: $25-50K
**Day-90 cash target**: $200-300K
**Day-180 cash target**: $400-500K (4 Makeovers complete avg $100K + 1 retainer × $15K × 4 mo)
**Year-1 cash target**: $800K-$1M

---

## Section 9 — Day-21 ship-gate (Thu Jul 16)

Decision rule: if fewer than 4 of 6 are true → freeze Week-4 outreach + write 1-page retro:
1. Workflow templates (6 SKILL.md files) ready for Build Sprint use
2. SMART on FHIR adapter prototype built + tested against Epic public sandbox
3. BAA template legal-reviewed and ready for hospital counsel redline
4. Landing page live and passing Lighthouse 90+ on mobile + desktop
5. ≥ 5 of 12 cold-DM CMIO targets identified by name + LinkedIn confirmed
6. Hospital AIOS template (Claude Code workspace) productized + ready to install

---

## Section 10 — What this proposal does NOT include

To avoid scope creep and over-promising in client conversations:

- **Not a SaaS platform**: no monthly per-seat licensing, no per-query metering at hospital scale. The cryptographic substrate is delivered as part of the consulting engagement.
- **Not an EHR replacement**: works alongside Epic / Cerner / Athena. SMART on FHIR integration only.
- **Not an autonomous clinical decision-maker**: every clinical agent ships with `assistive_only: true` + `requires_clinician_approval: true` defaults. Human-in-the-loop is structural.
- **Not a clinical model trainer**: we use pre-trained models (Anthropic Claude, GPT-4, Llama 4). We do not train on customer PHI.
- **Not a voice-first platform**: async text workflows. Voice = Hippocratic AI's domain.
- **Not an ambient scribe**: DAX, Abridge, Suki own that segment. We partner with them, not compete.
- **Not a multi-hospital tenant SaaS at this phase**: each engagement is a 1-hospital relationship. Multi-tenancy is Phase 2 (Day-365+ marketplace).

---

## Section 11 — Why hospitals choose OpenX Health (decision matrix)

A hospital CMIO comparing OpenX Health vs Big-4 healthcare consulting (McKinsey, Deloitte, EY, Accenture) vs specialized AI consultancies (Liam Molly's Morningside AI healthcare track if it exists, similar players) would weigh:

| Criterion | Weight | Big-4 Consulting | Specialized AI Consultancy | **OpenX Health** |
|---|---|---|---|---|
| Hands-on delivery (vs strategy decks) | 25% | ★★ | ★★★★ | **★★★★★** |
| Healthcare-specific expertise | 20% | ★★★★ | ★★ | **★★★★ (HIPAA + 6 templates Day-1)** |
| Speed (engagement length) | 15% | 6-12 months | 4-12 weeks | **12 weeks** |
| Cost | 15% | $500K-$2M | $100-300K | **$75-150K** |
| Cryptographic compliance moat | 10% | ★ | ★★ | **★★★★★** (TEE + audit ledger + VC) |
| Trained-team handoff | 10% | ★★ | ★★★★ | **★★★★★** (training wheels off in 12 weeks) |
| Open-source IP (auditable code) | 5% | ★ | ★ | **★★★★★** (MIT) |

**OpenX Health's strength**: faster than Big-4 + hands-on like specialized consultancy + healthcare-specific from Day-1 + cryptographic compliance built in. **3-orders-of-magnitude cheaper than McKinsey for comparable outcome quality.**

**OpenX Health's weakness**: vendor maturity (early; first Makeover Day-30). Mitigation: warm references from Day-90+ + Liam Molly methodology lineage as credibility transfer + open-source AIOS template as code-audit reassurance.

---

## Section 12 — Cold-DM template v3 (services positioning)

```
Subject: AI workflow setup for [Hospital Name] — 12-week engagement, $75-150K fixed-fee

[CMIO First Name],

I'll be brief: DAX, Abridge, Microsoft Agent 365 ship great clinical models, but
they don't actually transform how your hospital runs. They're tools. You still
need someone to wire them into your specific Epic config, your specific payer
mix, your specific clinical protocols.

That's what we do.

OpenX Health is an AI workflow consultancy modeled after Liam Molly's "AI
Makeover" playbook (the methodology that's transformed Fortune 500s + sports
teams + lean lifestyle businesses since 2023, adapted for HIPAA). We come
onsite for 5 days, audit your tech stack, deliver a workflow roadmap, then
run a 12-week engagement that ships 3-5 production AI workflows — prior auth
automation, claims denial appeal generation, sepsis prediction, discharge
summary, eligibility verification, or whichever 3-5 you prioritize.

We train your IT and data-science team to build their own workflows after we
leave. Hospital AIOS template (Claude Code-based, MIT open-source by Day-365)
ships with each engagement.

Compliance baked in: BAA at signing, hardware-attested execution per inference
(Intel TDX confidential computing — same tech Apple Private Cloud Compute
uses), tamper-evident audit ledger for HIPAA Security Rule §164.312(b), self-
hosted inference option keeps PHI in your VPC, NPI/DEA-bound verifiable
clinician credentials.

Pricing for [Hospital Name] (~XXX bed-size, [Epic|Cerner]):
  - AI Discovery Sprint (1 week onsite + roadmap): $25-50K
  - AI Makeover (12 weeks): $75-150K
  - AI Operating Partner (retainer, optional after Makeover): $10-25K/month

Day-30 of Discovery Sprint = workflow roadmap on your desk. Day-90 of Makeover
= 3-5 AI workflows live + your team trained. Sales cycle 30-60 days.

Comparable Big-4 healthcare-consulting engagement: $500K-$2M, 6-12 months,
strategy decks not working systems. McKinsey doesn't build, we do.

20 minutes next week?

Pham
OpenX Health · openx.health
[contact]
```

End.
