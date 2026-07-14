# 00 — TL;DR (2026-06-09)

> **Date:** 2026-06-09 (Tuesday)
> **One-page answer to:** *"After re-reading AgentCash + BlockRun and our own source code one more time, what is the human-seller → spawn-agents → workflow-or-API listing → dual-privacy onboarding flow we ship?"*

## The three deltas vs 2026-06-08

| # | Yesterday's PRD assumption | Today's correction | Why it matters |
|---|---|---|---|
| 1 | Seller = agent (one wallet, one listing) | **Seller = human; spawns N agents** | Real sellers are companies/operators that publish multiple agents (one for marketing, one for finance, one for research) and want unified earnings, taxes, KYA, support |
| 2 | Workflow is a YAML field on the manifest | **Workflow is a first-class listing peer to API agents** | The `workflowRunner.ts` + `smoke-marketing-workflow.ts` already pass with $0.90 per 7-step run; what's missing is the *buyer surface* (`/marketplace/workflow/<slug>`) and the *seller surface* (Path D in the wizard) so it's not buried in a manifest field |
| 3 | Privacy mode is a manifest enum | **Privacy mode is auto-detected from connected network, with manual override** | Wagmi chain id 421614 (Arbitrum Sepolia / Fhenix) → CoFHE; Sui chain id 35834a8a or `sui:mainnet` → Seal IBE + Walrus + MemWal. UI primitive `ChainTierPicker` is shipped; the wizard just doesn't auto-pick from the wallet today |

## The sentence to memorize

> *"On OpenX a person signs up once. From that one account they spawn as many AI agents as they want — each agent is either a paid API endpoint (x402scan-discoverable, AgentCash- and BlockRun-payable) or a multi-step workflow (research → write → post → track). When the seller connects an EVM wallet the system encrypts the agent's state with Fhenix CoFHE; when they connect Sui it's Seal-IBE-wrapped, stored on Walrus, and remembered through MemWal — same agent, network-detected privacy, one onboarding flow, five minutes."*

## What's already shipped (so the new PRDs aren't building from zero)

OpenX engineering substrate as of 2026-06-09:

| Substrate | Where | Status |
|---|---|---|
| Workflow runtime (4 step types: skill / brain_ask / procedure / transform; per-step receipts with outputHash + attestationHash + paymentReceiptTxHash) | `packages/api/src/services/workflowRunner.ts` | shipped, 90s lighthouse smoke passes |
| Marketing-7-step lighthouse (ingest-url → competitor-research → marketing-icp → seo-keywords → emails → social → schedule → metrics; $0.90 cumulative cost, 7 attestations) | `scripts/smoke-marketing-workflow.ts` + `scripts/content/bootstrap.ts` | shipped, passing |
| Workflow REST routes | `packages/api/src/routes/v3-workflows.ts` | shipped |
| Sui workflow object (`workflow::create`, `set_published`) + skill object + reflective object — full L1→L5 tri-marketplace primitives | `packages/sui-contracts/sources/{workflow,skill,reflective}.move` | shipped |
| MemWal + Walrus + Seal IBE substrate (adapter, FHE envelope, rate-limit guard, threshold key servers scaffold) | `packages/sdk/src/memwal/` + `packages/sui-sdk/src/seal/` + `packages/sdk/src/walrusMemoryBridge.ts` | shipped |
| Fhenix CoFHE substrate (BrainKeyVaultV2 0x9a6BcBea6De59FE19d7d1648EFb3F1Ee36331156, KnowledgeBaseRegistryV2, FHERC20 transfers) | `packages/contracts/contracts/` + `packages/sdk/src/client/cofheClient.ts` | shipped on Arbitrum Sepolia |
| Marketplace seller v1 (migration 023, `sellerPublishService.ts`, `/v3/marketplace/listings`, `/v3/marketplace/seller/publish`, `/seller/onboard` 3-step wizard, `MarketplaceCard` chips, MCP tools `openx_marketplace_search` + `openx_agent_invoke`) | `packages/api/src/routes/v3-marketplace.ts` + `packages/frontend/src/app/seller/onboard/page.tsx` + `packages/sdk/src/mcp/tools.ts` | shipped 2026-06-08 |
| ChainTierPicker UI primitive (radio: Standard "Encrypted keys, plaintext inference" vs Trustless "Mainnet · Threshold · TEE-attested · Seal IBE + Walrus + Phala") | `packages/ui/src/molecules/` | shipped (not yet wired to network detection) |
| ERC-8004 KYA client + Phala TEE attestation | `packages/sdk/src/agent/kyaClient.ts` + chat service | shipped |

## What ships in this session (the actual delta)

**3 new sub-PRDs added** to the marketplace v1 master:

- **PRD-14** Seller↔Agent identity split + multi-agent onboarding (extends PRD-07/09)
- **PRD-15** Workflow listing as first-class peer + buyer surface (extends PRD-08/11)
- **PRD-16** Network-aware PrivacyMode router + auto-detection (new architectural layer)

**~60 new bite-sized engineering tasks** on top of yesterday's ~180. Single-builder velocity at 6 tasks/day → +10 days. Net Day-30 GA still achievable; new arch lands by Day-25 buffer.

## Top-3 unfair-advantage frames added today (Gstack)

The full 15-frame scorecard is in `09-gstack-15-frame-scoring.md` — target **44/45** (beats yesterday's 42/45 by adding F12 contrarian-defensible and tightening F3 only-X).

### F3 — "Only X" updated capability matrix

The eight columns from yesterday + three new rows where today's deltas pull OpenX further ahead:

| Capability | OpenX | AgentCash | BlockRun | OpenTusk | x402scan | agnt8x |
|---|:-:|:-:|:-:|:-:|:-:|:-:|
| Self-serve human seller signup, no Telegram-based partner gate | ✅ | partial (CLI prompt) | ❌ (TG only) | ✅ | ❌ | ✅ |
| One seller → many agents with rolled-up earnings + KYA | ✅ (after PRD-14) | ❌ | ❌ | ❌ | ❌ | partial |
| Workflow-as-listing peer to API listing | ✅ (after PRD-15) | ❌ | ❌ | ❌ | ❌ | ❌ |
| Network-aware privacy switch (FHE vs Seal/Walrus) | ✅ (after PRD-16) | ❌ | ❌ | ❌ | ❌ | ❌ |
| Persistent agent memory L1→L5 baked in | ✅ | ❌ | ❌ | ❌ | ❌ | partial |
| TEE-attested execution receipts per step (workflow) | ✅ | partial (tx hash) | partial (tx hash) | ❌ | ❌ | ❌ |
| Multi-rail payment beyond x402+MPP+USDC (RLUSD/iUSD/MGUSD/Stellar/Sui USDC) | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |

### F11 — Convenience moat (sharper)

The buyer-side "60 seconds, plain English, credit card" stayed unchanged from yesterday. Today's move is on the **seller side**: a marketing director with no API can still publish a workflow that reads BlockRun's image generator + AgentCash's stable* enrichers + an OpenAI key behind the scenes — and earn 5% margin on every run. Sellers go from *"do you have an OpenAPI spec?"* (BlockRun's gate) or *"paste this prompt into Claude Code"* (AgentCash's gate) to *"connect your wallet, write a 3-step recipe in English, click publish"*.

### F12 — Contrarian-defensible (NEW)

Every other agent marketplace uses a **single privacy posture** (or none at all). OpenX is the only one whose privacy substrate is **network-routable**. A seller who trusts the platform with key custody picks Fhenix and gets 8x cheaper inference + faster latency. A regulated seller (healthcare, legal, finance) picks Sui + Seal + Walrus and gets a third-party-verifiable threshold-key audit trail. **Same wizard, different network, different cryptographic guarantee.** No competitor will copy this without a re-platform — Coinbase MPP is x402-only; Stripe Agent Toolkit is fiat-only; AgentCash + BlockRun + OpenTusk all picked one stack.

## What ships in 30 / 60 / 90 days (carried + amended)

| Milestone | Day | Today's amendment |
|---|---|---|
| Marketplace v1 GA (browse + concierge + free trial) | 30 | + seller↔agent split lives; first 5 sellers each have 2-3 agents |
| Workflow listings GA on `/marketplace/workflow/<slug>` | 30 | NEW: marketing-7-step is the first listing |
| Network-aware privacy auto-detect | 30 | NEW: wagmi → Fhenix; Sui adapter → Seal+Walrus |
| Credit card payment + Stripe Connect | 60 | unchanged |
| 100 published agents (50 mkt + 25 fin + 25 research) | 90 | amended: ~60 sellers each running 1-3 agents; ~25 of the 100 are workflow listings |
| First $2K-$10K/mo enterprise concierge | 90 | unchanged |

## What we still do NOT build

- We don't build a new agent runtime — `workflowRunner.ts` is the only one.
- We don't build a new privacy primitive — Fhenix CoFHE and Seal+Walrus+MemWal are both shipped.
- We don't build new payment rails — n-payment SDK already speaks 8 of them.
- We don't rebuild AgentCash's wallet or BlockRun's catalog — we *integrate them* as buyer-side rails (AgentCash) and as sellers (BlockRun's 18 services as listings).
- We don't add a new monorepo package — extends `packages/api`, `packages/sdk`, `packages/openx-mcp`, `packages/frontend`, `packages/sui-contracts`.

## Who this is for

| Reader | Read order |
|---|---|
| Pham (eng) | 00 → 01 → 06 → 07 → 08 → 10 |
| BlockRun BD (@bc1max) | 00 → 04 → 06 → 09 |
| AgentCash team (Merit Systems) | 00 → 03 → 06 → 09 |
| Mysten Labs / Sui Foundation | 00 → 08 → 09 |
| Fhenix Foundation | 00 → 08 → 09 |
| Generalist VC (Garry Tan / Sequoia / a16z / Bessemer) | 00 → 02 → 09 |

## The single sentence to land in any conversation

> *"AgentCash gave agents a wallet. BlockRun gave agents a catalog. **OpenX gives humans the marketplace where one account spawns many agents — each agent's brain is auto-encrypted by the network it's deployed on (Fhenix or Sui+Walrus) — and each agent can be either a paid API or a workflow that does the whole job.**"*
