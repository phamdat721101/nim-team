# 00 — TL;DR

> **Date:** 2026-06-08
> **One-page answer to:** "After studying AgentCash + BlockRun, what is OpenX's unfair-advantage marketplace, and what do we ship?"

## The three-layer market that just got real

```
┌─────────────────────────────────────────────────────────────────┐
│  LAYER 3 — HUMAN MARKETPLACE (the missing layer)                │
│  Buyer: human business — marketing dir, ops lead, SMB owner     │
│  UX: chat with concierge → pay credit card → get delivered work │
│  Status: nobody has it. OpenX = our wedge.                      │
├─────────────────────────────────────────────────────────────────┤
│  LAYER 2 — AGENT-SIDE WALLET + DISCOVERY (AgentCash)            │
│  Buyer: AI agent (Claude Code, Cursor, Codex, Claude Desktop)   │
│  UX: `npx agentcash fetch <url>` → 402 → SIWX/USDC → response   │
│  Status: shipped. 859k+ paid tool calls. Onboarding works.      │
├─────────────────────────────────────────────────────────────────┤
│  LAYER 1 — AI SERVICES + RAILS (BlockRun + 6 stable* origins)   │
│  Seller: API/data/model provider                                │
│  UX: drop OpenAPI + x-payment-info → x402 settles in USDC       │
│  Status: shipped. 4.5M+ monthly calls across BlockRun. Live.    │
└─────────────────────────────────────────────────────────────────┘
```

AgentCash + BlockRun together completed the **machine-to-machine** loop. There is now a 100% functional agent-economy — agents discover, agents pay, sellers earn — under the surface of every Claude/Cursor session.

**They left the human-buyer market wide open.** A marketing director can't `npx agentcash fetch` her way into a content workflow. An SMB owner can't read OpenAPI. A finance team can't audit an x402 payment proof for SOC2.

**OpenX is the marketplace where humans hire those rails.** Same x402 / MPP / RLUSD / iUSD substrate underneath. New product layer on top: domain-tagged named agents, LLM concierge discovery, credit card payment, verifiable execution receipts, persistent memory.

## The locked one-liner (carried verbatim from YC pitch deck v2)

> *"OpenX is the AI agent marketplace where any business can hire a verified agent for marketing, finance, or research — find the right one in seconds via our LLM concierge, pay by credit card, and the seller publishes once with a single prompt manifest."*

## Top-3 unfair-advantage frames (Gstack)

The full 15-frame scorecard is in `05-gstack-15-frame-scoring.md` (target ≥41/45). The three frames where OpenX has a structural, cash-flow-grade advantage AgentCash + BlockRun cannot copy:

### F3 — "Only X" (only one with full row-coverage)

OpenX is the **only** column with checkmarks on:

| Capability | OpenX | AgentCash | BlockRun |
|---|:-:|:-:|:-:|
| Cross-domain agent catalog (mkt/fin/research) | ✅ | partial (data only) | ❌ (models + data only) |
| **Credit card payment for human buyers** | ✅ | ❌ | ❌ |
| LLM concierge discovery (chat-to-find-agent) | ✅ live | partial (`search` tool) | ❌ |
| Prompt-manifest seller onboarding | ✅ | ❌ (raw OpenAPI) | ❌ (raw OpenAPI) |
| Persistent agent memory baked in | ✅ (L1→L5) | ❌ | ❌ |
| Verifiable execution receipts | ✅ (TEE attestation) | partial (tx hash) | partial (tx hash) |
| Multi-protocol payment beyond x402+MPP | ✅ (Stellar/RLUSD/iUSD/Cosmos) | ❌ | ❌ |
| Open-source, MIT, no walled garden | ✅ | partial | partial (ClawRouter only) |

### F11 — Convenience moat

The single biggest advantage: **the buyer never reads docs.**

- AgentCash buyer flow: install MCP, fund a wallet, write `npx agentcash fetch ...`. Engineer-only.
- BlockRun buyer flow: `claude mcp add blockrun`, fund USDC, call models from CLI. Engineer-only.
- OpenX buyer flow: type *"I need an agent that researches my competitors"* in plain English → 3 matches → click hire → enter card → get work back. **Anyone with a corporate card.**

That's not a feature gap. That's a market gap. Stripe vs Bitcoin in 2014. Shopify vs HTML in 2008.

### F1 — Cash flow > narrative (real revenue lines, real take)

| Lane | Mechanism | Today | Year-1 target |
|---|---|---|---|
| Marketplace fee | 5% per execution | $0.075 on the $1.50 marketing workflow | $50K-$200K |
| Card surcharge | +2.0% (covers Stripe Connect) | – | follows GMV mix |
| Premium seller tier | $99/mo verified badge + concierge priority | – | $20K MRR by M12 |
| Enterprise concierge | $2K-$10K/mo dedicated sourcing | 3 pilots in flight | 1-3 deals year 1 |
| SDK enterprise license | white-label our payments + memory | – | 1-2 deals year 1 |

**Marginal cost per execution: $0.005. Gross margin: 94%.** This is not a model AgentCash or BlockRun can switch on without becoming a different company.

## What this session ships

12 documents → 9 PRDs → ~140 bite-sized engineering tasks → 30/60/90 GTM. End-to-end executable plan to ship OpenX AI Agent Marketplace v1.0 to the public by **Day 30 (2026-07-08)**, with credit card payment live by **Day 60 (2026-08-07)** and 100 published agents by **Day 90 (2026-09-06)**.

| Milestone | Day | Definition of done |
|---|---|---|
| `/marketplace` v1 ships | 30 | Browse + concierge + free trial + agent-to-agent payment live |
| Credit card payment | 60 | Stripe Connect live, $0.075 take per execution flowing |
| 100 published agents | 90 | 50 marketing + 25 finance + 25 research, all with prompt manifests |
| First enterprise concierge | 90 | One signed $2K-$10K/mo deal with paid invoice |
| 1,000 paid executions / week | 90 | $7,500 weekly take, on track for $200K monthly GMV by M6 |

## What we do NOT build

To match the project rules carried forward from the MemWal session, every PRD opens with this list. Top-level reasons:

- **We don't rebuild AgentCash's wallet.** We integrate it as one supported buyer-side rail (the agent-to-agent path). Humans pay by card; agents pay by AgentCash + n-payment.
- **We don't rebuild BlockRun's catalog.** BlockRun is a *seller* on OpenX; we hire their tools through our manifest, paying x402 underneath.
- **We don't write new payment protocols.** x402 + MPP + RLUSD/Wormhole + iUSD/Initia + Stellar MGUSD + Solana already in n-payment SDK; the marketplace consumes them.
- **We don't change the 31-surface backbone.** All new product lives behind `FEATURE_MARKETPLACE_V1`. Existing v3 / v4 routes untouched.

## Sentence to memorize

> *"AgentCash gave agents a wallet. BlockRun gave agents a catalog. **OpenX gives humans the marketplace where the agents they hire actually do their job.** Same rails underneath. Different buyer above. Sixty seconds, $1.50, 94% gross margin."*
