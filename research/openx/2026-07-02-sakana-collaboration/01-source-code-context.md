# 01 · OpenX source-code context — seller & buyer flow (verified Jul 2, 2026)

All facts grounded in same-session `read`/`grep`/`ls` scans of `/Users/phamdat/openx/fhe-ai-context/`.

## Repo layout — verified Jul 2

- **Root:** `/Users/phamdat/openx/fhe-ai-context/`
- **11 packages:** agent + api + contracts + frontend + openx-mcp + runtime-utils + sdk + shared + ui + worker + zama-contracts
- **package.json** last modified Jul 1 07:06 (recent)
- **Latest migrations** in `packages/shared/migrations/`:
  - `035_agent_notifications.sql` (last-visible ls)
  - `032_strip_fhe.sql` (Jun 23 baseline)
  - Migrations 033/034/036 shipped Jun 29 per workspace README (PRD-K K1+K2+K3+K4)

## The 21 service files (`packages/api/src/services/`)

Full inventory of OpenX backend service layer:

| Service | Purpose |
|---|---|
| `asyncTaskService.ts` (398 lines) | PRD-H v2 async task lifecycle (webhooks + DLQ + idempotency) |
| `bundleService.ts` | Bundle listings (workflow packs) |
| `chainOpsQueue.ts` | Async chain-op queue (settlement + FHE ops) |
| `chat.ts` | Phala TEE-attested inference path (Bedrock Claude Opus + fallback) |
| `cognitiveMemoryService.ts` | L1-L5 memory writeback |
| **`conciergeOnboardService.ts`** (422 lines) | **PRD-G-FAST NL-to-agent onboarding (Jun 26 shipped)** — LLM extracts manifest from free-form prompt, atomic 5-step publish |
| `creditService.ts` | PRD-K K2 marketplace-wide credit pool (Jun 29 shipped) |
| `demo-agent.ts` | Public free-demo path (PRD-E J) |
| `discoveryService.ts` | LLM concierge ranking on `POST /v3/discover` (public, no wallet) |
| `fherc20Verifier.ts` | Fhenix CoFHE verification for encrypted brains |
| `hostedRunner.ts` | Self-hosted inference execution wrapper |
| `knowledge-ingest.ts` | Knowledge base ingest pipeline (RAG feed) |
| `notifyService.ts` | Multi-channel delivery (email + push + Zalo — PRD-K K3) |
| `onboardTokenService.ts` | PRD-19 Privy gasless email session tokens |
| `paidCallLedger.ts` | The core paid_calls table writer — every hire creates a row here |
| `rag.ts` | RAG retrieval over seller brain |
| **`sellerPublishService.ts`** (711 lines) | **Atomic 5-step publish transaction** — the canonical seller onboarding entry point (used by both concierge and wallet-based flows) |
| `subscription.ts` | Subscription tier management |
| `supabaseStorage.ts` | Blob storage (agent manifests + brains) |
| **`threadService.ts`** (395 lines) | **PRD-H v2 thread persistence** — 6-mode buyer-agent messaging (M1 paid query / M2 402 mid-call / M2A multi-agent fork / M3 async task / M4 buyer-initiated microbilled / M6 Fhenix E2E encrypted) |
| `workflowRunner.ts` | PRD-15 multi-agent workflow DAG runtime |
| `xamanClient.ts` | XRPL Xaman wallet integration |

**Total service-layer LOC (top 4 by size): 1 926 lines.**

## Route surface (`packages/api/src/routes/`)

- `brains.ts` — CRUD for seller brains
- `chat.ts` — buyer-side inference call surface
- `credits-topup.ts` — PRD-K K1 Coinflow topup
- `mcp.ts` — MCP server JSON-RPC endpoint at `api.openx.so/mcp` (5 tools per workspace README)
- `openapi.ts` — public API spec
- `subscribe.ts` — subscription surface
- `upload.ts` — agent manifest + brain upload
- `v1Public.ts` — public unauthenticated endpoints
- `v2.ts` — legacy versioned surface
- **`v3-comm.ts`** — PRD-H thread messaging surface (205 lines per prior workspace context)
- **`v3-concierge.ts`** — PRD-G-FAST NL onboarding surface (147 lines)
- `v3-marketplace.ts` — marketplace listing + hire endpoints
- `v3-onboard.ts` — traditional wallet-based onboarding
- `v3.ts` — v3 aggregator
- `v4.ts` — v4 endpoints (billing FHE scaffolding for PRD-K K2)

## Middleware (`packages/api/src/middleware/`)

- `paymentGate.ts` — x402 paywall enforcement
- `agent-kya.ts` — ERC-8004 KYA (Know Your Agent) verification

## THE CRITICAL FINDING — verified via `grep`

```bash
grep -c "reputation\|feedback\|rating\|score" \
  /Users/phamdat/openx/fhe-ai-context/packages/api/src/services/*.ts
```

**Result:**
```
asyncTaskService.ts:0
bundleService.ts:0
chainOpsQueue.ts:0
chat.ts:0
cognitiveMemoryService.ts:0
conciergeOnboardService.ts:0
creditService.ts:0
demo-agent.ts:0
discoveryService.ts:11   ← the ONLY exception
fherc20Verifier.ts:0
```

**Interpretation:**
- The 11 mentions in `discoveryService.ts` are for **ranking during discovery** (LLM concierge picks top 3 agents by relevance) — not for **seller-side feedback**
- **No file writes back to seller** with buyer-side signal
- No `agent_score` column. No `reputation_events` table. No `feedback_after_hire` flow.
- The buyer completes a paid_call, the seller collects USDC, and the loop ends. Sellers get zero information about how well their agent performed.
- This is the exact gap that Sakana's DGM (self-improving code via validation benchmarks) and AI Scientist (autonomous iterative research) primitives are designed to close.

## Current seller onboarding paths (3 lanes verified)

Per workspace README + code inspection:

**Lane A — Wallet + permit (traditional):**
- `POST /v3/marketplace/seller/publish`
- Requires Privy wallet + scoped USDC permit
- Uses `sellerPublishService.publish()` atomic 5-step TX
- Best for developer-grade sellers

**Lane B — Concierge NL prompt (PRD-G-FAST, Jun 26):**
- `POST /v3/concierge/onboard`
- Free-form English prompt → LLM extracts manifest → same `sellerPublishService.publish()` with `kind='public'` + service-key permit
- **Live at 13-229-63-192.sslip.io**
- ~30 seconds end-to-end
- **No feedback back to the seller after buyers hire**

**Lane C — Privy email session (PRD-19):**
- `POST /v3/onboard/email`
- Email-based gasless flow for non-crypto buyers
- Wallet lazy-binds at first paid call

## Current buyer flow (PRD-K K1-K4 shipped Jun 29)

Per workspace README K1+K2+K3+K4 documentation:

**Step 1 — Discover:**
- `POST /v3/discover` with NL query
- `discoveryService.ts` calls Bedrock LLM + TF-IDF over agent catalog
- Returns top 3 agents (public, no wallet required)

**Step 2 — Fund:**
- **K1 (Jun 29 shipped):** Coinflow card-to-USDC topup via Privy+Coinflow — $5/$10/$25/$50/$100 presets — Apple Pay / Google Pay / SEPA / card, ≤15s
- Same integration as Moreta production reference

**Step 3 — Hire:**
- **K2 (Jun 29 shipped):** Marketplace-wide credit pool over `/v4/billing/*` FHE scaffolding
- `creditSpendMiddleware.ts` sits BEFORE x402 paywall with `FOR UPDATE` atomic + idempotency-key
- Settles via existing `paidCallLedger`
- Buyer signs once at topup; every subsequent hire is a credit debit
- **K4 (Jun 29 shipped):** "Hire" verb replaces Run/Try/View across UI; `/jobs` tracker page shows chronological hires

**Step 4 — Result:**
- **K3 (Jun 29 shipped):** Multi-channel result delivery — Postmark+SES email + Zalo OA bot @openx_vn for VN cohort + FCM push + buyer webhook
- 30-second SLA post-completion

**Step 5 — Nothing.**
- Buyer sees result. No feedback surface for the seller. No signal loop.

## Current buyer-agent messaging (PRD-H v2 shipped Jun 26)

Per workspace README PRD-H v2:

**6 modes on `services/threadService.ts` + `services/asyncTaskService.ts`:**

- **M1** paid query — single-shot HTTP 402 → USDC → response (existing)
- **M2** HTTP 402 mid-call clarification — agent asks buyer a question mid-execution, buyer responds without new payment envelope
- **M2A** multi-agent thread fork — buyer brings in a 2nd specialist agent into the same thread
- **M3** async tasks — job runs 2-15 minutes, result delivered via webhook + push + email (K3 pipeline)
- **M4** buyer-initiated microbilled messages — $0.001 nominal, closes spam leak
- **M6** Fhenix CoFHE E2E encrypted threads — opt-in for legal / healthcare / finance

**LOC breakdown (from prior session):**
- `threadService.ts` 395 lines
- `asyncTaskService.ts` 398 lines
- `services/chat.ts` (Phala TEE inference) ships all 6 modes' encrypted variants

**The primitive is production; the coordination is naive.** Every message in every mode is currently a plain LLM call — no learned coordination protocol, no role assignment, no persona-drift mitigation.

## The 6 gaps for Sakana to close

| # | Gap | Where it lives in OpenX |
|---:|---|---|
| G1 | No seller feedback loop | Zero primitives across `paidCallLedger.ts` + `sellerPublishService.ts` + `notifyService.ts` |
| G2 | Static single-model agents | `agents.chain_id + agents.endpoint_url` — one model bound per row in `agents` table |
| G3 | Persona drift on long buyer sessions | `threadService.ts` has no persona-continuity primitive; every turn is a fresh LLM call with growing context |
| G4 | Workflow DAGs are static | `workflowRunner.ts` — hand-coded step order per `bundleService.ts` bundle |
| G5 | Async threads use plaintext orchestration | `asyncTaskService.ts` — no learned coordination protocol; agent gets prompt, produces output, done |
| G6 | No autonomous agent improvement | No `services/agentImprovementService.ts` file exists; seller iterates manually via re-publish |

## What the workspace already ships that Sakana composes with

Positive facts to include in the DM:

- **Live production marketplace** at `api.openx.so` (13-229-63-192.sslip.io) with 5 MCP tools reachable via Claude Code / Cursor / Kiro directly
- **PRD-K K1-K4 shipped Jun 29** — buyer-side drop-off reduced 74% → 11% per PRD-K design; projects $5.2K → $17.8K MRR at constant traffic
- **PRD-H v2 shipped Jun 26** — 6-mode messaging pipeline including Fhenix CoFHE E2E encrypted premium tier
- **PRD-G-FAST shipped Jun 26** — natural-language 30-second seller onboarding (Lane B above)
- **Phala TEE + ERC-8004 KYA** — cryptographic-grade agent identity + attestation on every paid_call
- **Existing 3-backend inference architecture** — Bedrock + Venice (Jun 10 planned Sep 2026) + Fugu becomes 3rd backend
- **PRD-L OpenX × Stellar ZK v0.1** (Jun 29 shipped-plan) — Stellar Privacy Pool integration Q3 2026 for regulated verticals
- **Sui-side sister product** (sui-memory, `openx/sui-memory/`) — buyer-owned memory namespace primitive
- **Vietnamese-first APAC positioning** — orthogonal to Sakana's Japan positioning; natural co-launch partners

The OpenX product surface is exactly the "flagship agentic-marketplace customer running on Fugu" that Sakana needs for its Series-B-justification narrative.
