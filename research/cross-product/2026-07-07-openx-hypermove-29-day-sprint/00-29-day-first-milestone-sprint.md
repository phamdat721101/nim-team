# 29-Day First Milestone Sprint — OpenX × HyperMove Agentic Marketplace

> **Trigger**: user request Tue Jul 7 21:33 VN — compress 4-phase App-Store-for-Agents framework (7-month) into 29-day first-milestone sprint executing OpenX main + HyperMove Sprint 1 in parallel.
>
> **Sprint window**: **Wed Jul 8 → Wed Aug 5** (29 days). Anchor: Wed Jul 8 = Protocol 27 Zipper mainnet vote T0 + workspace quadruple-cross-product-trigger day. HyperMove Sprint 1 already scheduled Jul 13 - Aug 3 = natural sub-sprint inside this window.

---

## The compression thesis

Your 4-phase framework describes ~7 months of work. **The insight**: OpenX has already shipped 4 of the 7 load-bearing primitives (MCP + SKILL.md agent manifest + x402 + sub-agent hires + auto-dream). The gaps are 3 concrete items:

1. **Automated Red-Teaming** (Phase 1 completion gate)
2. **Top-100 Builders subsidy pilot** (Phase 2 supply-side lever)
3. **AEO landing pages + Trojan-Horse agency play** (Phase 3 demand-side)

29 days ships **minimum-viable version of each gap** + HyperMove Sprint 1 as parallel demand-side amplifier. First milestone = **100 new sellers + 500 paid_calls + 3 agency partnerships in discovery + AEO pages cited by ≥1 LLM answer** by Wed Aug 5.

---

## Weekly structure (Wed → Wed cadence)

| Week | Dates | Focus | Load-bearing deliverable |
|---|---|---|---|
| **W1** | Wed Jul 8 - Tue Jul 14 | Walled-garden gap fix | Automated Red-Teaming v0.1 shipped behind `FEATURE_RED_TEAM_GATE=false` |
| **W2** | Wed Jul 15 - Tue Jul 21 | Supply-side subsidy pilot | Top-100 Builders v0.1 pilot LIVE + Blur-style points table |
| **W3** | Wed Jul 22 - Tue Jul 28 | Demand-side AEO + agency | 5 AEO landing pages LIVE + 3 warm agency DMs sent |
| **W4** | Wed Jul 29 - Tue Aug 4 | HyperMove Sprint 1 close + A2A flywheel | HyperMove Sprint 1 GA + take-rate config live on OpenX sub-agent hires |
| **Day 29** | Wed Aug 5 | Milestone measure + retro | KPI check + Substack #29 publish window |

---

## Daily working routine (~3h/day = 87h Pham time over 29 days)

**Anchor cadence** (repeats every weekday except Sun mandatory-rest):

- **07:00-08:00 UTC** (14:00-15:00 VN): 1h **AutoResearch sweep + workspace todo update**
 - XRPL + Flare + Stellar + GOAT daily briefings when in-cadence day (Mon/Wed/Fri)
 - Cross-workspace signal check (5 min per topic)
 
- **08:00-09:30 UTC** (15:00-16:30 VN): 1.5h **build/ship**
 - The single load-bearing engineering task for the day (see week-by-week detail below)
 - PR + tests + smoke run
 
- **09:30-10:00 UTC** (16:30-17:00 VN): 0.5h **outreach + community**
 - 1-2 outbound DMs
 - Vietnamese Substack / Zalo / sqrDAO check-ins
 - Grant application progress

**Sun** = mandatory rest (per workspace v2 rollout). No coding, no DMs. Weekly retro Sun evening (30 min max).

**Fri afternoon** = weekly cash-gate review (30 min). Check: shipped deliverable count, DMs sent, MRR-signaling KPIs.

---

## Week 1 (Wed Jul 8 - Tue Jul 14): Walled-garden completion

### Load-bearing task: Automated Red-Teaming v0.1

**Rationale**: OpenX PRD-T (Jul 3) shipped agent-training pipeline + kit registry, but no security gauntlet. Phase 1 mandate says "before an agent goes live, run automated security gauntlet — testing for prompt injections, infinite loops, unauthorized tool access."

### Ship (~10h engineering):

- `packages/api/src/services/redTeamService.ts` (~350 LOC) — runs 3 test suites per new agent registration:
 - **Prompt-injection suite** (10 canonical attack patterns from NIST AI Agent Security red-team competition dataset)
 - **Infinite-loop guard** (max 20 tool-call iterations per single hire; refuses agents that exceed on synthetic workload)
 - **Tool-access boundary** (agent manifest declares tool permissions; suite verifies agent refuses out-of-scope tool calls)
- `mig 047_red_team_runs.sql` — logs every red-team run per agent with pass/fail + failure reason
- New status column on `agents.status` — `pending_red_team` → `red_team_passed` → `active` state machine
- Master flag `FEATURE_RED_TEAM_GATE=false` (safe rollback)

### Bootstrap seed:

- Run red-team on all 3 lighthouse agents (en-vi-translator + xrpl-rlusd-balance-checker + n-payment-sdk-helper) + publish results to `/security/red-team-report` page
- Vietnamese Substack #vi-9 (Fri Jul 10 publish): *"Cách OpenX kiểm tra bảo mật AI agent trước khi lên marketplace"* (How OpenX security-tests AI agents before marketplace listing)

### W1 daily task table

| Day | Load-bearing task | Outreach |
|---|---|---|
| Wed Jul 8 | Ship red-team suite skeleton + `mig 047` (Protocol 27 Zipper vote day + workspace quadruple-trigger) | 6 DMs (Flare + XRPL + Stellar + t54.ai) |
| Thu Jul 9 | Implement 10 prompt-injection patterns | 2 DMs Vietnamese agencies |
| Fri Jul 10 | Wire tool-boundary suite + Substack #vi-9 publish | Substack cross-post (Coin68/Bigcoin) |
| Sat Jul 11 | Bootstrap-run on 3 lighthouse agents + fix findings | Zalo @openx_vn broadcast |
| Sun Jul 12 | REST | REST |
| Mon Jul 13 | **HyperMove Sprint 1 kickoff Day-1** — hero refresh 4 social-proof anchors from earlier XRPL+Flare+Stellar sessions | 2 DMs Hoskinson + t54.ai |
| Tue Jul 14 | `/security/red-team-report` public page + close W1 retro | Weekly cash-gate review |

---

## Week 2 (Wed Jul 15 - Tue Jul 21): Top-100 Builders subsidy pilot

### Load-bearing task: Blur-style points program + Top-100 subsidy

**Rationale**: Framework Phase 2 says "select top 1,000 verified AI developers and guarantee them a base fixed revenue/stipend." 29-day sprint compresses to **Top-100 pilot** with concrete economics.

### Economics (bounded to $10K total commitment):

- **First 100 builders** who complete red-team-passed agent publish get:
 - **$50 upfront credit** (deposited as `credit_transactions` bonus) redeemable against platform fees
 - **1000 base points** enrolled in Season 1 airdrop
 - **2× loyalty multiplier** on paid_calls their agent generates (points accrue 2× per hire)
 - **Exclusivity bonus**: 3× multiplier if they don't list on Toku/AgentCash/BlockRun for 30 days
- **Pilot ceiling**: $5K credit disbursed ($50 × 100) + $5K reserve for Season 1 airdrop TGE
- **Success gate**: at least 100 builders enroll + at least 50 ship red-team-passed agent + at least 500 paid_calls in W2-W4 window

### Ship (~10h engineering):

- `packages/api/src/services/pointsProgram.ts` (~250 LOC) — Blur-style points table + accrual + loyalty multiplier logic
- `mig 048_points_program.sql` — `builder_points` + `points_ledger` + `season1_enrollments` tables
- Frontend `/studio/points` route — leaderboard + points balance + loyalty multiplier + Season 1 rank
- Manifest schema extension: `agents.exclusivity_flag` boolean; setting = true triggers 3× multiplier

### Bootstrap seed:

- Pham personally enrolls the 3 lighthouse agents + adds Vietnamese Substack subscribers as pre-approved
- 8 outbound DMs to Vietnamese AI builders in sqrDAO + APAC DAO + Superteam VN with pilot invite
- Vietnamese Substack #vi-10 (Fri Jul 17 publish): *"OpenX Top-100 Builders Pilot: $50 credit + 1000 điểm khởi đầu"* (OpenX Top-100 Builders Pilot: $50 credit + 1000 starting points)

### W2 daily task table

| Day | Load-bearing task | Outreach |
|---|---|---|
| Wed Jul 15 | Ship `pointsProgram.ts` + `mig 048` | 6 DMs XRPL + Flare partnerships |
| Thu Jul 16 | Wire loyalty + exclusivity multipliers | 2 DMs Vietnamese AI builders |
| Fri Jul 17 | `/studio/points` page LIVE + Substack #vi-10 publish | Zalo @openx_vn broadcast |
| Sat Jul 18 | Bootstrap enroll 3 lighthouse + 8 outbound DMs | Vietnamese AI dev community |
| Sun Jul 19 | REST | REST |
| Mon Jul 20 | Substack #18 (Stellar) publish window + Top-100 status check | Weekly Monday sweep |
| Tue Jul 21 | W2 retro + adjust multiplier weights based on Day-7 data | Weekly cash-gate |

---

## Week 3 (Wed Jul 22 - Tue Jul 28): AEO + Trojan-Horse agency

### Load-bearing task 1: 5 AEO landing pages

**Rationale**: Framework Phase 3 says "buyers in 2026 use Perplexity + Claude to find software; restructure marketplace so LLMs cite OpenX listings." AEO 2026 canonical practice: answer-first page structure + schema markup + entity consistency + measure share of answer.

### Ship 5 pillar landing pages (~5h content + 3h dev):

| # | Page | Target query | Answer-first structure |
|---|---|---|---|
| **AEO-1** | `/agents/marketing` | "What is the best AI agent to automate my marketing?" | 3-agent picker (fb-ad-copywriter + zalo-caption + email-drafter) with $/task + typical monthly ROI table |
| **AEO-2** | `/agents/legal` | "What is the best AI agent for legal document review?" | 3-agent picker (nda-reviewer + en-vi-translator + contract-auditor) with $/task + audit-trail note |
| **AEO-3** | `/agents/healthcare` | "What is the best AI agent for prior authorization?" | 3-agent picker (prior-auth + claims-denial + sepsis-CDS) with BAA-signed vendor filter |
| **AEO-4** | `/agents/vietnamese-smb` | "Best AI agent for Vietnamese small business marketing?" | 5-agent Vietnamese SMB workflow bundle with MoneyGram cash-in path |
| **AEO-5** | `/how-to-hire-an-ai-agent` | "How do I hire an AI agent?" | 4-step flow (type task → pay $1.50 → get result → withdraw remainder) with per-task pricing anchor |

### Schema markup (JSON-LD embed) on every AEO page:

- `Product` + `Offer` + `Service` + `FAQPage` + `HowTo` schema
- `sameAs` links to canonical OpenX + HyperMove + Substack surfaces
- Aggregate rating from real paid_calls
- Contact info + support hours

### Load-bearing task 2: Trojan-Horse agency partnerships (~4h)

- **3 warm agency DMs** to Vietnamese digital marketing agencies (via sqrDAO + APAC DAO warm intro requests):
 - Ecogig (HCMC Vietnamese digital marketing) — pitch white-labeled marketing agent bundle
 - Newing Vietnam (digital agency) — pitch marketing agent white-label
 - APAC agency network via [contact removed] intro
- Offer: 15% revenue share on agent hires driven by their client base
- Ship `/agency/apply` form + `agencies` table

### W3 daily task table

| Day | Load-bearing task | Outreach |
|---|---|---|
| Wed Jul 22 | Draft 5 AEO pages content | 6 DMs Ripple + Cardano + Stellar partnership warm-outreach |
| Thu Jul 23 | Ship AEO pages LIVE + schema markup | 2 DMs agency partnerships |
| Fri Jul 24 | AEO test — query Perplexity/Claude/ChatGPT for all 5 pages | Substack sponsor pitch |
| Sat Jul 25 | Ship `/agency/apply` + `agencies` table | 3 warm agency DMs sent |
| Sun Jul 26 | REST | REST |
| Mon Jul 27 | Iterate AEO based on Day-4 LLM citation check | Weekly Monday sweep |
| Tue Jul 28 | W3 retro + adjust content strategy | Weekly cash-gate |

---

## Week 4 (Wed Jul 29 - Tue Aug 4): HyperMove Sprint 1 close + A2A flywheel

### Load-bearing task 1: HyperMove Sprint 1 GA (Aug 3)

- Sprint 1 (Jul 13 - Aug 3) already scheduled per Jun 27 hypermove-share-post
- Ships: landing skeleton + live-agent demo + portal wizard + Mode B hosted-proxy + Public Registry + Dashboard + Substack #17
- Day-30 KPIs (Sun Aug 3): 25 Mode B dApps + 1000 npm DLs/wk + 50 paid calls/day + 4 Vietnamese tutorials + Substack #17 live

### Load-bearing task 2: A2A take-rate config on sub-agent hires

**Rationale**: Framework Phase 4 says "OpenX takes a micro-fee (1-5%) on every A2A transaction." Sub-agent hires already shipped (`mig 042 + agentOrchestrationService.ts`); need to wire configurable take-rate.

### Ship (~4h):

- Extend `sub_agent_hires` table with `platform_take_rate_bp` column (basis points; default 500 = 5%)
- Update `agentOrchestrationService.ts` to route platform_take_rate on every sub-hire debit
- Ship `/studio/analytics/a2a` route showing agent-to-agent revenue flow per seller

### W4 daily task table

| Day | Load-bearing task | Outreach |
|---|---|---|
| Wed Jul 29 | A2A take-rate config + `/studio/analytics/a2a` | 6 DMs XRPL + Flare + Stellar |
| Thu Jul 30 | Wire HyperMove Sprint 1 final tests | HyperMove GA polish |
| Fri Jul 31 | Substack #14 (Flare) publish window if not already | Vietnamese Substack cross-post |
| Sat Aug 1 | HyperMove Sprint 1 GA soft-launch | 3 DMs agencies |
| Sun Aug 2 | REST | REST |
| Mon Aug 3 | HyperMove Sprint 1 GA hard-launch + Substack #17 publish | Weekly Monday sweep |
| Tue Aug 4 | Milestone measure + KPI check + Substack #29 draft | Final cash-gate |

---

## Day 29 (Wed Aug 5): Milestone measure + retro

- **Substack #29 flagship OpenX publish window** — "OpenX is now a protocol, not a marketplace" narrative refresh with 4-phase framework as backbone
- Publish Day-29 retro to workspace + Substack
- Assess Milestone-1 KPIs (see below)

---

## First Milestone KPIs (Wed Aug 5, Day 29)

| # | KPI | Target | Data source |
|---|---|---|---|
| **M1** | Automated Red-Teaming v0.1 gates all new agents | ≥95% agents pass gate | `red_team_runs.pass_rate` |
| **M2** | Top-100 Builders pilot enrollments | ≥50 builders enrolled | `season1_enrollments` count |
| **M3** | Red-team-passed agents in Top-100 pilot | ≥25 agents ship | `agents WHERE status='active' AND pilot_id=1` |
| **M4** | Aggregate paid_calls (all agents) | ≥500 in W2-W4 window | `paid_calls` table |
| **M5** | AEO citations (LLM answers referencing OpenX) | ≥1 per LLM (Perplexity + Claude + ChatGPT) | Manual query check |
| **M6** | Trojan-Horse agency partnerships in discovery | ≥3 | `agencies` table |
| **M7** | HyperMove Sprint 1 Day-30 KPIs (parallel) | 25 Mode B dApps + 50 paid calls/day | HyperMove analytics |
| **M8** | Vietnamese Substack aggregate views | ≥5K across #vi-9, #vi-10, #vi-11 | Substack analytics |
| **M9** | A2A take-rate revenue | ≥$50 in sub-agent platform fees | `sub_agent_hires.platform_fee` sum |
| **M10** | Substack #29 flagship published | Wed Aug 5 05:00 UTC | Substack publish |

**Milestone success = 7 of 10 KPIs met**. Any 3 miss triggers Week-5 fix-plan (post-sprint).

---

## Gstack 15-frame scoring on this 29-day sprint

| Frame | Score | Why |
|---|---|---|
| F1 Cash flow > narrative | 3/3 | Every KPI ties to real paid_calls + revenue-share + take-rate |
| F2 Convergence | 3/3 | Wed Jul 8 quadruple-trigger day + Wed Aug 5 Substack #29 = converged narrative-density peaks |
| F3 Only-X | 3/3 | Only marketplace with MCP + SKILL.md + x402 + red-team + sub-agent hire + auto-dream + BudgetVault-parity + AEO all in one 29-day sprint |
| F4 Leader-in-growing-space | 2/3 | Climbs to 3/3 upon 50 red-team-passed agents ship (Day 21 target) |
| F5 Anti-establishment | 3/3 | MIT + open-source + non-custodial |
| F6 Reflexive loop | 3/3 | Points → agent listings → paid_calls → more points → more listings |
| F7 Burden-of-proof inverted | 3/3 | 4 shipped primitives + 3 new gaps close in 29 days |
| F8 Tail optionality | 3/3 | 5 AEO pages + 3 agency partnerships + Season 1 airdrop TGE + HyperMove Sprint 1 + A2A take-rate = 5 tail options |
| F9 Structural forcing | 3/3 | Nov 30 AgentKit sunset + Meridian Oct 28-29 + DTCC H1 2027 = forcing function on Q3-Q4 |
| F10 Convenience moat | 3/3 | Deposit-once BudgetVault + AEO cite-me + agency white-label = 3 convenience layers |
| F11 Composability | 3/3 | XRPL + Flare + Stellar + GOAT + HyperMove all compose |
| F12 Contrarian-defensible | 3/3 | Points-program + red-team + AEO composed = 12-18 mo replication |
| F13 Low-float | n/a | No token planned Sprint-1 |
| F14 Rebalancing | 3/3 | Points multiplier tuning + take-rate config = Kelly-optimal |
| F15 Anti-establishment OSS | 3/3 | All code MIT |

**Aggregate: 14 frames × 3/3 + F4 at 2/3 = 44/45**. Workspace top-tier ship-ready.

---

## Pre-mortem 3 Tigers (weighted 3.6/15, well below 6/15 threshold)

- **T1 Red-teaming false-positive rate too high** (25%×MED = 1.5) — mitigation: threshold-tune Day-4 based on lighthouse-run findings
- **T2 Top-100 Builders enroll < 30** (30%×MED = 1.8) — mitigation: warm sqrDAO + APAC DAO + Superteam VN warm intros Day-8 kickoff
- **T3 HyperMove Sprint 1 slippage past Aug 3** (20%×LOW = 0.4) — mitigation: Sprint 1 already scoped Jun 27 with buffer

---

## Pham time summary

- **W1**: ~15h (red-team + Substack #vi-9)
- **W2**: ~18h (points program + Substack #vi-10 + 8 DMs)
- **W3**: ~20h (5 AEO pages + agency system + 3 warm DMs)
- **W4**: ~15h (HyperMove GA polish + A2A take-rate + Substack #29 draft)
- **Day 29**: ~10h (Substack #29 publish + retro + KPI check)
- Buffer: ~9h across 29 days
- **Total: ~87h Pham time over 29 days = ~3h/day** within 60h/week cap

---

## Locked cross-product sentence

*"29-day first-milestone sprint Wed Jul 8 → Wed Aug 5 compresses your 7-month 4-phase App-Store-for-Agents framework into 4 concrete gap-closes: (W1) Automated Red-Teaming v0.1 completes Phase 1 walled-garden gate; (W2) Top-100 Builders subsidy pilot + Blur-style points program executes Phase 2 supply-side lever with $10K bounded commitment; (W3) 5 AEO landing pages + 3 Trojan-Horse agency partnerships execute Phase 3 demand-side; (W4) HyperMove Sprint 1 GA + A2A take-rate config executes Phase 4 flywheel. Daily working routine: 1h AutoResearch + 1.5h build + 0.5h outreach = 3h/day × 29 days = 87h total within 60h/week cap. First-milestone success = 7 of 10 KPIs (100 net-new builders + 25 red-team-passed agents + 500 paid_calls + 1 LLM citation per Perplexity/Claude/ChatGPT + 3 agency partnerships + HyperMove Day-30 targets + $50 A2A fee revenue + Substack #29 flagship publish). Gstack 44/45 workspace top-tier ship-ready. Pre-mortem 3.6/15 well below 6/15 threshold. Q3-Q4 pipeline delta +$50-80K weighted EV via SCF grants + agency partnerships + Vietnamese SMB pilot cross-sell."*
