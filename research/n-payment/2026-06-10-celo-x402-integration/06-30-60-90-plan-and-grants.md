# 06 — 30/60/90 Plan + Grants & Partnerships

**Generated:** 2026-06-10
**Sprint kickoff:** Jul 7 2026 (after v0.24 XRPL AMM v2 ships Jul 6)
**Ship date:** Jul 16 2026 (v0.25.0 to npm)
**90-day horizon:** Jul 16 → Oct 8 2026

---

## At-a-glance schedule

```
Jun 10 → Jul 6   PRE-SPRINT          v0.24 XRPL AMM v2 sprint runs (parallel; not blocking)
Jul 7  → Jul 16  V0.25 SPRINT        5 PRDs, ~52 h, ship Jul 16
Jul 16 → Aug 9   DAY 1-30            Lighthouse agents live, Frontier Pool app submitted, Twitter thread
Aug 9  → Sep 8   DAY 31-60           Frontier Pool decision, Substack #6, $5K volume, ≥2 Work-tier agents
Sep 8  → Oct 8   DAY 61-90           Citizenship reached on ≥1 agent, Substack #7 retro, Celo Core Co. ask
```

---

## Sprint plan (Day 0 — Jul 7-16)

| Day | Date | Focus | Deliverable | Hours |
|---|---|---|---|---|
| Day 1 | Mon Jul 7 | PRD-A (chains+types) | `src/chains.ts` + `src/types.ts` extended; `src/adapters/x402.ts` USDC_EIP712 entries | 4 h |
| Day 2 | Tue Jul 8 | PRD-B (fee abstraction core) | `CeloFeeAbstractedTransactor` + adapter resolution | 5 h |
| Day 3 | Wed Jul 9 | PRD-B (fee abstraction settlement) | `CeloFeeAbstractedAdapter` (merchant-side) | 5 h |
| Day 4 | Thu Jul 10 | PRD-B (tests) | unit + Sepolia integration test | 4 h |
| Day 5 | Fri Jul 11 | PRD-C (Mento corridor core) | `MENTO_ASSETS` registry + `selectMentoCorridor` pure function | 5 h |
| Day 6 | Sat Jul 12 | PRD-C (broker + tests) | `MentoBrokerClient` + 12-case unit tests + Sepolia integration | 5 h |
| Day 7 | Sun Jul 13 | PRD-D (Agent Visa Tracker) | `CeloAgentVisaTracker` + storage backends + MCP tool | 5 h |
| Day 8 | Mon Jul 14 | PRD-D (ERC-8004 + CLI) | `npayment.celo.erc8004.*` helpers + `npx n-payment celo:visa-status` CLI | 3 h |
| Day 9 | Tue Jul 15 | PRD-E (release prep) | examples + docs/guide-celo-x402.md + CHANGELOG | 6 h |
| Day 10 | Wed Jul 16 | PRD-E (ship) | npm publish v0.25.0 + Twitter thread + Substack #6 draft | 4 h + 6 h BD |
| | | | **TOTAL** | **52 h** |

Sprint slip risk: low. The largest single PRD (B, fee abstraction) is 14 h. Budget includes 4 h slack.

---

## Day 1-30 plan (Jul 16 → Aug 9)

### Week 1 (Jul 16-22) — Launch + lighthouse-agent provisioning

| Date | Action | Owner | Status target |
|---|---|---|---|
| Wed Jul 16 | npm publish v0.25.0 | Pham | done |
| Wed Jul 16 | Twitter thread (8 tweets, Celoscan trace screenshots) | Pham | published |
| Wed Jul 16 | Demo agent #1 (research bot) live on `mcp-service-gateway.vercel.app/celo` | Pham | live, Tourist Visa earned |
| Thu Jul 17 | Substack #6 draft → publish Tue Jul 21 | Pham | drafted |
| Fri Jul 18 | Self.xyz Agent ID provisioned for demo agent #1 | Pham | done |
| Fri Jul 18 | Demo agent #2 (marketing-7-step workflow runner) live | Pham | live |
| Sat Jul 19 | Demo agent #3 (finance/treasury dashboard query) live | Pham | live |
| Sun Jul 20 | Demo agent #4 (BD outreach drafter, runs against bd-team brain) live | Pham | live |
| Mon Jul 21 | Demo agent #5 (Substack draft assistant) live | Pham | live |
| Tue Jul 21 | Substack #6 published: *"Why Celo's fee abstraction is the only chain primitive that actually matters for AI agents"* | Pham | published |
| Wed Jul 22 | First weekly metrics check: ≥5 agents Tourist, ≥1 in striking distance of Work | Pham | report |

### Week 2 (Jul 23-Aug 9) — Frontier Pool application + ramp

| Date | Action | Owner | Status target |
|---|---|---|---|
| Wed Jul 23 | Frontier Pool application submitted | Pham | submitted |
| Wed Jul 23 | Karma GAP profile updated for n-payment with Celo entries | Pham | done |
| Thu Jul 24 | thirdweb DevRel partner DM (intro joint case study) | Pham | sent |
| Fri Jul 25 | Self.xyz partnership DM (Agent ID for our 5 agents) | Pham | sent |
| Wed Jul 30 | Mid-sprint metrics: ≥1 000 cumulative tx; ≥2 agents Work-tier | Pham | report |
| Wed Aug 6 | Demo video posted (60-second YouTube) showing fee abstraction tx on Celoscan | Pham | published |
| Sat Aug 9 | Day-30 retro published internally; ≥5 agents live; >$1K volume; ≥2 agents Work tier | Pham | report |

### Day-30 success criteria

- [ ] v0.25.0 shipped to npm (✅ Jul 16)
- [ ] 5 lighthouse agents live, each making >100 calls/day on Celo
- [ ] Combined Celo USDC volume ≥ $1 000
- [ ] ≥ 2 agents at Work Visa tier (Self ID + 1K tx)
- [ ] Frontier Pool application submitted (✅ Jul 23)
- [ ] Substack #6 published (✅ Jul 21)
- [ ] Twitter thread published (✅ Jul 16)
- [ ] thirdweb + Self.xyz partnership DMs sent
- [ ] Day-30 retro internal post

---

## Day 31-60 plan (Aug 9 → Sep 8)

### Week 5-6 (Aug 9-22) — Volume ramp + decision watch

| Date | Action | Owner | Status target |
|---|---|---|---|
| Sat Aug 9 | Day-30 metrics: bottle this for Frontier Pool follow-up | Pham | done |
| Mon Aug 11 | Frontier Pool follow-up email (light touch) | Pham | sent |
| Wed Aug 13 | Multi-agent harness launched (5 agents → 10 agents via Self.xyz IDs for parallel ops) | Pham | live |
| Fri Aug 15 | Frontier Pool decision expected (per medium-confidence prediction) | — | observed |
| Sat Aug 16 | If Frontier Pool approved: Substack #6.5 announcing the grant + roadmap | Pham | conditional |
| Wed Aug 20 | thirdweb co-marketing kickoff call (joint case study + demo video) | Pham | scheduled |

### Week 7-8 (Aug 23-Sep 8) — Push toward Citizenship

| Date | Action | Owner | Status target |
|---|---|---|---|
| Sun Aug 24 | Multi-agent harness target: ≥5 K cumulative tx | Pham | report |
| Tue Aug 26 | Substack #7 draft: *"30 days on Celo: 5 lighthouse agents, 5K transactions, 1 Frontier Pool win"* | Pham | drafted |
| Sat Aug 30 | thirdweb joint case study published on portal.thirdweb.com | Pham + thirdweb | published |
| Wed Sep 3 | Celopedia-skills PR submitted: contribute n-payment as canonical x402 buyer SDK on Celo | Pham | merged |
| Mon Sep 8 | Day-60 metrics: ≥7 500 cumulative tx, ≥2 agents within 25% of Citizenship | Pham | report |

### Day-60 success criteria

- [ ] Frontier Pool decision received (target: approved $25K USDm)
- [ ] Combined Celo USDC volume ≥ $5 000
- [ ] ≥ 2 agents within striking distance of Citizenship (≥7 500 tx)
- [ ] Substack #7 published (Day-60 retro angle)
- [ ] thirdweb joint case study live
- [ ] Celopedia-skills PR merged (n-payment baked into the Celo coding-agent default skill)

---

## Day 61-90 plan (Sep 8 → Oct 8)

### Week 9-10 (Sep 8-21) — Citizenship sprint

| Date | Action | Owner | Status target |
|---|---|---|---|
| Mon Sep 8 | Multi-agent harness: dedicate 1 agent to a deterministic 24/7 cadence (~12 tx/min for 8 days = 138 K tx capacity, well over 10 K target) | Pham | live |
| Wed Sep 10 | Citizenship-track agent crosses 8 K tx | — | observed |
| Sat Sep 13 | Citizenship-track agent crosses 10 K tx → **Citizenship reached** | — | celebration |
| Mon Sep 15 | Public announcement on Twitter + Substack mid-week post | Pham | published |
| Wed Sep 17 | Celo Core Co. direct funding ask (warm intro via Self.xyz partner contact) | Pham | sent |

### Week 11-13 (Sep 22-Oct 8) — Retro + roadmap

| Date | Action | Owner | Status target |
|---|---|---|---|
| Mon Sep 22 | Substack #8 draft: *"How n-payment hit Celo Citizenship in 60 days"* | Pham | drafted |
| Wed Sep 24 | v0.26 PRD outline (Celo MCP Server hosted endpoint, MiniPay reference Mini App) | Pham | drafted |
| Mon Sep 29 | Celo Core Co. response — likely meeting scheduled | Pham | scheduled |
| Tue Sep 30 | Substack #8 published | Pham | published |
| Mon Oct 6 | Day-90 retro internal post | Pham | done |
| Wed Oct 8 | Day-90 metrics report | Pham | done |

### Day-90 success criteria

- [ ] ≥ 1 agent at Celo Citizenship tier (10 000 tx OR $15K volume)
- [ ] Combined Celo USDC volume ≥ $15 000 (across all 5+ agents)
- [ ] Celo Core Co. funding ask sent (target: $50K-$200K direct)
- [ ] Substack #8 published
- [ ] v0.26 roadmap drafted with Celo MCP Server + multi-agent harness
- [ ] n-payment cited in Celopedia's `ai-agents.md` as the canonical x402 buyer SDK on Celo

---

## Grants pipeline

| # | Grantor | Amount | Deadline | Probability | Status |
|---|---|---|---|---|---|
| 1 | **Prezenti Frontier Pool** (AI & Agent Economy Infrastructure) | up to $25 000 USDm | Through Jun 30 2026 (rolling); we apply Jul 23 | medium | queued |
| 2 | **Celo Core Co. Citizenship-tier funding** (via Agent Visa) | $50K–$200K (estimated) | Tied to 10K-tx threshold; target ~Sep 13 | medium | post-Citizenship |
| 3 | **thirdweb Co-marketing / Growth Fund** (joint case study + dev relations) | $5K–$25K + dev-relations leverage | Partner-DM driven; Aug 20 kickoff call | medium | partner DM |
| 4 | **Self.xyz Agent ID Partnership** (deferred-equity / co-branded) | $10K–$50K (estimated) | Q3 2026; partner-DM driven | low-medium | partner DM |
| 5 | **Mento Labs ride-along** (Mento Broker integration grant) | $5K–$15K (small) | Tied to evidence of Mento traction; Day-60 application | low | Day-60 application |
| 6 | **Celo Composer integration bounty** (if our adapter ships into celo-composer scaffold) | $1K–$3K bounty | Q3 2026 ad-hoc | high (low effort) | Day-30 PR |
| | **Total target across 90 days** | **$95 000 – $315 000** | | weighted: ~$120K | |

Engineering cost: ~52 h × ~$150/h shadow = ~$7.8K equivalent.
**Weighted ROI: ~15× cash + qualitative distribution.**

---

## Partnership pipeline

| # | Partner | Action | Owner | Date |
|---|---|---|---|---|
| 1 | **thirdweb DevRel** | Joint case study + dev-day demo + portal.thirdweb.com co-blog | Pham | DM Jul 24, kickoff Aug 20 |
| 2 | **Self.xyz** | Agent ID for our 5 lighthouse agents; partnership grant | Pham | DM Jul 25 |
| 3 | **Mento Labs** | Mento Broker integration deepening; Mento corridor co-marketing | Pham | DM Jul 30 |
| 4 | **Celo Foundation (Karma GAP)** | Project profile listing → discovery | Pham | done by Jul 23 (gated by Frontier Pool app) |
| 5 | **Celo Foundation Discord (#agents channel)** | Active presence, helpful answers | Pham | continuous from Jul 16 |
| 6 | **MiniPay team** | Stretch goal: MiniPay Mini App reference build (Day-90 stretch) | Pham | conditional |

---

## Cross-product touchpoints (action lists)

### OpenX
- **By Aug 9:** Add Celo as 4th payment rail in OpenX checkout. n-payment v0.25 fetchWithPayment route from OpenX agent profiles.
- **By Sep 8:** Mento corridor surface lets local-currency MiniPay buyers pay USDC merchants.

### Kinetic
- **By Aug 9:** Kinetic verdict-payment loop routed via Celo USDC with fee abstraction (single-asset operational treasury for Kinetic agents).
- **By Sep 8:** Substack #7 retro mentions cross-product Celo win.

### bd-team
- **By Jul 16 (sprint Day 10):** Install Celopedia in `.kiro/skills/`. Test BD-DM-replier agent against Celo grant questions.
- **By Aug 9:** bd-team brain has Celopedia integrated; lead-DM-replier agent uses live Celo grant data.

---

## Risk-managed contingency

| If… | …then |
|---|---|
| Frontier Pool rejects | Apply Anchor Pool (parent program) instead with adjusted scope |
| Citizenship-track agent stalls below 10K tx | Run a 7-day burst harness for the final mile (cheap API queries at $0.005 each) |
| thirdweb releases their own fee-abstraction wrapper before our Day-60 | Reframe as "we shipped first, here's how to use n-payment + thirdweb together" Substack |
| Celo USDC EIP-712 domain differs from `'USD Coin' / '2'` | Hot-fix in v0.25.1, emit warn() for users on v0.25.0; fix takes <2 hours |
| Substack #6 underperforms (<2K reads) | Re-cut as Twitter thread + carousel for x.com/phamnim and forum.celo.org cross-post |

---

## Locked summary

**Engineering:** 52 h, 10 days, 5 PRDs, ~1 620 LOC, ships Jul 16.
**Pipeline:** ~$120K weighted across 6 grants + 6 partnerships.
**Citizenship pursuit:** target Sep 13.
**Day-90 ROI:** ~15× cash + 3 first-and-only claims + Frontier Pool grant + Citizenship credential + thirdweb joint case study + Celopedia citation.
**Total session output:** 7-file research package, 5-PRD outline, 30/60/90 plan, ready for sprint kickoff Jul 7.
