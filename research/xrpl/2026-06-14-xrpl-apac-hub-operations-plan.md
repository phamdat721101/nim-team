# XRPL APAC Builder Hub — Operations Plan (from scratch to functioning hub)

> **Date:** 2026-06-14 · **Scope:** how to actually run the XRPL APAC Builder Track day-to-day, week-to-week, month-to-month. **Not** a strategy doc — an *operations* doc. Companion to [`./2026-06-14-xrpl-apac-builder-community-proposal.md`](./2026-06-14-xrpl-apac-builder-community-proposal.md).
>
> **The 3-stage promise**: **Learn → Build → Deliver.** Builder enters knowing nothing about XRPL → leaves with a shipped, mainnet, DNA-aligned project + Wave 10 grant submission + ambassador track entry + Tenity Singapore reciprocal listing.

---

## 0. The hub identity (the brand we operate under)

| | |
|---|---|
| **Working name** | **XRPL Vietnam Builder Hub** (alt: "XRPL APAC Builders" if Vietnam-only feels limiting) |
| **Tagline** | *"Where Vietnamese builders ship real-world-finance projects on XRPL."* |
| **Domain** | `xrpl-vn.phamnim.dev` (or `xrplbuilders.vn`) — primary digital home |
| **Anchor space** | sqrDAO Da Nang Blockchain Hub (partnership) + APAC DAO meetup space HCMC (rotating) |
| **Track lead** | Pham Nim |
| **Operating cadence** | Quarterly cohorts (4/year) + monthly public events + weekly office hours |
| **First cohort target** | Cohort 1 launch: **Sep 1, 2026** (90-day track ending Dec 1, 2026) |

The hub is a **community-led initiative** under Ripple's Feb 2026 distributed-funding model — formally registered with XAO DAO when Wave 10 opens (Spring 2026 timing).

---

## 1. Operating model — roles + decision authority

### 1.1 Core team (Day 1, 4 named roles)

| Role | Headcount | Time commitment | Responsibilities |
|---|---|---|---|
| **Track Lead** (Pham Nim) | 1 | ~15h/week during cohort, ~5h/week off-cohort | Curriculum design, mentor coordination, grant applications, public face, partner DMs |
| **Operations Lead** | 1 (volunteer or part-paid via Wave 10 budget) | ~10h/week | Telegram moderation, application review, event logistics, KPI tracking |
| **Curriculum Mentors** | 4-6 (rotating, paid per session via XAO grant) | ~3h/week each during cohort | Module delivery, code review, office hours |
| **Community Ambassadors** | 6-8 (cohort graduates + warm intros) | ~2h/week each | Telegram support, content amplification, event volunteering |

**Total team**: ~12-15 people across roles, ~50-70 person-hours/week during active cohort, ~20 person-hours/week off-cohort.

### 1.2 Mentor network (Day 1 outreach list)

These are the named people we recruit *first*. All exist; warm-intro paths are validated from yesterday's APAC research session.

| Mentor | Role | Specialty | Outreach path |
|---|---|---|---|
| **[contact removed]** (`[contact removed]` Telegram) | XRPL SEA partnership lead | SEA community + hackathons | Direct DM (relationship from XRPL SEA) |
| **[contact removed]** (Viet Builder Hub) | Vietnamese-language content co-host | XRPL community organizing in Vietnam | Direct DM via Viet Builder Hub channels |
| **[contact removed]** (sqrDAO) | Multi-chain technical advisor + W3BS co-host | Solana / Lisk / Vietnam VC | Twitter DM `@sqrDAO` + sqrDAO meetup attendance |
| **[contact removed]** (APAC DAO) | GTM-as-a-service partner | KOL booking + Vietnamese launchpad | Email `[contact removed]` |
| **[contact removed]** (Team1VN, `[contact removed]`) | EVM cross-chain bridge advisor | Avalanche / cross-chain | Twitter DM (W3BS speaker connection) |
| **External: Tequ** (`@_tequ_`) | Standards authoring sensei | XLS authorship + rippled C++ | DM via Twitter; cite NFTokenMintOffer + XLS-30d as connection |
| **External: Denis Angell + Roman Thpt** | XLS-547 + AMM v2 specialists | AMM curve design | DM via XRPLF Discord |

**Day-30 target**: 4 of 7 confirmed as mentors (paid per session $200-$500 via Wave 10 budget).

### 1.3 Decision authority (the lightweight governance)

| Decision | Who decides | How |
|---|---|---|
| Curriculum content | Track Lead (Pham) + 2 mentors review | Public Substack post + Telegram poll |
| Cohort applicant accept/reject | Track Lead + Ops Lead + 1 mentor | Rubric-scored (DNA fit + ship velocity + Vietnamese-graph fit) |
| Mentor compensation | Track Lead | Per-session, $200-$500 each, capped at Wave 10 budget allocation |
| Grant applications | Track Lead | XAO DAO + Wave 10 + Tenity reciprocal — Pham authors, partners co-sign |
| Event venue + format | Ops Lead + co-host (sqrDAO / APAC DAO) | Per-event |
| Cohort dropout / removal | Track Lead | Per-cohort; published rubric (no shows in 2 office hours = removed) |
| Hub branding / strategic shifts | Track Lead → community feedback | Quarterly retrospective |

**Lightweight by design**: too much governance kills velocity for a 13-week cohort. When ambiguous, Track Lead decides; community feedback at quarterly retrospective.

---

## 2. The first 30 days — setup from zero

This is the bootstrap phase. **Zero builders enrolled, zero infrastructure live, zero funding secured.** Goal at Day 30: Cohort 1 applications open with credible curriculum and 4 mentors confirmed.

### 2.1 Week 1 (Days 1-7) — Foundation laid

| Day | Action | Output | Hours |
|---|---|---|---|
| 1 | Register `xrpl-vn.phamnim.dev` subdomain + Notion workspace + Telegram channel `t.me/xrplvietnam` + Twitter handle `@xrplvietnam` (or similar) | Digital home live | 3 |
| 2 | Draft hub manifesto (1-page Substack post) — "Why XRPL, Why Vietnam, Why Now" | Manifesto published | 3 |
| 3 | Apply for **XAO DAO Wave 10 community-led grant** ($75K, Cohort 1 funding) when window opens — meanwhile draft application | Application drafted | 4 |
| 4 | DM [contact removed] + [contact removed] + [contact removed] + [contact removed] + [contact removed] (5 simultaneous DMs) | 5 DMs sent, 2-3 verbal commitments | 2 |
| 5 | Setup CI: testnet faucet links (Arbitrum + XRPL Sepolia + Fhenix), RPC provider account (QuickNode or Alchemy), Pinata IPFS account | Tooling stack live | 3 |
| 6 | Create Notion-based curriculum skeleton (6 modules outlined, no content yet) | Curriculum v0 | 4 |
| 7 | First public Substack post — "XRPL APAC Builder Hub: launching soon, applications open" | Initial signal pushed | 3 |

**Week 1 budget**: ~22 hours. Single-dev sustainable.

### 2.2 Week 2 (Days 8-14) — Curriculum drafted

| Day | Action | Output | Hours |
|---|---|---|---|
| 8-9 | Module 1 (Payments + RLUSD multichain) — written content + 1 working demo (existing `n-payment/src/xrpl/payments.ts` + Wormhole NTT) | Module 1 published | 6 |
| 10-11 | Module 2 (MPT issuance) — written content + 1 demo (existing `n-payment/src/xrpl/vault.ts` + new MPT flow) | Module 2 published | 6 |
| 12 | Mentor onboarding call (group Zoom): walk through curriculum, agree compensation, confirm Cohort 1 timeline | 4 mentors confirmed | 2 |
| 13 | Open Cohort 1 application form (Tally / Airtable) at `xrpl-vn.phamnim.dev/apply` | Applications open | 2 |
| 14 | Cross-post application announcement: APAC DAO Discord + sqrDAO Telegram + Superteam VN + Twitter | First applications received | 2 |

**Week 2 budget**: ~18 hours. Curriculum 33% drafted; mentors onboarded; applications open.

### 2.3 Week 3 (Days 15-21) — Curriculum completed + first event

| Day | Action | Output | Hours |
|---|---|---|---|
| 15-16 | Modules 3 + 4 (Compliance-gated endpoints + x402 agentic) | Modules 3 + 4 published | 8 |
| 17-18 | Modules 5 + 6 (XLS proposal draft + Cross-chain settlement) | Modules 5 + 6 published | 8 |
| 19 | Plan **Pre-Cohort Meetup** in HCMC at sqrDAO meetup space — "What is XRPL? Why does Vietnam need a builder hub?" — 2-hour evening event, 30-50 attendees target | Event scheduled (luma.com link) | 3 |
| 20 | Application review session (target 30-50 applications by Day 20) — score against rubric: DNA fit (40%) + ship velocity (30%) + community fit (30%) | First-pass shortlist (24-30 candidates) | 3 |
| 21 | Personal interview round (Telegram or Zoom, 15min each, 24-30 candidates → 12-20 final accepts) | Cohort 1 admitted | 4 |

**Week 3 budget**: ~26 hours. Curriculum 100% drafted; Cohort 1 admitted.

### 2.4 Week 4 (Days 22-30) — Pre-cohort warmup + funding pursuit

| Day | Action | Output | Hours |
|---|---|---|---|
| 22 | Pre-Cohort Meetup HCMC — keynote by Pham + 5-min lightning talks from [contact removed] + [contact removed] + Brian | 30-50 in-person attendees, 15+ Cohort 1 builders show up IRL | 4 |
| 23-25 | Submit XAO DAO Wave 10 grant application + Tenity reciprocal listing inquiry + apply for Sui Overflow / Vega House / Hack the Block hackathon partnerships as cohort destination | 3 grants/partnerships in flight | 6 |
| 26-27 | Setup Cohort 1 Telegram supergroup + onboarding doc + Calendar invites for 13 weekly modules | Cohort 1 ready to start | 3 |
| 28 | Substack #2 — "Cohort 1 admitted: meet the 12-20 builders shipping XRPL projects in Vietnam" | Public signal of momentum | 2 |
| 29-30 | Buffer for delayed responses + last-minute curriculum tweaks | Cohort 1 starts Day 31 | 4 |

**Week 4 budget**: ~19 hours. Cohort 1 starts Sep 1, 2026 with curriculum published, 4 mentors confirmed, 1 grant application in flight, 1 Tenity reciprocal in flight, 1 hackathon partnership pursued, 30-50 person community already gathered IRL.

### 2.5 Day-30 success state

**Quantitative**:

- [ ] Domain + Telegram + Twitter + Notion + Substack live
- [ ] 6 curriculum modules published
- [ ] 4 mentors confirmed (paid via Wave 10 budget)
- [ ] 12-20 builders admitted to Cohort 1
- [ ] Pre-Cohort Meetup HCMC held (30-50 attendees)
- [ ] XAO DAO Wave 10 grant application submitted
- [ ] Tenity XRPL Accelerator reciprocal listing inquiry sent
- [ ] 1 hackathon partnership pursued (Sui Overflow / Vega House / Hack the Block)
- [ ] Substack #1 + #2 published

**Qualitative**:

- Vietnamese builder graph notices the hub exists
- 4 named operators ([contact removed] + [contact removed] + [contact removed] + [contact removed]) treat hub as legitimate sister-org
- Cohort 1 builders are excited and Telegram-active before Day 31

**Total Pham hours over 30 days**: ~85 hours = ~2.8 hours/day. Sustainable for solo build with the AI-native operator stack from prior bd-team plans.

---

## 3. The 3 cohort phases — Learn → Build → Deliver

This is the core 13-week journey. Each builder enters at Phase A knowing nothing about XRPL, exits at Phase C with a shipped mainnet project + grant application + ambassador track.

### 3.1 Phase A — LEARN (Weeks 1-4 of cohort)

**Goal**: every builder understands XRPL DNA + ships 4 working tutorial demos before touching their own project.

**Weekly cadence**:

| Day of week | Activity | Format | Time |
|---|---|---|---|
| Monday | Module release | Notion + Substack post + 30-min recorded video | Async, builders consume on their own time |
| Tuesday | Office Hours #1 | Telegram voice channel, 90 min, group format | Live |
| Wednesday | Pair programming | Async — builders pair within Cohort 1 Telegram | Self-organized |
| Thursday | Office Hours #2 | Zoom or Google Meet, 60 min, 1:1 slot system | Live |
| Friday | Module deliverable due | Builder pushes working code to GitHub fork + posts demo video to Telegram | Async, hard deadline |
| Saturday | Mentor review | Mentor reviews each builder's submission, leaves comments | Async |
| Sunday | Optional bonus content | Mentor-hosted AMA, Vietnamese-language Q&A, no attendance required | Async |

**Module sequence**:

| Week | Module | XRPL primitive | Builder ships |
|---|---|---|---|
| 1 | **Payments + RLUSD multichain** | `Payment` tx, Wormhole NTT, sub-cent fees | A working agent paying RLUSD on XRPL → another chain |
| 2 | **MPT issuance** | XLS-33 + XLS-89 metadata + Permissioned Domains | An MPT for one of: T-bill / real-estate / private-credit / equity / commodity / stablecoin |
| 3 | **Compliance-gated endpoint** | Credentials + Deep Freeze + KYA gates | A KYC-gated x402 paid API |
| 4 | **x402 agentic payment** | x402 v1.0 + EIP-3009 + RLUSD + xrpl-builder MCP | A paid endpoint discoverable on x402scan + AgentCash |

**Quality gate to advance to Phase B**: builder must ship all 4 demos (working code, 30-second demo video, written reflection in Telegram thread). Pass-rate target: 80%+ (10-16 of 12-20 advance).

**Common failure modes + mitigations**:

- *Builder skips Office Hours* → Ops Lead reaches out personally Day 3 of missed week. Two consecutive misses → drop conversation.
- *Demo doesn't work end-to-end* → Mentor pairs with builder for 1-hour debug session. Most issues are RPC / wallet / faucet config.
- *Builder shipped to wrong chain (e.g. Solana instead of XRPL)* → curriculum is XRPL-locked; DNA filter enforced at code review. Re-do on XRPL.

### 3.2 Phase B — BUILD (Weeks 5-8 of cohort)

**Goal**: 12-20 builders form 4-7 teams (2-3 people each), each team picks a **DNA-aligned project**, builds an MVP, submits to a partnered hackathon.

**Week 5 — Team formation + project selection**:

- Day 29 (Mon): "Pitch your idea" Telegram session — every builder posts a 1-paragraph project idea
- Day 30-32: Mentor + Track Lead score each pitch against DNA filter (must hit 1+ of the 6 XRPL DNA pillars)
- Day 33: Team formation event in HCMC at sqrDAO Da Nang Blockchain Hub or APAC DAO HCMC space — 6 hours, builders pair off, 4-7 teams formed
- Day 34-35: Each team writes a 1-page Project Charter (problem, XRPL primitive used, 4-week ship plan, mentor pairing request)

**Weeks 6-8 — Sprint cadence**:

| Day of week | Activity | Format |
|---|---|---|
| Monday | Sprint planning (15min/team with mentor) | Google Meet 1:1 |
| Wed-Fri | Build (async, Telegram support) | – |
| Friday | Ship-day standup | Each team posts: what shipped, blockers, mentor needs |
| Saturday | Code review + security sweep | Mentor reviews + leaves PR comments |
| Sunday | Cross-team showcase (30 min) | Each team demos progress to other teams |

**End of Week 8** — **Hackathon Submission Day**:

- Each team submits to a partnered hackathon: **Sui Overflow XRPL track** (if running) / **Vega House Hackathon** (XRPL, $25K prizes) / **EasyA × Ripple Apex** / **Hack the Block 2026** / **XRPL Japan Community Day**
- Track Lead writes 1 op-ed Substack on cohort progress for visibility
- Top hackathon submissions get amplified on hub Twitter + [contact removed]'s network + APAC DAO

**Quality gate to advance to Phase C**: each team must have a hackathon submission filed (regardless of placement) + a working demo video + a public GitHub repo. Pass-rate target: 90%+ (3-7 of 4-7 teams advance).

**Common failure modes + mitigations**:

- *Team picks DNA-misaligned project* (e.g., NFT marketplace, memecoin) → Track Lead intervenes Week 5 Day 1; team picks a different project or restarts pitch process
- *Team has 1 strong + 1 weak member who blocks progress* → mentor mediates; weak member can move to "individual track" while strong member joins another team
- *Team dissolves entirely* → individual builders join other teams as 3rd member or move to individual project

### 3.3 Phase C — DELIVER (Weeks 9-13 of cohort)

**Goal**: each surviving team ships their project to **mainnet** (Arbitrum + XRPL mainnet), submits a Wave 10 community-led grant application, and pitches to Tenity / FinTech Builder Program partners at Demo Day.

**Week 9-10 — Production-readiness sprint**:

- Mainnet deploy guide: switch from XRPL Testnet to Mainnet (real XRP for fees) + Arbitrum One (real ETH)
- Security review: mentor + 1 external reviewer (recruit from XRPL Foundation Discord, ~$200 honorarium per review)
- Compliance review: KYA / Permissioned Domain integration verified
- DNS setup: each project gets `<project-name>.xrpl-vn.phamnim.dev` subdomain hosted via Vercel
- Performance testing: load test paid endpoints; verify x402 flow under load

**Week 11 — Grant application + pitch coaching**:

- Each team drafts a **XAO DAO Wave 10 community-led grant application** ($10K-$50K per project)
- Pitch deck workshop (1 day, 6 hours): Track Lead + [contact removed] (sqrDAO investment perspective) review every team's deck
- Submit grant applications by end of Week 11

**Week 12 — Demo Day**:

- **In-person Demo Day in HCMC** at sqrDAO Da Nang Blockchain Hub or APAC DAO meetup space
- Format: each team gets 8 minutes (5-min demo + 3-min Q&A), 4-7 teams = ~80-min event
- Audience: Tenity Singapore (remote/in-person), Pantera + Dragonfly + Franklin Templeton (FinTech Builder Program partners, recorded), XRPL Foundation, [contact removed] + 30-50 in-person Vietnamese builders
- Top 3 teams: invited to apply Tenity Cohort VIII as fast-track; mentioned on hub Twitter

**Week 13 — Ambassador onboarding + post-cohort transition**:

- Top 3-5 graduates: apply for **XRPL SEA Ambassador status** with cohort track-lead recommendation
- Top 3 graduates: invited to mentor Cohort 2
- Top 3 graduates: invited to author 1 XLS proposal each (Ecosystem-tier, lower bar than Amendment-tier) — kicks off the standards-authoring funnel
- All graduates: free lifetime access to hub Telegram + future cohort Demo Days
- Track Lead publishes Cohort 1 Retrospective Substack: numbers + lessons + Cohort 2 application open

**Quality gate to graduate**: project deployed on mainnet (verified via block explorer), Wave 10 grant application submitted, Demo Day pitch delivered. Pass-rate target: 75%+ of teams that started Phase B (3-5 of 4-7 graduate).

### 3.4 Phase outputs (the deliverables we ship per cohort)

| Output | Per builder | Per cohort (12-20 builders, 4-7 teams) |
|---|---|---|
| Working tutorial demos | 4 (1 per Module) | 48-80 demos |
| Mainnet project | 1 (per team) | 4-7 projects |
| Hackathon submission | 1 (per team) | 4-7 submissions |
| Wave 10 grant application | 1 (per team) | 4-7 applications |
| Substack public post | 1 retrospective by Track Lead | 1 |
| Ambassador applications | 1 per top-3 graduate | 3-5 |
| XLS proposal drafts | 1 per top-3 graduate | 3-5 |
| Tenity XRPL Accelerator applications (top 3 teams) | 1 per top team | 3 |

**Per-cohort outputs aggregated to year**: 4 cohorts × 4-7 projects/cohort = 16-28 mainnet XRPL-DNA-aligned projects shipped/year, all Vietnamese-led, all DNA-locked.

This is the *output* the proposal §4.3 of yesterday's session promised. Now grounded in operational detail.

---

## 4. Hub infrastructure (the things you stand up once, reuse forever)

### 4.1 Digital infrastructure (Day 1-7 of setup, ~$100/month total ops cost)

| Layer | Tool | Cost | Purpose |
|---|---|---|---|
| Domain + DNS | `xrpl-vn.phamnim.dev` (or `xrplbuilders.vn`) | $0 (subdomain) or $20/year | Primary digital home |
| Static site | Vercel free tier (Next.js) | $0 | Landing page + curriculum + apply form |
| Curriculum CMS | Notion (Team plan, $10/user/month × 5 = $50) | $50/mo | Module hosting + builder portfolios |
| Newsletter | Substack free tier | $0 | Public-facing announcements + cohort updates |
| Live community | Telegram supergroup `t.me/xrplvietnam` | $0 | Daily support + cohort communications |
| Async community | Discord server (mirror sqrDAO model) | $0 | Cohort-only channels + alumni network |
| Application forms | Tally.so or Airtable | $0 (free tier) | Cohort applications + post-cohort surveys |
| Mailing list | Substack subscribers + ConvertKit free tier | $0 | Cohort-1 / Cohort-2 / general announcements |
| Code hosting | GitHub free | $0 | Cohort repo template + project forks |
| RPC + faucet | QuickNode free tier (XRPL Sepolia + Arbitrum Sepolia) | $0 | Builder testnet access |
| IPFS | Pinata free tier (1 GB) → Paid ($20/mo) post-Cohort 1 | $20/mo | x402 endpoint deployments + MPT metadata |
| Video hosting | YouTube unlisted (curriculum) + Vimeo (Demo Day recordings) | $0 | Curriculum delivery + flagship event archive |
| Analytics | Plausible Analytics ($9/mo, privacy-respecting) | $9/mo | Hub traffic + Substack open rates |

**Total monthly ops cost**: ~$80-$100/month for Cohort 1; scales to ~$200-$300/month for 4 active cohorts/year. Covered easily within Wave 10 grant budget.

### 4.2 Physical infrastructure (Day 1 partnership, $0 direct cost)

| Space | Partner | Use |
|---|---|---|
| **sqrDAO Da Nang Blockchain Hub** (`danangblockchainhub.com`) | sqrDAO partnership ([contact removed]) | Quarterly Demo Days + flagship events; day-pass for Cohort builders attending DAVAS |
| **APAC DAO meetup space HCMC** | APAC DAO partnership ([contact removed]) | Pre-Cohort meetups + Build Day workshops + Cohort-1 in-person sessions |
| **SaigonTech / HUTECH** (university partners) | Co-host with Rise In Stellar UniTour pattern | University outreach — recruit Cohort applicants from CS programs |
| **Online (default)** | – | All weekly delivery happens online; physical only for kickoff + Build Day + Demo Day |

Partnership terms: hub provides content + speakers + post-event amplification; partners provide space + audience access. Mutual benefit; no fees.

### 4.3 Tooling stack (the curriculum delivery vehicle)

| Tool | Use | Why this one |
|---|---|---|
| **n-payment SDK** (npm `@phamnim/n-payment`) | Curriculum SDK — every module imports from here | Already shipped; teaches what we maintain |
| **xrpl-builder MCP server** | Cohort builders integrate with Claude Desktop / Cursor | First MCP for XRPL; recruits AI-tool-native builders |
| **xrpl-cli-ng** | CLI for testnet wallet management + faucet + tx submission | Faster than rippled CLI; Vietnamese error messages |
| **payment-skill** (npm) | Skill auto-installable in any agent runtime | Reduces onboarding friction |
| **Hardhat + Solidity 0.8.27** | For Arbitrum + Fhenix smart-contract modules | Industry standard; matches arb-mem stack |
| **Testnet faucets** | XRPL Sepolia + Arbitrum Sepolia | Builder gas + USDC test funds |
| **GitHub Actions** | CI for cohort project repos | Auto-deploy demo to Vercel + run smoke tests |

All shipped, all maintained by Pham, all open-source MIT.

### 4.4 The mentor compensation model

Mentors are paid **per session** (not retainer) to keep costs controllable:

| Activity | Compensation |
|---|---|
| 60-min Office Hours session (group) | $200 |
| 30-min 1:1 mentor session | $100 |
| Code review pass on a single Cohort project | $150 |
| Demo Day judging | $300 (all-inclusive day rate) |
| Curriculum module review (one-time, helps Track Lead refine before publish) | $500 |

**Per-cohort mentor budget**: ~$8K-$12K (4-6 mentors × ~30 sessions over 13 weeks). Covered within Wave 10 budget allocation.

---

## 5. Recurring operations (the cadence we run forever)

### 5.1 Weekly cadence (during active cohort)

| Day | Track Lead Hours | Activity |
|---|---|---|
| Monday | 2h | Module ship + announcement post |
| Tuesday | 2h | Group Office Hours #1 |
| Wednesday | 1h | Telegram async support + mentor coordination |
| Thursday | 2h | 1:1 Office Hours slots (open to bookings) |
| Friday | 2h | Mentor review consolidation + ship-day standup |
| Saturday | 1h | Personal grant + partnership work |
| Sunday | 1h | Substack content / week ahead planning |
| **Total** | **~11h/week** | |

### 5.2 Monthly cadence (during + between cohorts)

| Activity | Frequency | Hours |
|---|---|---|
| Public meetup (HCMC or Hanoi or Da Nang rotating) | 1/month | 4h prep + 4h event = 8h |
| Substack flagship post | 2/month | 6h total |
| Mentor-network alignment Zoom | 1/month | 1h |
| KPI dashboard update + Notion housekeeping | 1/month | 2h |
| **Total** | | **~17h/month additional** |

### 5.3 Quarterly cadence

| Activity | Frequency | Hours |
|---|---|---|
| Cohort cycle (Phase A → C) | 1/quarter | ~140h over 13 weeks |
| Hub quarterly retrospective + community vote on improvements | 1/quarter | 6h |
| Sponsor + partner refresh (XAO DAO + Tenity + APAC DAO + sqrDAO check-ins) | 1/quarter | 4h |
| Annual flagship event (Year 1 = "XRPL Vietnam Demo Day Showcase" Q4 2026) | 1/year | ~20h |

### 5.4 Annual cadence

| Activity | Frequency |
|---|---|
| Annual report (Substack + Notion public dashboard with cohort outcomes, GMV deployed, ambassador-status counts) | 1/year |
| Annual flagship event (target: integrate with W3BS or DAVAS; Year 2: standalone "XRPL Vietnam Builder Summit") | 1/year |
| Annual XRPL Foundation org membership push (with cohort graduates as evidence) | 1/year |

---

## 6. KPIs and the dashboard

### 6.1 Cohort metrics (per cohort)

| Metric | Cohort 1 target | Cohort 2 target | Cohort 4 target (Year 1 end) |
|---|---|---|---|
| Applications received | 30-50 | 60-100 | 200+ |
| Builders admitted | 12-20 | 15-25 | 20-30 |
| Phase A completion | 80%+ ship 4 demos | 80%+ | 85%+ |
| Phase B completion | 90%+ submit hackathon | 90%+ | 90%+ |
| Phase C graduation (mainnet ship) | 75%+ | 80%+ | 85%+ |
| Wave 10 grants secured per cohort | 1-2 ($10K-$50K each) | 2-4 | 4-6 |
| Tenity Cohort applications (top 3) | 3 submitted | 3 submitted | 3-5 submitted |
| XRPL SEA Ambassador applications | 3-5 | 5-8 | 8-12 |
| XLS proposals authored by graduates | 1-2 | 3-5 | 5-10 |

### 6.2 Hub growth metrics (cumulative)

| Metric | Day 30 | Day 90 (Cohort 1 end) | Day 365 |
|---|---|---|---|
| Telegram members | 100-200 | 500-800 | 2,000-3,000 |
| Substack subscribers | 50-100 | 300-500 | 1,500-2,500 |
| Twitter followers | 200-500 | 1,500-3,000 | 8,000-15,000 |
| Vietnamese tutorials published | 4-6 | 12+ | 48+ (1/week × 48 weeks) |
| Mentor network size | 4-6 confirmed | 8-10 active | 15-20 active |
| Cumulative XRPL-DNA-aligned projects shipped | 0 | 4-7 | 16-28 |

### 6.3 Funding flow metrics (cumulative)

| Metric | Day 90 (Cohort 1 end) | Day 365 (4 cohorts) |
|---|---|---|
| XAO DAO grants secured for hub operations | $50K-$100K | $200K-$400K |
| Wave 10 grants secured for cohort projects | $30K-$250K | $120K-$1M |
| Tenity reciprocal placements | 1-3 builders | 6-12 builders |
| FinTech Builder Program (Pantera/Dragonfly/Franklin Templeton) connections | 1-2 warm intros | 4-8 |
| **Aggregate annual capital deployed via hub** | – | **$320K-$1.4M** |

### 6.4 Quality metrics (the hardest to fake)

- **% of cohort graduates still building on XRPL 6 months post-cohort**: target 60%+ (vs typical bootcamp 20-30%)
- **% of XLS proposals from graduates that reach community review**: target 40%+
- **% of hackathon submissions from cohort that win ANY prize**: target 30%+
- **NPS from cohort graduates**: target 60+

---

## 7. Risks + mitigations (the 5 things that could kill this)

| Risk | Probability | Mitigation |
|---|---|---|
| **R1 — XAO DAO Wave 10 funding doesn't open in 2026** | 30% | Run Cohort 1 self-funded ($5K-$10K Pham operating cost via Wave 9 backlog or sqrDAO partnership) — keeps momentum until Wave 10 opens |
| **R2 — Mentors don't deliver on time / quality varies** | 40% | Mentor agreement = per-session, not retainer. Cap each mentor at 4 sessions/cohort; rotate. Track Lead can fill in |
| **R3 — Cohort 1 fills slowly (under 12 admitted)** | 25% | Run Cohort 1 with 8-10 builders if necessary; quality > quantity. Lessons feed Cohort 2 acquisition |
| **R4 — Vietnamese-language curriculum overwhelms Track Lead's bandwidth** | 35% | AI-assisted translation (Claude / DeepL) + human edit (15min/post). Recruit 1-2 graduates as Cohort 2 translators |
| **R5 — DNA filter rejects too many enthusiastic builders** | 20% | Have a "standby track" — Solana-curious applicants get pointed to Superteam VN with introduction; not lost to ecosystem, just routed |

---

## 8. The first concrete moves (this weekend, Day 1)

If you want to start tomorrow:

1. **Day 1 morning** (2h): Register `xrpl-vn.phamnim.dev` + Telegram channel + Twitter handle + Notion workspace
2. **Day 1 afternoon** (3h): Draft hub manifesto Substack post — "Why XRPL, Why Vietnam, Why Now" — publish
3. **Day 2** (2h): DM [contact removed] (`[contact removed]` Telegram) + [contact removed] (Viet Builder Hub) + [contact removed] sqrDAO + [contact removed] APAC DAO (4 simultaneous DMs)
4. **Day 3-7**: Module 1 (Payments + RLUSD multichain) drafted using existing `n-payment/src/xrpl/` code references
5. **Day 8-14**: Modules 2-6 drafted; mentor onboarding call held
6. **Day 15-21**: Cohort 1 applications open; first 30 applications received
7. **Day 22-30**: Pre-Cohort meetup HCMC; Cohort 1 admitted; XAO DAO Wave 10 application submitted

**Total Day-30 commitment**: ~85 hours = ~2.8 hours/day. Sustainable solo build.

---

## 9. The locked sentence

> *"The XRPL APAC Builder Hub starts as 1 person (Pham), 1 domain (xrpl-vn.phamnim.dev), 1 manifesto Substack post, and 4 simultaneous DMs to [contact removed] + Brian + [contact removed] + [contact removed] on Day 1. By Day 30 it has 4 confirmed mentors, 6 published curriculum modules, 12-20 admitted builders, 1 IRL meetup with 30-50 attendees, and 1 XAO DAO grant in flight. By Day 91 (Cohort 1 graduation) it has shipped 4-7 mainnet XRPL-DNA-aligned projects, secured Wave 10 grants for top teams, placed top 3 builders into Tenity XRPL Accelerator Cohort VIII application, and graduated 3-5 Vietnamese ambassadors into the XRPL SEA + XRPLF org pipelines — turning Vietnam into the only APAC region with a complete Stage 0 → Stage 5 builder funnel for XRPL real-world-finance projects, operated by 1 solo Track Lead at ~11 hours/week during active cohort and ~5 hours/week off-cohort, funded $80K-$350K per cohort × 4 cohorts/year = $320K-$1.4M annually."*

---

## 10. Cross-references

- Strategic proposal: [`./2026-06-14-xrpl-apac-builder-community-proposal.md`](./2026-06-14-xrpl-apac-builder-community-proposal.md) (the *what*; this doc is the *how*)
- APAC market intelligence: [`./2026-06-13-xrpl-apac-community/`](./2026-06-13-xrpl-apac-community/) + [`../cross-product/2026-06-13-apac-web3-community-research/`](../cross-product/2026-06-13-apac-web3-community-research/)
- Tequ playbook: [`./2026-06-11-xrpl-developer-ecosystem-pipeline/`](./2026-06-11-xrpl-developer-ecosystem-pipeline/)
- MPT v0.26 (curriculum source): [`./2026-06-12-mpt-asset-backed-tokenization/`](./2026-06-12-mpt-asset-backed-tokenization/)
- Source code: `/Users/phamdat/payment/n-payment/src/xrpl/` + `xrpl-builder` repo + `xrpl-cli-ng` repo
- Lighthouse demo: `/Users/phamdat/privacy/arb-mem/examples/translator/manifest.yaml`

End of operations plan.
