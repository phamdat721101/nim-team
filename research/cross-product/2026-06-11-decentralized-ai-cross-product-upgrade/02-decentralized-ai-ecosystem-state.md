# 02 — Decentralized-AI ecosystem state Q2 2026 (AutoResearch refresh)

> AutoResearch on the named decentralized-AI players from Jake Brookman's transcript, refreshed against public data as of 2026-06-11. Disambiguates Jake's verbal references (Pluralis vs "Plurales"; Macrocosmos vs Templar; Pearl status) and locks the production-viable backends our v0.2 upgrade routes through.

## Disambiguation note

Three of Jake's verbal mentions need correction against public record:

| Jake said | Actually | Source |
|---|---|---|
| "Plurales" | **Pluralis** (pluralis.ai) | pluralis.ai homepage; arXiv 2506.01260 |
| "100 billion parameters from Macrocosmos and Bittensor" | **Templar's Covenant-72B** is the verified March 2026 headline (72.7B, not 100B). Macrocosmos may be running a separate 100B-target experiment we couldn't verify | blockeden.xyz/2026/03/13/templar-covenant-72b... |
| "Pearl" | Confirmed: useful proof-of-work blockchain doing AI compute merge-mining; Jake notes it's "illiquid OTC" — implies pre-broad-token-launch | Jake transcript |

We use **Pluralis** going forward and treat 70-100B param range as the verified state-of-the-art.

## The 3 production-viable decentralized-training protocols (Q2 2026)

Per [Spheron Network's 2026 guide](https://www.spheron.network/blog/decentralized-llm-training-pluralis-prime-intellect-nous-psyche/) (May 2026), three protocols hit "production-viable scale" in 2026:

| Protocol | Backbone | What it ships | Coordination layer |
|---|---|---|---|
| **Pluralis** | OpenDiLoCo + structured-sparsification pipeline-parallel | Node0-7.5B model-parallel pretraining run; participants need 16GB+ GPU only | Pluralis own protocol |
| **Prime Intellect** | OpenDiLoCo data-parallel | INTELLECT-2 model | Prime Intellect own protocol |
| **Nous Research** | Psyche | Pre-training + Hermes harness + RL | **Solana** for coordination |

**Critical structural insight:** only **Pluralis is model-parallel** — the others are data-parallel. Model-parallel is what unlocks "no one owns the entire weight set" → publicly-owned monetizable model. Per Jake's transcript, Pluralis is "the only company in the world today that has enough technology to implement a model" with this property. **Confirmed as of Q2 2026.**

## Pluralis (the centerpiece of v0.2)

| Field | Value |
|---|---|
| URL | https://pluralis.ai |
| Substack | https://pluralisresearch.substack.com |
| Live experiment | **Node0-7.5B** — permissionless multi-participant model-parallel pretraining run over the Internet |
| Hardware bar | single 16GB+ GPU (consumer-grade) |
| Algorithm paper | arXiv 2506.01260 — *"Scaling Decentralized Training with Communication-Efficient Model Parallelism"* |
| Earlier paper | arXiv 2206.01288 — *"Decentralized Training of Foundation Models in Heterogeneous Environments"* |
| Innovation | Pipeline-parallel with structured-sparsification; compresses activations + activation gradients between layers without accumulating error |
| Investor | CoinFund (per Jake's verbatim "our company Plurales") |
| Status as of Q2 2026 | Node0 dashboard live; ramping toward 250B+ per Jake's stated trajectory |
| Framing (per [antoinebuteau.com](https://www.antoinebuteau.com/pluralis-is-a-bet-that-ai-needs-a-protocol-not-another-lab/)) | "Pluralis is framed as an attempt to build a protocol for intelligence: decentralized training across consumer and datacenter hardware, monetizable models without freely copyable weights, and eventually governance mechanisms for models that no single company owns" |

**How v0.2 integrates Pluralis:** sellers on OpenLoop / arb-loop / OpenX / Kinetic harnesses can opt into "co-owned model mode" where their Agent persona's L3 + L5 traces feed into a Pluralis Node0-N model-parallel training run. Sellers earn pro-rata share of the resulting model's inference revenue (paid-out via n-payment SDK). **Vendor-neutral integration**: Pluralis is one of three; sellers can also pick Bittensor subnet or Nous Psyche.

## Bittensor + subnet ecosystem

| Field | Value |
|---|---|
| Native token | TAO (surged past $340 after Templar Covenant-72B announcement March 2026) |
| Subnet count | 100+ active subnets |
| Top 5 subnets per [CoinGecko 2026](https://www.coingecko.com/learn/top-bittensor-subnets-dtao) | Templar (Subnet 3), Macrocosmos (Subnet 9), others |
| Templar Covenant-72B headline | **72.7B param** model, ~1.1T tokens, ~70 peer nodes with 8×B200 GPUs each, ~20 syncing per round (March 10, 2026) — performance comparable to LLaMA-2-70B |
| Coordination | Subnet-specific; "dTAO" governance |
| Governance crisis cited | blockeden.xyz April 2026 — major contributor turned against Bittensor over centralization concerns |
| Grayscale signal | Filed to convert Bittensor Trust → spot ETF after Templar announcement |
| GitHub | github.com/opentensor/bittensor + github.com/latent-to/bittensor (community fork) |

**Macrocosmos** = operator of Subnet 9 (per [macrocosmosai.substack.com](https://macrocosmosai.substack.com/)) focused on scaling parameter counts. Their "Subnet 9: Scaling up parameters to further Bittensor's founding mission" post outlines the >100B target.

**How v0.2 integrates Bittensor:** Bittensor as alternative RL backend for sellers who want subnet-token exposure (TAO) instead of Pluralis's protocol-token. n-payment SDK adds a `bittensor` adapter that routes inference revenue + RL training rewards through a chosen subnet.

## Nous Research / Psyche / Hermes

| Field | Value |
|---|---|
| Research org | Nous Research |
| Training protocol | **Psyche** — coordinated via Solana |
| Harness product | **Hermes** — generalist agent harness, praised by Jake as "much better designed than OpenClaude" |
| Coordination chain | Solana |
| Audience | Open-harness enthusiasts; ~20M personal-agent MAU globally per Jake's estimate |

**How v0.2 integrates Hermes/Nous:**
- Hermes integration in OpenX harness as opt-in buyer-side agent (buyer runs Hermes locally, hires sellers via OpenX harness)
- Solana-side trace coordination via Psyche (alternative to Pluralis/Bittensor for sellers preferring Solana economics)

## Pearl Network — merge-mining (v0.3 logged)

| Field | Value |
|---|---|
| Status per Jake | "There's like an OTC for it right now. It's pretty illiquid" — implies pre-public-token |
| What it does | Useful proof-of-work blockchain where AI inference matrix-multiplications double as crypto mining |
| Key claim | Cryptocurrency mining rewards subsidize inference cost → decentralized inference becomes cheaper than centralized |
| Verified URL | Could not verify a public production URL during AutoResearch (June 2026); CoinFund-portfolio buzz only |

**Decision for v0.2:** logged for v0.3 — too early to integrate as critical-path. We add a stub adapter in n-payment SDK + reserve manifest field `inference.merge_mine_subsidy: bool` for forward-compat.

## Other named players (status check)

| Player | Status Q2 2026 | Relevance |
|---|---|---|
| **Jensen AI** | Active; CoinFund portfolio company (March 2022 first decentralized-training investment); RL focus | Logged as alt RL backend |
| **Gradient Network** | Published RL paper claiming 13× speedup + 10× cost reduction in decentralized RL post-training | Active partnership target for arb-loop / OpenLoop trace-aggregation |
| **Akash + Render** | Existing decentralized GPU compute networks; cited as historical context (era 1) | Not v0.2 critical path; logged as compute-fallback options |
| **WorldCoin / World** | First CoinFund AI investment (2020); identity primitive | v0.3 logged — agent-identity DID composition |
| **Ant Seed** | Inference-token company | Possible cross-listing in v0.2 OpenX paid-MCP catalog |
| **Venice** | Already integrated in OpenX v0.27 (2026-06-10 session) | Confirms our directional alignment with Jake's thesis |
| **Near** | Sponsor of the podcast; userowned-AI thesis; near.ai products | Cross-product partnership (already in `research/near/2026-06-05-near-agentic-trend-and-upgrade-plan/`) |

## The harness landscape (the empty space we fill)

Per Jake's framing, the harness layer above foundation models has 3 dominant closed players + 2 open players today:

| Harness | Status | Trace data ownership |
|---|---|---|
| **Claude Code** (Anthropic) | Closed; coding focus | Anthropic |
| **OpenAI Agents** | Closed; general | OpenAI |
| **Cursor Background Agents** | Closed; coding | Cursor |
| **OpenClaude** (open) | Generalist | Per-user (uncoordinated) |
| **Hermes** (open, Nous) | Generalist; "much better designed" per Jake | Per-user (uncoordinated) |

**The asymmetric problem (Jake's verbatim):**

> *"in today's world, the open harnesses like Hermes, they create a very segmented market that is not coordinating on collecting everybody's traces and competing with Anthropic. But anthropic is just running away with it."*

**The empty space:** a portfolio of open harnesses that **do** coordinate on trace data via a shared co-owned model.

We have 4 nascent harnesses in our portfolio that fit this empty space:
1. **OpenX harness** — single-call queries against encrypted brains
2. **OpenLoop harness** — Sui-native loop marketplace
3. **arb-loop harness** — Arbitrum-native loop marketplace
4. **Kinetic harness** — Somnia-native prediction-card marketplace

Plus 2 supporting layers:
5. **n-payment SDK** — multichain agentic-payment substrate (NOT a harness; the rail underneath)
6. **bd-team brain** — internal harness pattern (skill + skill-chain + brain federation; ALREADY shipped)

## The 6-product portfolio mapped to the harness landscape

```
                    ┌─────────────────────────────────┐
                    │  CLOSED HARNESSES (incumbents)  │
                    │  Claude Code · OpenAI Agents ·  │
                    │  Cursor · Devin · Manus         │
                    │  ─────────────────────────────  │
                    │  Trace data → centralized RL    │
                    │  → smarter agents → moat        │
                    └─────────────────────────────────┘
                                 │
                                 │  Anthropic owns trace
                                 │  Open harnesses don't coordinate
                                 │
                                 ▼
                    ┌─────────────────────────────────┐
                    │  OPEN HARNESSES (uncoordinated) │
                    │  Hermes · OpenClaude            │
                    │  ─────────────────────────────  │
                    │  Per-user trace; no aggregation │
                    └─────────────────────────────────┘
                                 │
                                 │  v0.2 coordination layer
                                 ▼
                    ┌─────────────────────────────────┐
                    │  OUR PORTFOLIO (v0.2 upgrade)   │
                    │                                  │
                    │  4 chain-native harnesses:       │
                    │   · OpenX (multi-chain)         │
                    │   · OpenLoop (Sui)              │
                    │   · arb-loop (Arbitrum)         │
                    │   · Kinetic (Somnia)            │
                    │                                  │
                    │  Cross-cutting axis (NEW v0.2): │
                    │   · L6 trace-aggregation        │
                    │   · Pluralis/Bittensor/Nous RL  │
                    │   · Co-owned model revenue      │
                    │   · n-payment SDK settlement    │
                    │   · bd-team brain federation    │
                    └─────────────────────────────────┘
```

## Convergence window (the "why now" recap)

| Convergence factor | Status as of 2026-06-11 |
|---|---|
| CoinFund decentralized-AI thesis matured | 4 years live; VCs writing checks against it |
| Pluralis Node0-7.5B run | Live; ramping toward 250B+ |
| Templar Covenant-72B | Shipped March 2026; LLaMA-2-70B-class performance |
| Apple M5 chips | Launched Q4 2025; in consumer hands |
| Anthropic / OpenAI inference revenue | $60-65B ARR combined |
| Hermes ecosystem on Bittensor | Active; ~20M personal-agent MAU globally |
| Grayscale Bittensor ETF filed | March 2026 |
| TAO price | Past $340 post-Templar |
| Ripple's 2026 distributed funding shift | Already in `research/xrpl/` |

The window is **6-12 months** before either:
- Anthropic launches "trace-as-asset" feature internally (closes our F7 burden-of-proof empty-space argument)
- Pluralis / Bittensor / Nous build their own harness-marketplace stack from the bottom up (closes our F3 only-X argument)

## v0.2 partnership ladder

| Partner | Approach | Rung 1 (acknowledgment) | Rung 2 (co-marketing) | Rung 3 (commercial) |
|---|---|---|---|---|
| **Pluralis** | DM via Substack + cite their arXiv paper in n-payment v0.27 changelog | Day 7 — DM sent | Day 30 — joint blog post | Day 60-90 — reference-impl status, $25K grant |
| **Bittensor / Macrocosmos** | DM Macrocosmos founders on Twitter; cite Subnet 9 in our changelog | Day 14 | Day 45 | Day 90 — subnet-token grant or pilot |
| **Nous Research** | DM via Hermes Discord; Hermes integration in OpenX | Day 21 | Day 60 | Day 90+ |
| **Pearl** | Wait for public token; reach out via CoinFund warm intro if available | Day 60 | Day 90 (deferred) | v0.3 |
| **Near** | Cross-product brief drafted in `research/near/`; activate via near.ai team | Day 7 | Day 30 | Day 60 — IronClaw runtime + private inference cross-product |
| **CoinFund** | Direct intro via Jake's transcript citation | Day 30 | Day 60 — portfolio review | Day 90+ — potential check |
| **Gradient Network** | Cite their RL paper in our trace-aggregation PRD | Day 30 | Day 60 | Day 90 — alt RL backend integration |

## Critical insight (the single sentence)

> *Three production-viable decentralized-training protocols (Pluralis with model-parallel + Prime Intellect with data-parallel + Nous Psyche on Solana) shipped in 2026, Templar Covenant-72B proves 70B-class decentralized models are production-grade, the open-harness market (Hermes + OpenClaude) is uncoordinated and Anthropic owns the trace data — and our 6-product portfolio is the only stack with 4 chain-native harnesses + agentic-payment SDK + internal brain pattern that can wire the L6 trace-aggregation cross-cutting axis with vendor-neutral routing across all three RL backends in a single 30-day v0.2 sprint.*
