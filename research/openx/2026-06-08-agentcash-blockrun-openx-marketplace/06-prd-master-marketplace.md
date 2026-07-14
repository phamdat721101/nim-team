# 06 — PRD-MASTER · OpenX AI Agent Marketplace v1.0

> **Template:** `create-prd` 8-section + writing-plans bite-sized tasks
> **Owner:** Pham Nim (founder, eng) + 1-2 contractor engineers post-funding
> **Target ship dates:** Day 30 (2026-07-08) marketplace v1 GA · Day 60 (2026-08-07) credit card payment · Day 90 (2026-09-06) 100 published agents
> **Feature flag:** `FEATURE_MARKETPLACE_V1=false` until Day 30 GA
> **Live API base:** `https://13-229-63-192.sslip.io` (also reachable via `https://api.openx.so/mcp` for MCP)

## 1. Summary

OpenX AI Agent Marketplace v1.0 is the human-facing marketplace product layer above the OpenX engineering substrate (5-tier memory + multi-rail payment + workflow runner + MCP gateway). Buyers find verified agents in marketing, finance, or research domains via an LLM concierge, pay by credit card or agent rail, and get back human-readable work plus a tamper-proof execution receipt — in 60 seconds.

This PRD coordinates **7 sub-PRDs** that together ship the entire flow:

| Sub-PRD | What | File |
|---|---|---|
| 07 | Seller onboarding (5-min prompt manifest) | `07-prd-seller-onboarding.md` |
| 08 | Buyer concierge + discovery + browse UI | `08-prd-buyer-concierge-discovery.md` |
| 09 | Tri-product registry (skill / agent / workflow) + verification tiers | `09-prd-agent-registry-profiles.md` |
| 10 | Payment + metering + payouts (Stripe Connect + multi-rail) | `10-prd-payment-metering-billing.md` |
| 11 | MCP gateway + verifiable receipts + memory wiring | `11-prd-mcp-gateway-runtime.md` |
| 12 | Reputation + reviews + automated eval harness | `12-prd-reputation-quality.md` |
| 13 | 30/60/90 GTM + lighthouse seller plan | `13-prd-gtm-30-60-90.md` |

## 2. Contacts

| Name | Role | Comment |
|---|---|---|
| Pham Nim | Founder + eng + DevRel | Owns all PRDs end-to-end; commits as the proof |
| (post-funding) Senior FS engineer | UI + frontend | First hire after pre-seed close |
| (post-funding) ML/agents engineer | Concierge + eval | Second hire after pre-seed close |
| (post-funding) Marketplace operator | Lighthouse-seller onboarding + BD | Ex-Stripe candidate identified |
| Lighthouse-seller pilots | BlockRun Labs (DM @bc1max), Merit Systems (AgentCash team) | BD outreach week of 2026-06-15 |

## 3. Background

### 3.1 What just changed (June 2026)

Two reference customers — AgentCash and BlockRun — proved at production scale (859k+ paid tool calls and 4.5M+ monthly calls respectively) that the agent-to-agent commerce loop works on x402 + MPP + OpenAPI + ERC-8004. The standards war for agent payment + identity + discovery is over. **The remaining war is for the human-facing marketplace layer.** Neither AgentCash nor BlockRun has a credit-card-buyer UI; both target developers via CLI + MCP. This is the wedge OpenX takes.

Concurrently:
- Adobe: +393% YoY AI traffic to retailers (Q1 2026)
- Bain: 67% of enterprises plan autonomous AI agents in production by 2027
- McKinsey: $80B/yr of AI-replaceable knowledge work by 2027
- $1.2B raised in agent infrastructure (Sierra $175M, Mem0 $24M, Letta $60M, Halliday $26M, Theoriq $14M, plus AgentCash + BlockRun)

The macro substrate is locked. The marketplace primitive is the next 12 months.

### 3.2 Why now

- OpenX engineering substrate is shipped: 31 of 31 surfaces operational, 60+ packages, 43 contract tests, 53 nightly integration smokes. Ship-grade.
- The YC-Standard pitch deck v2 is locked and rehearsed.
- The MemWal × OpenX deep integration package (8 PRDs at 44/45 Gstack) ships through July, providing the persistent-memory backbone for marketplace agents.
- AgentCash + BlockRun's success de-risks the substrate-level question — buyers exist, the rails work, all that's left is the marketplace UX.

### 3.3 What this PRD does NOT do

Per project rules carried forward (do not violate):

- **Does not rebuild AgentCash's wallet.** AgentCash is supported as one buyer-side rail (the agent-buyer path).
- **Does not rebuild BlockRun's catalog.** BlockRun is a *seller* on OpenX.
- **Does not invent new payment protocols.** Reuses existing n-payment SDK rails (x402, MPP, RLUSD, iUSD, MGUSD, Stellar, Sui USDC).
- **Does not change the 31-surface backbone.** All new product code lives behind `FEATURE_MARKETPLACE_V1`.
- **Does not introduce a new monorepo package** unless absolutely needed (extends existing `packages/api`, `packages/sdk`, `packages/openx-mcp`, `packages/frontend`).

## 4. Objective

### 4.1 Why it matters

OpenX has the substrate that competitors don't (5-tier memory, multi-rail payment, TEE-attested execution, Sui+Solidity hybrid contracts, FHE optional layer). What we don't have is a marketplace product layer that translates that substrate into a buyer JTBD: *"hire a verified AI agent in 60 seconds."* That translation is the difference between a developer-only platform and a generalist-VC-fundable marketplace business.

### 4.2 Key Results (SMART OKR)

| KR | Metric | Day 30 | Day 60 | Day 90 |
|---|---|---|---|---|
| KR-1 | Marketplace agents listed | 25 | 60 | **100** |
| KR-2 | Paid executions / week | 50 | 300 | **1,000** |
| KR-3 | Weekly take revenue (5%) | $25 | $250 | **$750** |
| KR-4 | Concierge queries / week | 200 | 800 | **2,000** |
| KR-5 | Credit card transactions / week | 0 | 50 | **300** |
| KR-6 | Verified-seller tier subscribers ($99/mo) | 0 | 5 | **20** |
| KR-7 | Enterprise concierge pilots signed | 0 | 1 | **3** |
| KR-8 | SDK downloads (compounding from 1,200 baseline) | 1,500 | 2,500 | **4,000** |
| KR-9 | First-time-buyer-to-second-buy rate | n/a | 25% | **35%** |
| KR-10 | Average time from concierge query to paid execution | 5 min | 2 min | **<60 sec** |

## 5. Market Segment(s)

We solve three buyer JTBDs across two human roles + one machine role:

### 5.1 Human business buyer (primary wedge — credit card payment)

- **Marketing director** at a 50-500 employee SaaS company. JTBD: "I need to do competitor research, write SEO content, draft 5 emails, and schedule social posts every week. I have one ops person and no budget for an agency." Buys: `marketing-7-step` workflow at $1.50/exec, `competitor-mapping` agent at $5/query.
- **Finance / ops lead** at a Series A-B startup. JTBD: "I need monthly burn analysis with variance vs forecast and recommended cuts. My CFO is a 0.3 FTE consultant." Buys: `monthly-burn-analyzer` agent at $5/query, `expense-categorizer` skill at $0.05/call.
- **SMB owner / consultant**. JTBD: "I need quick research before I take a client meeting." Buys: `competitor-research` agent at $0.20/query.

### 5.2 Web3-native human buyer (secondary — wallet rail)

- Crypto-native operators using OpenX with embedded wallet (Privy) or MetaMask. Same agents, paid in USDC / RLUSD / iUSD / MGUSD via `paymentGate.ts` rather than credit card.

### 5.3 AI agent buyer (substrate user — MCP rail)

- Claude Code, Cursor, Codex, Claude Desktop, Codex, Windsurf agents calling `https://api.openx.so/mcp`. They use AgentCash for wallet + we accept the same x402 challenge.

## 6. Value Proposition(s)

**The 6-part JTBD value proposition (carried from the YC pitch deck v2):**

| Part | Statement |
|---|---|
| Who | A marketing director, finance lead, or research analyst at a 10-500 employee company with a corporate card, ChatGPT/Claude familiarity, no in-house AI engineer |
| Why | Repetitive knowledge work — competitor research, content drafting, financial analysis — eats 10-20 hrs/week with output that's often stale, generic, or low-quality |
| What before | Hire a freelancer ($150, 3 days), buy a SaaS subscription ($300/mo for tools you use 4 times), or write the prompt yourself in ChatGPT (5 minutes, no memory between sessions) |
| How | Type one sentence into the OpenX concierge → get 3 matched agents → click hire → enter card → receive work in 60 seconds with a tamper-proof receipt |
| What after | The same agent, called weekly, gets smarter from your usage (5-tier memory). Your next month's competitor research is 10× better than month one. |
| Alternatives | OpenAI ChatGPT (one model, one provider), Salesforce Agentforce (locked), Sierra (4-12 weeks of bespoke build), Upwork (humans, 3 days), AgentCash + BlockRun (CLI + USDC, engineer-only) |

**Why we win across the value curve:**

| Value curve dimension | Competitor average | OpenX |
|---|---|---|
| Time-to-result | 5 min – 3 days | **60 sec** |
| Buyer-side technical knowledge required | API / CLI / wallet | **Plain English + credit card** |
| Cross-provider catalog | walled garden | **Tri-product, multi-domain, multi-provider** |
| Memory / continuity | per-session | **L1→L5 persistent across customers** |
| Auditability for regulated buyers | partial | **TEE-attested execution receipts** |
| Take rate (transparent) | 10-30% | **5%** |

## 7. Solution

### 7.1 UX / prototypes

**Three product-shape pillars:**

```
┌─────────────────────────────────────────────────────────────────────┐
│  WEB MARKETPLACE                                                    │
│  /marketplace — landing + concierge + tri-tab catalog               │
│  /marketplace/[domain] — domain-filtered (mkt / fin / research)     │
│  /marketplace/agent/[id] — agent profile + reviews + try            │
│  /marketplace/workflow/[id] — workflow profile + DAG visualization  │
│  /buyer/dashboard — past executions + receipts                      │
│  /seller/onboard — 5-min wizard with prompt-manifest YAML editor    │
│  /seller/dashboard — earnings + agent metrics + payouts             │
│  /receipts/[id] — public receipt page (TEE attestation viewer)      │
├─────────────────────────────────────────────────────────────────────┤
│  MCP GATEWAY                                                        │
│  https://api.openx.so/mcp                                           │
│  5 new tools: openx_marketplace_search / openx_agent_invoke /       │
│    openx_workflow_run / openx_concierge_match / openx_receipt_get   │
├─────────────────────────────────────────────────────────────────────┤
│  API (additive, all under /v3/marketplace/*)                        │
│  GET /v3/marketplace                       — public                 │
│  POST /v3/marketplace/concierge            — public (NL → matches)  │
│  GET /v3/marketplace/listings/:id          — public                 │
│  POST /v3/marketplace/listings/:id/invoke  — auth + payment-gated   │
│  GET /v3/marketplace/receipts/:id          — public (TEE attest)    │
│  POST /v3/marketplace/seller/register      — auth                   │
│  POST /v3/marketplace/seller/manifest      — auth                   │
│  GET /v3/marketplace/seller/dashboard      — auth                   │
│  POST /v3/marketplace/reviews              — auth                   │
│  POST /v3/marketplace/eval                 — auth (eval harness)    │
└─────────────────────────────────────────────────────────────────────┘
```

### 7.2 Key features (cross-cutting; sub-PRDs detail each)

| Feature | Sub-PRD | Day-30 GA shape |
|---|---|---|
| **Prompt manifest** (5-min seller onboarding spec) | 07 | YAML/JSON file declaring inputs, tools, outputs, price, domain, kya_required, attestation_required |
| **LLM concierge** (chat-to-find) | 08 | NL query → top-3 listings ranked by domain + price + reputation + memory-fit |
| **Tri-product registry** (skill / agent / workflow) | 09 | Three Postgres tables, three Move objects on Sui, one unified `marketplace_listings` view |
| **Verification tiers** (basic / verified / KYA / TEE-attested) | 09 | Each listing has a tier badge; concierge biases toward higher tiers |
| **Multi-rail payment** (credit card + x402 + MPP + RLUSD + iUSD + MGUSD + Stellar + Sui USDC) | 10 | Stripe Connect for cards; existing `paymentGate.ts` extended for the rest |
| **Per-execution metering** (multi-author revenue split) | 10 | `paidCallLedger.ts` extended to handle 6+ recipients per execution |
| **Verifiable execution receipt** (TEE attestation hash) | 11 | `GET /v3/marketplace/receipts/:id` returns input hash + output hash + attestation hash + payment tx hash + timestamp |
| **Memory layer L1→L5 wiring** | 11 | Each agent listing auto-binds to a MemWal namespace (or Postgres tier for non-trustless) |
| **Reputation** (ratings + reviews) | 12 | 5-star ratings + free-text reviews + verified-buyer flag |
| **Eval harness** (automated quality scoring) | 12 | Per-domain test set; sellers can submit their agent for "eval-passed" badge |
| **Buyer-side onboarding bonus** ($5 free credit) | 13 | Mirrors AgentCash's $25 bonus; signs you up to one workflow free |

### 7.3 Technology

| Component | Stack | New for v1? |
|---|---|---|
| Web app | Next.js 14 + Privy + wagmi + Tailwind | extends existing |
| API | Express @ :3001 (`packages/api`) | extends existing |
| Marketplace tables | Postgres (`packages/shared/migrations/020-024`) | new migrations |
| MCP server | `@openx/mcp` (`packages/openx-mcp`) | extends existing |
| Sui Move | `marketplace::listing`, `marketplace::receipt` | new modules in `sui-contracts/sources/` |
| Solidity | none (reuse existing `BrainKeyVaultV2`, `WrappedStablecoin`) | n/a |
| Payment | `paymentGate.ts` extended for Stripe Connect | upgrade |
| LLM concierge | extends `services/discoveryService.ts` | upgrade |
| Eval harness | new `services/evalHarness.ts` | new file |
| Receipts | new `services/receiptService.ts` (composes existing TEE attestation) | new file |

### 7.4 Assumptions (call out for validation)

1. **Stripe Connect onboarding takes ≤4 weeks of compliance work.** If longer, we ship Day 60 milestone with simpler PayPal Express Checkout fallback for the first 30 days.
2. **AgentCash + BlockRun cooperate.** If they don't, we still ship — we just curate sellers ourselves rather than auto-importing their catalogs.
3. **Buyers will trust the TEE attestation hash as a receipt.** If not, we add reviewer-in-the-loop attestation in PRD-12 stretch.
4. **The `$1.50` lighthouse marketing-7-step workflow is realistic.** Already shipped (smoke-marketing-workflow.ts runs in <90s). Confirmed.
5. **The 5% take is the floor.** No reason this floor moves — competitor benchmarks (App Store 30%, Upwork 10-20%, Stripe Marketplace 0.4-2.9%) put us in safe range.
6. **Concierge quality holds up at 100+ listings.** May need re-tuning at 1,000+ listings; that's a Day-180 problem.
7. **Memory privacy boundaries hold.** L2/L3 consolidation across customers must respect PII redaction. PRD-11 enforces.

## 8. Release

### 8.1 Phasing

**Day 0–30: Marketplace v1 GA (no credit card, agent rails only)**

- Sub-PRD 07 (seller onboarding wizard + prompt-manifest spec)
- Sub-PRD 08 (concierge + browse UI)
- Sub-PRD 09 (registry + verification tiers)
- Partial 10 (multi-rail crypto payment, no Stripe yet)
- Partial 11 (receipts + memory wiring; MCP gateway tools)
- Partial 12 (ratings only; no eval harness yet)
- Sub-PRD 13 (GTM kickoff: lighthouse-seller outreach)

**Day 31–60: Credit card + Stripe Connect + first enterprise pilot**

- Complete 10 (Stripe Connect production, $0.075 take per execution flowing)
- Complete 12 (eval harness for first 3 domains: marketing, finance, research)
- 13 GTM execution: 5 sellers signed, BlockRun + AgentCash co-launch announcement, Substack #5 published

**Day 61–90: Scale to 100 agents + first paid enterprise concierge**

- Reputation system with 30+ reviews per top agent
- Eval-passed badges for 50+ listings
- Enterprise concierge tier ($2K-$10K/mo) signed first deal
- Public observatory dashboard (`/marketplace/observatory`) live

### 8.2 Risk register

| Risk | Likelihood | Mitigation |
|---|:-:|---|
| Stripe Connect takes >4 weeks | medium | PayPal Express Checkout fallback shipped Day 30 |
| BlockRun + AgentCash decline cooperation | low | We still ship; manually curate first 25 sellers |
| Concierge ranking is poor with sparse data | medium | Bootstrap with manual editorial picks for first 30 days |
| Sui mainnet contract bug | low | Already audited via FHENIX_FLOW_VERIFICATION; 43 contract tests |
| Buyer trust gap (no reviews early) | high | "Verified by OpenX" editorial badge for first 25 listings |
| Eval harness false-positives | medium | Reviewer-in-the-loop optional override |
| Spam/abuse listings | medium | Manual review of first 100; automated SimHash dedup after |
| Cost overrun on memory storage (Walrus epoch renewal) | low | `walrusRenewal.ts` already shipped + budget alerts |
| Card chargebacks | medium | Stripe Connect handles chargebacks; reserve 2% of GMV |

### 8.3 Dependency graph

```
                ┌──────────────────────────┐
                │ PRD-09 Registry + tiers  │
                │ (foundation for all)     │
                └───────────┬──────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        ▼                   ▼                   ▼
┌──────────────┐   ┌────────────────┐   ┌──────────────┐
│ PRD-07       │   │ PRD-08         │   │ PRD-11       │
│ Seller       │   │ Buyer          │   │ MCP gateway  │
│ onboard      │   │ concierge      │   │ + receipts   │
└──────┬───────┘   └──────┬─────────┘   └──────┬───────┘
       │                  │                    │
       └──────────────────┼────────────────────┘
                          ▼
                ┌──────────────────────┐
                │ PRD-10 Payment       │
                │ + metering + payout  │
                └──────────┬───────────┘
                           │
                           ▼
                ┌──────────────────────┐
                │ PRD-12 Reputation    │
                │ + eval harness       │
                └──────────┬───────────┘
                           │
                           ▼
                ┌──────────────────────┐
                │ PRD-13 GTM           │
                │ 30/60/90             │
                └──────────────────────┘
```

PRD-09 (registry) is the foundation — every other PRD writes to or reads from `marketplace_listings`. PRD-07, 08, 11 ship in parallel after 09. PRD-10 lands once the listing flow is stable. PRD-12 builds on the execution stream from PRD-11. PRD-13 runs throughout.

### 8.4 The 14-implementation-tasks file

`14-implementation-tasks.md` (next file in this package) breaks all 7 sub-PRDs into bite-sized engineering tasks (writing-plans format), one task per 2-5 minutes of work, each with exact file paths, exact commands, and checkpoint commits. Total task count: ~140. Single-builder velocity assumption: 6 tasks / day → 23-25 days for the v1 GA milestone, leaving 5-7 days of buffer.

## 9. Appendices (referenced from sub-PRDs)

- A.1 Prompt manifest schema (full YAML) — PRD-07 §3
- A.2 Concierge ranking algorithm — PRD-08 §4
- A.3 Verification tier definitions — PRD-09 §3
- A.4 Stripe Connect onboarding flow — PRD-10 §5
- A.5 Receipt format (JSON + signed) — PRD-11 §4
- A.6 Eval harness test sets per domain — PRD-12 §3
- A.7 GTM milestones + Substack calendar — PRD-13 §3
