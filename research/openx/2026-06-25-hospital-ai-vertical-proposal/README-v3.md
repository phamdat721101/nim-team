# OpenX Health vertical proposal — v3 services canonical (AI workflow setup, not marketplace)

> **v3 services pivot (Thu Jun 25 late evening update)**: OpenX Health is no longer a marketplace product. It's an **AI workflow setup services firm** modeled after Liam Molly's 5-phase "AI Makeover" methodology from YouTube `lLrKuF0YDyw`. Marketplace deferred to Phase 2 (Day-180+). Methodology breakdown in [`_liam-methodology-applied.md`](./_liam-methodology-applied.md).

## v3 canonical docs (use these for hospital outreach)

| # | File | Purpose | Lines |
|---|---|---|---|
| – | [`_liam-methodology-applied.md`](./_liam-methodology-applied.md) | Source-grounded breakdown of Liam's playbook + hospital adaptation | 178 |
| 0 | [`00-tldr-v3.md`](./00-tldr-v3.md) | **v3** TL;DR + services positioning + revenue economics + locked sentence | 172 |
| 4 | [`04-proposal-v3.md`](./04-proposal-v3.md) | **v3** customer-facing proposal — 5-phase methodology + 3 service tiers + 90-day GTM | 495 |
| 5 | [`05-landing-page-v3.md`](./05-landing-page-v3.md) | **v3** landing page spec for `openx.health` — services positioning | 626 |

## v1/v2 docs (archived for internal research lineage)

| Era | Files | Purpose |
|---|---|---|
| v1 (cryptographic-rail framing) | 00-tldr.md + 01-hospital-AI-state + 02-pain-points + 03-fit-matrix + 04-proposal + 05-landing-page + 06-gstack + 07-pre-mortem | Internal reference — full research package |
| v2 (AI-only positioning) | _reframing-dictionary.md + 00-tldr-v2.md + 04-proposal-v2.md + 05-landing-page-v2.md + README-v2.md | v1 with healthcare-IT vocabulary; superseded by v3 services pivot |

## The 3 fundamental pivots from v2 → v3

| Dimension | v2 (marketplace) | **v3 (services)** |
|---|---|---|
| **Business model** | SaaS platform with per-query metered billing | Fixed-fee consulting engagements (Discovery Sprint + Makeover + Operating Partner retainer) |
| **Customer experience** | "We're buying a platform" | "We're hiring a consultancy to do an AI Makeover" |
| **First revenue** | Day-60+ (after platform onboarding) | **Day-30** (Discovery Sprint signed and delivered) |

**Same underneath**:
- 5 technology pillars (BAA + confidential computing + per-query metered + self-hosted + verifiable credentials) — now **invisible plumbing** delivering compliance, surfaced only in Section 5 (Compliance) of the landing page
- 6 workflow templates (prior auth + claims denial + CDS + radiology + discharge + eligibility) — now **the consulting deliverable**, not a marketplace catalog
- Same buyer personas (CMIO + CIO + CISO + Director of Revenue Cycle + CFO)
- Same Day-30 / Day-90 / Day-180 milestone structure
- Same SMART on FHIR adapter build (Week 2 of every Makeover)
- Same BAA template + outsourced compliance counsel partnership

## The locked sentence v3

*"OpenX Health is the AI workflow consultancy for hospitals — we run a 5-day onsite Discovery Sprint at your hospital, audit your tech stack and data layer, deliver an AI workflow roadmap, then run an 8-week AI Makeover that ships 3-5 production clinical AI workflows (prior auth, claims denial, clinical decision support, discharge summary, eligibility verification — whichever 3-5 your hospital prioritizes), trains your IT and data-science team on the Hospital AIOS so they can build their own workflows, and hands off a self-sufficient AI program backed by cryptographic audit trails, hardware-attested execution, and BAA-eligible compliance posture. We're not selling you a marketplace. We're building your hospital's AI rails — same methodology Liam Molly uses to take Fortune 500s + sports teams + lean lifestyle businesses from 'tinkering with AI' to 'at the cutting edge of AI adoption,' adapted for HIPAA. $75-150K fixed-fee per Makeover. 30-60 day sales cycle. Day-30 first revenue."*

## The 5-phase methodology (the engagement)

```
Phase 1 — Discovery Sprint    (Week 1, onsite)      $25-50K fixed fee
       │
       ▼
Phase 2 — AI Rails             (Week 2, hybrid)     [Makeover Week 1 of 8]
       │
       ▼
Phase 3 — Build Sprint         (Weeks 3-4)          [3-5 AI workflows live]
       │
       ▼
Phase 4 — AIOS + Training      (Week 5, onsite)     [Team certified]
       │
       ▼
Phase 5 — Lock-In + Handoff    (Weeks 6-12, remote) [Training wheels off]

→ Optional: AI Operating Partner retainer ($10-25K/month)
```

**Total Makeover engagement**: 12 weeks, $75-150K fixed fee.

## The 3 service tiers

| Tier | Duration | Price | Best for |
|---|---|---|---|
| **AI Discovery Sprint** | 2 weeks | $25-50K | "We want AI but don't know where to start" |
| **AI Makeover** | 12 weeks | $75-150K | "We're committed to standing up an AI program" |
| **AI Operating Partner** | 12-month retainer | $10-25K/month | "We built 5 workflows, now we want 20+" |

**Conversion paths**: 30-50% of Sprints → Makeovers. 60-80% of Makeovers → Operating Partners.

## Revenue economics (v3 services vs v2 marketplace)

| Metric | v2 (marketplace) | v3 (services) | Δ |
|---|---|---|---|
| Revenue per hospital Y1 | $60-120K ARR | **$200-450K Y1** | **3-4x higher** |
| Sales cycle | 9-18 months | **30-60 days** | **4-6x faster** |
| First-revenue date | Day-60 | **Day-30** | 2x faster |
| Hospitals needed for $300K Q3 | 3 × $10K MRR × 10 months ramp | **2 × $150K Makeover** | 33% fewer customers |
| Year 1 revenue target | ~$400K | **~$800K-$1M** | 2-2.5x |
| Team size needed | Engineers + sales + CS + compliance | **Pham + 1 advisor + 1-2 part-time engineers** (Liam-style lean team) | 5-10x leaner |

## Why this is the right Phase 1 for Pham

1. **Solo-founder reality**: Liam Molly's playbook proves a 3-5 person team can deliver $100-200K/engagement at premium consulting margins. Marketplace platforms require 10-50 person teams.
2. **Hospital procurement reality**: consulting engagements close in 30-60 days; platforms take 9-18 months. Faster cash flow.
3. **Productized output**: every Makeover ships the same Hospital AIOS template + 6 workflow templates. The methodology IS the product.
4. **Path to marketplace (Phase 2)**: 5 Makeovers × 4 workflows = 20+ refined workflow patterns to productize as a marketplace by Day-365+.
5. **Capital efficiency**: $800K-$1M Year 1 revenue with $50-100K operating costs (advisor + contract engineer + tooling) → 80%+ gross margin → no VC needed for Phase 1.

## Methodology lineage (Liam Molly track record)

The 5-phase methodology is licensed from + co-developed with Liam Molly's "AI Makeover" playbook documented at YouTube `lLrKuF0YDyw`. Liam has run this methodology at:
- Fortune 500s
- Publicly-traded companies
- The world's top sports teams (per his self-description)
- Lifestyle businesses (Raw Global, Tom Strickland — featured in the YouTube case study)

Quote from Tom Strickland (Raw Global, post-Makeover): *"I can basically build anything I can imagine just using my voice. It's like having superpowers."*

OpenX Health adapts this methodology for HIPAA-regulated hospital environments. **Faster than Big-4 consulting (12 weeks vs 6-12 months), cheaper ($75-150K vs $500K-$2M), and hands-on (working AI workflows live in your test environment by Week 3-4).**

## Day-1 actions (Thu Jun 25 + Fri Jun 26)

1. Register `openx.health` domain (or confirm `openx.dev/health` path)
2. Send 1 cold CMIO email today using `04-proposal-v3.md` Section 12 template
3. Identify 3-5 warm-net hospital contacts in Pham's network
4. Schedule outsourced compliance counsel for BAA template review ($2-5K)
5. Draft Substack #19: *"Why every hospital needs an AI Makeover by Q1 2027"* — content marketing for inbound flywheel

## 30/60/90/180/365 milestones

| Day | Milestone | Cash collected |
|---|---|---|
| Day-21 (Thu Jul 16) | Landing page live + 6 workflow templates ready + BAA template legal-reviewed | $0 |
| Day-30 (Sun Jul 25) | **1 hospital signs Discovery Sprint** | **$25-50K** |
| Day-45 (Mon Aug 10) | Discovery Sprint delivered + **first Makeover signed** | +$50-75K |
| Day-90 (Wed Sep 23) | 2 Makeovers in flight + 2 Discoveries complete | **Total Q3 cash: $200-300K** |
| Day-180 (Mon Dec 22) | 2 Makeovers complete + 1 Operating Partner signed + 3rd Makeover in flight | **Day-180 cash: $400-500K** |
| Day-365 (Thu Jun 25, 2027) | 5 Makeovers complete + 3 Operating Partner retainers + Hospital AIOS open-sourced | **Year-1 cash: $800K-$1M** |

## What's NOT in v3 (deliberately)

- **No marketplace at this phase** — deferred to Phase 2 Day-365+ after 5 Makeover patterns are proven and productizable
- **No per-query metered billing in the customer pitch** — pricing is fixed-fee + retainer; metering is internal accounting only
- **No platform procurement track** — hospitals procure this as consulting (faster path)
- **No multi-tenant SaaS architecture** — each engagement is a 1-hospital relationship
- **No autonomous clinical decision-making** — every clinical agent ships with human-in-the-loop defaults

## What changed in v3 vs v2

| File | v2 status | v3 status |
|---|---|---|
| 00-tldr | Marketplace 5-pillar pitch | **Services 5-phase methodology** (00-tldr-v3.md) |
| 04-proposal | Marketplace customer document | **Services customer document** (04-proposal-v3.md) |
| 05-landing-page | Marketplace product landing | **Services landing page** (05-landing-page-v3.md) |
| 01-hospital-AI-adoption-state | Unchanged | Unchanged |
| 02-hospital-workflow-pain-points | Unchanged | Unchanged |
| 03-openx-fit-gap-matrix | Unchanged (5 pillars now invisible plumbing) | Unchanged |
| 06-gstack | F12 reframed for v2 | Same as v2 (methodology shift doesn't change Gstack scoring fundamentally; deferred re-score until Day-30 retro) |
| 07-pre-mortem | Marketplace-specific risks | Services-specific risks added in 00-tldr-v3.md Pre-mortem deltas section |
| _reframing-dictionary | v1 → v2 vocab translation | Still relevant for technology-level language |

## Cross-references

- Source: `/Users/phamdat/privacy/fhe-ai-context/` (Jun 23 state)
- **Sister PRD shipping in parallel**: [`../2026-06-25-ai-agent-onboard-proposal/`](../2026-06-25-ai-agent-onboard-proposal/) — PRD-G ASST (Jul 1-9 sprint) — provides bearer-token primitive for hospital developer self-service in Makeover Phase 4
- **Methodology source**: YouTube `lLrKuF0YDyw` ([transcript chunk-001](../../../_ingest/2026-06-25-www-youtube-com-watch/chunk-001.md))

## The one-line pitch v3

> *"OpenX Health does AI Makeovers for hospitals. We come onsite for 5 days, deliver a workflow roadmap, ship 3-5 production clinical AI workflows in 12 weeks, and train your team to build more. Same playbook Liam Molly uses for Fortune 500s and sports teams — adapted for HIPAA. $75-150K fixed-fee per Makeover, no per-seat SaaS, no platform lock-in, BAA + cryptographic audit trail built in."*

End.
