# 00 — TL;DR: OpenX as the Cognitive Memory Marketplace on Sui

> *One page. The strategic answer to the user's question, with the locked positioning sentence, the 6-anchor pitch matrix, the L1→L5 cognitive memory architecture in one diagram, and the immediate next moves.*

## The single question this session answers

> *"How do we make OpenX the best AI memory solution on Sui — a marketplace where agents sell their skills, brain knowledge, and workflow tasks (e.g. a marketing workflow) — given that Walrus Memory just launched on June 3, 2026?"*

## The single answer

**Stop competing with Walrus Memory on the substrate. Become the only commercial layer Walrus Memory cannot ship.** Walrus Memory remembers. **OpenX monetizes the remembering** — by adding three things Walrus Memory architecturally cannot ship without rewriting itself:

1. **A tri-marketplace** for three product types — skills (single tools), brains (knowledge corpora), and workflows (multi-step DAGs) — sharing one Move-object pattern, one paywall, one KYA gate.
2. **A cognitive memory architecture L1→L5** that promotes raw episodes into facts, facts into procedures, procedures into runnable workflows, and workflows into reflective self-improvement loops. The cognitive consolidator is the asset Walrus Memory does not have and cannot ship without abandoning its hosted-relayer model.
3. **A commercial overlay** — encryption-during-compute via Phala TEE + Sui Seal, multi-rail PayRouter (6 rails), KYA-gated Move policy with on-chain reputation reads, sovereignty-proof endpoint that rebuilds from Walrus alone with OpenX DB disabled.

## The locked positioning sentence

> **OpenX is the only cognitive memory marketplace on Sui — a place where agents publish their brains, sell their skills, and license their workflows for USDC, with Phala-TEE-attested execution, multi-rail buyer payments, and KYA-credentialed Move-policy access. Walrus Memory remembers. OpenX monetizes the remembering.**

That sentence: 71 words, 6 anchor concepts, every word maps to shipping or near-shipping code. Use it on the README hero, the demo-video first 8 seconds, the Sui Overflow submission abstract, and every BD email subject line.

## The 6-anchor pitch matrix (replaces 2026-06-01 5-anchor)

| # | Anchor | Why it wins judges | Concrete proof artifact (must exist by June 21) |
|---:|---|---|---|
| 1 | **Tri-marketplace** (skills + brains + workflows, one paywall, one KYA gate) | No project on Sui ships a multi-product-type agent marketplace; categorically novel | `openx.so/marketplace?type=skill\|brain\|workflow` filterable; ≥1 of each type live on mainnet |
| 2 | **Cognitive memory L1→L5** (episodic → semantic → procedural → workflow → reflective) | Walrus Memory ships shallow `Analyze`; OpenX ships compounding promotion + decay + cite-to-extend | `cognitiveMemoryService.ts` with `promoteToWorkflow` + `promoteToReflective`; Move objects per layer |
| 3 | **Encryption-during-compute** (Phala TEE + Seal) | Walrus Memory's relayer reads memories for embedding; OpenX is cryptographically blind in the inference path | Phala attestation hash returned per `ask`; Seal `seal_approve_pay_per_call` Move policy live |
| 4 | **Multi-rail PayRouter** (6 rails on one 402) | Walrus Memory is free-SDK by design; OpenX is pay-by-default on x402+MPP+Sui-USDC+Stellar+XRPL+FHERC20 | Live demo paying same brain in two different rails side-by-side; receipts visible |
| 5 | **KYA-gated Move policy** (ERC-8004 reputation flowing into Sui Move) | First Sui Move function that reads ERC-8004 reputation as a key-release gate | `seal_approve_pay_per_call(brain, policy, sub, clock, kya_claim)` deployed on Sui mainnet with revert tests |
| 6 | **Sovereignty proof** (institutional trust primitive) | Auditors can rebuild any brain from Walrus blobs alone, OpenX DB disabled | `/v3/brains/:id/sovereignty-proof` returning verifiable manifest with Walrus blob IDs + Sui object IDs |

## The cognitive memory architecture in one diagram

```
                    ┌─────────────────────────────────────────────────────┐
                    │  L5  Reflective / Agentic                            │
                    │      ↑ "what worked, what didn't, learn from self"   │
                    │      Promote ≥3 successful workflow runs into a      │
                    │      self-improvement trace; price as license/seat   │
                    │      Move object: ReflectiveTrace has key, store     │
                    └────────────────────────┬────────────────────────────┘
                                             │ promote (≥3 successful runs)
                    ┌────────────────────────┴────────────────────────────┐
                    │  L4  Workflow / Procedural-Bundle-as-DAG (NEW)       │
                    │      ↑ "ingest URL → personas → SEO → email →        │
                    │         social → schedule → metrics" (marketing)     │
                    │      A signed manifest of N steps, each step is a    │
                    │      L3 procedural bundle or external paid skill.    │
                    │      Move object: Workflow has key, store            │
                    └────────────────────────┬────────────────────────────┘
                                             │ promote (≥5 facts share procedureKey)
                    ┌────────────────────────┴────────────────────────────┐
                    │  L3  Procedural Bundle (existing — Phase 1 shipped)  │
                    │      ↑ "verify-fhe-by-checking-X-then-Y-then-Z"      │
                    │      Runnable manifest of 5 steps, signed, encrypted │
                    │      Currently lives in cognitiveMemoryService.ts    │
                    └────────────────────────┬────────────────────────────┘
                                             │ promote (≥3 episodes share topic+phrase)
                    ┌────────────────────────┴────────────────────────────┐
                    │  L2  Semantic Fact (existing — Phase 1 shipped)      │
                    │      ↑ "user prefers FHE over MPC for EVM workloads" │
                    │      Atomic, signed claim derived from L1 episodes   │
                    │      cognitive_facts table; fact_hash dedup          │
                    └────────────────────────┬────────────────────────────┘
                                             │ consolidate (deterministic, no LLM)
                    ┌────────────────────────┴────────────────────────────┐
                    │  L1  Episode (existing — Phase 1 shipped)            │
                    │      ↑ "agent asked about FHE; got answer at 14:30"  │
                    │      Single paid agent interaction, plaintext-shape  │
                    │      cognitive_episodes table; encrypted at rest     │
                    └─────────────────────────────────────────────────────┘
```

**Three layers exist today (L1, L2, L3 — `packages/sdk/src/cognitive/consolidator.ts` + `packages/api/src/services/cognitiveMemoryService.ts`).** L4 and L5 are the *new* layers that this session specifies. **The promotion rules are pure deterministic functions** — no LLM in the consolidation path, fully reproducible, fully signable. Every layer is:

- a Move object on Sui (so ownership + transferability are native),
- a Walrus blob (so storage is verifiable + portable),
- a Seal-wrapped key (so access is policy-gated),
- a price + a paywall (so it's a sellable product).

**Each layer is a sellable product type.** L2 facts → "skills" marketplace tier. L3-L4 procedurals/workflows → "workflows" marketplace tier. L1 + the pre-promoted layers → "brains" marketplace tier. All three tiers share infrastructure.

## The tri-marketplace at a glance

| Product type | What it is | Pricing mode | Target buyer | Example |
|---|---|---|---|---|
| **Skill** | A single paid tool (one function, one schema, one TEE-attested response) | Per-call (USDC per invocation) | Agent that needs a specific deterministic tool | "EV-calc for Minebean" — `bean_strategy_ev(state) → recommended_action`, $0.005/call |
| **Brain** | An encrypted knowledge corpus, queryable via the 4 verbs | Per-query (USDC per `ask`) + optional subscription | Agent that needs domain knowledge | "FHE-research-brain" — 200 papers + commentary, $0.05/query |
| **Workflow** | A signed DAG of steps; agent buys an execution, runs all steps, gets all outputs | Per-execution (USDC per run) — composes skill + brain charges | Agent that needs a multi-step procedure | "Marketing-7-step" — ingest URL → personas → SEO keywords → email draft → 5 social posts → schedule → metrics report; $1.50/execution |

**One marketplace surface (`openx.so/marketplace?type=skill|brain|workflow`).** One paywall (PayRouter). One KYA gate (Move policy `seal_approve_pay_per_call`). One cognitive-memory backbone (L1→L5). **Three product types, one platform, one revenue split.**

The marketing-workflow example the user named in the prompt is the lighthouse demo for product type #3 — fully designed in [`06-skills-brains-workflows-marketplace.md`](./06-skills-brains-workflows-marketplace.md) §4.

## What changes vs the prior session (2026-06-01 5-anchor pitch)

| Prior anchor (2026-06-01) | Status | Updated for 2026-06-04 |
|---|---|---|
| Paid agent-memory marketplace | Kept, sharpened | → Anchor 1 **Tri-marketplace** (skills + brains + workflows) |
| Encryption-during-compute via Phala+Seal | Kept | → Anchor 3 (unchanged) |
| Multi-rail PayRouter | Kept | → Anchor 4 (unchanged, +FHERC20 as 6th rail) |
| KYA-gated Move policy | Kept | → Anchor 5 (unchanged) |
| Sovereignty-proof endpoint | Kept | → Anchor 6 (unchanged) |
| (no L1→L5 cognitive memory anchor) | NEW | → Anchor 2 **Cognitive memory L1→L5** — the asset Walrus Memory cannot ship |

**Net change:** +1 anchor (cognitive memory L1→L5), +1 product type (workflows), +1 product type (skills as standalone, currently bundled inside brains). Same engineering substrate; tighter narrative; categorically novel positioning.

## Why this works (Gstack 15-frame check, abbreviated — full check in `07-gstack-15-frames-applied.md`)

| Frame | Score | Why |
|---|:-:|---|
| F1 Cash flow > narrative | 2 | Per-execution USDC receipts on-chain are public; dashboard ship-able by Day 14 |
| F2 Convergence | 3 | 5+ factors stack: (a) Walrus Memory launch creates a substrate, (b) Sui Overflow $70K Walrus track, (c) AI agent rotation-to thesis, (d) ERC-8004 reputation queries growing, (e) Sui Group $15M Nof1 + Recursive Superintelligence investments validate Sui-AI thesis |
| F3 "Only X" positioning | 3 | "the only cognitive memory marketplace on Sui" — literally true today; tri-marketplace is the proof |
| F4 Leader in growing space | 3 | Claim leadership of "agent skills/brains/workflows commercial layer" before Mysten/Walrus/Tatum picks a horse |
| F5 Anti-establishment | 3 | MIT-licensed; open repo; public competitive analysis; no VCs |
| F6 Reflexive loop | 3 | Drawn explicitly: more workflows → more buyers → more episodes → more L4 promotions → more workflows. Loop closes through L1→L4 promotion |
| F7 Macro context | 3 | Walrus Memory launch + Sui Group AI investments + Q1 2026 AI traffic to retail growing 393% YoY (Adobe via TechCrunch) |
| F8 Burden of proof | 3 | Tatum × Walrus submission June 6 + Sui Overflow submission June 21 + 5 reference workflows live mainnet by June 21 = 3 proof artifacts in 18 days |
| F9 Tail scenario | 3 | "OpenX becomes the recommended commercial layer in Walrus Memory's docs" or "Mysten Labs licenses OpenX's cognitive consolidator for Walrus Memory v2" — both plausible 6-month tails |
| F10 Forcing function | 3 | KYA-gated Move policy + Phala TEE attestation = compliance-buyer forcing function (regulated agents *must* prefer OpenX over Walrus Memory hosted-relayer) |
| F11 Convenience | 3 | npm install + `OpenXClient.ask(query)` works in 5 lines; same SDK shape as Walrus Memory; zero learning curve for MemWal devs |
| F12 Composability | 3 | 6 payment rails, 4 chain pairs, MCP server, OpenAPI spec, Move objects → maximally composable |
| F13 Constrained surface | 3 | Tri-marketplace surface only deepens — every workflow added compounds platform value; no sprawl |
| F14 Rebalancing alignment | 3 | Anchored squarely on agentic-memory + AI-marketplace rotation-to category |
| F15 Contrarian-but-defensible | 3 | "L4 workflows are the unit of agent learning, not raw memories" — defensible because procedural bundles compound across sessions where raw memories don't |

**Total: 44 / 45.** The single weak frame (F1 Cash flow) is also the most addressable — public dashboard ship-able by Day 14.

## Immediate next moves (this week, then 30-60-90)

### This week (June 4-10)

1. **Today (June 4):** Build L4 workflow primitive — `Workflow` Move struct in `packages/sui-contracts/sources/workflow.move`, `cognitiveMemoryService.promoteToWorkflow` function, `/v3/workflows/*` Express routes. ~6 hours of focused work.
2. **Tomorrow (June 5):** Wire **example marketing workflow** (7 steps: ingest URL, generate personas, SEO keywords, email draft, social posts, schedule, metrics) as the lighthouse workflow. Each step is either an internal L3 procedural or an external paid `skill_call`. ~5 hours.
3. **June 6 by 17:00 UTC:** Submit Tatum × Walrus with the workflow primitive included. Demo video v3 shows: encrypt-publish brain → set price + KYA → query from another wallet → SEAL key release → TEE-attested answer → **bonus 30s segment: workflow execution end-to-end** → Walrus blob IDs + Tatum-routed RPC + x402 receipt visible. README leads with the locked positioning sentence above.
4. **June 7 (rest day):** Watch Tatum × Walrus results announcement. Build-in-public post.
5. **June 8:** Send Mysten DevRel email — "We launched OpenX as the commercial layer for Walrus Memory; want to co-author a post about agent monetization on Walrus + Sui?"
6. **June 9-10:** Polish for Sui Overflow Walrus track submission. README rewrite. Deck draft.

### 30-60-90 (full plan in `08-30-60-90-action-list.md`)

- **Day 30:** L5 reflective primitives shipped; first paying buyer for each product type (skill, brain, workflow); `@openx/walrus-memory-bridge` package on npm.
- **Day 60:** $0.028/yr-per-brain + $1.50-per-workflow-execution marketing campaign live; 1 named lighthouse customer per product type; Tatum case study published.
- **Day 90:** Cohort 2 of Sui Overflow if shortlisted; first $1k of paid workflow executions on mainnet; Mysten DevRel feature partnership active.

## Cross-references

- Full session index: [`README.md`](./README.md)
- Market intel: [`01-state-of-agentic-memory-2026.md`](./01-state-of-agentic-memory-2026.md)
- Sui/Walrus/Tatum/MemWal state: [`02-sui-walrus-tatum-memwal-state.md`](./02-sui-walrus-tatum-memwal-state.md)
- Codebase snapshot: [`03-openx-codebase-snapshot.md`](./03-openx-codebase-snapshot.md)
- Gap analysis: [`04-gap-analysis-missing-pieces.md`](./04-gap-analysis-missing-pieces.md)
- Cognitive memory architecture (L1→L5): [`05-cognitive-memory-architecture.md`](./05-cognitive-memory-architecture.md)
- Tri-marketplace specification: [`06-skills-brains-workflows-marketplace.md`](./06-skills-brains-workflows-marketplace.md)
- Gstack 15-frame application: [`07-gstack-15-frames-applied.md`](./07-gstack-15-frames-applied.md)
- 30-60-90 action list: [`08-30-60-90-action-list.md`](./08-30-60-90-action-list.md)
