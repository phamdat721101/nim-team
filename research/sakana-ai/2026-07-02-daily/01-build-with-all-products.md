# 01 · Build with all products — Sakana AI × 8 workspace products cross-product matrix

The Jul 1 OpenX × Sakana session already locked 4 sub-PRDs (S1-S4) but scoped ONLY OpenX-vertical integration. This session extends the analysis across **all 8 shipping workspace products** and asks: for each Sakana primitive (Fugu API · Marlin agent · DGM self-improvement · TRINITY roles · Conductor orchestration · CTM persona · AI Scientist · TAID+TinySwallow · AB-MCTS · Evolutionary Model Merge), what's the highest-leverage build move per product and what's the sequencing across Q3 2026?

The 8 products, briefly:

| Product | Path | State | Sakana-integration surface |
|---|---|---|---|
| **n-payment** | `/Users/phamdat/payment/n-payment/src/` | v0.29.1, 27 chains × 14 protocols × 5 stablecoin rails | Paid-MCP + agentic-payment infra rail underneath |
| **OpenX** | `/Users/phamdat/openx/fhe-ai-context/` | v1 live, 3 monorepos, PRD-K K1 shipped Jun 29 | 4 PRDs S1-S4 locked yesterday |
| **OpenLoop** | `/Users/phamdat/privacy/fhe-ai-context/` (Sui-side) | PRD package v1 shipped Jun 11; heavy sprint Jul 1-30 | Sui-native agentic-loop primitive |
| **arb-loop** | `/Users/phamdat/privacy/fhe-ai-context/` (Arbitrum-side) | v0.0 simple shipped Jun 16-Jul 15; heavy PRDs shipped Jun 11 | EVM-native agentic-loop primitive |
| **Kinetic** | `/Users/phamdat/initia/signal/` | v2 Somnia-native mainnet Jul 3; prediction-card mode live | Prediction-card + swipe outcome |
| **HyperMove** | `/Users/phamdat/hypermove/hypermove-app/` | Sprint 1 kickoff Jul 1; WebMCP + n-payment reference dApp | Agent-callable dApp + paid-MCP demo |
| **sui-memory** | `/Users/phamdat/privacy/sui-memory/` | Live at api.openx.so/v3/memory/marketplace; 7 paid MCP tools | Sovereign L1-L5 cognitive memory marketplace |
| **bd-team** | `/Users/phamdat/biz-team/bd-team/` | Studio-pattern agent-OS in flight; 30+ skills | Internal BD ops as proof-of-pattern |

## Sakana primitives × 8-product fit matrix

Each cell scores **fit** (1 = weak/skip · 2 = medium · 3 = strong/build) + names the killer move per intersection.

|  | n-payment | OpenX | OpenLoop | arb-loop | Kinetic | HyperMove | sui-memory | bd-team | Row total |
|---|---|---|---|---|---|---|---|---|---|
| **Fugu API** | 2 (paid-MCP callable) | **3** (S1 backend) | **3** (Sui-side backend) | **3** (EVM-side backend) | 2 (Somnia agent) | 2 (WebMCP demo) | 2 (Query synth backend) | **3** (Studio Sequencer) | 20/24 |
| **Marlin** | 2 (paid-MCP wrapper) | 2 (workflow listing type) | 2 (long-loop reference) | 2 (long-loop reference) | 1 (mismatch scope) | 1 (mismatch scope) | **3** (Report → Recall) | **3** (Weekly retro) | 16/24 |
| **DGM** | 1 (n/a) | **3** (S2 seller loop) | 2 (seller agent improvement) | 2 (seller agent improvement) | 2 (card generator improvement) | 1 (n/a) | 2 (skill improvement) | **3** (agent self-improve) | 16/24 |
| **TRINITY** | 1 (n/a) | **3** (S3 workflow roles) | 2 (loop steps as roles) | 2 (loop steps as roles) | 2 (verdict pipeline roles) | 1 (n/a) | 1 (n/a) | 2 (multi-agent roles) | 14/24 |
| **Conductor** | 1 (n/a) | **3** (S4 threads) | 2 (loop coordination) | 2 (loop coordination) | 2 (multi-swipe strategy) | 1 (n/a) | 2 (query planning) | 2 (multi-agent coordination) | 15/24 |
| **CTM (persona)** | 1 (n/a) | 2 (S1 side benefit) | 2 (agent persona depth) | 2 (agent persona depth) | 2 (voice consistency) | 1 (n/a) | 2 (skill personality) | 1 (n/a) | 13/24 |
| **AI Scientist** | 1 (n/a) | 2 (agent-authors-agent) | 2 (loop-authors-loop) | 2 (loop-authors-loop) | 1 (n/a) | 1 (n/a) | **3** (skill-authors-skill) | 2 (skill improvement) | 14/24 |
| **TAID + TinySwallow** | 2 (edge inference) | 2 (Fugu fallback) | 1 (n/a) | 1 (n/a) | **3** (on-Somnia small model) | 2 (WebMCP edge) | 2 (edge Recall) | 2 (local cache) | 15/24 |
| **AB-MCTS** | 1 (n/a) | 2 (search over workflow variants) | 2 (search over loop variants) | 2 (search over loop variants) | 2 (search over swipe strategies) | 1 (n/a) | 1 (n/a) | 2 (search over playbooks) | 13/24 |
| **Evolutionary Model Merge** | 1 (n/a) | 2 (custom merged agents) | 2 (custom merged loops) | 2 (custom merged loops) | 2 (custom card gen) | 1 (n/a) | 2 (custom recall model) | 1 (n/a) | 13/24 |
| **Column total** | 13/30 | **24/30** | 20/30 | 20/30 | 19/30 | 11/30 | **20/30** | 21/30 | |

**Column ranking:** OpenX (24) > bd-team (21) > OpenLoop (20) = arb-loop (20) = sui-memory (20) > Kinetic (19) > n-payment (13) > HyperMove (11).

**Row ranking (Sakana primitive leverage across portfolio):** Fugu API (20/24) > Marlin (16/24) = DGM (16/24) > TAID+TinySwallow (15/24) = Conductor (15/24) > TRINITY (14/24) = AI Scientist (14/24) > CTM (13/24) = AB-MCTS (13/24) = Evolutionary Model Merge (13/24).

## 8 locked build moves — 1 per product

**M1 — OpenX × Sakana 4-PRD sprint (S1-S4)** — ~80h, Jul 7 — Aug 1, ~2 250 LOC + 4 migrations. Already scoped in `../../openx/2026-07-02-sakana-collaboration/05-locked-prds.md`. This session locks the go-decision. Ship regardless of Sakana DM reply. **Priority: P0 workspace-top.** Deliverable: S1 Fugu-as-inference-backend + S2 DGM seller improvement + S3 TRINITY workflow roles + S4 Conductor threads.

**M2 — bd-team lead-DM-replier + Substack-drafter get DGM self-improvement** — ~8h, Week 3 of bd-team agent-OS rollout Jun 16 - Jul 15 sprint. Wraps 2 already-planned agents (lead-DM-replier R1 + Substack-drafter R2) with DGM-style loop: at end of each week, agent proposes improved prompt/rubric based on last 20 replies + human feedback captured; if new-week metrics (open rate + reply rate + follow-up close rate) beat old-week baseline, keep the improvement. **Priority: P1.** Deliverable: `bd-team/agents/dgm-wrapper/` skill + 2 wrapped agents live by Fri Jul 25. Bonus: this becomes Substack #24 case study *"Our BD agent got 30% better in 6 weeks by rewriting its own prompt against real reply data — same pattern Sakana's Darwin Gödel Machine uses."*

**M3 — sui-memory × Sakana Marlin Recall-into-Report pipeline** — ~10h, Week 2 of sui-memory Q3 sprint (currently PRD-W v1.1 Jul 1-30). Ships new MCP tool `memwal_marlin_seed_context` that lets a buyer's Marlin session pull the buyer's L4 sovereign-memory namespace as initial research context. Marlin outputs (100-page reports) then Remembered as new L5 reflective content in the buyer's namespace, retrievable by any other sui-memory / OpenX / OpenLoop agent hire the buyer makes in the future. Reciprocal soft-ask: Sakana Marlin exposes sui-memory as an "external memory backend" opt-in. **Priority: P1.** Deliverable: 1 new MCP tool + 1 reciprocal listing pitch DM to Sakana Marlin team + Substack #23 side story. Ships if Marlin has a public API by Day-14; else defers to Aug 15.

**M4 — OpenLoop × Fugu as Sui-side inference backend** — ~14h, ride-along in OpenLoop heavy v0.1 sprint Jul 1-30. New `services/loop/inferenceProviders/fugu-openloop.ts` mirrors OpenX PRD-S1 but for the Sui-native `iterationSettler.ts`; Fugu becomes an OPT-IN premium backend alongside Atoma (default) + Phala + Venice + Bedrock. Buyer picks Fugu on `/openloop/hire/[agent]` when the loop needs multi-model orchestration. **Priority: P2.** Deliverable: new provider file (~500 LOC) + smoke test. Ships day after OpenX S1 (Jul 14).

**M5 — arb-loop × Fugu as EVM-side inference backend** — ~14h, ride-along in arb-loop heavy v0.1 sprint Aug 1-30. Sister to M4 for the Arbitrum-side loop. Uses OpenAI-compatible endpoint (no chain-specific code). **Priority: P2.** Deliverable: new provider file (~500 LOC) + smoke test. Ships alongside arb-loop main deploy Aug 25.

**M6 — Kinetic × TAID + TinySwallow on-Somnia small-model card generator** — ~16h, Q4 candidate after Kinetic v2 mainnet Jul 3. TAID + TinySwallow are Sakana's small-model-distillation stack designed for edge/on-device inference; Kinetic's card generator currently runs Qwen3-30B on Somnia validator-consensus infra. TAID + TinySwallow would let Kinetic ship a "lightweight card variant" that runs at 10x lower cost per card + a "sovereign-Vietnamese card variant" fine-tuned via Evolutionary Model Merge on Vietnamese card corpus. Composes with Somnia's deterministic validator-consensus AI primitive (bit-identical output across validators). **Priority: P3 (Q4).** Deliverable: PRD scoping (~2h) + prototype card generator on TinySwallow (~14h) shipped Oct 2026.

**M7 — n-payment × paid-MCP callable Fugu + Marlin adapters** — ~12h, ride-along in n-payment v0.30 sprint Jul 1 — Sep 21 (already locked in Jun 29 revenue deep-dive). Ships 2 new adapters at `src/adapters/sakana-fugu.ts` + `src/adapters/sakana-marlin.ts` that wrap Sakana's OpenAI-compatible endpoints inside n-payment's `paidTool()` primitive, letting any agent call Fugu / Marlin via `fetchWithPayment(url)` with per-request USDC settlement. Positions n-payment as the **canonical agentic-payment gateway to Sakana's premium APIs**. Sakana's Fugu Ultra pricing ($5/M in + $30/M out) becomes a natural per-call product in the paid-MCP federator. **Priority: P2.** Deliverable: 2 adapters + example in `examples/sakana/` + Substack #23 mention.

**M8 — HyperMove × WebMCP-callable Fugu demo** — ~4h, ride-along in HyperMove Sprint 2 Jul 8-14. hypermove.dev/portal/fugu-demo — a live agent-callable dApp where a visiting AI agent reads the `.well-known/webmcp.json` manifest, invokes Fugu Ultra through n-payment (M7 adapter), pays $0.01 USDC on Base, gets an orchestrated Fugu response, and displays it inline. First public **WebMCP + Fugu + paid-MCP composition** on the internet. **Priority: P3.** Deliverable: 1 new HyperMove portal route + demo. Ships alongside HyperMove Sprint 2 Fri Jul 14.

## Total Pham marginal engineering effort

| # | Move | Product | Hours | Q3 window |
|---:|---|---|---:|---|
| M1 | 4-PRD sprint | OpenX | 80 | Jul 7 — Aug 1 |
| M2 | DGM wrapper agents | bd-team | 8 | Fri Jul 25 |
| M3 | Marlin Recall pipeline | sui-memory | 10 | Week 2 Jul 8-14 |
| M4 | Fugu Sui backend | OpenLoop | 14 | Jul 14 (post-S1) |
| M5 | Fugu EVM backend | arb-loop | 14 | Aug 25 |
| M6 | TAID card generator | Kinetic | 16 (Q4) | Oct 2026 |
| M7 | Fugu + Marlin adapters | n-payment | 12 | v0.30 sprint Jul-Sep |
| M8 | WebMCP × Fugu demo | HyperMove | 4 | Jul 14 |
| | **Total Q3** | | **142h** (M1-M8 minus Q4 M6) | 90 days |
| | **Per-day** | | **1.6h/day** | ~2% of 60h/wk cap |

Q4 Kinetic M6 adds another 16h in Oct 2026 = ~158h total across Q3+Q4.

**Marginal effort observation:** M1 dominates at 80h (OpenX). M2 + M3 + M8 are trivial (~22h combined) and ship in the first 2 weeks. M4 + M5 + M7 are ride-alongs inside sprints Pham is already running for OpenLoop / arb-loop / n-payment; combined they add ~40h without slipping any prior calendar. **Full portfolio Sakana integration = OpenX PRDs S1-S4 + ~62h across other 6 products = feasible inside existing Q3 sprint capacity.**

## 3 killer cross-product compositions

**K1 — Sakana + OpenX + sui-memory unified pitch: "the only agentic marketplace where every buyer prompt runs on multi-agent Fugu orchestration + persona stability, every seller agent self-improves via DGM against user paid_calls, and every long-form output stored as sovereign memory the buyer owns forever via Walrus."** Composition of M1 + M3. Substack #23 hero anchor. Reciprocal Sakana blog case study target. Estimated close-rate uplift 20% on OpenX design-partner ask (Sakana + 3 flagship customer names + 1 sovereign-memory reference is stronger than Sakana + 1 marketplace alone).

**K2 — n-payment federator + Sakana premium tier: "paid-MCP.phamnim.dev now lists Fugu Ultra + Marlin alongside Anthropic + OpenAI + Circle Marketplace + Coinbase App Store as premium APAC-sovereign backends."** Composition of M7 + n-payment v0.30 Federator (already scoped Jun 29 deep-dive). Every OpenX / OpenLoop / arb-loop / Kinetic / HyperMove agent that needs premium orchestration hits Fugu through the federator. Sakana gets zero-touch distribution across 5+ workspace products. **We become Sakana's canonical Web3-native distribution rail.**

**K3 — bd-team DGM lead-DM-replier as Substack #24 case study + Sakana blog cross-post**. Composition of M2 + Substack pipeline. *"How we made our BD agent 30% better in 6 weeks by installing Darwin Gödel Machine self-improvement — same pattern Sakana AI shipped in production."* This becomes Sakana's flagship case study for DGM outside academic + finance verticals; a small-team BD agency using DGM to iterate BD replies is the exact "AI Scientist for non-scientists" narrative Sakana wants. Zero-cost cross-promo unlock.

## Sequencing calendar

| Week | Ship |
|---|---|
| **W1 Jul 7-11** | Send updated OpenX × Sakana DM to David Ha (Fri Jul 4 morning UTC to be safe post-ban-lift news cycle) + start PRD-S1 Fugu backend (M1) + M8 HyperMove WebMCP × Fugu demo drafting |
| **W2 Jul 14-18** | Ship M8 HyperMove demo · start M4 OpenLoop Fugu backend · start M3 sui-memory Marlin Recall · continue M1 (S2 DGM seller) |
| **W3 Jul 21-25** | Ship M2 bd-team DGM wrappers · continue M1 (S3 TRINITY) · start M7 n-payment Fugu + Marlin adapters |
| **W4 Jul 28-Aug 1** | Ship M1 all 4 PRDs (S4 Conductor) · ship M3 sui-memory Marlin Recall MCP tool · ship M7 n-payment adapters · Substack #23 publish |
| **W5-8 Aug 4-30** | Ship M5 arb-loop Fugu backend (Aug 25) alongside arb-loop main deploy · monitor Sakana DM reply · draft Substack #24 DGM case study |
| **W9-12 Sep** | Case study close-out · pursue Japan Q4 pilot via Marlin cross-listing |
| **Q4 Oct** | Ship M6 Kinetic TAID card generator |

## Q3 pipeline impact rollup

Combined weighted EV from the 3 killer compositions:

| Composition | EV | Weight | Weighted |
|---|---|---:|---:|
| K1 OpenX design-partner + sui-memory reciprocal | $30K | 40% | $12K |
| K2 n-payment federator × Sakana | $25K | 30% | $7.5K |
| K3 bd-team DGM Substack + Sakana blog | $10K | 60% | $6K |
| + M8 HyperMove first-of-a-kind demo (Substack #23 side story + Cursor MCP + Anthropic Skills reciprocal listing) | $20K | 40% | $8K |
| + Japan Q4 pilot conversation via Marlin cross-listing | $30K | 25% | $7.5K |
| + Vietnamese tutorial Week-N cross-link driving APAC DevRel reads | $8K | 50% | $4K |
| **Total additive Q3 unified pipeline** | | | **~$45K** |

## Locked sentence

> *"Yesterday's OpenX × Sakana session locked 4 PRDs and scoped ~80 hours for OpenX-vertical integration. This session extends the analysis across all 8 workspace products and adds ~62 hours of ride-along work over Q3, unlocking three killer cross-product compositions: (K1) OpenX × Sakana × sui-memory — the only agentic marketplace where every buyer prompt runs on multi-agent Fugu + persona stability, every seller agent self-improves via DGM, and every long-form output stored as sovereign memory the buyer owns forever; (K2) n-payment federator × Sakana — Fugu Ultra + Marlin become premium APAC-sovereign backends listed alongside Anthropic + OpenAI + Circle + Coinbase App Store, giving Sakana zero-touch Web3-native distribution across 5+ products; (K3) bd-team DGM lead-DM-replier — internal proof-of-pattern becomes Sakana's flagship 'DGM outside academic finance' case study for Substack #24 + Sakana blog cross-post. Total 142 Pham hours over Q3 = 1.6h/day within existing cap. +$45K weighted Q3 EV additive. All 8 products get Sakana-adjacent moves without slipping any prior calendar."*
