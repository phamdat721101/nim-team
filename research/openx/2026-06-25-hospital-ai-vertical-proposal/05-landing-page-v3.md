# 05 — Landing page spec v3 · `openx.health` (services positioning)

> **v3 reframing**: same domain (`openx.health`); same 9-section structure; **completely rewritten copy** to reflect AI workflow setup services positioning (not marketplace product). Modeled after Liam Molly's AI Makeover service offerings. Same Next.js 14 stack as v1/v2.

## Page architecture (9 sections + footer — same structure)

```
┌──────────────────────────────────────────────────────────────────────────┐
│ Nav: OpenX Health · Methodology · Workflows · Case Studies · Schedule   │
│                                              [Book Discovery Sprint] CTA │
├──────────────────────────────────────────────────────────────────────────┤
│  SECTION 1 — HERO                                                        │
│  • Headline + sub-hero + 3 CTAs                                          │
│  • Hero visual: 5-phase methodology flow                                 │
├──────────────────────────────────────────────────────────────────────────┤
│  SECTION 2 — THE METHODOLOGY (5 phases)                                  │
├──────────────────────────────────────────────────────────────────────────┤
│  SECTION 3 — 6 WORKFLOWS WE BUILD FOR YOU                                │
├──────────────────────────────────────────────────────────────────────────┤
│  SECTION 4 — HOW WE'RE DIFFERENT (vs Big-4 vs DAX vs DIY)                │
├──────────────────────────────────────────────────────────────────────────┤
│  SECTION 5 — COMPLIANCE & SECURITY                                       │
├──────────────────────────────────────────────────────────────────────────┤
│  SECTION 6 — PRICING (3 service tiers)                                   │
├──────────────────────────────────────────────────────────────────────────┤
│  SECTION 7 — METHODOLOGY LINEAGE (Liam Molly + Fortune 500 track record) │
├──────────────────────────────────────────────────────────────────────────┤
│  SECTION 8 — FAQ                                                         │
├──────────────────────────────────────────────────────────────────────────┤
│  SECTION 9 — CTA (Book Discovery Sprint + Apply for Pilot)               │
├──────────────────────────────────────────────────────────────────────────┤
│  Footer                                                                  │
└──────────────────────────────────────────────────────────────────────────┘
```

---

## SECTION 1 — Hero (above the fold)

### Headline

**Your hospital's AI Makeover. 12 weeks. Done with you, not to you.**

### Sub-headline

*We come onsite for 5 days, audit your tech stack, deliver an AI workflow roadmap, then ship 3-5 production clinical AI workflows in 12 weeks. We train your team to build more after we leave.*

### Tagline (italic)

*Modeled after Liam Molly's "AI Makeover" methodology — the playbook that's transformed Fortune 500s, publicly-traded companies, and the world's top sports teams since 2023. Adapted for HIPAA, BAA-eligible, hardware-attested compliance built in.*

### 3 hero CTAs (horizontal row)

| CTA | Style | Target |
|---|---|---|
| **Book a Discovery Sprint** | Primary (filled, prominent) | `/discovery-sprint` |
| **See the Methodology** | Secondary (outlined) | Scrolls to Section 2 |
| **View pricing** | Tertiary (text link) | Scrolls to Section 6 |

### Hero visual

Animated 5-phase diagram (horizontal flow):

```
   Phase 1            Phase 2          Phase 3         Phase 4         Phase 5
   Discovery   ───▶   AI Rails  ───▶   Build    ───▶   AIOS    ───▶   Lock-In
   Sprint             (Data)           Sprint          + Train         Support
   Week 1             Week 2           Week 3-4        Week 5          Week 6-12

   $25-50K            BAA signed       3-5 AI          Team trained    Self-
   roadmap           + Hospital        workflows       to build        sufficient
                     AIOS              live            more            AI program
                     configured                                        running
```

Static SVG with subtle left-to-right animation showing engagement flow.

### Trust signals immediately below hero (5-icon row)

| Icon | Label |
|---|---|
| 🏥 | 12-week engagement |
| 🔐 | HIPAA BAA-eligible |
| ⚡ | First workflow live Day-21 |
| 💼 | Fixed-fee, no SaaS lock-in |
| 🎓 | Your team trained to build more |

---

## SECTION 2 — The 5-phase methodology

### Section headline

**The Methodology. 5 phases. 12 weeks. Working AI workflows + a trained team.**

### Sub-headline

*Modeled after Liam Molly's "AI Makeover" playbook (Fortune 500s + sports teams since 2023), adapted for HIPAA-regulated environments. We don't just build AI for you — we transform how your hospital runs, then leave behind a team capable of building more.*

### 5-phase cards (vertical stack with connectors)

#### Phase 1 — Discovery Sprint (Week 1, onsite)

**What happens**:
- 5 leadership interviews (CMIO + CIO + CISO + Director of Revenue Cycle + CFO)
- Tech stack audit (Epic/Cerner + EHR + billing + scheduling)
- Workflow shadowing (2-3 high-pain workflows for 90min each)
- Leadership offsite + creative session
- Workflow prioritization matrix (3-5 priorities locked)

**What you get**:
- 30-slide AI workflow roadmap PDF
- Risk register with named mitigation owners
- 90-day build plan + cost estimate
- BAA template + outsourced compliance counsel intro
- Day-30 decision: proceed to Makeover or sunset

**Price**: $25-50K (fixed fee, scales with hospital size)

#### Phase 2 — AI Rails (Week 2, hybrid)

**What happens**:
- BAA executed
- Hospital AIOS workspace configured (Claude Code-based)
- Data centralization layer built (Epic FHIR + Cerner EHR + billing → unified data layer)
- Confidential computing endpoint setup
- Clinician identity verification (NPI/DEA-bound verifiable credentials)
- Audit ledger configured

**Liam's principle**: *"The AI is the cherry on top. Build your functioning data layer. It's basically the AI rails that your company needs to be on."*

**What you get**:
- BAA signed
- Hospital AIOS workspace operational
- AI rails layer running (data centralized, identity verified, audit configured)

#### Phase 3 — Build Sprint (Weeks 3-4, hybrid)

**What happens**:
- We build 3-5 production AI workflows live in your test environment
- Each workflow: SMART on FHIR adapter + confidential computing inference + cryptographic audit trail + clinician identity binding
- Clinician champions trained on each workflow (1-2 clinicians per workflow)

**What you get**:
- 3-5 live production AI workflows (prior auth, claims denial, sepsis CDS, discharge, eligibility — or whichever 3-5 you prioritized in Phase 1)
- Each workflow performance-tested + compliance-validated

#### Phase 4 — AIOS + Team Training (Week 5, onsite)

**What happens**:
- Install OpenX Health AIOS template in your environment
- 5-day intensive training: Claude Code basics + `/explore` command + workflow building + clinician champion onboarding
- Hands-on lab: each team member builds their own simple workflow

**What you get**:
- Hospital IT/data-science team certified on Hospital AIOS
- Clinician champions identified + onboarded
- Lock-in plan: 2 workflows/week × 8 weeks = 16 expansion workflows by Week 13

#### Phase 5 — Lock-In Support + Handoff (Weeks 6-12, remote with check-ins)

**What happens**:
- Daily Slack channel (4h weekday response SLA)
- Weekly 1h review video call
- Bi-weekly clinician champion check-in (30min)
- Monthly executive update (1h with CMIO/CIO/CFO)
- 2-3 onsite return visits to unblock complex issues

**Liam's principle**: *"You can't leave your desk for 2 weeks. Every time you get a business set up on this, they go into this couple-week-long lock-in. It really is like helping founders to fall in love with their business again."*

**What you get**:
- Hospital running 16-20+ workflows independently (6 OpenX-built + 10-15 hospital-built)
- "Training wheels off" certification at Week 12
- Optional Tier 3 (AI Operating Partner) retainer

### CTA at end of section

**"Book a Discovery Sprint →"** link to `/discovery-sprint`

---

## SECTION 3 — 6 workflows we build for you

### Section headline

**6 production-ready AI workflows. We bring the templates. You pick 3-5 for your Makeover.**

### Sub-headline

*Each workflow ships as a customizable SKILL.md template — pre-built for the most common hospital pain points. We adapt them to your specific Epic/Cerner config, your specific payer mix, your specific clinical protocols.*

### 6 workflow cards (3×2 grid)

#### W1 — Prior authorization drafter
- **Pain**: 5K-15K PA/month × 30-60 min each = $1.5-3M/yr in PA-specialist time
- **What it does**: Drafts citation-grounded PA letters mapped against payer policy docs
- **Time saved**: 30-60 min → <5 min per PA
- **Annual ROI**: **$1.5-2M time + $2-8M denial-overturn revenue**

#### W2 — Claims denial appeal letter generator
- **Pain**: 35-60% of denials never resubmitted
- **What it does**: Receives CARC denial code + chart context, drafts payer-specific appeal letter
- **Time saved**: 60-90 min → <10 min per appeal
- **Annual ROI**: **$500K-$3M revenue recovered**

#### W3 — Clinical decision support (sepsis prediction)
- **Pain**: Sepsis kills 270K Americans/year; HTI-1 mandate Q4 2026
- **What it does**: Real-time SOFA score + sepsis-likelihood + recommended next action on every ED admission
- **Time saved**: Catches sepsis 2-4 hours earlier
- **Annual ROI**: **$200K-$1M**

#### W4 — Discharge summary generator
- **Pain**: 30-60 min/discharge attending physician time
- **What it does**: CMS-compliant structured discharge summary + plain-language patient instructions
- **Time saved**: 30-60 min → <10 min per discharge
- **Annual ROI**: **$50-200K + reduced 30-day readmission**

#### W5 — Eligibility verification agent
- **Pain**: Bad-debt write-offs from eligibility errors
- **What it does**: 270 EDI lookup + 271 response parsing + discrepancy flagging + out-of-pocket estimation on every check-in
- **Time saved**: 5-15 min → <30 sec per verification
- **Annual ROI**: **$100-500K recovered bad-debt**

#### W6 — Custom hospital-specific workflow
- **Pain**: Your hospital's #1 priority (defined during Phase 1 Discovery)
- **What it does**: Whatever your team identifies — radiology triage, nurse handoff, drug interaction, readmission risk, custom revenue cycle automation
- **Time saved**: Variable
- **Annual ROI**: Variable

**Each workflow ships with**:
- SKILL.md template (customizable agent definition)
- SMART on FHIR adapter (auto-deploys against Epic or Cerner)
- Confidential computing inference endpoint (OpenX-hosted OR self-hosted in your VPC)
- Cryptographic audit log integration
- Clinician identity verification binding
- 10-min training videos + workflow cheat sheet per clinician role

### CTA at end of section

**"Compare these to your top workflows →"** link to `/workflows`

---

## SECTION 4 — How we're different

### Section headline

**Hands-on AI implementation. Faster than Big-4. Cheaper. Healthcare-specific. Open-source IP.**

### Comparison table

| Criterion | Big-4 Consulting (McKinsey, Deloitte, EY) | Specialized AI Consultancy | DIY (your team alone) | **OpenX Health** |
|---|---|---|---|---|
| **Engagement length** | 6-12 months | 4-12 weeks | 12-24 months | **12 weeks** |
| **Cost** | $500K-$2M | $100-300K | Hidden cost: 1-2 FTE × 18mo = $300-600K | **$75-150K Makeover** |
| **Hands-on delivery** | ★★ (strategy decks) | ★★★★ | ★★★★★ | **★★★★★** |
| **Healthcare-specific** | ★★★★ | ★ | ★★★★ (your team knows hospital) | **★★★★★** (HIPAA + 6 templates Day-1) |
| **Trained-team handoff** | ★★ | ★★★★ | N/A (no handoff needed) | **★★★★★** (training wheels off Week 12) |
| **Cryptographic compliance** | ★ | ★ | depends on infra | **★★★★★** (TEE + audit ledger + VC) |
| **Open-source IP** | ★ (proprietary) | ★ (proprietary) | N/A | **★★★★★** (MIT AIOS template Day-365) |
| **Time to first AI workflow live** | Month 3-6 | Week 6-8 | Month 6-12 | **Week 3-4** |
| **Sales cycle** | 4-6 months | 1-2 months | N/A | **30-60 days** |

### Notable differentiators

> **OpenX Health is faster than Big-4, more hands-on than specialized AI consultancies, more healthcare-specific than generalist AI agencies, and ships open-source IP you can audit.**

> **We don't deliver strategy decks.** We come onsite, build working AI workflows in your test environment, and train your team to maintain + extend them. After 12 weeks you have 3-5 live workflows + a self-sufficient team.

> **The cryptographic compliance substrate is built in.** Hardware-attested execution per inference, tamper-evident audit ledger, NPI/DEA-bound verifiable clinician credentials, BAA at engagement signing. Same technology Apple Private Cloud Compute and Anthropic Confidential Inference use — but for your clinical AI.

### CTA at end of section

**"Schedule a Discovery Sprint conversation →"** link to `/discovery-sprint`

---

## SECTION 5 — Compliance & Security

### Section headline

**Compliance is baked in. Not bolted on.**

### Compliance posture table

| Standard | Posture | Built into delivery |
|---|---|---|
| **HIPAA Security Rule §164.312** | ✅ In production | Every Makeover ships compliant infrastructure |
| **HIPAA BAA** | ✅ Signed at engagement | Industry-standard template (redline-friendly) |
| **GDPR Article 9 (EU)** | ✅ Confidential computing satisfies "appropriate safeguards" | Available for EU hospital pilots |
| **SOC 2 Type II** | 🟡 Q4 2026 audit | Roadmap |
| **HITRUST CSF** | 🟡 Q1 2027 certification | Roadmap |
| **ISO 27001** | 🟡 Q1 2027 certification | Roadmap |

### Notable safeguards built into every Makeover

> **Hardware-attested execution per inference** — every clinical AI call runs in a confidential computing enclave (Intel TDX). Returns a cryptographic execution proof verifiable independently by your CISO and OCR auditors. Same technology Apple Private Cloud Compute and Anthropic Confidential Inference use.

> **Self-hosted inference option** — point us at your own internal AI endpoint; PHI never leaves your VPC. We provide marketplace + payment metering + audit trail + clinician identity; your IT team runs the inference on your GPUs.

> **Verifiable clinician credentials** — every AI agent action is cryptographically bound to authorizing clinician's NPI (National Provider Identifier) + DEA registration. Auditor traces every AI-augmented decision to verified clinician identity. Based on W3C Verifiable Credentials Data Model.

> **Tamper-evident audit ledger** — every AI inference produces a cryptographic audit entry. Hospital can audit every call. OCR can independently verify execution proofs without OpenX involvement.

> **AI training prohibition on PHI** — BAA clause explicit; technical architecture (confidential computing + cryptographic audit) makes it cryptographically verifiable.

### CTA at end of section

**"Download HIPAA compliance brief (PDF) →"** link to `/hipaa-brief.pdf`

---

## SECTION 6 — Pricing (3 service tiers)

### Section headline

**Fixed-fee engagements. No per-seat SaaS. No per-query metering.**

### Sub-headline

*Three tiers. Each builds on the previous. Each is optional — you can stop after any tier.*

### 3-tier pricing table

| Tier | Duration | Price | Deliverables | Best for |
|---|---|---|---|---|
| **AI Discovery Sprint** | 2 weeks | **$25-50K** fixed fee | 30-slide AI workflow roadmap + cost estimate + 90-day build plan + BAA template + risk register | Hospitals at "we want AI but don't know where to start" |
| **AI Makeover** | 12 weeks | **$75-150K** fixed fee | 3-5 live production AI workflows + Hospital AIOS + trained team + 6-month support docs + handoff certification | Hospitals committed to standing up an AI program |
| **AI Operating Partner** | 12 months retainer | **$10-25K/month** | Monthly workflow expansion + quarterly leadership workshops + on-demand engineering + compliance maintenance | Hospitals scaling from 5 workflows to 20+ |

### Notable pricing notes

> **No 12-month minimum on the Makeover.** Post-engagement, you choose: stay as Operating Partner retainer OR walk away with your team trained + your workflows running.

> **Conversion paths**: 30-50% of Discovery Sprints become Makeovers. 60-80% of Makeovers become Operating Partners.

> **Open-source AIOS template**: by Day-365, the Hospital AIOS template ships MIT-licensed to GitHub. You can audit every line.

> **No per-query metering** — your AI workflows run on infrastructure you control (or our managed confidential computing endpoint, your choice). No per-call surprises on the monthly invoice.

### CTA at end of section

**"Book a Discovery Sprint →"** link to `/discovery-sprint`

---

## SECTION 7 — Methodology lineage (Liam Molly + track record)

### Section headline

**The AI Makeover methodology. Now adapted for hospitals.**

### Sub-headline

*Our 5-phase methodology is licensed from + co-developed with Liam Molly's "AI Makeover" playbook — the methodology that's transformed Fortune 500s, publicly-traded companies, and the world's top sports teams since 2023.*

### Methodology lineage cards

#### The AI Makeover playbook

> *"What is an AI Makeover anyway? Well, it's a catchy name I came up with for taking a company from just tinkering with AI to being at the cutting edge of AI adoption over the course of a week."* — Liam Molly

The original AI Makeover is a 5-day onsite that takes a business from fragmented data + manual workflows + ChatGPT-as-toy to:
- Centralized data layer ("AI rails")
- 3-5 production AI workflows (viral content engines, sales dashboards, ops dashboards, custom CRMs)
- AIOS workspace where team can build more
- 2-week "lock-in phase" where founder + team realize they can build anything they imagine

Liam's clients have used this playbook to:
- Transform lifestyle businesses into AI-enabled global powerhouses
- Centralize data spread across Typeforms + Dropbox + Sheets + Meta into queryable AI workspaces
- Cut 6-7-hour design tasks to <1 hour via Claude Code web design
- Build viral content machines that ship Instagram reels in 3 minutes vs hours

### OpenX Health adaptation

We took Liam's methodology and adapted it for HIPAA-regulated environments:
- **5-day onsite → 5-day onsite at hospital** (no Lombok beaches — we come to your CMIO conference room)
- **Founder + 5-person team → CMIO + CIO + CISO + Director of Revenue Cycle + 2-5 IT/data-science**
- **1 week onsite + 1 week extended → 1 week onsite + 11 weeks build + lock-in**
- **Build viral reels + sales dashboards → Build prior auth + claims denial + sepsis CDS + discharge + eligibility**
- **AIOS for entrepreneurs → Hospital AIOS pre-loaded with HIPAA + FHIR + EHR-integration context**

### What you get from the lineage

- **Battle-tested methodology**: refined across Fortune 500s + sports teams + lifestyle businesses
- **Hospital-specific customization**: 6 workflow templates designed for the most common hospital pain points
- **Compliance built in**: BAA + confidential computing + audit ledger + verifiable credentials at every layer
- **Open-source IP**: Hospital AIOS template ships MIT-licensed by Day-365

### CTA at end of section

**"Read the methodology breakdown →"** link to `/methodology` (publishes `_liam-methodology-applied.md` excerpts)

---

## SECTION 8 — FAQ (8 questions, expandable)

### FAQ headline

**Frequently asked questions.**

### Q1 — How is this different from hiring a Big-4 consultancy?

**A**: Three ways:
1. **Faster**: 12 weeks vs 6-12 months
2. **Cheaper**: $75-150K vs $500K-$2M
3. **Hands-on**: working AI workflows live in your test environment by Week 3-4, vs strategy decks at Month 3-6

Plus we train your team to build more after we leave. McKinsey leaves you with a slideshow.

### Q2 — Why isn't this a SaaS platform?

**A**: Because hospital platform procurement takes 9-18 months — but hospital consulting procurement takes 30-60 days. We chose the faster path for Phase 1. The Hospital AIOS template + 6 workflow templates we ship are open-source and will be productized as a marketplace in Phase 2 (Day-365+).

If you'd prefer a SaaS subscription, that's our roadmap — for now, the services engagement is faster + cheaper + delivers a working program.

### Q3 — What if we only need 1 of the 6 workflows?

**A**: Then the AI Discovery Sprint ($25-50K, 1 week) is enough for you. We'll scope a single-workflow engagement and you save the Makeover budget. Most hospitals end up wanting 3-5 workflows because the AI rails infrastructure (data centralization + BAA + confidential computing) is the load-bearing investment.

### Q4 — Can our team really learn Claude Code in 1 week?

**A**: Yes, but not "expert" level — "self-sufficient" level. The training wheels stay on through Week 12 (Phase 5 daily Slack support). By Week 13, most hospital teams have built 5-10 additional workflows on their own. By Month 6, they're typically running 20+ workflows independently.

The Liam Molly track record: Tom Strickland built 6 systems in his first week post-handoff, with no prior AI engineering experience. Hospital data-science teams typically learn faster.

### Q5 — What if we already have DAX / Abridge / Hippocratic?

**A**: Great — keep them. We don't replace them. DAX + Abridge own ambient documentation. Hippocratic owns voice triage. We build the workflows they don't do — prior auth, claims denial, clinical decision support, custom hospital-specific workflows. Plus we ship the cryptographic audit substrate they don't have.

### Q6 — Does OpenX Health see our PHI?

**A**: Only if you choose. With self-hosted inference configured (Phase 2 setup), your PHI never leaves your VPC. OpenX servers see only metadata (audit log entries, attestation hashes). For hospitals that prefer simplicity, we offer OpenX-hosted inference under BAA terms with confidential computing enclaves.

### Q7 — What about Epic App Orchard certification?

**A**: Day-180+ goal. Our SMART on FHIR integration works against Epic's open spec from Day-1; full App Orchard certification is a 6-month process we begin after our first 1-2 hospital Makeovers complete (case studies make certification easier).

### Q8 — What happens after the 12-week Makeover?

**A**: You choose:
1. **Continue with AI Operating Partner retainer** ($10-25K/month) — we stay embedded as your ongoing AI program partner
2. **Self-manage** — your team takes over; we're available for ad-hoc support at $200-300/hr
3. **Walk away** — your workflows + AIOS + trained team are yours; OpenX Health has no ongoing claim

No long-term contracts. No per-seat lock-in.

---

## SECTION 9 — CTA

### Section headline

**Ready to start your hospital's AI Makeover?**

### 2 CTA forms (side by side)

#### Form 1 — "Book a Discovery Sprint" (left, primary)

- Name *
- Title *
- Hospital name *
- Hospital size (dropdown)
- Email *
- LinkedIn (optional)
- Top 3 workflows you want help with (checkboxes — 6 options)
- Preferred Discovery Sprint dates (text)
- [Book Discovery Sprint →] button

Routes to scheduling embed (Cal.com) with $25-50K pricing transparency upfront.

#### Form 2 — "Apply for the AI Makeover pilot" (right)

- Name *
- Title *
- Hospital name *
- Hospital size *
- EHR (dropdown: Epic / Cerner / Athena / Allscripts / Other)
- Existing AI vendors (multi-select: DAX / Abridge / Suki / Hippocratic / Microsoft / None / Other)
- Annual budget for AI initiatives (dropdown: <$100K / $100-500K / $500K-$2M / $2M+)
- Pilot interest (text area)
- [Apply for Makeover →] button

Submits to OpenX Health pilot queue (manually reviewed within 48h).

### Bottom CTA

> **Want to see the methodology in action?**
> *Watch Liam Molly's original "AI Makeover" video — the 5-phase playbook we adapted for hospitals.*
>
> **[Watch on YouTube →]** link to `https://www.youtube.com/watch?v=lLrKuF0YDyw`

---

## FOOTER

### Left column

- About OpenX Health
- The Methodology (lineage from Liam Molly)
- Blog / Substack
- Case Studies (Day-90+ onwards)
- Careers
- Contact

### Middle column — Compliance

- HIPAA brief (PDF)
- BAA template (PDF, redline-friendly)
- GDPR Article 9 brief (PDF)
- SOC 2 roadmap
- Privacy policy
- Terms of service
- Security disclosures

### Right column — For your team

- Hospital AIOS template (GitHub, MIT, by Day-365)
- 6 workflow templates (open-source, by Day-365)
- SMART on FHIR integration guide (PDF)
- Substack: AI Makeover for Hospitals series

### Bottom bar

- © 2026 OpenX Health
- HIPAA Compliant · GDPR · SOC 2 (in progress) · Methodology licensed from + co-developed with Liam Molly's AI Makeover playbook

---

## 8 SEO target keywords (v3 services)

1. **Hospital AI workflow consulting** (Sections 1, 4)
2. **AI Makeover hospitals HIPAA** (Sections 1, 2, 7)
3. **Prior authorization AI automation consultancy** (Section 3)
4. **Clinical decision support implementation services** (Section 3)
5. **Hospital AI program development** (Sections 1, 2)
6. **SMART on FHIR AI workflow integration** (Section 3, 5)
7. **HIPAA-compliant AI deployment hospital** (Section 5)
8. **Confidential computing healthcare AI services** (Section 5)

## Technical implementation notes

Same Next.js 14 + Tailwind + React Hook Form + Cal.com + PostHog + Vercel stack as v1/v2.

### File structure

```
packages/frontend/src/app/health/
├── page.tsx                          # Landing page (this spec — v3 services)
├── methodology/page.tsx               # /health/methodology — 5-phase deep dive
├── workflows/page.tsx                 # /health/workflows — 6 workflow templates
├── pricing/page.tsx                   # /health/pricing — 3 tier breakdown
├── case-studies/page.tsx              # /health/case-studies — Day-90+ onwards
├── discovery-sprint/page.tsx          # /health/discovery-sprint — booking flow
├── schedule/page.tsx                  # /health/schedule — Cal.com embed
└── components/
    ├── HealthHero.tsx                 # 5-phase animated diagram
    ├── MethodologyTimeline.tsx        # 5 phase cards vertical
    ├── WorkflowCard.tsx
    ├── ComparisonTable.tsx            # vs Big-4 vs DAX vs DIY
    ├── ComplianceTable.tsx
    ├── PricingTiers.tsx               # 3-tier breakdown (not calculator)
    ├── MethodologyLineage.tsx         # Liam Molly track record
    ├── FAQAccordion.tsx
    ├── DiscoverySprintForm.tsx
    └── MakeoverApplicationForm.tsx
```

### Analytics events (services-focused)

| Event | Trigger | Goal |
|---|---|---|
| `health.hero.viewed` | Section 1 in viewport | engagement floor |
| `health.methodology.expanded` | 5-phase card click | qualification |
| `health.workflow.expanded` | Workflow card click | qualification |
| `health.comparison.viewed` | Section 4 in viewport | competitive understanding |
| `health.pricing.viewed` | Section 6 in viewport | qualification |
| `health.methodology.video_clicked` | Liam Molly YouTube link click | credibility transfer |
| `health.discovery_sprint.form_submitted` | Discovery form submit | **Day-30 KPI conversion** |
| `health.makeover.form_submitted` | Makeover application submit | **Day-60+ KPI conversion** |

**Day-30 conversion target**: ≥ 1 Discovery Sprint form submission from a hospital CMIO email domain.

### Mobile-vs-desktop (unchanged from v1/v2)

- Mobile (≤ 640px): vertical stack
- Tablet (640-1024px): 2-3 column grids
- Desktop (≥ 1024px): full layout
- **Lighthouse 90+ on mobile and desktop** (Day-21 ship-gate criterion)

### Accessibility (WCAG 2.2 AA) — unchanged

### Performance budget — unchanged

### SEO meta tags

```html
<title>OpenX Health · AI workflow consultancy for hospitals · 12-week AI Makeover</title>
<meta name="description" content="We come onsite for 5 days, audit your hospital's tech stack, deliver an AI workflow roadmap, then ship 3-5 production clinical AI workflows in 12 weeks. Modeled after Liam Molly's AI Makeover methodology. BAA-eligible. $75-150K fixed-fee.">
<meta property="og:title" content="OpenX Health · AI Makeover for hospitals">
<meta property="og:image" content="/og-health-v3.png">
<meta property="og:type" content="website">
<meta property="og:url" content="https://openx.health/">
<meta name="twitter:card" content="summary_large_image">
```

### Day-21 launch checklist (v3 services)

- [ ] Domain `openx.health` registered (or `openx.dev/health` path used)
- [ ] DNS pointed to Vercel
- [ ] Landing page deployed; Lighthouse 90+ mobile + desktop
- [ ] 5-phase methodology page live (`/methodology`)
- [ ] 6 workflow detail pages live (`/workflows/*`)
- [ ] Pricing page live (`/pricing`)
- [ ] Discovery Sprint booking form working + email notifications + Cal.com integration
- [ ] Makeover application form working + email notifications
- [ ] PostHog + GA4 events firing
- [ ] All 8 FAQ items written and clear
- [ ] HIPAA brief + BAA template PDFs uploaded
- [ ] Liam Molly methodology YouTube link in Section 7 working
- [ ] Mobile testing on iOS Safari + Android Chrome
- [ ] Accessibility audit (axe-core CI test passing)
- [ ] Cross-link from OpenX main site (openx.dev) to OpenX Health

End.
