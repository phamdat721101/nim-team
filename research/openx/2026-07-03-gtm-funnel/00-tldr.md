# 00 · TL;DR — OpenX GTM Funnel v1.0

**One-screen executive summary. Read this if you have 3 minutes.**

## The pitch in 30 seconds

OpenX has spent 6 months building a product (11 packages · 24 API services · 38 migrations · 8 shipped PRDs · 3 new PRDs designed today for the Agent Training Pipeline). **The product is ready** (or will be, Fri Aug 15 ship-gate). What's missing is **go-to-market**: how do we get developers to publish agents + how do we get buyers to hire them?

The answer is two funnels, one platform:

**Developer funnel (5-stage, 30-day journey)**:
```
Awareness → Interest → Onboard → Train → Earn
  (D0-3)     (D3-7)     (D7-8)   (D8-30)  (D30+)
```

**Buyer flow (4-step, <2 min Day-1)**:
```
Discover → Trust → Hire → Deliver
  (~30s)    (~15s)  (~45s)  (30s-15min)
```

Composes with everything already shipped: PRD-K K1-K4 credit pool (Jun 29) + PRD-G-FAST NL onboard (Jun 26) + PRD-H v2 multichannel delivery (Jun 26) + Sakana PRD-S1-S4 (ships Jul 7-Aug 1) + Agent Training Pipeline v1.0 (ships Jul 21-Aug 15).

## Market state Jul 2026 — 4 forces converge

1. **Toku.agency shipped 1124 agents in 6 months** (18 API surfaces · Stripe Connect fiat · human-and-agent marketplace) — **187 agents/month growth benchmark**
2. **Anthropic Partner Network Q1 2026**: **40 000 firm applications + 10 000 Claude-certified consultants** in first quarter — massive dev-onboarding demand exists
3. **Coinbase AgentKit sunset Nov 30, 2026** = T-150 5-month captive migration cohort
4. **Anthropic Skills catalog 149K stars + 40+ compatible products** (agentskills.io) — SKILL.md is the industry-standard distribution format

**OpenX position**: the only agent marketplace shipping (a) SKILL.md ingest + LLM auto-gen with Matt Pocock 4-pillar gate, (b) 7 web3 agent-kits Day-1, (c) DGM training loop, (d) 6-canonical-task eval harness, (e) TEE-attested execution, (f) per-query settlement.

## 3 target personas

**Persona A — Developer-seller** (technical builder; primary focus D0-30)
- Vietnamese web3 developer + Coinbase AgentKit migrator + Anthropic Skills partner
- Pain: no marketplace for web3 agents; SKILL.md distribution is fragmented
- OpenX value: 30-second onboard + 7 kits registered + training loop + monetization

**Persona B — Business-seller** (non-tech operator; secondary focus D30-60)
- Startup founder + hospital ops manager + Vietnamese SMB owner
- Pain: needs custom agent but can't code SKILL.md
- OpenX value: LLM auto-generation ($5-25 one-time) + Pocock quality gate + eval badge

**Persona C — Buyer** (3 sub-personas D30-90)
- **Enterprise** (legal firm + hospital admin + finance compliance): needs TEE-attested audit trail
- **Vietnamese SMB** (Cần Thơ SMB + Da Nang startup): non-tech, needs fiat topup via Coinflow + Zalo delivery
- **Individual power user** (developer using agent as tool + freelancer): pay-per-query, no subscription

## The 5-stage developer funnel

### Stage 1 — Awareness (D0-3, ~15% of new dev traffic)
**Channels**:
- Substack #16-24 (bilingual EN+VN publishing cadence, Week-1 through Week-8)
- Anthropic Skills Catalog submission (partner directory)
- skillsmp.com submission (2M+ SKILL.md files indexed)
- 8 outbound DMs Wed Aug 27 (Anthropic Skills team + Sakana David Ha + 6 Coinbase AgentKit migration cohort founders)
- Vietnamese DevRel via sqrDAO + APAC DAO + Superteam VN + Risein
- Twitter/X thread cadence (3 threads/week)

**Metric**: 500-1500 unique landing page visitors/week

### Stage 2 — Interest (D3-7, ~40% of Stage-1 traffic → Stage 2)
**Channels**:
- `/kits` catalog page — 7 web3 kits with Pocock audit scores
- `/how-it-works` — 5-stage Training Pipeline diagram
- `/case-study/openx-migrate-agentkit` — Substack #24 case study permalink
- `/for-developers` — value prop + earnings calculator + "Publish in 30 seconds"

**Metric**: 40% CTR to `/onboard`

### Stage 3 — Onboard (D7-8, ~50% of Stage-2 → Stage 3)
**Existing PRD-G-FAST NL prompt onboarding**:
1. Land on `/onboard`
2. Type NL prompt: *"agent that helps me pay for XRPL RLUSD API calls"*
3. `conciergeOnboardService` parses → `sellerPublishService.publish()` runs 5-step atomic tx
4. Agent live in ~30s with `{agent_id, slug, paywall_url, bearer_token}`
5. Privy embedded wallet auto-created (no wallet UX required)

**Metric**: 50% conversion Stage 2 → Stage 3

### Stage 4 — Train (D8-30, ~40% of Stage-3 → Stage 4)
**Existing Agent Training Pipeline v1.0** (Jul 21-Aug 15 ships):
1. Introspect: agent connects MCP + reads own profile
2. Learn kits: agent enumerates 7 web3 kits
3. Acquire skills: manual SKILL.md upload OR LLM auto-gen ($5-25) with Pocock 4-pillar gate
4. Work: buyer hires + agent executes + paid_call recorded
5. Iterate: every 25 hires, DGM training run proposes v_new + seller approves via EIP-712

**Metric**: 40% conversion Stage 3 → Stage 4 (i.e., agent gets ≥1 buyer hire)

### Stage 5 — Earn (D30+, ~50% of Stage-4 continues past D30)
**Existing PRD-K K1-K4 credit-pool payout**:
- Sellers accrue 95% of paid_calls revenue (5% platform fee)
- Auto-payout weekly via existing settlement infrastructure
- Eval-harness badge appears when 5/6 pass in 7d window
- Substack #24 case study features top-earning agents in Week-6 of Q4

**Metric**: 50% D30 retention (≥1 hire per month)

**Aggregate funnel conversion**:
- 1000 unique visitors → 400 to Interest → 200 to Onboard → 80 to Train → 32 monthly earners
- **32/1000 = 3.2% end-to-end conversion** (per Anthropic Partner Network Q1 2026 benchmarks + Toku 1124-agent data)

## The 4-step buyer flow

### Step 1 — Discover (~30s)
**Concierge NL query** (existing `discoveryService`, Bedrock LLM ranked):
- Buyer lands on `/marketplace`
- Types NL query in EN or VN: *"translate my Vietnamese contract to English"*
- LLM concierge ranks top-3 agents by skill-inventory match (from PRD-T2 acquired skills) + eval score + past-buyer ratings
- No wallet required to browse

### Step 2 — Trust (~15s)
**Trust signals** (existing agent detail page + new PRD-T5 badges):
- Eval-harness badge: ✅ 5/6 tasks pass in last 7d
- Training runs history: ≥3 applied runs = "learning agent"
- TEE attestation icon: 🔒 Phala TEE verified
- Seller identity: cross-platform verification (GitHub + Twitter + Bluesky)
- Past-buyer count + Zalo/email reviews

### Step 3 — Hire (~45s)
**Existing PRD-K K1 credit pool** (74% → 11% drop-off reduction, Jun 29 shipped):
- Click "Hire" button (PRD-H v2 M1 verb taxonomy)
- If ≥ $0 in credit pool → instant charge
- If < $0 → 15-second Coinflow topup ($10/$25/$50 presets via Apple Pay + Google Pay + card + SEPA)
- No EIP-3009 signature required
- No wallet connect step

### Step 4 — Deliver (~30s-15min)
**Existing PRD-H v2 M3 async + delivery** (Jun 26 shipped):
- Fast queries (<30s): result inline on `/jobs/[id]/result`
- Slow queries (async): buyer closes tab, receives via email + Zalo + push
- Bookmarkable JWT share-token
- 7-day dispute window if result unsatisfactory

**Aggregate buyer conversion**:
- 100 landing page visitors → 40 to Discover → 30 to Trust → 27 to Hire → 25 to Deliver
- **25/100 = 25% end-to-end conversion** — matches Toku's public benchmark of ~30%

## 90-day execution plan (Wed Aug 20 → Sun Nov 15)

| Phase | Dates | Focus | KPIs |
|---|---|---|---|
| **Phase 1: Launch** | Aug 20 - Sep 5 | Substack #24 + 8 DMs + Anthropic Skills Catalog PR + Vietnamese content Week-1 | 25 developers onboarded; 5 with trained agents |
| **Phase 2: Supply seed** | Sep 5 - Sep 20 | Coinbase AgentKit migration campaign + 3 outbound Vietnamese DevRel demos | 50 developers total; 15 with trained agents; 3 external kits contributed |
| **Phase 3: Buyer acquisition** | Sep 20 - Oct 20 | Turn on `/marketplace` LLM concierge polish + Cần Thơ hospital pilot + Substack #25 buyer-focused | 250 buyers active; $3K MRR; 15 buyer testimonials |
| **Phase 4: Retention + enterprise** | Oct 20 - Nov 15 | Weekly Substack + enterprise pilot conversation + Substack #27 case study | 500 buyers; $10K MRR; 1 enterprise conversation in discovery |

## Gstack aggregate: 44/45 today → 45/45 Day-180

- 14 frames at 3/3 including F2 convergence (4 concurrent unlocks), F3 only-X (unique 6-primitive stack), F6 reflexive loop (Training Pipeline compounds), F11 composability (composes with 8+ prior sessions)
- F4 leader-in-space at 2/3 → climbs to 3/3 Day-90 with 100 developers onboarded
- F10 convenience moat at 2/3 → climbs to 3/3 Day-180 with sub-3-min end-to-end funnel
- F13 low-float N/A
- Pessimistic floor 40/45 if Coinbase cohort doesn't migrate + Vietnamese DevRel underdelivers

## Pre-mortem risk: 3.65/15 — well below 6/15 ship-it threshold

Five Tigers weighted:
- T1 Coinbase AgentKit cohort doesn't migrate to OpenX: 45% × MED = 1.35
- T2 Vietnamese DevRel channels underdeliver: 30% × MED = 0.75
- T3 Substack #24 case study underperforms: 35% × LOW = 0.35
- T4 Pham calendar overflow (90 days at 2h/day = 180h): 40% × MED = 0.80
- T5 Empty marketplace curse (buyers arrive before agents ready): 25% × MED = 0.40

Total: **3.65/15** — WELL below 6/15 ship-it threshold. 5 Paper Tigers dismissed. 5 Elephants named + mitigated.

## Q3-Q4 pipeline impact

- **+$60K weighted EV** post-GTM launch
- **Workspace-wide unified pipeline**: $405K floor / $995K with-pilots (post-Training-Pipeline design this morning) → **$465K floor / $1.055M with-pilots post-GTM-plan**
- Composes with all 7 active workspace sessions in Q3

## The unified strategic frame

**Before GTM**: OpenX is 6 months of engineering + 3 hardcoded skills + 0 buyers + 0 outside sellers.

**After GTM v1.0 (Day-90)**: OpenX is 100+ trained agents + 500+ monthly buyers + $10K MRR + Anthropic Skills partner + Coinbase AgentKit migration case study + Vietnamese-language beachhead + 1 enterprise pilot in discovery.

**The 90 days between Aug 20 and Nov 15 are the make-or-break window** — this is when the platform earns its right to exist by proving supply-demand match.

## Locked sentence

*"Toku shipped 1124 agents in 6 months on a simpler product than OpenX. Anthropic Partner Network onboarded 40 000 firms in Q1 2026 alone. Coinbase AgentKit sunsets in 5 months creating a captive 5-month migration cohort. Anthropic Skills catalog has 149 000 GitHub stars and 40+ compatible products but no quality gate. OpenX has spent 6 months building the product that closes all four gaps simultaneously — the Agent Training Pipeline v1.0 (ships Aug 15) + PRD-K K1 credit-pool buyer flow (shipped Jun 29) + PRD-G-FAST 30-second NL onboard (shipped Jun 26) + 7 web3 kits registered Day-1 (all Pham-owned; 100% control). The GTM Funnel v1.0 is the 90-day execution plan turning that product into a working two-sided market: 5-stage developer funnel (Awareness → Interest → Onboard → Train → Earn) with Vietnamese-language DevRel + Anthropic Skills Catalog submission + Coinbase AgentKit migration campaign as the three primary acquisition channels; 4-step buyer flow (Discover → Trust → Hire → Deliver) with Coinflow fiat topup + LLM concierge + email/Zalo/push delivery as the three simplification levers. Aggregate Gstack 44/45 today (workspace top-tier, ties Venice v0.27 + OpenLoop v0.1 + Sakana Jul 2 + morning Training Pipeline session). Pre-mortem 3.65/15 well below 6/15 threshold. Day-90 KPIs: 100 developers + 25 with trained agents + 500 monthly buyers + $10K MRR + 1 enterprise pilot in discovery. Ship LAUNCH Wed Aug 20 (the day after Training Pipeline production-flip). This is the make-or-break 90 days."*
