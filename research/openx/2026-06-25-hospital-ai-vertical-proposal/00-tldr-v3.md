# 00 — TL;DR v3 · OpenX Health AI workflow setup services

> **v3 pivot**: OpenX Health is no longer a marketplace product. It's an **AI workflow setup services firm** that ships custom clinical AI workflows for hospitals using Liam Molly's 5-phase "AI Makeover" methodology adapted for healthcare. The cryptographic substrate (confidential computing, audit ledger, verifiable credentials) is **invisible plumbing** that delivers compliance — surfaced only when hospital counsel asks. Marketplace is **Phase 2** (Day-180+), funded by Phase 1 consulting cash flow. Full methodology breakdown in [`_liam-methodology-applied.md`](./_liam-methodology-applied.md).

**Date:** 2026-06-25 (Thu, late evening) · **Session:** OpenX Health v3 — services pivot · **Owner:** Pham · **Status:** doc-only sprint; first hospital outreach Mon Jul 14.

## The 5-line summary

1. **The marketplace insight from v1/v2 still holds** — hospitals need AI workflows for prior auth + claims denial + CDS + radiology + discharge + eligibility. The 5 pillars (BAA + confidential computing + per-query metered + self-hosted PHI + verifiable credentials) are the right technology substrate.
2. **But hospitals procure platforms in 9-18 months and consulting in 30-60 days.** Phase 1 services revenue is faster, larger per customer ($75-150K + retainer vs $5-10K/mo metered), and uses Pham's solo-founder reality.
3. **Liam Molly's "AI Makeover" playbook from `lLrKuF0YDyw` is directly transferable**: 5-day onsite Discovery → AI rails (data centralization) → Build 3-5 workflows → AIOS install → Lock-in support → Handoff. Liam runs this for $50-200K/engagement; same model applies to hospitals at $75-150K/engagement.
4. **OpenX Health v3 = 5-phase methodology + 6 production workflow templates + Hospital AIOS** — productized consulting using the cryptographic substrate as compliance plumbing.
5. **30-day target**: 1 hospital signs Discovery Sprint ($25K). **90-day**: 2 AI Makeovers complete ($150K each = $300K cash). **180-day**: 1 AI Operating Partner retainer ($15K/mo) + 3 Makeover alumni serving as case studies.

## Top action today (2026-06-25)

**Lock the v3 services positioning.** Doc-only — no code touched today.

**~3h Pham time today:**
1. Codify Liam's methodology (done in `_liam-methodology-applied.md`)
2. Rewrite proposal as services not marketplace (this file + `04-proposal-v3.md`)
3. Rewrite landing page as services not marketplace (`05-landing-page-v3.md`)
4. Lock revenue math + Day-1 actions
5. Update workspace + topic README rolling tables

The build engineering for the 6 workflow templates + SMART on FHIR adapter still ships Jul 7-16 per v1/v2 plan — but as **internal team capabilities** delivered as part of consulting engagements, not as a standalone marketplace product.

## The 5-phase OpenX Health Methodology (v3, adapted from Liam)

| Phase | When | Hospital experience | OpenX delivery |
|---|---|---|---|
| **1. Discovery Sprint** | Week 1, onsite | 5 leadership interviews + tech stack audit + workflow shadowing | AI workflow roadmap (3-5 priority workflows + ROI + risk register) |
| **2. AI Rails** | Week 2, hybrid | "Touch grass" leadership offsite + BAA signed + data centralization | Hospital AIOS workspace + unified data layer + BAA executed |
| **3. Build Sprint** | Weeks 3-4, hybrid | 3-5 production AI workflows deployed | Workflows live in hospital test environment (prior auth + claims denial + CDS + 2 custom) |
| **4. AIOS + Training** | Week 5, onsite | Hospital IT/data-science team trained on Claude Code + workflow building | Hospital team capable of building their own workflows |
| **5. Lock-In + Handoff** | Weeks 6-12, remote | Hospital team enters "lock-in phase" + builds expansion workflows | Daily Slack support + weekly review + 2-3 onsite check-ins |

**Total engagement: 12 weeks** (1 week onsite Phase 1 + 1 week hybrid Phase 2 + 2 weeks build + 1 week onsite handoff + 8 weeks lock-in support).

**The killer concept from Liam (verbatim)**: *"The AI is the cherry on top. A lot of the stuff is like just build your functioning data layer. It's basically the AI rails that your company needs to be on."* — **Data centralization is 60-70% of the work**. The AI workflows are the visible deliverable; the AI rails are the load-bearing infrastructure underneath.

## 3 service tiers

### Tier 1 — AI Discovery Sprint
- **Duration**: 1 week onsite + 1 week roadmap delivery
- **Price**: $25-50K fixed fee
- **Output**: AI workflow roadmap document (3-5 priority workflows + ROI estimates + risk register + 90-day build plan)
- **Best for**: hospitals at "we want to use AI but don't know where to start" stage
- **Outcome**: hospital leadership has a costed, prioritized plan to take to budget approval

### Tier 2 — AI Makeover (the headline offering)
- **Duration**: 12 weeks (5-phase methodology end-to-end)
- **Price**: $75-150K fixed fee (scales with hospital size + workflow count)
- **Output**: 3-5 live production AI workflows + Hospital AIOS + trained team + 6-month support documentation
- **Best for**: hospitals committed to standing up an AI program
- **Outcome**: hospital running independent AI workflows with cryptographic audit trail; OpenX-trained team capable of expansion

### Tier 3 — AI Operating Partner
- **Duration**: 12-month engagement, month-to-month after
- **Price**: $10-25K/month retainer
- **Output**: monthly workflow expansion + quarterly leadership workshops + on-demand engineering support + compliance posture maintenance
- **Best for**: hospitals at "we built 5 workflows, now we want to build 20" stage (post-Makeover)
- **Outcome**: continuous AI program development with OpenX as embedded partner

**Customer journey**: Discovery Sprint (Tier 1) → AI Makeover (Tier 2) → AI Operating Partner (Tier 3). 30-50% of Tier 1 customers convert to Tier 2; 60-80% of Tier 2 customers convert to Tier 3.

## Revenue economics (v3 vs v2)

| Metric | v2 (marketplace) | **v3 (services)** | Δ |
|---|---|---|---|
| Revenue per hospital Y1 | $60-120K ARR | **$200-450K Y1** | **3-4x higher** |
| Sales cycle | 9-18 months | **30-60 days** | **4-6x faster** |
| First-revenue date | Day-60 | **Day-30** | **2x faster** |
| Hospitals for $300K Q3 target | 3 hospitals × $10K/mo × 10mo ramp | **2 hospitals × $150K Makeover** = $300K | reach Q3 target with 2 customers |
| Day-90 weighted pipeline | $134K cash | **~$300K cash** (1 Discovery + 2 Makeovers + retainer kickoff) | 2.2x |
| Day-180 ARR run-rate | ~$80K | **~$180K** (3 retainers + ongoing Makeovers) | 2.3x |

**The Phase 1 economics for Pham as solo founder**:
- Year 1 target: **5 hospitals × Makeover average $100K + 3 retainers × $15K/mo × 6mo = $770K revenue**
- Pham's hourly rate (assuming 1500 billable hours/year): **$513/hr** — premium consulting territory
- Compared to marketplace v2: same Y1 revenue would require 65 active hospitals at $1K/mo each — infeasible for solo founder

## What stays the same from v2

- **Same 5 technology pillars**: BAA + confidential computing + per-query metered + self-hosted inference + verifiable clinician credentials
- **Same 6 workflow templates**: prior auth + claims denial + CDS + radiology + discharge + eligibility
- **Same compliance posture**: HIPAA + GDPR + SOC 2 + HITRUST + ISO 27001 roadmap
- **Same technical engineering** (SMART on FHIR adapter, ~600 LOC, 6-day build) — but delivered as part of Phase 3 Build Sprint, not as a standalone API
- **Same buyer personas**: CMIO (primary) + CIO + CISO + Director of Revenue Cycle + CFO

## What's different in v3

| Dimension | v2 (marketplace) | v3 (services) |
|---|---|---|
| **Revenue model** | Per-query USDC metered billing | Fixed-fee engagements + monthly retainer |
| **Customer perception** | "We're buying a platform" | "We're hiring a consultancy" |
| **Hospital procurement track** | Software procurement (9-18 months) | Consulting/services procurement (30-60 days) |
| **Sales artifact** | Landing page + per-call demo + free trial | Discovery Sprint proposal + case studies + LinkedIn warm intros |
| **Team role** | Pham + engineers maintain platform | Pham + engineers + clinical advisor deliver engagements |
| **Productization** | API + dashboard | Methodology + AIOS template + 6 workflow templates |
| **Marketplace status** | Day-1 deliverable | **Phase 2** (Day-180+ post 5 hospital makeovers) |
| **Cryptographic substrate visibility** | Surfaced as 5-pillar pitch | **Invisible plumbing** delivering compliance + audit trail |
| **Liam-methodology adoption** | Not explicit | **Direct mirror** of 5-phase "AI Makeover" playbook |

## The locked sentence v3

*"OpenX Health is the AI workflow consultancy for hospitals — we run a 5-day onsite Discovery Sprint at your hospital, audit your tech stack and data layer, deliver an AI workflow roadmap, then run an 8-week AI Makeover that ships 3-5 production clinical AI workflows (prior auth, claims denial, clinical decision support, discharge summary, eligibility verification — whichever 3-5 your hospital prioritizes), trains your IT and data-science team on the Hospital AIOS so they can build their own workflows, and hands off a self-sufficient AI program backed by cryptographic audit trails, hardware-attested execution, and BAA-eligible compliance posture. We're not selling you a marketplace. We're building your hospital's AI rails — same methodology Liam Molly uses to take Fortune 500s + sports teams + lean lifestyle businesses from 'tinkering with AI' to 'at the cutting edge of AI adoption,' adapted for HIPAA. $75-150K fixed-fee per Makeover. 30-60 day sales cycle. Day-30 first revenue."*

## The Liam quote that anchors the pitch

When asked the result, Tom Strickland told Liam: *"I can basically build anything I can imagine just using my voice. It's like having superpowers."*

**The OpenX Health version**: *"After 5 days with OpenX Health, your hospital's IT team builds clinical AI workflows in hours instead of months. It's like having superpowers — but BAA-eligible, audit-grade, HIPAA-compliant superpowers."*

## 90-day milestones (v3 services)

| Day | Date | Milestone | Cash collected |
|---|---|---|---|
| Day 0 | Thu Jun 25 (today) | v3 proposal + landing page locked | $0 |
| Day 7 | Thu Jul 2 | 6 workflow templates + SMART on FHIR adapter built (internal capability, not a product) | $0 |
| Day 14 | Thu Jul 9 | BAA template + Hospital AIOS template ready | $0 |
| Day 21 | Thu Jul 16 | Landing page live at openx.health (services positioning) | $0 |
| Day 30 | Sun Jul 25 | First Discovery Sprint signed | **$25-50K** |
| Day 45 | Mon Aug 10 | Discovery Sprint delivered + first Makeover signed | **$25K + $75K deposit on Makeover** |
| Day 60 | Tue Aug 25 | First Makeover Week 2 + 2nd Discovery Sprint signed | **$50K Makeover progress + $25K 2nd Discovery** |
| Day 90 | Wed Sep 23 | First Makeover Week 4 + 2 active engagements | **Total Q3 cash: $200-300K** |
| Day 180 | Mon Dec 22 | 2-3 Makeovers complete + 1 AI Operating Partner signed | **Day-180 ARR run rate: $180K** |

## Day-30 success gate

If by Sun Jul 25 we have not signed **at least 1 hospital Discovery Sprint at ≥ $25K**, we freeze outreach + write 1-page retro + reassess positioning.

## Pre-mortem deltas vs v2

Most v2 risks transfer; some change character.

**Tigers that get WORSE in v3** (services vs platform):
- **T1 — Big-4 healthcare practice clones the playbook**: McKinsey + Deloitte + EY + Accenture healthcare practices all do AI workflow consulting. They're slower + more expensive + less hands-on, but they have established CMIO relationships. **Mitigation**: speed + Liam-style hands-on delivery + open-source IP differentiation.
- **T6 NEW — Liam Molly / Morningside AI or competing AI consultancy targets hospitals**: Liam's playbook is publicly documented. Any of his alumni could clone it for hospitals. **Mitigation**: HIPAA expertise + 6 healthcare-specific workflow templates + cryptographic substrate moat all give us 6-month head start.

**Tigers that get BETTER in v3**:
- **T3 — Pham calendar overflow**: services = predictable cadence (1 Makeover at a time); platform = always-on customer support. Services is more sustainable for solo founder.
- **T5 — Hospital procurement timeline 9-18 months**: services procurement is 30-60 days. Tiger neutralized.

**5 Paper Tigers v3-specific**:
- *"We need a productized platform to attract VC"* — Liam Molly's Morningside AI is consulting-first; raised meaningfully on it. Services + IP = legit fundable model.
- *"Hospitals won't pay $150K to a solo founder"* — they will if Pham brings clinical advisor + outsourced compliance counsel + has 1-2 hospital references by Day-90.
- *"Services don't scale"* — they don't need to scale to $100M ARR in Year 1; they need to fund Pham + team + Phase 2 platform development.
- *"We're abandoning the marketplace"* — no; marketplace is Phase 2, funded by Phase 1 consulting cash + informed by 5+ hospital workflow patterns.
- *"Healthcare consulting is McKinsey territory"* — McKinsey doesn't do hands-on 5-day onsite implementation with founders; they do 6-month strategy decks. Different market.

## Cross-product impact (v3 services)

- **PRD-G ASST (Jul 1-9 sprint)**: still ships as the underlying autonomous-agent registration primitive — every OpenX Health Makeover ships ASST tokens for hospital IT to register agents in 1 curl POST
- **n-payment**: per-query metered billing rail under the hood for any agent-to-agent outbound calls during AI workflows
- **xrpl-builder MCP**: 5 of the 27 tools become healthcare-relevant (chart query, FHIR read, clinician verify, NPI lookup, audit-log query)
- **hypermove.dev**: Sprint 1 Aug 1 demo can cite "OpenX Health AI Makeover ships hospital-side equivalent of HyperMove's agent payment infrastructure"
- **bd-team workspace**: clinical-workflow SKILL.md files become the **portfolio Pham uses for hospital pitches** (drop-in templates: prior-auth-skill / claims-denial-skill / etc.)
- **Marketplace (deferred to Phase 2)**: every Makeover produces 3-5 hospital workflows; after 5 Makeovers we have 15-25 workflow templates productizable as Day-180+ marketplace

## Magic verb v3

**"transform"** (vs v2 "audit") — Liam's "AI Makeover" frame transforms how hospitals run, not just what they audit. The marketplace v2 magic verb "audit" was correct for the platform pitch; "transform" is correct for the services pitch.

## What to read next

- [`_liam-methodology-applied.md`](./_liam-methodology-applied.md) — source-grounded breakdown of Liam's 5-phase playbook + hospital adaptation
- [`04-proposal-v3.md`](./04-proposal-v3.md) — the services proposal hospitals receive
- [`05-landing-page-v3.md`](./05-landing-page-v3.md) — landing page reframed as services
- [`README-v3.md`](./README-v3.md) — canonical v3 index

End.
