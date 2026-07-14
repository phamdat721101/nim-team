# 01 — OpenX product context refresh (2026-06-08)

> **Source of truth:** `/Users/phamdat/privacy/fhe-ai-context/docs/PROJECT_CONTEXT.md` (engineering snapshot, last refreshed 2026-06-01) + `docs/USP_BRIEF.md` (positioning) + the YC-Standard pitch deck v2 at `bd-team/research/openx/2026-06-06-yc-standard-pitch-deck/00-deck.md`.
> **Purpose:** Tighten the engineering+positioning baseline before drafting marketplace PRDs.

## 1. The locked product, in three rows

**One-liner (verbatim, must appear in every PRD):**

> *"OpenX is the AI agent marketplace where any business can hire a verified agent for marketing, finance, or research — find the right one in seconds via our LLM concierge, pay by credit card, and the seller publishes once with a single prompt manifest."*

**What we sell, in three product types:**

| Type | Price band | Example | Buyer JTBD |
|---|---|---|---|
| **Skill** | $0.005 – $0.20 / call | `ingest-url`, `seo-keywords`, `email-validate` | Composability — buy one tool inside a bigger workflow |
| **Agent** | $0.10 – $5.00 / query | `marketing-icp`, `competitor-research`, `burn-analyzer` | Domain expertise — buy a named agent that does one job well |
| **Workflow** | $0.50 – $25.00 / execution | `marketing-7-step` (lighthouse), `monthly-finance-close`, `competitor-mapping` | Outcome — buy a multi-step DAG with one click |

**Three buyer paths into all three product types:**

| Path | Buyer | Payment | Auth |
|---|---|---|---|
| Web `/marketplace` | Human business buyer | Credit card (Stripe Connect) + 2% surcharge | Email + ID verify |
| Web `/marketplace` (advanced) | Web3-native human buyer | x402 / MPP / RLUSD / iUSD via embedded wallet | Wallet sign-in |
| MCP `https://api.openx.so/mcp` | AI agent (Claude/Cursor/Codex) | x402 USDC on Base + AgentCash bridge | Wallet via SIWX |

## 2. What's already shipped (as of 2026-06-08)

The 31-surface lifecycle table from `PROJECT_CONTEXT.md` summarized by category:

### 2.1 Web app (9 surfaces — all `shipped`)

`/`, `/brain`, `/marketplace`, `/studio`, `/chat/[agentId]`, `/settings`, `/launch`, `/bundles/[id]`, `/docs`. Privy embedded wallet + MetaMask + wagmi. Tailwind + Next.js 14.

**Gap for v1 marketplace:** the existing `/marketplace` is built around a single product type (brains). It needs a new tri-tab UI for skills+agents+workflows, plus the LLM concierge above the catalog, plus a credit card payment surface.

### 2.2 API (19 surfaces — all `shipped` except `parked` legacy)

Express @ :3001 with `/api/v1/*`, `/v2/*`, `/v3/*`, `/v4/*` routes. Pino logs, Prom `/metrics`, `/health`. Key files:

| File | Size | Role |
|---|---|---|
| `routes/v3-memory.ts` | 41 KB | MemWal-backed memory CRUD + recall + remember + analyze + restore |
| `routes/v3-workflows.ts` | 11 KB | Workflow runner (BullMQ + DAG) |
| `routes/v3-skills.ts` | 5.4 KB | Skill registry + invocation |
| `routes/v3.ts` | 31 KB | v3 marketplace internal API |
| `routes/v3-tatum.ts` | 6.6 KB | Tatum gateway for Walrus |
| `routes/v3-reflective.ts` | 8.1 KB | L5 reflective rules |
| `routes/v3-identity.ts` | 5.2 KB | EVM↔Sui identity binding |
| `routes/v4.ts` | 9.2 KB | Private-payment + freemium |
| `middleware/paymentGate.ts` | 7 KB | Multi-rail 402 challenge (x402 / mpp / sui_usdc) |
| `services/cognitiveMemoryService.ts` | 23 KB | L1/L2/L3 consolidator, Postgres-backed |
| `services/memwalOperator.ts` | 9.4 KB | OpenX operator delegate pool for MemWal |
| `services/memwalSettlement.ts` | 8.7 KB | Per-call settlement to MemWal accounts |
| `services/walrusRenewal.ts` | 4.9 KB | Auto-renew Walrus blob storage epochs |

**Gap for v1 marketplace:** the API has every primitive (memory, payment, skills, workflows, identity), but no `routes/v3-marketplace.ts` aggregator that ties them into a buyer-facing catalog with concierge + ratings + Stripe Connect.

### 2.3 SDK packages (15+ packages — all `shipped`)

`packages/sdk` (TS), `packages/sui-sdk` (TS), `packages/sui-contracts` (Move — KnowledgeBaseRegistryV2 deployed), `packages/contracts` (Solidity — BrainKeyVaultV2 + WrappedStablecoin compiled), `packages/openx-mcp` (MCP server), `packages/runtime-utils`, `packages/shared` (24 migrations), `packages/agent`, `packages/worker`, `packages/frontend`, `packages/ui`, `packages/zama-contracts`.

**MCP package today** publishes 7 tools (4 free + 3 paid):

| Tool | Paid? | Purpose |
|---|:-:|---|
| `openx_brain_search` | free | Semantic search across published brains |
| `openx_brain_remember` | free | Store text in caller-owned brain |
| `openx_brain_recall` | **paid** | Retrieve memories from a target brain |
| `openx_brain_ask` | **paid** | LLM-answered query with TEE attestation |
| `openx_brain_publish` | free | Publish a brain to the catalog |
| `openx_brain_cost` | free | Walrus storage cost in USD + WAL |
| `openx_brain_restore` | free | Sovereignty proof from Walrus alone |

**Gap for v1 marketplace:** the MCP server speaks "brain". Marketplace buyers and AI agents want it to speak "agent" — `openx_marketplace_search`, `openx_agent_invoke`, `openx_workflow_run`, `openx_concierge_match`. Layering above the existing tools, not replacing.

### 2.4 Smoke tests + CI (53 integration smokes nightly)

`run-all-smokes.sh` covers Tatum, x402, Walrus, MemWal bridge, cognitive L4-L5, marketing-7-step workflow, fhenix-onboard. CI at `.github/workflows/regression.yml`. **Gap:** no `smoke-marketplace-buyer-flow.ts` or `smoke-marketplace-seller-flow.ts` yet.

## 3. What's missing for v1 marketplace

Mapped to PRD ownership:

| Missing piece | Owner PRD | Touches |
|---|---|---|
| **Prompt manifest spec + loader** (5-min seller onboarding) | PRD-07 (seller) | `packages/sdk/manifest/*`, `routes/v3-marketplace/seller/*` |
| **LLM concierge for agent discovery** (already shipped at `/v3/discover` for brains; needs to cover skills + agents + workflows) | PRD-08 (concierge) | `services/discoveryService.ts` (extend), `routes/v3-marketplace/concierge/*` |
| **Tri-product registry with verification tiers** | PRD-09 (registry) | new tables `marketplace_listings`, `marketplace_verifications`; `routes/v3-marketplace/listings/*` |
| **Credit card payment via Stripe Connect** | PRD-10 (payment) | new service `services/stripeConnectService.ts`, webhook routes, payout schedule |
| **Per-execution metering + revenue split** | PRD-10 (payment) | extend `paidCallLedger.ts` with multi-author splits |
| **Verifiable execution receipt** (TEE attestation hash already returned by chat service; needs to be packaged into a buyer-readable receipt) | PRD-11 (gateway) | new endpoint `GET /v3/receipts/:executionId` + frontend renderer |
| **Reputation, ratings, eval harness** | PRD-12 (quality) | new service `services/evalHarness.ts`, `routes/v3-marketplace/reviews/*` |
| **Buyer-facing UI redesign** (`/marketplace` tri-tab + agent profile + receipt page + concierge chat panel) | PRD-08 + PRD-12 | `packages/frontend/app/marketplace/*` |
| **Seller dashboard + payout** (`/seller/dashboard`) | PRD-10 | `packages/frontend/app/seller/*` |
| **GTM motion** (lighthouse seller, content, BD) | PRD-13 | docs + Substack + outreach |

## 4. The 5-tier memory layer (the secret weapon — mapping)

The YC pitch deck v2 Slide 5 calls out the L1→L5 cognitive learning loop as our memory moat. Here's how each tier maps to the existing code:

| Tier | What it is | Today | Marketplace v1 ask |
|---|---|---|---|
| **L1 — Episodic capture** | Every paid call recorded as input/output episode | `services/cognitiveMemoryService.ts` writes to Postgres `episodes` table | Display in agent profile as recent activity (with PII redacted) |
| **L2 — Semantic consolidation** | Recurring facts → atomic claims | `consolidator.ts` promotes after ≥3 distinct procedureKeys | Surface as "what this agent has learned" facts on agent profile |
| **L3 — Procedural bundling** | Repeated patterns → reusable knowledge packets | Postgres-backed bundle table | Allow seller to publish bundles for higher-tier pricing |
| **L4 — Workflow synthesis** | Multi-step DAGs the agent ran successfully → replayable workflows | `cognitive/types.ts:Workflow` + sign+verify shipped | Buyer can re-run a successful workflow with one click |
| **L5 — Reflective rules** | "When input X, do Y because Z worked 8/10 times" | `cognitive/types.ts:ReflectiveTrace` + threshold |corr|>0.7 | Show as "rules this agent has learned" — buyer trust signal |

**Key positioning:** AgentCash and BlockRun have **no equivalent**. Their tools are stateless API calls. OpenX agents *get smarter from real usage*. After 30 days, an OpenX seller's agent isn't a static API — it's a compounding asset.

## 5. The shipped baseline that this session must NOT touch

Per project rules carried forward from prior sessions:

- `FEATURE_FHE_PAY=false` (default) — byte-identical v2 rollback path stays intact
- `FEATURE_MARKETPLACE_V1=false` (new flag) — all new product code gates here
- `/v3/*` public surface stays same per `PROJECT_CONTEXT.md` whitelist (`/v3/version`, `/v3/discover`, `/v3/agents/:id/try`, `/v3/brains/:id/sovereignty-proof`, `/v3/brains/:id/cost`, `/v3/agents/slug-available`)
- `auth.ts` `PUBLIC_PATHS` regex array is the single source of truth for what's public
- One CoFHE client (`getCofheClient()` in `packages/sdk/src/client/cofheClient.ts`)
- One paywall middleware (`paymentGate.ts`) extended, not replicated
- One paid-call ledger (`paidCallLedger.ts`) extended for multi-author splits
- `resilientCall` from `runtime-utils` wraps every external call

## 6. KPIs to land on (carried forward from YC v2 deck)

The pitch deck Slide 10 commits the team to milestones. PRD-13 (GTM) maps these to weekly action items.

| Milestone | Day | KPI |
|---|---|---|
| Marketplace v1 GA | 30 | Live `/marketplace` tri-product UI, concierge, free trial |
| Credit card payment | 60 | Stripe Connect live + $0.075 take per execution flowing |
| 100 published agents | 90 | 50 marketing + 25 finance + 25 research |
| 1K paid executions / week | 90 | $7,500 weekly take |
| First enterprise concierge | 90 | One signed $2K-$10K/mo |
| 5,000 SDK downloads (4× current) | 180 | follow-on developer-funnel signal |
| 500 agents | 180 | broader catalog, 5 enterprise customers |
| 2,000 agents | 365 | $1M monthly GMV, 20 enterprise customers, Series A position |

## 7. Why this snapshot matters before AgentCash + BlockRun teardown

Two reasons:

1. **No marketplace PRD can claim work AgentCash or BlockRun already does.** This snapshot makes that boundary explicit — we have the substrate (memory, payment, workflows, identity, MCP), we don't have the marketplace UI / concierge / Stripe Connect layer. PRDs target only the gap.
2. **Every PRD reuses code that's already green in CI.** No PRD invents a new payment rail; we extend `paymentGate.ts`. No PRD invents a new memory layer; we map L1→L5 onto existing tiers. No PRD invents a new MCP server; we layer above `packages/openx-mcp`. The discipline is *extension, not creation*.

## 8. Open questions deferred to PRDs

| Question | Resolved in |
|---|---|
| What's the prompt manifest schema (YAML/JSON, fields, validation)? | PRD-07 |
| How does the concierge rank skills vs agents vs workflows for a single query? | PRD-08 |
| What are the verification tiers (verified / KYA / TEE-attested)? | PRD-09 |
| How does Stripe Connect interact with x402/MPP rails? Does the buyer choose, or does the seller publish-once-pay-many? | PRD-10 |
| What's the unique key for a verifiable execution receipt? `(brainId, executionId, agentSig, attestationHash)`? | PRD-11 |
| What's the eval harness — automated only, or does it include reviewer-in-the-loop? | PRD-12 |
| Who's lighthouse seller #1? (probably OpenX itself, with the marketing-7-step workflow already running 12×/24h) | PRD-13 |

These are explicit open questions, locked here so the PRDs answer them deterministically.
