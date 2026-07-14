# 00 — TL;DR

**Date:** 2026-06-11  ·  **Owner:** Pham  ·  **Methodology:** brain-skill ingest of AI Supercycle ep 37 + Gstack 15-frame (Garry Tan) + AutoResearch + create-prd skill  ·  **Target:** v0.2 cross-product upgrade landing Q4 2026 (Oct-Dec) — runs after OpenLoop (Jul) + arb-loop (Aug) + XRPL pipeline (Jun-Sep)

## The locked sentence (memorize)

> *Jake Brookman's CoinFund decentralized-AI thesis says the supply chain of how AI products are made is going to disrupt — and the decentralizing primitive isn't compute, isn't storage, isn't rails: it's **the harness**, the layer above foundation models that collects trace data and owns the user relationship. Anthropic owns trace data today; harnesses like Hermes / OpenClaude / Claude Code don't coordinate. We have **4 nascent harnesses** (OpenX queries, OpenLoop loops on Sui, arb-loop loops on Arbitrum, Kinetic prediction-cards) that should be re-framed and upgraded with **one cross-cutting axis** — every harness's traces feed a co-owned reinforcement-learned model, settled per-iter via n-payment SDK, with **Plurales / Macrocosmos / Bittensor** as routable RL backends — turning our portfolio from "marketplaces" into "the only place where the trace data accumulates into a publicly-owned model that pays its users."*

## The single bet

CoinFund (11-year crypto VC, $X billion AUM) published their decentralized-AI thesis in **September 2022** — before ChatGPT existed. Jake says it hasn't changed since. The thesis: **decentralized networks will disrupt the supply chain of how AI products are made**, and the bet is on **decentralized training + trace-data → co-owned models + agentic commerce**.

Our 6 products were designed before we'd internalized this thesis at the architecture level. The transcript reveals **6 specific concepts** we hadn't named:

| # | Concept | What we miss today | What v0.2 adds |
|---|---|---|---|
| 1 | **Harness** = the layer above foundation models that collects trace data + owns user relationship | OpenX/OpenLoop/arb-loop/Kinetic are framed as "marketplaces" — wrong primitive | Re-position all 4 as harnesses; harness is the seat at the table, not "yet another marketplace" |
| 2 | **Trace data → co-owned RL model** | Our L1-L5 memory is buyer-owned but never feeds back into a publicly-owned trained model | New v0.2 axis: every iter's trace → Plurales-style model-parallel training of a co-owned harness model |
| 3 | **Plurales' model-parallel training** = monetizable open weights (no single entity owns full weight set; network charges to inference) | We assume "open weights = unmonetizable" or "closed weights = trust someone" | Add Plurales as routable RL backend; harness sellers earn revenue from the co-owned model's inference fees |
| 4 | **Pearl-style merge mining** = inference matrix-multiplications double as crypto mining → cryptocurrency subsidizes inference cost | We pay full price for Phala/Atoma compute | v0.3 logged: route a fraction of Phala compute through Pearl merge-mining → ≥30% per-iter cost reduction |
| 5 | **Local LLM + sovereign buyer agent** trend (Apple M5, ProSumer GPUs) | Our buyer flow assumes browser/wallet + remote inference | v0.2 add: support local-mode buyer agent (buyer's M5 MacBook agent hires sellers in OpenLoop/arb-loop autonomously) |
| 6 | **Agentic commerce TAM** 2.4B → 4.8B AI-assistant MAU + 20M → 60M+ personal-agent MAU over 5 years | We size TAM by per-call revenue, not by agent population | Re-pitch all 6 products against this larger TAM frame in next investor decks |

## What changes per product (the upgrade map)

| Product | Today | v0.2 upgrade | Effort | Anchor insight |
|---|---|---|---|---|
| **n-payment** | Agentic-payment SDK, 27 chains × 14 protocols | Add **trace-data settlement primitive** — pay per trace donation (not just per call); add **Plurales / Macrocosmos / Bittensor SDK adapters** so sellers can route inference revenue through co-owned models | ~28h | #2, #3 |
| **OpenX** | Brain marketplace (single-call queries) | Re-position as **OpenX harness**; add **trace donation flow** (buyer opts to donate trace to seller's co-owned RL model); add **Hermes / OpenClaude integration** as buyer agent | ~24h | #1, #2, #5 |
| **OpenLoop** | Sui-native loop marketplace | Re-position as **OpenLoop harness for Sui**; add **L6 trace-aggregation namespace** that feeds Plurales-style RL training; add **Atoma + Plurales co-routing** for sellers | ~26h | #1, #2, #3 |
| **arb-loop** | Arbitrum-native loop marketplace | Re-position as **arb-loop harness for EVM**; same L6 trace-aggregation; add **Bittensor + Macrocosmos as alt RL backends** | ~26h | #1, #2, #3 |
| **Kinetic** | Prediction-card agentic product on Somnia | Re-position as **Kinetic harness for prediction**; add **swipe traces → co-owned validator-consensus model**; merge-mine swipe verdicts via Pearl-style approach | ~22h | #1, #2, #4 |
| **bd-team** | Internal BD brain (skills + skill-chains + brain) | **Already aligned** — bd-team is our internal proof-of-pattern; v0.2 = cross-product brain federation (each harness's brain federates into bd-team brain via brain-skill) | ~12h | #1 |

**Total v0.2 effort:** ~138h across 6 products = ~5h/day over 30 days. Sequenced **Oct 1 — Oct 30** after OpenLoop (Jul), arb-loop (Aug), and XRPL pipeline mid-point (Sep).

## Gstack 43/45 (workspace 2nd-tier ship-ready)

| # | Frame | Score | Read |
|---|---|---|---|
| F1 | Cash flow > narrative | 3 | Each harness adds new revenue line: trace-data donation fee + co-owned model inference royalty |
| F2 | Convergence | 3 | CoinFund thesis 4 years matured + Plurales 100B-class model-parallel training live + Bittensor 100B param + Pearl merge-mining + agentic commerce in 2026 budgets — same window |
| F3 | Asymmetric "only X" | 3 | Only portfolio with 4 chain-native harnesses (Sui + Arbitrum + Somnia + multi-chain via OpenX) sharing one trace-aggregation primitive |
| F4 | Leader in growing space | 2 | Harness category is small today (Hermes ~20M MAU); 100%+ CAGR; gets to 3/3 by Day-180 |
| F5 | Anti-establishment | 3 | "Anthropic owns trace data; we don't have to" is the manifesto |
| F6 | Reflexive loop | 3 | More traces → smarter co-owned model → more value to buyers → more loops → more traces |
| F7 | Burden of proof inverted | 3 | "Show me a portfolio of harnesses where traces feed co-owned models that pay users" — empty space |
| F8 | Tail optionality | 3 | Plurales partnership → token + revenue share; Pearl partnership → cost reduction; Apple M5 wave → local-mode agent surface |
| F9 | Structural forcing | 3 | EU AI Act + GENIUS Act + 2.4B AI-assistant MAU forcing decentralized infra |
| F10 | Convenience moat | 2 | Local-mode agent + co-owned model is a setup-cost (one-time); not as convenient as Anthropic out-of-the-box |
| F11 | Composability | 3 | 6 products + Plurales + Macrocosmos + Bittensor + Pearl + Phala + Lit + EAS + n-payment rails — 10+ composable systems |
| F12 | Contrarian-defensible | 3 | The only team running 4 harnesses + n-payment SDK + co-owned-model thesis on the same monorepo |
| F13 | Low-float | n/a | No new token planned (existing portfolio agnostic) |
| F14 | Rebalancing | 3 | 6 products, 3 chains, 4 inference backends — auto-rebalance on partner availability |
| F15 | Anti-establishment OSS | 3 | All 4 harness Solidity/Move contracts MIT; trace-aggregation namespace open-source |

**Aggregate: 43/45** — workspace 2nd-tier ship-ready, ties arb-loop's score. Pessimistic 38/45.

**Path to 45/45 by Day-180:** F4 → 3/3 (1M trace donations across 4 harnesses); F10 → 3/3 (one-click "use my local M5 agent" Privy integration that rivals Anthropic onboarding).

## What ships in v0.2 (30-day cross-product sprint, **Oct 1 — Oct 30 2026**)

| Step | What | Files | LOC | Effort |
|---|---|---|---|---|
| 1 | **n-payment v0.27** — trace-settlement primitive + Plurales/Macrocosmos/Bittensor adapters | `n-payment/src/{trace,plurales,macrocosmos,bittensor}/*.ts` (~10 files) | 1100 | 28h |
| 2 | **OpenX v0.28 — harness re-position** — trace donation flow + Hermes/OpenClaude integration + new homepage copy | `packages/{api,frontend,sdk}/src/...harness/*.ts` | 980 | 24h |
| 3 | **OpenLoop v0.2 — harness + L6 trace-aggregation namespace** | `packages/sui-contracts/sources/openloop_trace_aggregation_namespace.move` + `packages/api/src/services/loopTraceAggregator.ts` + Plurales adapter | 880 | 26h |
| 4 | **arb-loop v0.2 — harness + L6 trace-aggregation contract** | `packages/contracts/contracts/arbloop/TraceAggregationNamespace.sol` + Bittensor + Macrocosmos backends | 920 | 26h |
| 5 | **Kinetic v3.1 — prediction-card harness + Pearl-style merge-mining stub** | `signal/backend/app/{kinetic_harness,pearl_merge_stub}/*.py` | 720 | 22h |
| 6 | **bd-team v0.2 — cross-product brain federation** | `bd-team/_brain/federation/*.md` + `_skills/cross-product-brain-federate.md` | 380 | 12h |

**Total v0.2 cross-product:** ~4 980 LOC across 6 products. Single migration `030_v02_harness_upgrade.sql` adds 6 tables (one per harness's trace-aggregation index).

Behind 6 feature flags (one per product): `FEATURE_*_HARNESS_V02=false` default, flip after staging soak.

## Anchor partnerships (3 new BD targets)

| Target | Ask | Window | Probability | Weighted |
|---|---|---|---|---|
| **Plurales** model-parallel RL backend partnership | $25K co-marketing + reference-impl status | Day 30 (Nov) | 50% | $12.5K |
| **Macrocosmos** Bittensor subnet integration | in-kind only + pull-through to subnet rewards | Day 45 | 60% | – |
| **Bittensor** ecosystem grant via Opentensor Foundation | $50K Tensor grant | Day 60 | 30% | $15K |
| **Pearl** merge-mining DevRel relationship | reference-impl status | Day 75 | 40% | – |
| **Near** userowned-AI cross-product (Near sponsored the podcast) | $30K co-marketing + IronClaw runtime | Day 30 | 40% | $12K |
| **CoinFund** direct introduction (cite Jake's thesis verbatim) | meeting → portfolio review → potential check | Day 60 | 20% | – |
| **OpenZeppelin** trace-aggregation contracts audit | $15K credit | Day 45 | 50% | $7.5K |
| **Total weighted cash floor** | | | | **~$47K** |

## Day-30 / 60 / 90 KPIs

| Metric | Day 30 | Day 60 | Day 90 |
|---|---|---|---|
| Active products with v0.2 harness flag ON | 2 (OpenX + bd-team) | 5 | 6 |
| Trace donations recorded across all harnesses | 200 | 5 000 | 50 000 |
| Co-owned model parameters trained (via Plurales) | 0 | 1B (early experiment) | 8B |
| Pearl-style merge-mining iterations | 0 | 100 (stub) | 5 000 (real) |
| Inbound DMs from Plurales / Macrocosmos / Bittensor / Pearl / Near | 1 | 5 | 15+ |
| Substack #N+1 / #N+2 publishes | 1 | 2 | 3 |
| Cross-product GMV from harness traffic | $1K | $15K | $75K |

## Why ship now (the convergence window)

1. **CoinFund's thesis is 4 years matured** (Sep 2022 → Jun 2026) — VCs are now actively writing checks against it
2. **Plurales 8B param model-parallel run currently in flight** — partnership window open NOW
3. **Bittensor 100B param trained on Macrocosmos** — proves the whole stack works
4. **Apple M5 launched Q4 2025** — local-mode agent infrastructure now in consumer hardware
5. **Hermes ecosystem on Bittensor** — open harness with trace-coordination gap we can fill
6. **Near sponsored Jake's interview** — Near is publicly aligned with userowned-AI thesis; partnership-friendly

The window closes when Anthropic / OpenAI launch their own "trace-as-asset" feature OR when one of the existing decentralized AI projects (Bittensor / Macrocosmos / Plurales) builds their own harness-marketplace stack from the bottom up. We have ~90-180 days first-mover.

## What this session does NOT do

- ❌ Build a new product (this is a v0.2 cross-cutting upgrade, not a 7th product)
- ❌ Replace existing OpenLoop / arb-loop PRD packages (those stay; v0.2 adds on top)
- ❌ Commit to Plurales as the only RL backend (must support 3+ — vendor neutrality)
- ❌ Pre-commit to a token launch (logged as v0.3 maybe; not on critical path)
- ❌ Re-architect n-payment beyond adding trace-settlement primitive

## Day-1 measure of success

After Day 1:
- Topic + session folder live in bd-team workspace ✓ (this turn)
- 8 markdown files shipped (~2 400 lines)
- Anchor partner DM list drafted to: Plurales DevRel, Macrocosmos founders, Bittensor subnet maintainers, Pearl team, Near AI Cloud team
- Substack post #N drafted: "We met Jake Brookman's thesis halfway. Now we're going the other half."

## Sub-PRD index

| PRD | File | Owner-skill |
|---|---|---|
| Thesis deep-dive | `01-jake-brookman-thesis-deep-dive.md` | research synthesis |
| Decentralized-AI ecosystem state | `02-decentralized-ai-ecosystem-state.md` | AutoResearch |
| Products as harnesses | `03-our-products-recast-as-harnesses.md` | strategy |
| Six insights | `04-six-insights-extracted.md` | strategy |
| Per-product upgrade PRDs | `05-per-product-upgrade-prds.md` | engineering |
| Gstack scoring | `06-gstack-cross-product-upgrade-scoring.md` | strategy |
| 90-day plan | `07-90-day-cross-product-upgrade-plan.md` | ops |
| Pre-mortem | `08-pre-mortem-and-self-review.md` | self-review |

## Recap: the locked sentence

> *Jake Brookman's CoinFund decentralized-AI thesis says the supply chain of how AI products are made is going to disrupt — and the decentralizing primitive isn't compute, isn't storage, isn't rails: it's **the harness**, the layer above foundation models that collects trace data and owns the user relationship. We have 4 nascent harnesses + n-payment SDK + bd-team internal pattern; v0.2 wires all 6 together with **co-owned trace-data → reinforcement-learned model** as the cross-cutting axis, with Plurales / Macrocosmos / Bittensor as routable RL backends — turning our portfolio into the only place where the trace data accumulates into a publicly-owned model that pays its users.*
