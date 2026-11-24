# 0G Cross-Product Build Matrix & Tactical Execution Plan — 2026-08-29

This document translates today's 5 KILLER signals (ERC-8004 trustless-agents support, x402 +
machine-economy Finance layer, live decentralized model pipeline, verifiable TEE compute + immutable
Merkle-DAG storage, and 0G's funded builder pipeline) into immediate engineering and product
execution across our **12 workspace products**. 0G is treated as a **dependency + GTM surface** for
the agent stack, not a price-ticker network.

---

## 1. Product Execution Matrix (12 Products)

| Role | Product | Today's Strategic Unlock | Immediate Engineering Action |
|---|---|---|---|
| **CORE** | [`n-payment`](file:///Users/phamdat/payment/n-payment) | **0G as rail #28 (x402 + stablecoin machine-economy)** | Add a `0g` chain adapter exposing the 0G x402 facilitator + 0G Chain stablecoin rail (mirrors existing T54 XRPL x402 surface); pin each payment proof as a Merkle root to 0G Storage for an immutable audit ledger. |
| **CORE** | [`HyperMove`](file:///Users/phamdat/hypermove/hypermove-app) | **WebMCP agents on 0G Trust Layer (ERC-8004 + TEE inference)** | Wire 0G Compute as a verifiable/TEE inference fallback (DeepSeek V4 / Llama / Qwen 3.8 via `@0gfoundation/0g-compute-ts-sdk`) and surface agent identity/attestation via ERC-8004 on 0G Chain. |
| **CORE** | [`OpenX`](file:///Users/phamdat/openx/fhe-ai-context) | **Ship the Aug-25 architected lesson/knowledge pinning to 0G Storage + dual-engine TEE eval** | Implement `@0gfoundation/0g-storage-ts-sdk` Merkle-DAG pinning for approved lessons/knowledge and the Gemini + 0G Compute dual-engine evaluation (research/openx-research session); positions OpenX as running on 0G's trust layer. |
| **VARIANT** | `OpenX-S` (Stellar) | **Cross-rail settlement corridor Stellar ↔ 0G** | Design MGUSD/stablecoin ↔ 0G Chain machine-economy settlement bridge alongside the Stellar fork. |
| **LIGHTHOUSE** | [`openx-deep-research-analyst`](file:///Users/phamdat/openx/openx-deep-research-analyst) | **0G Compute for verifiable DeFi research inference** | Route paywalled research inference through 0G Compute as an attestable fallback; pin research answers to 0G Storage. |
| **SDK** | [`brain-skill`](file:///Users/phamdat/payment/brain-skill) | **0G Storage as an immutable memory backend** | Add a `0g-storage` output plugin so distilled memory/lessons can be pinned with Merkle-root provenance. |
| **SDK** | [`payment-skill`](file:///Users/phamdat/payment/payment-skill) | **0G x402 tool** | Add `0g_x402_pay` MCP tool mirroring the XRPL x402 tool on the 0G rail (dogfood n-payment's 0G adapter). |
| **SDK** | [`agent-payment`](file:///Users/phamdat/payment/agent-payment) | **0G machine-economy wallet** | Support 0G agent-wallet flow for agentic payments. |
| **LIGHTHOUSE** | [`Kinetic`/`Signal`](file:///Users/phamdat/initia/signal) | **0G as a prediction/inference data source** | Feed 0G ecosystem metrics (txns, partners, model tokens) into prediction cards as a signal surface. |
| **EXAMPLE** | `test-payment` | **0G rail demo** | Add a 0G tutorial to the "build with all products" payment demo. |
| **COMMUNITY** | `OverGuild Page` | **0G community/BD presence** | Track 0G Hacker House / APAC community meetups for distribution. (0G has a Vietnam/APAC hackathon history — 168 builds.) |
---

## 2. 4 KILLER Compositions (weighted EV)

- **K1 🌟 — n-payment 0G x402 rail (rail #28).** One `fetchWithPayment` call into 0G's x402 +
  machine-economy finance layer, with payment proofs pinned as immutable Merkle roots on 0G Storage.
  Directly reuses the T54 XRPL x402 envelope codecs already shipped (v0.28/0.30). **+$3–5K / first
  0G-funded build.** *High confidence — reuses shipped primitives.*
- **K2 — OpenX knowledge/lesson pinning to 0G Storage + dual-engine TEE eval.** Ship the
  Aug-25-architected lesson-management studio: Gemini fast eval + 0G Compute TEE consensus, approved
  lessons pinned to 0G Storage as Merkle-DAG provenance. Makes agent memory *provable* — OpenX's
  differentiator on a trust-layer network. **+$3–6K.** *Direct continuation of existing architecture.*
- **K3 — HyperMove WebMCP + 0G Compute verifiable inference + ERC-8004.** Agents get TEE-verified
  inference fallback (DeepSeek/Llama/Qwen) and trustless agent identity; pairs with n-payment
  settlement. **+$3–5K.** *Pushes WebMCP as the agent front-end of 0G's machine economy.*
- **K4 — Champion the stack into 0G's funded pipeline.** Submit OpenX/HyperMove/n-payment into the
  0G machine-economy track at the next hackathon + Apollo Accelerator + Ecosystem Growth Fund (ETHGlobal
  Lisbon proved 67 builds / 9 winners in one weekend). **Distribution + up to $50–250K grant exposure**
  (multi-product). *Low build cost — reuses K1–K3 as the demo set.*

**Total Q3–Q4 weighted uplift (0G-native): +$10–20K** additive on top of existing per-topic pipelines.

---

## 3. What NOT to build (this quarter)

- **0G validator / AI Alignment Node operation** — not bd-team's edge (Frame 1 cash-flow surface, not
  infra ops); revisit only if staking becomes the cheapest trust-layering option.
- **0G DA / storage re-implementation** — consume 0G as a dependency, never rebuild the rail.
- **A 0G price-ticker daily** — 0G is not an XRPL-style market-price topic; track it as dependency +
  GTM, not as a token chart.

---

## 4. Day-1 Concrete Actions (~2–4h)

1. **K1 spike:** add `0g` chain config + an `0g_x402` facilitator surface to n-payment (reuse T54
   envelope codecs), pin one proof to 0G Storage testnet indexer for the POC.
2. **K4 outreach:** open 0G Ecosystem Growth Fund / Apollo Accelerator application; join the 0G
   Discord + APAC community channel; check next hackathon (learn from ETHGlobal Lisbon 67-build win).
3. **K2 carry-forward:** land the OpenX lesson-pinning PRD (already architected) as the 0G demo used
   in K4 submissions.

