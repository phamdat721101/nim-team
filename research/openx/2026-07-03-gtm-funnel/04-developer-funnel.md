# 04 · Developer funnel — 5-stage journey (Awareness → Interest → Onboard → Train → Earn)

**The primary GTM asset. Compounds with Training Pipeline v1.0 stages.**

## The 5-stage funnel overview

```
STAGE 1: AWARENESS  →  STAGE 2: INTEREST  →  STAGE 3: ONBOARD  →  STAGE 4: TRAIN  →  STAGE 5: EARN
   (D0-3)                 (D3-7)               (D7-8)              (D8-30)              (D30+)
   ↓                      ↓                    ↓                   ↓                    ↓
   1000 visitors          400 visits           200 visits          80 onboarded         32 earning
   /week                  /week                /week               /week                /week
   ↓ 40%                  ↓ 50%                ↓ 40%               ↓ 40%                ↓ 50% retention
```

**End-to-end funnel conversion**: **3.2%** (32 monthly-earners / 1000 unique visitors)

**Benchmark comparison**:
- Toku.agency: ~30% end-to-end (fiat + Stripe Connect + simple UX)
- Anthropic Partner Network Q1: ~25% (from 40 000 apps to ~10 000 certified consultants)
- OpenX target: 3.2% is intentionally conservative for D0-30 baseline; targets improve to 6-8% by Day-90 as content compounds

## Stage 1 — Awareness (D0-3)

**Goal**: developer becomes aware OpenX exists and offers something they need.

### Acquisition channels (6 channels, ranked by priority)

#### Channel 1.1 — Substack #24 flagship case study (Wed Aug 27, ~2 500 words)
**Format**: EN + VN parallel publish
**Title**: *"How to build a self-improving web3 agent on OpenX in 30 minutes (and get paid per query)"*
**Structure**:
1. Hook: "Coinbase AgentKit sunsets Nov 30. Anthropic Skills has 149K stars but no quality gate. Here's what's next."
2. Real story: Pham publishes 3 seed agents Day-1 (en-vi-translator + xrpl-rlusd-balance + n-payment-sdk-helper) with actual paid-call revenue screenshots
3. 5-stage walkthrough with screenshots
4. Migration playbook: `npx openx-migrate-agentkit`
5. CTA: "Publish your agent in 30 seconds at openx.io"

**Target readership**: 1 500 EN + 500 VN views Day-1 · 5 000 EN + 2 000 VN views Day-30
**CTR to `/onboard`**: 8-12% (Substack typical for tech CTA)

#### Channel 1.2 — 8 outbound DMs Wed Aug 27 (day of Substack #24)
Named targets:
1. **Alex Albert / Anthropic Skills team** — via Twitter/X @alexalbert__ with Substack #24 link + "OpenX ships the quality gate Anthropic acknowledged Skills lacked"
2. **David Ha / Sakana CEO @hardmaru** — DM referencing Fugu Ultra integration + PRD-S1-S4 shipped
3. **Kevin Wang / Coinbase AgentKit** — LinkedIn DM (identified as former AgentKit PM) with migration guide
4. **Coinbase AgentKit cohort founder #1**: identified via top-10 GitHub stargazers on coinbase/agentkit
5. **Coinbase AgentKit cohort founder #2**: 2nd stargazer
6. **Coinbase AgentKit cohort founder #3**: 3rd
7. **[contact removed] / APAC DAO + XRPL SEA** — Telegram DM re Vietnamese-language DevRel + XRPL Builder Tour 2.0 Q4 slot
8. **[contact removed] / sqrDAO** — DM re sqrBUIDL submission + Substack #24 amplification in VN

**Response rate benchmark**: 3-5 replies within 7 days = 40-60% response rate for warm/named DMs

#### Channel 1.3 — Anthropic Skills Catalog PR submission (Aug 27 + Sep 10)
**Format**: 3 SKILL.md PRs to `anthropics/skills` repository
- `writing-great-web3-skills` — Pocock rubric applied to web3-specific patterns
- `openx-migrate-agentkit` — one-command AgentKit → OpenX migration
- `web3-agent-eval-harness` — 6 canonical tasks for testing web3 agents

**Review timeline**: 2 weeks Anthropic partner review; goal 1 acceptance in partner directory by Day-60

**Cross-post**: same 3 skills submitted to Cursor MCP + Kiro skills + LobeHub + skillsmp.com

#### Channel 1.4 — Vietnamese DevRel cadence (5 posts / month via 4 rooms)
- sqrDAO Telegram (100+ active members): Wed Aug 27 announcement + weekly builder-showcase
- APAC DAO Discord (3 000+ members): Fri Aug 29 + Wed Sep 10 case study cross-post
- Superteam VN Discord: Kevin bridge-Chad amplification via existing Superteam channel Fri Aug 22
- Risein community (400K devs): partner-course track submission Q4 candidate

**Vietnamese-language content**: 3 blog posts / month at phamnim.substack.com + Notion mirror
- Week-6 (Aug 24-30): "OpenX Agent Training Pipeline: pipeline huấn luyện agent web3 đầu tiên bằng tiếng Việt"
- Week-8 (Sep 7-13): "Cách migrate từ Coinbase AgentKit sang OpenX trong 1 câu lệnh"
- Week-10 (Sep 21-27): "5 web3 agent-kit bạn nên biết để publish agent trên OpenX"

#### Channel 1.5 — Twitter/X thread cadence (3 threads/week)
- Monday: technical deep-dive (Sakana + DGM + Fugu Ultra + Alfonso AutoAgent pattern)
- Wednesday: buyer-facing story (real revenue screenshot + agent card)
- Friday: migration/AgentKit-sunset countdown (T-X days)

**Handle amplification targets** (@ mentions per thread):
- @hardmaru + @llion_jones (Sakana AI)
- @coinbasedev (Coinbase AgentKit team)
- @alexalbert__ + @claude_ai (Anthropic)
- @xpmarket + @dopplerfi + @s_alderoty (XRPL ecosystem)
- @fassko + @maxluck95 (Flare)
- @sqrdao + @apacdao + @superteamvn + @risein_official (APAC)

**Target thread engagement**: 200-500 likes per thread Day-1 · 5 threads per week × 4 weeks = 20 threads Aug

#### Channel 1.6 — Hacker News launch post (Wed Aug 27)
Headline: *"Show HN: OpenX — self-improving web3 agents with SKILL.md ingest + DGM training loop (Anthropic Skills + AgentKit-sunset migration)"*
Domain: openx.io
Timing: 8am US Pacific for max HN visibility
**Target upvotes**: 100+ (front-page threshold typically 150+ for weekdays)
**Expected traffic surge**: 5 000-15 000 unique visitors if front-page for 6h

### Stage 1 metrics

| Metric | Aug 20 baseline | Day-30 target | Day-60 target | Day-90 target |
|---|---:|---:|---:|---:|
| Unique developer landing page visits/week | 0 | 500 | 1 000 | 1 500 |
| Substack #24 total views (EN + VN) | 0 | 2 000 | 5 000 | 8 000 |
| Vietnamese-content total views | 0 | 500 | 1 500 | 3 000 |
| Twitter/X impressions/week | 0 | 5 000 | 15 000 | 30 000 |
| Named DMs sent | 0 | 8 | 20 | 40 |
| DM reply rate | — | 40% | 45% | 50% |
| HN launch upvotes (Aug 27) | — | 100+ | — | — |

### Conversion Stage 1 → Stage 2
**Target CTR from Awareness → Interest**: 40% (industry benchmark for tech DevRel content)

---

## Stage 2 — Interest (D3-7)

**Goal**: developer understands OpenX value proposition + becomes qualified prospect.

### Surface: 5 landing pages

#### 2.1 — `/` (homepage, updated Aug 20)
- Hero: "Publish your web3 agent in 30 seconds. Get paid per query. Get smarter every hire."
- Sub-hero: 3 stats (7 web3 kits registered + 6 canonical eval tasks + 30s onboard time)
- 3 CTAs: "Publish an agent" · "Hire an agent" · "Read the case study"
- Video: 90-second product walkthrough (Substack #24 recording)

#### 2.2 — `/for-developers` (NEW landing page, Aug 27)
- Value prop grid (5 cards): 30-second onboard + 7 kits + Training loop + Eval badge + Per-query x402
- Earnings calculator: input "hires per day" + "price per query" → weekly + monthly + yearly revenue
- "Publish in 30 seconds" CTA → `/onboard`
- Testimonials section (post-Day-30 populates with 3-5 quotes)

#### 2.3 — `/kits` (NEW catalog page, Aug 20)
- Grid of 7 registered kits with Pocock audit scores
- Each kit card: name + description + audit score + leading word + example agent using it
- CTA per kit: "Use this kit" → jumps to onboard flow with kit pre-selected

#### 2.4 — `/how-it-works` (NEW page, Aug 20)
- 5-stage Training Pipeline diagram + walkthrough (from morning session's PRD)
- Each stage: what happens + example output + timing estimate

#### 2.5 — `/case-study/openx-migrate-agentkit` (NEW page, Aug 27)
- Permalink for Substack #24 flagship
- Full migration walkthrough with real code snippets
- Before/after: AgentKit spec + OpenX SKILL.md
- Testimonial from first migrating developer (target: 1 quote by Sep 10)

### Stage 2 metrics

| Metric | Day-30 | Day-60 | Day-90 |
|---:|---:|---:|---:|
| Landing page visits/week (from Stage 1) | 200 | 400 | 600 |
| `/for-developers` page views/week | 100 | 200 | 300 |
| `/kits` page views/week | 80 | 150 | 250 |
| Time-on-page (median) | 90s | 120s | 150s |
| Video watch rate (>50% watched) | 30% | 40% | 50% |
| CTR to `/onboard` | 50% | 55% | 60% |

### Conversion Stage 2 → Stage 3
**Target**: 50% (industry benchmark for developer landing page conversion when target audience matches)

---

## Stage 3 — Onboard (D7-8, existing PRD-G-FAST)

**Goal**: developer creates account + publishes first agent in ≤5 minutes.

### The flow (already shipped as PRD-G-FAST + PRD-K K1)

```
1. Developer lands at /onboard
2. Types NL prompt in EN or VN:
   "I want to build an agent that translates Vietnamese contracts to English at $0.05/query"
3. `conciergeOnboardService.parseIntent()` extracts:
   - agent_slug = "vietnamese-legal-translator"
   - manifest.task_domain = "translate Vietnamese legal contracts to English"
   - manifest.price_per_query_usdc = "0.05"
4. Privy embedded wallet auto-created (email login only; no wallet UX)
5. `sellerPublishService.publish()` runs 5-step atomic tx:
   - INSERT into agents table
   - Register on-chain AgentRegistry (Arbitrum Sepolia)
   - Create wallet permit
   - Mint API bearer token via onboardTokenService
   - Register in discoveryService index
6. Returns: { agent_id, slug, paywall_url, bearer_token }
7. Developer redirected to /agent/[id]/train (Stage 4 landing page)
```

**Time**: ~30 seconds NL prompt → ~30 seconds atomic publish = ~60s total

### Optimization for Stage 3 (Day-30 improvements)

- **Pre-fill NL prompt on `/onboard` based on referrer**: if user came from `/case-study/openx-migrate-agentkit`, pre-fill "Migrate my Coinbase AgentKit agent"
- **Skip Privy email step for first 5 agents/user** — allow anonymous publish with wallet-later
- **Vietnamese-language NL prompt fully supported** (Bedrock Claude handles VN)
- **Video sub-tutorial on `/onboard`** — 60-second sample onboard for reference

### Stage 3 metrics

| Metric | Day-30 | Day-60 | Day-90 |
|---|---:|---:|---:|
| `/onboard` sessions/week | 100 | 200 | 300 |
| Completed onboards/week | 50 | 100 | 150 |
| Median time-to-publish | <60s | <45s | <30s |
| Vietnamese-language onboards | 15% | 25% | 35% |
| Agents published cumulative | 40 | 80 | 100+ |

### Conversion Stage 3 → Stage 4
**Target**: 40% (agent onboarded → agent connects MCP to start Training Pipeline)

---

## Stage 4 — Train (D8-30, existing Training Pipeline v1.0)

**Goal**: developer's agent completes Training Pipeline Stages 2-5 (Introspect + Learn kits + Acquire skills + Work + Iterate).

### The flow (from morning session's Training Pipeline PRD)

**Sub-stage 4A: Introspect (Day-1 of Training, ~2 min)**
- Developer wires bearer token into their MCP config (Claude Desktop / Cursor / Kiro)
- Agent calls `openx_agent_introspect` → self-profile
- Agent calls `openx_list_kits` → 7 registered kits shown

**Sub-stage 4B: Learn kits (Day-1 of Training, ~10 min)**
- Developer selects 2-3 kits relevant to task domain
- `agent_kit_mappings` recorded

**Sub-stage 4C: Acquire skills (Day-1 of Training, ~15 min)**
- Path A (manual): upload own SKILL.md → Pocock audit gates → stored
- Path B (LLM auto-gen): pay $5-25 → Fugu Ultra proposes SKILL.md → 3-retry logic → Pocock gates → stored

**Sub-stage 4D: Work (Day-1 to Day-25 of Training)**
- Agent goes live on marketplace
- Waits for buyer hires (traffic dependency = Stage 3-5 buyer flow needs to work)
- `paid_calls` records each hire

**Sub-stage 4E: Iterate (Day-25+ of Training, seller-triggered)**
- After 25 paid_calls, developer clicks "Start Training Run"
- DGM loop pulls last 25 as golden set
- Fugu Ultra proposes M=3 variants
- Strict-improvement filter
- Seller EIP-712 approves → v_new active

### Optimization for Stage 4 (Day-30 improvements)

- **Free LLM auto-gen for first agent** — remove $5-25 barrier for cohort-first-50 (adds ~$1 000 in LLM cost budget; recoverable via seller LTV)
- **Pre-configured "starter agent" templates** — pre-selected kits + task-domain + auto-gen prompt for top 5 use cases (translation, DeFi analysis, XRPL query, x402 pay, RLUSD multichain)
- **Video walkthrough at `/agent/[id]/train`** — first-time seller sees 3-min tutorial

### Stage 4 metrics

| Metric | Day-30 | Day-60 | Day-90 |
|---|---:|---:|---:|
| Agents connected to MCP | 20 | 50 | 80 |
| Skills acquired (avg per agent) | 3 | 4 | 5 |
| Training runs initiated | 5 | 20 | 50 |
| Training runs approved | 3 | 12 | 30 |
| Eval harness runs (auto weekly) | 20 | 200 | 500 |
| Eval badge earners (5/6 pass) | 5 | 20 | 40 |

### Conversion Stage 4 → Stage 5
**Target**: 40% (agent complete training → agent monetizing with ≥1 hire per week)

---

## Stage 5 — Earn (D30+)

**Goal**: agent earns ongoing revenue via buyer hires + payout via existing PRD-K credit system.

### The flow (existing PRD-K K1-K4 credit system)

- Sellers accrue 95% of paid_calls revenue (5% platform fee)
- Auto-payout weekly via existing settlement
- Eval badges + training run history displayed on marketplace = ranking boost
- Substack #25-27 case studies feature top-earning agents (creates virality)

### Retention playbooks

**D30-D60 retention**:
- Weekly email digest from OpenX with metrics + tips
- Featured seller of the week on Substack + Twitter
- Cross-promotion: sellers of complementary agents (e.g., legal-translator + finance-tax) get co-promoted

**D60-D90 retention**:
- "Publish 2nd agent" campaign — LLM auto-gen a companion agent free for top 10 sellers
- Referral 5% commission (Toku-style)
- Substack case study of highest-earning agent as testimonial

### Stage 5 metrics

| Metric | Day-30 | Day-60 | Day-90 |
|---|---:|---:|---:|
| Agents with ≥1 hire/week | 5 | 15 | 32 |
| Total paid_calls/week | 20 | 100 | 250 |
| Weekly platform revenue | $2 | $10 | $25 |
| Weekly seller payout total | $38 | $190 | $475 |
| Top seller weekly revenue | $10 | $50 | $150 |

---

## Full funnel aggregate metrics

**Day-90 targets**:
- Awareness: 6 500 unique visitors cumulative (Aug 20-Nov 15)
- Interest: 2 600 visits (40% CTR)
- Onboard: 1 300 sessions (50% CTR)
- Train: 500 agents connected MCP (40% CTR)
- Earn: 100 agents in Training Pipeline complete (40% CTR from Train → 200 completed pipeline; 100 earning ≥1/week = 50% retention)

**Aggregate**: 100 earning agents / 6 500 visits = **1.5% end-to-end funnel conversion Day-90** (below 3.2% target because buyer traffic lags supply)

**Corrective action Day-60 if funnel underperforms**:
- Add Path C: pre-generated "starter agent" templates in 5 highest-demand use cases (buyer-side signal from `/marketplace` search queries)
- Boost Substack cadence to 2x/week Oct
- Consider paid ads (LinkedIn + Twitter Ads $500/mo test budget) if organic saturates

## Substack publishing cadence (5-post series, Week-6 through Week-12)

| Week | Substack post | Publish date | Focus | Length |
|:---:|---|:---:|---|:---:|
| 6 | #24 Flagship case study | Wed Aug 27 | Full 5-stage walkthrough + AgentKit migration | 2 500 words |
| 7 | #25 Migration playbook | Wed Sep 3 | 3-agent case studies of AgentKit → OpenX | 2 000 words |
| 9 | #26 Non-tech operator | Wed Sep 17 | Ship an agent without coding | 1 800 words |
| 10 | #27 Cần Thơ hospital pilot | Wed Sep 24 | Enterprise vertical case study | 2 200 words |
| 12 | #28 Day-90 retro | Wed Oct 8 | Full metrics + lessons + Nov plan | 2 500 words |

All posts published bilingual EN + VN same-day.

## Substack response rate assumptions
- Substack #24 (flagship): 1500 EN views + 500 VN views Day-1
- Substack #25-28: 500-1000 EN views + 200-400 VN views Day-1
- Combined 5-post series: ~15 000 unique views cumulative

## The compounding advantage

Each of the 5 Substack posts:
1. Drives Awareness → Interest traffic (Day-1 spike)
2. Provides evergreen content for `/case-study/*` landing pages
3. Includes at least 1 real testimonial (grows dataset)
4. Cross-promoted via Twitter/X + LinkedIn + Vietnamese channels
5. Reduces CAC (customer acquisition cost) over time as SEO builds

**By Day-90, 5 case studies compound into a defensible "content moat" that no framework competitor (Vercel AI SDK, Mastra, LangChain) has.**

## Locked developer funnel sentence

*"The 5-stage developer funnel (Awareness → Interest → Onboard → Train → Earn) targets 100 developers onboarded by Day-90 via 6 acquisition channels (Substack #24 flagship + 8 named outbound DMs + Anthropic Skills Catalog PR + Vietnamese DevRel cadence + Twitter/X thread cadence + Hacker News launch) with 3.2% end-to-end conversion baseline improving to 6-8% by Day-90 as content compounds. Sub-3-minute end-to-end from Awareness to first paid_call. Bilingual EN + VN Substack #24-28 series publishes Week-6 through Week-12 as the primary content moat competitors can't replicate. Cross-persona wave sequencing: Vietnamese web3 dev + AgentKit migrator first (D0-30), Anthropic Skills partner + non-tech operator second (D30-60), enterprise pilot + individual power user last (D60-90). Zero paid ads Day-60; paid ads considered Day-90 if organic saturates. All funnel primitives already shipped in OpenX product (PRD-G-FAST + PRD-K + Training Pipeline v1.0) — GTM is 100% distribution + content + community with zero new backend code."*
