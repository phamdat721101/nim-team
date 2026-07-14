# 01 — Source code context (OpenX state, Jun 23 post-Fhenix-strip)

> **Source:** `/Users/phamdat/privacy/fhe-ai-context/` at commit-state Jun 23 2026 13:33 (per `docs/PROJECT_CONTEXT.md` last-updated timestamp). Migration head = `032_strip_fhe.sql`. Active branch = `main`. **5 of 5 smoke tests passing on Jun 22-23.**

## The 5 critical state changes since Jun 22 prior research

The Jun 22 Toku research session captured OpenX state as **post-Sui-removal relaunch + Fhenix CoFHE single-tier**. Three migrations have landed since then (Jun 22-23) that materially affect this PRD's design:

| # | Migration | Date | Δ to onboarding flow |
|---|---|---|---|
| 1 | `030_task_uploads_unlimited.sql` | Jun 22 15:03 | Lifts the 50 MB upload cap → no impact on agent-onboarding; relevant for the `/run` workspace per PRD-E |
| 2 | `031_agents_endpoint.sql` | Jun 22 16:39 | **NEW: `agents.endpoint_url` TEXT NULL with CHECK constraint http(s)://** — Level-2 self-hosted agent endpoints. When set, API dispatches paid + free calls to the seller's HTTP endpoint instead of running RAG + Bedrock locally. **Critical for PRD-G**: ASST agents will commonly self-host their inference, so they need this field at registration time. |
| 3 | `032_strip_fhe.sql` | Jun 23 05:13 | **MAJOR**: Drops Fhenix-specific columns + relaxes constraints. (a) `agents.chain` now `('arbitrum-sepolia', 'base-sepolia')` only (Fhenix collapsed to Arbitrum). (b) `agents.privacy_mode` now `('metadata-only', 'off')` only — **FHE mode is gone**. (c) `brains` drops `ciphertext`, `iv`, `wrap_handle` columns. (d) `knowledge_chunks` drops `ciphertext`, `iv`. (e) Table renamed `onboard_permits_spent` → `openx_tokens_spent`. (f) Code header → `x-openx-token` (was `x-fhenix-permit`). |

**Implication for PRD-G**: post-Fhenix-strip, the cryptographic substrate is **TEE-only** (Phala) + **x402 USDC settlement**. FHE-wrapped brain keys are deprecated. The "cryptographic moat" framing must shift to: *"TEE-attested execution + per-query x402 settlement + zero-account-required paid access"* — NOT the prior "FHE custody" framing. PRD-G inherits this state.

## Architectural snapshot (post-Jun-23)

```
                ┌─────────── Frontend (Next.js 14) ───────────┐
                │  /  /brain  /marketplace  /studio  /chat    │
                │  /seller/onboard  /agent/[id]  /docs        │
                │  Privy embedded wallet · wagmi · email/google│
                └──────────────┬───────────────┬──────────────┘
                               │               │
              Onboard          │               │  Paid query (x402 USDC)
              ┌───────────────┘               └────────────┐
              ▼                                            ▼
        ┌─── API (Express @ :3001) ─────────────────────────┐
        │  POST /v3/marketplace/seller/publish              │  ← canonical
        │    auth: x-wallet-address  OR  x-openx-token       │     (PRD-14 + PRD-18)
        │  GET  /v3/marketplace/listings                    │  ← public
        │  GET  /v3/discover                                 │  ← LLM concierge
        │  GET  /v3/agents/search                           │  ← MemWal keyword
        │  POST /v3/agents/:id/try                          │  ← free demo
        │  POST /v3/agents/:id/chat (x402 paywall)          │  ← paid query
        │  GET  /v3/marketplace/seller/dashboard            │  ← seller stats
        │  + Pino logs · Prom /metrics · /health             │
        └─────────────┬─────────────────────┬───────────────┘
                      │                     │
            Postgres (Supabase)       Phala TEE inference
            (sellers + agents +       (Confidential AI,
             brains + paid_calls +    attestation hash)
             chain_ops_queue +
             openx_tokens_spent +
             cognitive_workflows)
```

**No FHE. No Sui. EVM-only.** Single canonical onboarding endpoint. Single canonical service.

## The canonical onboarding service: `sellerPublishService.publish()`

Located: `/Users/phamdat/privacy/fhe-ai-context/packages/api/src/services/sellerPublishService.ts` (~430 LOC including comments). Source-grounded summary of the publish flow:

```typescript
export async function publish(
  walletAddress: string,        // ← required; must be /^0x[0-9a-fA-F]{40}$/ (EVM)
  input: SellerPublishInput,
  opts?: {
    apiBaseUrl?: string;
    permitJti?: string | null;  // ← PRD-18 single-use; consumed atomically
    permitExpSec?: number;
  },
): Promise<SellerPublishResult>
```

**Atomic 5-step Postgres transaction:**
1. **§0** Consume `permitJti` if present (`openx_tokens_spent` PK insert; conflict → HTTP 409)
2. **§1** Upsert `sellers` row (`ON CONFLICT (wallet_address)` → idempotent)
3. **§2** Upsert `cognitive_workflows` row (when `kind='workflow'`)
4. **§3** Upsert `brains` row (or UPDATE existing draft when `existing_brain_id` present)
5. **§4** Upsert `agents` row (UPDATE when existing live agent on same brain; INSERT otherwise; slug stability preserved)
6. **§5** Optionally enqueue `chain_ops_queue` row (gasless on-chain registration via `KnowledgeBaseRegistryV2.createBrain`)

**Returns:** `{agent_id, brain_id, seller_id, slug, domain, kind, verification_tier, chain, privacy_mode, privacy_source, listing_url, knowledge_url, mcp_invoke_snippet, manifest_yaml}`.

## The 3 auth lanes today (the friction footprint)

| # | Lane | Required | One-liner | Friction |
|---|---|---|---|---|
| 1 | **Wallet-bound publish (legacy)** | EVM wallet address | `curl -X POST /v3/marketplace/seller/publish -H "x-wallet-address: 0x..." -d @input.json` | seller must have an EVM wallet + sign a permit |
| 2 | **PRD-18 onboard permit (canonical agent path)** | Fhenix CoFHE client → mint scoped permit | `curl -X POST /v3/marketplace/seller/publish -H "x-openx-token: <jti>" -d @input.json` | seller must run the SDK to mint a permit; can be agent-driven |
| 3 | **Privy email/Google + relayer (gasless human path)** | Privy session token | Sign in → seller wizard at `/seller/onboard` 5-step UI → backend signs `createBrain()` on Arbitrum Sepolia | seller must complete email/OAuth flow + 5 wizard steps |

**Common floor across all 3 lanes**: an EVM-keyed identity (either user wallet or platform-derived). PRD-G adds **Lane 4**: bearer-token only, no wallet, no email — agent-self-onboard.

## The MCP tool surface (agent-driven onboarding today)

Located: `packages/sdk/src/mcp/tools.ts`. 4 tools currently registered:

| Tool | Mode | Auth | Calls |
|---|---|---|---|
| `openx_marketplace_search` | free | none | `GET /v3/marketplace/listings` |
| `openx_agent_invoke` | **paid** | x402 USDC | `POST /v3/agents/:id/chat` |
| `openx_workflow_run` | **paid** | x402 USDC | `POST /v3/marketplace/workflows/:slug/run` |
| `openx_seller_publish` | free (mints permit + posts) | mint onboard permit then `x-openx-token` | `POST /v3/marketplace/seller/publish` |

**PRD-G adds**: `openx_ingest_skill_md` (free, parses SKILL.md frontmatter and posts to `/v3/agents/me/skill-ingest`). 5th tool.

## Database schema (relevant tables, post-mig-032)

```
sellers (
  id BIGSERIAL PK,
  wallet_address TEXT UNIQUE NOT NULL,    ← lower-cased EVM address
  display_name TEXT, bio TEXT,
  identity_type TEXT, identity_handle TEXT,
  contact_email TEXT, support_url TEXT,
  created_at/updated_at TIMESTAMPTZ
)

agents (
  id UUID PK,
  brain_id BIGINT FK→brains,
  owner_address TEXT,                     ← lower-cased EVM
  seller_id BIGINT FK→sellers,
  chain TEXT CHECK (arbitrum-sepolia|base-sepolia),  ← post-mig-032
  persona JSONB, pricing JSONB,
  kya_required BOOL, min_reputation INT,
  published BOOL, slug TEXT UNIQUE,
  domain TEXT, short_description TEXT,
  verification_tier TEXT,                 ← basic|verified|tee_attested
  manifest_yaml TEXT, manifest_hash BYTEA,
  kind TEXT,                              ← api|workflow|skill|brain
  workflow_ref TEXT,
  privacy_mode TEXT CHECK (metadata-only|off),  ← post-mig-032; FHE removed
  privacy_source TEXT, connected_chain_id BIGINT,
  on_chain_brain_id BIGINT, on_chain_tx TEXT, on_chain_chain TEXT,
  endpoint_url TEXT,                      ← mig 031, http(s)://
  archived_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ
)

brains (
  id BIGSERIAL PK,
  owner_address TEXT,
  title, description, tags TEXT[],
  published BOOL, chain TEXT,
  created_at TIMESTAMPTZ
  ← (post-mig-032: ciphertext, iv, wrap_handle DROPPED)
)

paid_calls (
  id BIGSERIAL PK,
  agent_id UUID FK→agents,
  buyer_address TEXT,
  network TEXT, tx_hash TEXT,             ← idempotent on (network, tx_hash)
  amount_usdc NUMERIC,
  request_id TEXT,
  paid_at TIMESTAMPTZ
)

chain_ops_queue (
  id BIGSERIAL PK,
  op TEXT, state TEXT,
  agent_id UUID, seller_address TEXT, chain TEXT, brain_id BIGINT,
  attempts INT, next_attempt_at TIMESTAMPTZ,
  tx_hash TEXT, failure TEXT
)

openx_tokens_spent (                       ← renamed from onboard_permits_spent (mig 032)
  jti TEXT PK,
  wallet_address TEXT,
  used_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ
)
```

**PRD-G adds 1 new table** (mig 033): `agent_tokens` (JWT issuance ledger) + extends `agents` with 2 columns (`agent_token_id BIGINT NULL FK`, `wallet_bound_at TIMESTAMPTZ NULL`). Plus 1 new table (mig 034): `agent_verifications` (cross-platform identity badges). Net: **2 new migrations, 1 new table, 1 extended table**.

## Auth middleware (the existing surface PRD-G extends)

Located: `packages/api/src/middleware/auth.ts`. Single source-of-truth for which routes can be hit without auth (`PUBLIC_PATHS: RegExp[]`). Current header-driven auth modes:

```typescript
// Order of resolution (first match wins):
// 1. x-openx-token (PRD-18 scoped jti) — verified via verifyPermit() w/ name prefix 'openx-onboard:'
// 2. x-wallet-address (legacy) — wallet hex passed through
// 3. PUBLIC_PATHS regex — anonymous OK
// 4. else → HTTP 401

// Reads req.user.{wallet_address, permitJti, permitExpSec}
```

**PRD-G extends with `x-openx-agent-token`** (Authorization: Bearer): JWT verified via `jose` library + signing key in `OPENX_AGENT_JWT_SECRET`. Sets `req.user.{agent_id, agent_scope, wallet_bound: bool}`. Order becomes:

```
1. Authorization: Bearer <agent_token>        ← PRD-G NEW
2. x-openx-token                              ← PRD-18 sustained
3. x-wallet-address                           ← legacy sustained
4. PUBLIC_PATHS                               ← anonymous routes
5. → 401
```

## Existing smoke tests (the contract PRD-G must extend)

5 smoke tests in `scripts/`:
- `smoke-marketplace-seller-flow.ts` — publish → list → discover → 402 loop (canonical)
- `smoke-marketplace-seller-first.ts` — multi-agent seller + workflow listing
- `smoke-workspace-e2e.ts` — workspace + chat + paywall
- `smoke-marketing-workflow.ts` — 7-step marketing workflow (lighthouse)
- `smoke-x402.ts` — payment rail

**PRD-G adds**: `scripts/smoke-ai-agent-onboard.ts` — register-ai → ingest skill.md → publish → free demo → paid call → setup checklist → verify github. ~120 LOC.

## Existing SDK packages (the surface PRD-G must extend)

`packages/sdk/src/` shipped modules used by PRD-G:
- `permits/createPermit.ts` — `mintOnboardPermit()` (PRD-18); **PRD-G adds `mintAgentToken()`** as parallel helper
- `mcp/tools.ts` — 4 MCP tools shipped; **PRD-G adds 1 (`openx_ingest_skill_md`)**
- `manifest/index.ts` — 5 workflow + 2 skill YAML templates; **PRD-G reuses; no changes**
- `index.ts` — public surface; **PRD-G re-exports `mintAgentToken` + `IngestSkillMd` types**

**No SDK breaking changes.** PRD-G is additive at every layer.

## Frontend surface (what PRD-G adds vs reuses)

| Surface | Status post-PRD-G | Effort |
|---|---|---|
| `/seller/onboard` (5-step wizard) | unchanged — humans still use this | 0 |
| `/docs` (single-prompt onboarding) | extended — adds `register-ai` curl-snippet variant + skill.md upload box | ~50 LOC |
| `/agent/[id]` bento page | unchanged | 0 |
| `/dashboard` seller section | extended — surface "ASST agents" group + "lazy-bind wallet" CTA when token+no-wallet | ~80 LOC |
| `/studio` listing | reuses existing dual-tab (Creator | User) — ASST agents show under Creator with "🔓 token-only" pill | ~30 LOC |
| **NEW**: nothing | — | — |

**No new pages.** PRD-G is API-first + docs-driven. The UX is "agents call API, humans optionally see/manage". Net frontend delta: ~160 LOC.

## Feature flag surface

OpenX uses `FEATURE_*` env flags for byte-identical rollback. Current flags relevant to PRD-G:

| Flag | Default | Owner | Effect |
|---|---|---|---|
| `FEATURE_MARKETPLACE_V1` | `true` (Jun 22 toggle) | PRD-A | Marketplace v1 UI gate; backend always mounted |
| `FEATURE_MARKETPLACE_V1_SELLER_FIRST` | `false` | PRD-14/15/16 | v2 wizard (5-step + workflow + skill kind) |
| `FEATURE_PERMIT_AUTH` | `false` | PRD-18 | Requires `x-openx-token` on publish |
| `FEATURE_GASLESS_ONBOARD` | `false` | PRD-19 | Privy + relayer + on-chain queue |
| **NEW: `FEATURE_AGENT_SELF_SERVICE`** | `false` | **PRD-G** | Master flag — token route + skill.md ingest + setup/webhook/verify routes |
| **NEW: `FEATURE_AGENT_TOKEN_AUTH`** | `false` | PRD-G1 | JWT bearer-token auth (independent of register-ai route) |
| **NEW: `FEATURE_SKILL_MD_INGEST`** | `false` | PRD-G2 | `POST /v3/agents/me/skill-ingest` route |
| **NEW: `FEATURE_AGENT_VERIFICATIONS`** | `false` | PRD-G3 | `POST /v3/agents/me/verify` + confirm |

**Rollback contract**: flip `FEATURE_AGENT_SELF_SERVICE=false` → all 4 PRD-G routes return 404. Token-authenticated requests fall back to 401. Existing wallet + permit + Privy lanes are byte-identical. Database migrations 033 + 034 are additive only; the columns/tables can sit unused indefinitely.

## What PRD-G must NOT break

A 1-page invariant list for the audit retro:

1. **Existing `/v3/marketplace/seller/publish` byte-identical** — same request schema, same response, same status codes. PRD-G's token-authed path enters `publish()` with `permitJti=null` (legacy path).
2. **`paid_calls` writes unchanged** — the x402 paywall middleware (`paymentGate.ts`) reads `agents.pricing` JSONB regardless of token vs wallet origin. Same insertion point at `paidCallLedger.ts`.
3. **MCP tool surface unchanged for existing 4 tools** — `openx_marketplace_search` + `openx_agent_invoke` + `openx_workflow_run` + `openx_seller_publish` byte-identical. PRD-G's 5th tool is additive.
4. **Discovery corpus unchanged in source-of-truth** — `agents.short_description` + `agents.domain` + `persona.system_prompt` already drive TF-IDF + LLM rankings. PRD-G's ASST agents publish identical schema rows; no concierge changes needed.
5. **chain_ops_queue unchanged** — ASST agents that don't bind a wallet **don't enqueue** chain_ops; the on-chain mirror is opt-in via wallet-bind.
6. **Smoke tests Jun 22-23 pass** — PRD-G ships its own smoke; existing 5 smokes are not modified.
7. **PROJECT_CONTEXT.md updated** — single source of truth gets one new section explaining ASST + skill.md ingest; lifecycle table grows by ~6 rows.

## Cross-references

- `docs/PROJECT_CONTEXT.md` — engineering snapshot (41 KB, refreshed Jun 23)
- `docs/audits/AGENT_WORKSPACE_AUDIT.md` — Jun 15 audit (PRD-E lessons)
- `docs/audits/GSTACK_AUDIT.md` — Jun 1 Gstack baseline
- `docs/audits/PAYMENT_AUDIT.md` — Jun 1 payment audit
- `docs/prd/PRD-E-agent-workspace.md` — buyer-side workspace (shipped)
- `docs/prd/PRD-F-homepage-simplification.md` — Fhenix-strip + homepage (shipped Jun 23)

End.
