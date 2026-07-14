# 03 — Our products re-cast as harnesses

> Re-position our 6-product portfolio in Jake Brookman's harness paradigm. Today we describe these products as "marketplaces" + "SDK" + "internal brain". Jake's transcript reveals the higher-leverage frame: **4 chain-native harnesses + 1 multichain payment substrate + 1 internal-pattern proof**. This file locks the new product-positioning vocabulary that gets used in every v0.2 PRD, every BD pitch, and every Substack post going forward.

## The frame shift

| Concern | Today's positioning | v0.2 positioning |
|---|---|---|
| What is OpenX? | "Brain marketplace where buyers hire agents for marketing/finance/research" | **OpenX harness** — single-call query harness over multi-vendor encrypted brains, trace-coordinated across buyers |
| What is OpenLoop? | "Sui-native loop marketplace" | **OpenLoop harness on Sui** — multi-iteration agentic-task harness with on-chain attestation |
| What is arb-loop? | "Arbitrum-native loop marketplace (sister to OpenLoop)" | **arb-loop harness on EVM** — same harness primitive, different chain stack |
| What is Kinetic? | "Agentic prediction-card product on Somnia" | **Kinetic harness for prediction** — validator-consensus agentic-prediction harness |
| What is n-payment? | "Agentic payment SDK across 27 chains × 14 protocols" | **n-payment substrate** — the multichain agentic-payment rail every harness settles on |
| What is bd-team? | "BD/research workspace using brain-skill + skills + skill-chains" | **bd-team internal harness** — the cross-product brain federation pattern; proof-of-pattern that harnesses compound when traces aggregate |

## Why this re-cast matters (3 reasons)

### 1. VC pitch alignment

Generalist VCs are now hearing CoinFund's thesis. When we pitch "marketplace", VCs map us to AgentCash / BlockRun / Olas — small TAM, crowded space. When we pitch "harness", VCs map us to Hermes / OpenClaude / Cursor — large TAM, structurally important, exactly the layer above foundation models that Jake says is going to disrupt the supply chain.

### 2. Trace-data architecture lock

A marketplace doesn't *need* trace data — buyers and sellers transact and leave. A harness *requires* trace data because the harness is the layer where buyer's agent traverses the world and learns. Re-framing forces us to design v0.2 around the L6 trace-aggregation namespace as a first-class concern, not an afterthought.

### 3. Cross-product flywheel argument

4 harnesses + 1 payment substrate + 1 internal pattern is a **portfolio**. 6 products that look unrelated is just a list. Re-framing makes the cross-product flywheel obvious to outsiders (and to ourselves at a strategic level).

## The 4 harnesses (re-cast in detail)

### Harness 1 — OpenX (single-call query harness)

| Field | Value |
|---|---|
| Codebase | `/Users/phamdat/privacy/fhe-ai-context/packages/api,frontend,sdk,sui-contracts` |
| Native chain | Sui mainnet (primary) + EVM tier (Fhenix CoFHE) |
| Problem set | "Search for a specific answer from a domain-expert brain" |
| Unit of trade | One query → one answer |
| Pricing | $0.05–$1 per call |
| Foundation models routed | Phala TEE (default) + Venice (250+ models, v0.27) + Bedrock fallback |
| Trace data today | Buyer query + brain response stored in MemWal namespace (L1-L3) |
| Trace data v0.2 | + L6 trace-aggregation namespace donations to seller's co-owned RL model |
| Existing buyer interfaces | `/marketplace` web UI + MCP tools |
| v0.2 buyer interface upgrade | + Hermes / OpenClaude integration as buyer agent |
| Locked v0.2 sentence | *"OpenX is the open harness where buyers query 250+ foundation models against domain-expert brains, attested by Phala, settled by n-payment, and where trace data optionally feeds Pluralis-trained models that pay sellers per-iter inference revenue."* |

### Harness 2 — OpenLoop (Sui-native loop harness)

| Field | Value |
|---|---|
| Codebase | Same monorepo as OpenX |
| Native chain | Sui mainnet |
| Problem set | "Hire an agent for a multi-iteration autonomous task" |
| Unit of trade | One loop = N iterations until stop_condition fires |
| Pricing | $0.25–$5 per iter; $1.50–$50 per loop |
| Foundation models routed | Atoma TEE (Sui-native default) + Phala + Venice + Bedrock |
| Trace data today | L1-L5 stratified MemWal namespaces (buyer-owned L1+L2+L4; seller-owned L3+L5) |
| Trace data v0.2 | + L6 trace-aggregation namespace (cross-buyer-cross-seller aggregation) feeding seller's co-owned RL model |
| Existing buyer interfaces | `/openloop` web UI (6 routes) + 4 MCP tools (`openloop_*`) |
| v0.2 buyer interface upgrade | + local-mode buyer agent (M5 MacBook) + Hermes integration |
| Locked v0.2 sentence | *"OpenLoop is the Sui-native loop harness where buyers hire AI workers for autonomous multi-iter tasks, every iter attested via Atoma, every trace donated to a Pluralis-trained co-owned model that pays the seller per-call inference revenue, with sub-cent gas via PTB."* |

### Harness 3 — arb-loop (EVM-native loop harness)

| Field | Value |
|---|---|
| Codebase | Same monorepo as OpenX + OpenLoop |
| Native chain | Arbitrum One |
| Problem set | Same as OpenLoop (multi-iter agentic task) |
| Unit of trade | Same (loop = N iterations) |
| Pricing | Same ($0.25–$5/iter) |
| Foundation models routed | Phala (default — same as OpenX/Venice) + Aizel + Venice + Bedrock |
| Trace data today | L1-L5 via EigenDA + Arweave + Lit + EAS (per arb-loop PRD package v1) |
| Trace data v0.2 | + L6 trace-aggregation contract on Arbitrum + **Bittensor / Macrocosmos as alt RL backends** (since Arbitrum buyers may prefer TAO subnet exposure over Pluralis) |
| Existing buyer interfaces | `/arbloop` web UI + 4 MCP tools (`arbloop_*`) |
| v0.2 buyer interface upgrade | + local-mode buyer agent + Hermes integration (matching OpenLoop) |
| Locked v0.2 sentence | *"arb-loop is the EVM-native loop harness where buyers hire AI workers, traces feed a Bittensor-subnet-trained co-owned model that pays the seller subnet-token rewards, settled per-iter via Permit2 + 0xSplits + multicall, with the same Phala enclave that already attests OpenX and Venice."* |

### Harness 4 — Kinetic (prediction-card harness)

| Field | Value |
|---|---|
| Codebase | `/Users/phamdat/initia/signal/backend/app/` (Python) |
| Native chain | Somnia mainnet (50312 testnet → 5031 mainnet target Jul 3) |
| Problem set | "Generate a prediction card → 5-agent debate → swipe outcome → settle reward" |
| Unit of trade | One prediction card → one swipe (buy/sell verdict) → one settlement |
| Pricing | Per-swipe (USDC, sub-cent gas via Somnia) + per-card-generation (≈$0.001 paid endpoint) |
| Foundation models routed | Somnia validator-consensus AI (Qwen3-30B, fixed seed) + 5-agent Bedrock debate |
| Trace data today | Card generation trace + swipe history + verdict resolution data; on-chain via 4 Solidity contracts on testnet 50312 |
| Trace data v0.2 | + L6 trace-aggregation contract + **Pearl-style merge-mining stub** (logged) + cross-buyer card pattern aggregation feeding co-owned prediction model |
| Existing buyer interfaces | Telegram mini-app + web UI + Substack #2 cross-promotion |
| v0.2 buyer interface upgrade | + LiFi cross-chain swipe + Prophecy.social bridge integration (already in research/kinetic/) |
| Locked v0.2 sentence | *"Kinetic is the prediction-card harness where buyers swipe AI-generated forecasts, every card backed by validator-consensus inference on Somnia, every swipe trace donated to a co-owned prediction model trained on aggregated swipe-outcome correlations, settled per-swipe via reactive Solidity events."* |

## The 2 supporting layers

### Substrate 1 — n-payment (multichain agentic-payment SDK)

| Field | Value |
|---|---|
| Codebase | `/Users/phamdat/payment/n-payment/` |
| Position | **NOT a harness** — the rail underneath all 4 harnesses |
| Reach | 27 chains × 14 protocols (XRPL, Ethereum, Base, Arbitrum, Optimism, Solana, Sui, Stellar, Initia, Celo, Flare, Morph, Somnia, etc.) |
| Existing primitives | x402 adapter, EIP-712, Permit2, EIP-3009 (Morph), Wormhole NTT (RLUSD), Stellar SDP, XRPL trust-line + RLUSD, Initia Cosmos-SDK + LayerZero OFT, Celo CIP-64 fee abstraction |
| Existing npm | v0.6.0 → v0.23.0 (36 versions, ~765 weekly downloads) |
| v0.2 upgrade (in this session) | **trace-settlement primitive** — pay per trace donation (not just per call); **Pluralis / Bittensor / Macrocosmos / Nous Psyche adapters** so harness sellers can route co-owned-model inference revenue |
| Locked v0.2 sentence | *"n-payment is the agentic-payment substrate underneath all 4 harnesses — same SDK speaks RLUSD on XRPL, USDC on every EVM L2, Coin\<USDC> on Sui, USDm on Stellar, iUSD on Initia — and v0.27 adds trace-settlement so harness sellers earn from co-owned model inference revenue paid through Pluralis / Bittensor / Macrocosmos / Nous Psyche adapters in addition to per-call fees."* |

### Substrate 2 — bd-team (internal harness — proof-of-pattern)

| Field | Value |
|---|---|
| Codebase | `/Users/phamdat/biz-team/bd-team/` (this workspace) |
| Position | Internal harness — the BD shop is itself an agent harness for our solo-operator |
| Architecture | Skills + skill-chains + brain folder (per 2026-06-09 ai-native-upgrade-plan session) |
| Existing primitives | brain-skill (ingest YouTube/PDF/URL → markdown), skill registry (~30+ skills), 14+ skill chains, _brain/ folders shipping |
| v0.2 upgrade (in this session) | **cross-product brain federation** — each of the 4 harnesses' brains federates into the bd-team brain via brain-skill ingest of harness traces |
| Why this matters | bd-team is the **dogfood proof** — when we run our own BD pipeline through a harness pattern, we prove that harnesses compound. Investors believe what founders use themselves. |
| Locked v0.2 sentence | *"bd-team is the internal proof-of-pattern harness — every PRD that bd-team writes is itself a skill the product brains call; every product brain's traces federate back into bd-team brain; the loop validates that harnesses are not just a market frame but the operational primitive of a portfolio company."* |

## The portfolio diagram (v0.2 unified frame)

```
                            ┌─────────────────────────────────┐
                            │       4 CHAIN-NATIVE HARNESSES   │
                            │                                   │
                            │   OpenX  · OpenLoop · arb-loop   │
                            │             · Kinetic             │
                            │                                   │
                            │   (each harness owns one chain    │
                            │    + one problem set + one user   │
                            │    flow)                          │
                            └────────────────┬─────────────────┘
                                             │
                              ① harness routes inference
                              ② harness collects trace data
                              ③ harness settles per-call/iter
                                             │
            ┌────────────────────────────────┼────────────────────────────────┐
            │                                │                                │
            ▼                                ▼                                ▼
 ┌────────────────────┐          ┌──────────────────────┐          ┌────────────────────┐
 │ Foundation models  │          │ L6 trace aggregation │          │  n-payment SDK     │
 │ (routable)         │          │ (NEW v0.2 axis)      │          │  (substrate)       │
 │                    │          │                      │          │                    │
 │ Phala (default)    │          │ Per-harness L6       │          │ 27 chains          │
 │ Atoma (Sui)        │          │ namespace contract   │          │ × 14 protocols     │
 │ Aizel (alt EVM)    │          │ → routable to:       │          │                    │
 │ Bedrock (fallback) │          │  · Pluralis Node0-N  │          │ Trace-settlement   │
 │ Venice (250+)      │          │  · Bittensor Subnet  │          │ primitive (v0.27)  │
 │ Hermes (buyer)     │          │  · Nous Psyche       │          │                    │
 └────────────────────┘          │  · Gradient RL       │          │ Pluralis/Bittensor │
                                 │  · Pearl (v0.3)      │          │ /Nous adapters     │
                                 └──────────┬───────────┘          │ (v0.27)            │
                                            │                       └────────┬───────────┘
                                            │                                │
                                            ▼                                │
                                 ┌─────────────────────┐                    │
                                 │ Co-owned RL model   │                    │
                                 │ (per-harness)       │                    │
                                 │                     │                    │
                                 │ Sellers earn        │                    │
                                 │ per-call inference  │                    │
                                 │ revenue from the    │◄───────────────────┘
                                 │ co-owned model      │   payments routed
                                 │                     │   through n-payment
                                 │ Buyers donate       │
                                 │ traces voluntarily  │
                                 │ (opt-in)            │
                                 └─────────────────────┘
                                            │
                                            │ federated
                                            ▼
                                 ┌─────────────────────┐
                                 │  bd-team brain      │
                                 │  (internal pattern) │
                                 │                     │
                                 │  Per-harness brain  │
                                 │  → federates via    │
                                 │  brain-skill ingest │
                                 │  → cross-product    │
                                 │  intelligence       │
                                 └─────────────────────┘
```

## What changes for each existing PRD package

| Existing PRD | What v0.2 adds; what stays |
|---|---|
| OpenLoop PRD package v1 (Jul ship) | **Stays:** 6 Move modules, off-chain Loop Runner, 4 inference backends, MemWal L1-L5 architecture, Atoma default. **v0.2 adds:** L6 trace-aggregation Move module + Pluralis adapter |
| arb-loop PRD package v1 (Aug ship) | **Stays:** 6 Solidity contracts, EigenDA + Arweave + Lit + EAS, Phala default. **v0.2 adds:** TraceAggregation contract + Bittensor/Macrocosmos adapter |
| OpenX v0.27 (Venice integration, Jun 25 ship) | **Stays:** 3 inference backends, x402 atomic split, MCP discovery. **v0.2 adds:** harness re-positioning copy + Hermes buyer-side integration + trace donation flow |
| Kinetic v2 Somnia-Native + v3 LiFi (Jul ship) | **Stays:** validator-consensus card generator, on-chain swipe registry, reactive resolver. **v0.2 adds:** L6 trace contract on Somnia + Pearl-style merge-mining stub + cross-buyer pattern aggregation |
| n-payment v0.24 AMM v2 + v0.25 Celo (Jul-Aug ship) | **Stays:** XRPL AMM v2, Celo fee abstraction. **v0.2 adds:** v0.27 trace-settlement primitive + 4 RL-backend adapters |
| bd-team brain (already shipping per 2026-06-09 plan) | **Stays:** skills + skill-chains + brain folder. **v0.2 adds:** cross-product brain federation via brain-skill ingest of harness traces |

**Critical:** v0.2 is purely additive. Every flag is `FEATURE_*_HARNESS_V02=false` default. No existing v1 functionality changes.

## What the new vocabulary changes downstream

| Surface | Old language | v0.2 language |
|---|---|---|
| Substack post titles | "OpenLoop launches on Sui" | "Why we built 4 harnesses (and what they share)" |
| X (Twitter) bio | "n-payment SDK · 27 chains" | "Building 4 chain-native AI harnesses + the payment substrate underneath" |
| Pitch deck slide 1 | "Multichain agentic stack" | "The harness portfolio CoinFund's thesis predicted" |
| Investor email subject | "Update: OpenLoop, arb-loop shipping" | "How our portfolio maps to Jake Brookman's CoinFund thesis" |
| Hackathon submission | "OpenLoop — Sui agentic marketplace" | "OpenLoop — the Sui-native loop harness with co-owned RL via Atoma" |
| Cross-listing submissions to Phala / Venice / Atoma MCP servers | "agent marketplace" | "agentic harness with vendor-neutral trace coordination" |
| Discord intro post | "Hi, I'm Pham, building n-payment + OpenX" | "Hi, I'm Pham, building 4 chain-native harnesses + the agentic-payment substrate underneath" |
| Tequ / Angell / Thpt outreach DM | "We're authoring an XLS" | "We're the harness team authoring an XLS — XLS-x402 is the trace-settlement standard for agentic harnesses on XRPL" |

This is a positioning shift, not a product shift. **The code is the same. The story is bigger.**

## Honest risks of the re-cast

| Risk | Severity | Mitigation |
|---|---|---|
| "Harness" is unfamiliar to non-Bittensor-native audiences (e.g., enterprise buyers, Vietnamese-language audience) | Medium | Substack #N+1 explicitly defines the term + cites Jake's transcript as the framing source; Vietnamese tutorial post also defines it |
| Marketplace framing was working — re-cast confuses existing customers | Low-Medium | Internal-only language change for first 30 days; external swap on Day 30 with explicit "we used to call X marketplace, now we call X harness because…" Substack post |
| Investors hear "harness" and dismiss as buzzword | Low | Cite the named transcript + the named portfolio (CoinFund, Pluralis, Bittensor) — anchors the term in serious VC vocabulary |
| Vendor-neutrality claim weakens if Pluralis is dominant | Medium | Lock 4 RL backends in v0.2 (Pluralis + Bittensor + Nous + Gradient) and only deprecate one if it goes offline; never name Pluralis-only |
| Competitors copy the framing fast | Low-Medium | Framing is first-mover but the moat is the implementation (4 chain-native harnesses) which competitors can't fork in 6 months |

## Critical insight (the single sentence)

> *Re-casting our 6-product portfolio as 4 chain-native harnesses + 1 multichain payment substrate + 1 internal-pattern proof aligns us perfectly with Jake Brookman's CoinFund thesis, gives us a single coherent vocabulary for VC pitches and partner pitches, and forces v0.2 architecture to design around the L6 trace-aggregation namespace as a first-class concern — without changing any v1 code, only adding the cross-cutting axis that makes the portfolio look like exactly what the next 12-18 months of decentralized-AI investment will fund.*
