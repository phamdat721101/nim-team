# 07 — 90-day cross-product upgrade plan

> Week-by-week operational sequencing across all 6 products' v0.2 upgrades. Names target repos, named PR titles, named partner DMs, named grant submissions. **The single execution document for the entire 90-day v0.2 rollout** — Oct 1 2026 → Dec 30 2026.

## Sprint timeline

| Block | Dates | Capacity allocation |
|---|---|---|
| **Day 0 — kickoff** | Sep 25-30 (5 prep days) | Day-1 communication + partner DMs + n-payment v0.27 scaffolding |
| **Sprint Phase 1 — substrate ships** | Oct 1-7 | n-payment v0.27 alpha; OpenX v0.28 starts in parallel |
| **Sprint Phase 2 — Sui + EVM harnesses** | Oct 8-23 | OpenLoop v0.2 + arb-loop v0.2 |
| **Sprint Phase 3 — Kinetic + bd-team** | Oct 24-30 | Kinetic v3.1 + bd-team v0.2 federation |
| **Sprint Phase 4 — staging + grants** | Oct 31 — Nov 15 | Wave 9 grants + partner pitches + Substack #N+1 |
| **Day-60 review** | Nov 30 | mid-quarter check-in |
| **Day-90 retro + Substack #N+2** | Dec 30 | quarterly retro + investor update |

## Aggregate effort distribution

| Phase | Calendar days | Pham hours | Daily avg |
|---|---|---|---|
| Prep | 5 | ~10h | 2h |
| Phase 1 (n-payment + OpenX parallel) | 7 | ~38h | ~5.4h |
| Phase 2 (OpenLoop + arb-loop parallel-overlapping) | 16 | ~52h | ~3.3h |
| Phase 3 (Kinetic + bd-team) | 7 | ~34h | ~4.9h |
| Phase 4 (grants + comms) | 16 | ~24h | ~1.5h |
| Day-60 retro | 1 | ~3h | 3h |
| Day-90 retro | 1 | ~5h | 5h |
| **Total over 90 days** | **53 active days** | **~166h** | **~3.1h/day average** |

**Critical:** v0.2 sprint runs ~3.1h/day average over 90 days. Sustainable as primary work mode (vs OpenLoop/arb-loop sprints which were 7-8h/day burst). Allows continued XRPL pipeline side-channel + parallel BD activity.

## Week-by-week schedule

### Prep — Sep 25-30 (5 days)

- **Sep 25 (Thu)** — Read full transcript + 3 prior-session summaries; lock the 6 insights
- **Sep 26 (Fri)** — Draft 8 outbound DMs (Pluralis, Macrocosmos, Bittensor, Nous, Pearl, Near, CoinFund, OpenZeppelin)
- **Sep 27 (Sat)** — Send DMs; post Discord intros in XRPL Devs + AI Supercycle audience
- **Sep 28 (Sun)** — Scaffold n-payment v0.27 file structure (`trace/`, `pluralis/`, `bittensor/`, `nous/`, `gradient/`, `pearl/`)
- **Sep 29 (Mon)** — Write Substack #N draft: "We met Jake Brookman's thesis halfway"
- **Sep 30 (Tue)** — Final review of all 8 v0.2 PRD docs; lock anchor partnership ladder

**Deliverables:**
- [ ] 8 outbound DMs sent
- [ ] Discord intro posts in 3 channels
- [ ] n-payment v0.27 file scaffolding committed (empty exports)
- [ ] Substack #N drafted (publishes Day-30)

### Phase 1 — Oct 1-7 (substrate + OpenX in parallel)

#### Week 1 — n-payment v0.27 days 1-3

- **Oct 1 (Wed)** — `n-payment/src/trace/settlement.ts` (~180 LOC) + tests
- **Oct 2 (Thu)** — `n-payment/src/trace/donation-policy.ts` (~140 LOC) + tests
- **Oct 3 (Fri)** — `n-payment/src/pluralis/adapter.ts` (~160 LOC) + mock test
- **Oct 4 (Sat)** — `n-payment/src/bittensor/subnet-adapter.ts` (~140 LOC) + mock test
- **Oct 5 (Sun)** — `n-payment/src/nous/psyche-adapter.ts` (~120 LOC) + mock test
- **Oct 6 (Mon)** — `n-payment/src/gradient/rl-adapter.ts` + `pearl/stub.ts` (~190 LOC combined)
- **Oct 7 (Tue)** — `adapters/trace-x402.ts` + integration tests + `n-payment v0.27.0-alpha` publish

**Deliverables Week 1:**
- [ ] n-payment v0.27.0-alpha live on npm (~28h, full PRD 1)
- [ ] 5 RL backend adapters tested
- [ ] Pearl stub scaffold ready

#### Parallel — OpenX v0.28 days 1-7

- **Oct 1-3** — `services/traceDonationService.ts` + `hermesIntegration.ts` (~240 LOC)
- **Oct 4-5** — Frontend: `HarnessHero.tsx` + `TraceDonationToggle.tsx` + `BuyerAgentSelector.tsx` (~280 LOC)
- **Oct 6-7** — `/openx/agent-mode/page.tsx` + migration `030_openx_harness_v02.sql` + smoke test

**Deliverables Week 1 OpenX:**
- [ ] OpenX v0.28 staging deploy with `FEATURE_OPENX_HARNESS_V02=false` default
- [ ] Migration 030 applied on staging

### Phase 2 — Oct 8-23 (Sui + EVM harnesses)

#### Week 2 — OpenLoop v0.2 days 1-7

- **Oct 8 (Wed)** — Move module `openloop_trace_aggregation_namespace.move` (~220 LOC) + tests
- **Oct 9 (Thu)** — `services/loopTraceAggregator.ts` (~180 LOC)
- **Oct 10 (Fri)** — `services/pluralisLoopAdapter.ts` (~140 LOC)
- **Oct 11 (Sat)** — `services/localModeBuyerAgent.ts` (~120 LOC) + Privy long-lived session
- **Oct 12 (Sun)** — Frontend: `TraceDonationGate.tsx` + `/openloop/agent-mode/page.tsx` (~220 LOC)
- **Oct 13 (Mon)** — Smoke test: end-to-end trace donation on Sui testnet → Pluralis Node0 mock
- **Oct 14 (Tue)** — Polish + open WIP PR; alpha publish behind `FEATURE_OPENLOOP_HARNESS_V02=false`

**Deliverables Week 2:**
- [ ] OpenLoop v0.2 alpha shipping behind flag
- [ ] First trace donation event emitted on Sui testnet

#### Week 3 — arb-loop v0.2 days 1-7

- **Oct 15 (Wed)** — Solidity `TraceAggregationNamespace.sol` (~290 LOC) + Hardhat tests
- **Oct 16 (Thu)** — Deploy to Arbitrum Sepolia + register EAS schema
- **Oct 17 (Fri)** — `services/loopTraceAggregatorArb.ts` (~180 LOC)
- **Oct 18 (Sat)** — `services/bittensorArbAdapter.ts` (~150 LOC)
- **Oct 19 (Sun)** — `services/localModeBuyerAgentArb.ts` (~140 LOC) + wagmi v2 session
- **Oct 20 (Mon)** — Frontend: `TraceDonationGateArb.tsx` + `/arbloop/agent-mode/page.tsx` (~260 LOC)
- **Oct 21 (Tue)** — Smoke test: end-to-end on Sepolia
- **Oct 22-23 (Wed-Thu)** — Polish + alpha publish behind `FEATURE_ARBLOOP_HARNESS_V02=false`

**Deliverables Week 3:**
- [ ] arb-loop v0.2 alpha shipping
- [ ] First Bittensor subnet integration test passing

### Phase 3 — Oct 24-30 (Kinetic + bd-team)

#### Week 4 — Kinetic v3.1 days 1-4

- **Oct 24 (Fri)** — Solidity `KineticSwipeAggregationRegistry.sol` (~200 LOC) + Somnia testnet deploy
- **Oct 25 (Sat)** — `kinetic_harness.py` + `pearl_merge_stub.py` (~280 LOC Python)
- **Oct 26 (Sun)** — `bittensor_kinetic_adapter.py` + `swipe_pattern_correlator.py` (~240 LOC)
- **Oct 27 (Mon)** — Smoke test: cross-buyer pattern correlation on Somnia testnet

**Deliverables Week 4 Kinetic:**
- [ ] Kinetic v3.1 alpha live on Somnia testnet
- [ ] First swipe-aggregation event correlated across 3+ buyers

#### Week 4 (overlapping) — bd-team v0.2

- **Oct 28 (Tue)** — `_brain/federation/{openx,openloop,arbloop,kinetic,n-payment}-traces.md` skeletons (~260 lines)
- **Oct 29 (Wed)** — `_skills/cross-product-brain-federate.md` (~60 lines) + daily cron setup
- **Oct 30 (Thu)** — First federation run; verify cross-product patterns surface in bd-team brain

**Deliverables Week 4 bd-team:**
- [ ] First brain federation cycle complete
- [ ] Cross-product pattern report drafted as Substack #N+1

### Phase 4 — Oct 31 — Nov 15 (grants + comms)

#### Week 5 — Oct 31 — Nov 6 (grants submission week)

- **Oct 31 (Fri)** — Substack #N publishes: "We met Jake Brookman's thesis halfway"
- **Nov 1 (Sat)** — XRPL Grants Wave 9 + Pluralis grant submissions
- **Nov 2 (Sun)** — Bittensor / Macrocosmos partnership pitch
- **Nov 3 (Mon)** — Near AI Cloud cross-product partnership pitch
- **Nov 4 (Tue)** — CoinFund direct introduction (cite Jake's transcript verbatim)
- **Nov 5 (Wed)** — OpenZeppelin trace-aggregation contract audit ask
- **Nov 6 (Thu)** — Day-37 review: which submissions confirmed? which need follow-up?

#### Week 6-7 — Nov 7-15 (production rollout)

- **Nov 7-8** — Flip `FEATURE_OPENX_HARNESS_V02=true` on staging; 24h soak
- **Nov 9-10** — Flip `FEATURE_OPENLOOP_HARNESS_V02=true` on staging
- **Nov 11-12** — Flip `FEATURE_ARBLOOP_HARNESS_V02=true` on staging
- **Nov 13-14** — Flip `FEATURE_KINETIC_HARNESS_V02=true` on staging
- **Nov 15** — Production rollout starts; Substack #N+1 drafted

**Deliverables Phase 4:**
- [ ] All 4 harnesses live with v0.2 flag ON in production
- [ ] Substack #N + #N+1 published
- [ ] Wave 9 / Pluralis / Bittensor / Near / CoinFund submissions in flight

### Phase 5 — Nov 16 — Dec 30 (operations + retro)

#### Day-60 Review (Nov 30 ± 1 day)

- Confirm: 5/6 harnesses live with v0.2 flag ON
- Confirm: ≥1 trace donation in production across each harness
- Confirm: ≥3 partner responses received
- Substack #N+2 drafted: "60 days into the harness portfolio"

#### Day-90 Retro (Dec 30)

- Final KPI dashboard against the targets
- Investor email + LP update written
- Substack #N+2 publishes
- Q1 2027 v0.3 plan locked (Pearl integration if public, multi-RL-backend competition, etc.)

## Named PRs across the 6 products

| # | Repo | PR title | Anchor | Window |
|---|---|---|---|---|
| 1 | `phamdat721701/n-payment` | `feat(trace): add trace settlement primitive + 5 RL backend adapters (v0.27)` | Insight 2, 3 | Oct 1-7 |
| 2 | `phamdat721701/n-payment` | `feat(pearl): add Pearl stub adapter (forward-compat v0.27)` | Insight 4 | Oct 6-7 |
| 3 | `fhe-ai-context` | `feat(openx): harness re-position + Hermes + trace donation (v0.28)` | Insight 1, 2, 5 | Oct 1-7 |
| 4 | `fhe-ai-context` | `feat(openloop): L6 trace aggregation Move module + Pluralis default (v0.2)` | Insight 1, 2, 3 | Oct 8-14 |
| 5 | `fhe-ai-context` | `feat(arbloop): L6 trace aggregation Solidity + Bittensor default (v0.2)` | Insight 1, 2, 3 | Oct 15-23 |
| 6 | `signal` | `feat(kinetic): swipe aggregation registry + Pearl stub + Bittensor (v3.1)` | Insight 1, 2, 4 | Oct 24-27 |
| 7 | `bd-team` | `feat(brain): cross-product federation skill + 5 federation files (v0.2)` | Insight 1 | Oct 28-30 |
| 8 | `phamdat721701/n-payment` | `release: v0.27.0 stable` | All | Nov 15 |

## Named outbound DMs (Sep 27)

| # | Target | Channel | Message theme |
|---|---|---|---|
| 1 | **Pluralis** team | DM via Substack pluralisresearch.substack.com | "We're building 4 chain-native AI harnesses; routing v0.2 trace donations to your Node0-N model-parallel runs; let's coordinate on reference impl" |
| 2 | **Macrocosmos** founders | X / Twitter DM | "We're integrating Bittensor as default RL backend on arb-loop EVM side; cite your Subnet 9 in our v0.2 docs" |
| 3 | **Nous Research** | DM via Hermes Discord | "Hermes integration as buyer-side agent in OpenX harness; let's discuss Psyche cross-listing" |
| 4 | **Pearl** team | TBD (public outreach) | "Reserved fields for merge-mining stub in our v0.27 SDK; will activate when public token launches" |
| 5 | **Near AI Cloud** team | DM via near.ai contact | "Cross-product alignment between your userowned-AI thesis and our v0.2 harness portfolio" |
| 6 | **CoinFund** (Jake Brookman or junior associate) | Direct email or LP intro | "We mapped our 6-product portfolio to your decentralized-AI thesis; would value 30 minutes of feedback" |
| 7 | **OpenZeppelin** team | Direct contact | "v0.2 trace-aggregation Solidity contracts; need audit credit" |
| 8 | **Gradient Network** team | DM via X | "Citing your RL post-training paper; testing 4th RL backend integration" |

## Named grant + partner submissions (Nov 1)

| # | Submission | Ask | Probability | Weighted |
|---|---|---|---|---|
| 1 | XRPL Grants Wave 9 (already in XRPL pipeline; restate v0.2 alignment) | $50K | 50% | $25K |
| 2 | Pluralis reference-impl partnership | $25K + co-marketing | 50% | $12.5K |
| 3 | Bittensor / Macrocosmos co-marketing | in-kind | 60% | – |
| 4 | Nous Research / Hermes integration partnership | in-kind | 50% | – |
| 5 | Near AI Cloud cross-product grant | $30K | 40% | $12K |
| 6 | OpenZeppelin audit credit | $15K | 50% | $7.5K |
| 7 | Opentensor Foundation Tensor grant | $50K | 30% | $15K |
| 8 | CoinFund portfolio review meeting | qualitative; potential check | 20% | – |
| 9 | Gradient Network alt RL backend partnership | in-kind | 30% | – |
| **Weighted cash floor** | | | | **~$72K** |

## Day-30 / 60 / 90 KPIs

| Metric | Day 30 (Oct 30) | Day 60 (Nov 29) | Day 90 (Dec 30) |
|---|---|---|---|
| Active products with v0.2 flag ON in staging | 6 | 6 | 6 |
| Active products with v0.2 flag ON in production | 0 | 4 | 6 |
| Trace donations recorded across all harnesses | 0 (in-flight Pluralis run) | 1 000 | 50 000 |
| Pluralis Node0-N traces donated by our sellers | 0 | 200 | 5 000 |
| Bittensor subnet trace events on arb-loop | 0 | 100 | 2 000 |
| Cross-product brain federation cycles complete | 1 | 30 (daily) | 90 (daily) |
| Substack posts published (#N + N+1 + N+2) | 1 | 2 | 3 |
| Inbound DM replies from named partners | 2 | 5 | 12 |
| Wave 9 / Pluralis / Bittensor grant decisions | submitted | reviewed | $25K-75K decided |
| Cross-product GMV from harness traffic | $1K | $15K | $75K |

## Risk-driven contingencies

| If this happens | Then we | When triggered |
|---|---|---|
| n-payment v0.27 publish slips past Oct 7 | Cut Gradient Network adapter to v0.27.1 (focus on Pluralis + Bittensor + Nous + Pearl stub) | Oct 7 mid-sprint |
| Pluralis doesn't respond in 14 days | Move to Bittensor as default Sui-side too | Oct 11 |
| Wave 9 not approved by Day-60 | Pivot to Wave 10 + Ripple Ventures direct ask | Nov 30 |
| One harness's v0.2 flag fails staging soak | Roll back to v1; ship the other 3 | per-product Day-N |
| Pearl public token launches before Day-90 | Activate Pearl integration as v0.27.2 emergency release | as needed |

## Daily execution rhythm

```
Mon-Fri (~3-4h): primary product PRD work + 1h communications
Sat (~5-6h):    deeper-build session for whichever product is mid-sprint
Sun:            inbox triage + brain-skill ingest of new partner replies + community engagement
```

This rhythm preserves capacity for the **XRPL pipeline side-channel** (Anchor C2 Vietnamese tutorials at 1 post/week) plus mid-sprint OpenLoop / arb-loop production support.

## Day-30 / 60 / 90 checkpoint summary

| Day | Status target |
|---|---|
| 30 (Oct 30) | All 6 product v0.2 PRDs complete in staging; bd-team brain federation running daily; 8 partner DMs sent + 2 replied |
| 60 (Nov 30) | 4 of 6 in production; Substack #N+1 live; Wave 9 / Pluralis / Bittensor decisions pending; first 1K trace donations |
| 90 (Dec 30) | 6 of 6 in production; ~50K trace donations; ~$72K weighted grants confirmed; Substack #N+2 + investor update; Q1 2027 v0.3 plan locked |

## Critical insight (the single sentence)

> *The 90-day v0.2 cross-product upgrade plan ships ~166h of work over Oct-Dec 2026 (avg 3.1h/day) sequenced as: substrate-first (n-payment v0.27 alpha Oct 1-7) → Sui+EVM harnesses parallel (OpenLoop + arb-loop Oct 8-23) → Kinetic+bd-team (Oct 24-30) → grants+comms (Nov 1 onward) — with named PRs to specific repos, named DMs to 8 partners (Pluralis, Macrocosmos, Bittensor, Nous, Pearl, Near, CoinFund, OpenZeppelin), named grant submissions producing ~$72K weighted cash pipeline, and Day-90 KPIs (50K trace donations + 6/6 production + $75K cross-product GMV) that justify the v0.2 cross-cutting axis as the highest-leverage portfolio investment we can ship without building a 7th product.*
