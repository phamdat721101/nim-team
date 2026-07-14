# 01 — Source-Code Context (Jun 26 snapshot of OpenX)

> **Purpose:** Capture the OpenX engineering state as of Fri 2026-06-26 12:00 ICT. Identify the load-bearing modules PRD-G-FAST depends on. Verify nothing has changed since the Jun 23 baseline used by Jun 25 PRD-G.

## Verification: source state is identical to PRD-G baseline

**Re-scan performed Jun 26 14:30 ICT** of `/Users/phamdat/openx/fhe-ai-context/`:

| File / Directory | Last modified | Notes |
|---|---|---|
| `README.md` | **Jun 23 05:21** | Unchanged since PRD-G baseline |
| `package.json` | **Jun 23 05:20** | Unchanged |
| `docs/PROJECT_CONTEXT.md` | **Jun 23 13:33** | Unchanged engineering snapshot |
| `scripts/run-all-smokes.sh` | **Jun 23 05:20** | Unchanged |
| `packages/shared/migrations/032_strip_fhe.sql` | **Jun 23 12:13** | **Latest migration** — same as PRD-G baseline |
| `packages/api/src/services/sellerPublishService.ts` | **Jun 22 23:40** | Load-bearing service for publish; unchanged |
| `packages/api/src/routes/v3.ts` | **Jun 22 21:57** | v3 router parent; unchanged |
| `packages/api/src/routes/v1Public.ts` | **Jun 23 20:31** | Public paywall router; unchanged |
| `packages/api/src/routes/v3-marketplace.ts` | **Jun 14 21:36** | v3 marketplace sub-router; unchanged |
| `packages/api/src/routes/mcp.ts` | **Jun 14 15:22** | MCP route; unchanged |

**Verdict:** Zero engineering deltas Jun 23 → Jun 26. PRD-G-FAST design built on Jun 25 PRD-G baseline is current.

## Architecture (post-strip-FHE-relaunch, sustained from Jun 25)

```
                    ┌──────────── Frontend (Next.js 14) ────────────┐
                    │  /  /brain  /marketplace  /agent/[id]          │
                    │  /studio  /chat  /onboard ★ NEW PRD-G-FAST     │
                    │  Privy embedded wallet · MetaMask · wagmi      │
                    └───────────────┬────────────────┬───────────────┘
                                    │                │
              encrypted ingest      │                │  paid query (x402 USDC)
              + new NL onboard      │                │
                                    ▼                ▼
            ┌──────────── API (Express @ :3001) ──────────────────┐
            │  /api/v1/<slug>      → public x402 paywall          │
            │  /v2/*               → opaque brain CRUD            │
            │  /v3/*               → agentic-marketplace internal │
            │    /v3/concierge/onboard ★ NEW PRD-G-FAST           │
            │  /v4/*               → freemium + private payment   │
            │  Pino logs · Prom /metrics · /health probes         │
            └────────┬─────────────────────┬──────────────────────┘
                     │                     │
              sellerPublishService    Phala TEE inference
              (atomic 5-step          (Confidential AI,
               publish transaction)    attestation hash returned)
```

**Single chain stack** (sustained from Jun 22 relaunch): **Arbitrum Sepolia + Phala TEE + x402 USDC on Base + Privy embedded wallet**. Sui+Walrus+Seal+MemWal trustless tier retired Jun 10-14 per audit fix #4.

## The 5 load-bearing modules for PRD-G-FAST

### 1. `packages/api/src/services/sellerPublishService.ts` (25 979 bytes; ~720 LOC)

**The atomic publish transaction.** Last modified Jun 22 23:40. PRD-G-FAST calls this directly.

Key entry point: `sellerPublishService.publish({ ownerWallet, manifest, kind })`

Performs **5 atomic steps** wrapped in a Postgres transaction:
1. Validate manifest schema (zod)
2. Generate slug (case-insensitive uniqueness check)
3. Insert into `agents` table with `kind` + `endpoint_url` + metadata
4. Insert default x402 paywall config
5. Emit `agent_published` event for downstream consumers (MCP discovery, search index)

**PRD-G-FAST extension point:** add `kind='public'` as a new enum value (currently supports `kind='api'`, `kind='workflow'`); add `service_signed_permit_hash` and `lazy_bind_target_wallet` as nullable columns; **no logic changes to the publish path itself** — just additional metadata.

### 2. `packages/api/src/services/discoveryService.ts` (LLM-ranked concierge)

**Bedrock Claude → OpenAI fallback → TF-IDF floor.** Already loaded with system prompt for agent discovery; PRD-G-FAST reuses the **same Bedrock client** for manifest extraction with a new system prompt.

Toggleable via `OPENX_DISCOVERY_LLM=on|off`. New env var `OPENX_CONCIERGE_LLM=on|off` mirrors the pattern.

LLM call path (sustained):
1. `discoveryService.getCorpus()` — already cached 60s
2. Bedrock InvokeModel with Claude Sonnet (config via existing `services/chat.ts`)
3. JSON-output parser already validated

**PRD-G-FAST extension point:** new function `agentConciergeService.extractManifest(prompt: string): Promise<{name, description, endpoint_url, price_usdc}>` reuses the existing Bedrock client via `services/chat.ts`.

### 3. `packages/api/src/routes/v3.ts` (34 448 bytes; ~950 LOC)

**v3 router parent.** Currently mounts `/v3/marketplace/*` + `/v3/agents/*` sub-routers via Express composition.

**PRD-G-FAST extension point:** mount new `/v3/concierge/onboard` route at `routes/v3-concierge.ts` (new file, ~150 LOC). Single endpoint; idempotent on `(LOWER(manifest.name), service_key)`.

### 4. `packages/api/src/middleware/paymentGate.ts` + `services/paidCallLedger.ts`

**The x402 paywall.** PRD-G-FAST inherits this unchanged — public agents are charged identically to wallet-bound agents. The `paidCallLedger` is idempotent on `(network, tx_hash)`; one insertion point.

**No PRD-G-FAST changes here.** Public agents simply have a `kind='public'` flag; the paywall routes their x402 settlements to the same Postgres ledger.

### 5. `packages/contracts/contracts/AgentRegistry.sol` (in v2 deploy bundle)

**Wallet→agent assignment.** PRD-G-FAST adds a **lazy-bind path**: at first redemption (operator wants to withdraw accumulated x402 USDC earnings), they connect a wallet, and `AgentRegistry.assignWalletToAgent(agentId, walletAddress)` is called.

No contract changes required for the Jul 1-3 sprint. The lazy-bind logic lives entirely in `services/agentConciergeService.ts` + `packages/api/src/routes/v3-concierge.ts`.

## The 1 load-bearing primitive PRD-G-FAST is missing (deliberate)

**Service-key signed permit.** Today's OpenX paywall requires either:
- A Privy email-session-bound permit (via `auth.ts` middleware), OR
- A wallet+permit signed by the agent's owner wallet (`agent-kya.ts` middleware extracts ERC-8004 KYA header)

PRD-G-FAST adds a **third permit type**: `service_signed`, where the OpenX service key signs a deterministic permit derived from the agent's `kind='public'` flag + the operator's email address (for lazy-bind notification). This is **not a cryptographic compromise** — the service key is rotated every 7 days + only signs permits for `kind='public'` agents + the actual paywall x402 settlement still requires Phala TEE attestation.

## Migration that PRD-G-FAST will add (Jul 1)

```sql
-- Migration 033_public_agents.sql
-- Effective: Jul 1 2026

-- Add 'public' kind to agents
ALTER TYPE agent_kind ADD VALUE 'public';

-- Service-signed permit hash (for x402 redemption)
ALTER TABLE agents
  ADD COLUMN service_signed_permit_hash VARCHAR(66),  -- 0x + 64 hex chars
  ADD COLUMN service_key_id VARCHAR(32),               -- rotates every 7 days
  ADD COLUMN service_signed_at TIMESTAMP WITH TIME ZONE;

-- Lazy wallet binding (operator binds at first redemption)
ALTER TABLE agents
  ADD COLUMN lazy_bind_target_wallet VARCHAR(42),      -- 0x + 40 hex chars
  ADD COLUMN lazy_bind_email VARCHAR(254);             -- for redemption notification

-- Idempotency for concierge onboard
CREATE UNIQUE INDEX agents_concierge_name_idx
  ON agents (LOWER(name))
  WHERE kind = 'public' AND lazy_bind_target_wallet IS NULL;

-- Audit event for service-key publishes
CREATE TABLE concierge_publish_events (
  id BIGSERIAL PRIMARY KEY,
  agent_id BIGINT NOT NULL REFERENCES agents(id),
  service_key_id VARCHAR(32) NOT NULL,
  prompt_text TEXT NOT NULL,           -- original NL input
  extracted_manifest JSONB NOT NULL,   -- LLM extraction result
  llm_model VARCHAR(64) NOT NULL,
  llm_extraction_confidence REAL,      -- 0.0-1.0 per-field f1 estimate
  ip_address INET NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX concierge_publish_events_agent_idx ON concierge_publish_events (agent_id);
CREATE INDEX concierge_publish_events_service_key_idx ON concierge_publish_events (service_key_id);
```

**Size:** ~30 LOC. Reversible via standard `DROP COLUMN` + `DROP TABLE` + `DROP TYPE VALUE` (PostgreSQL 16+ supports it via `ALTER TYPE ... RENAME VALUE ... TO ...` workaround).

## Network configuration (sustained from Jun 22 relaunch)

| Item | Value | Source |
|---|---|---|
| Backend chain | Arbitrum Sepolia | `packages/sdk/src/client/chains.ts` |
| Payment chain | Base Sepolia (x402 USDC) | `paymentGate.ts` |
| TEE provider | Phala Cloud (Confidential AI) | `services/chat.ts` |
| Wallet | Privy embedded | `frontend/src/app/page.tsx` Privy provider |
| Live API | `https://13-229-63-192.sslip.io` | `.env.production.example` |
| Contracts | BrainKeyVaultV2 `0x9a6B...`, KnowledgeBaseRegistryV2 `0x9787...` | `docs/PROJECT_CONTEXT.md` |

## Working commands (sustained)

```bash
npm run sdk:build           # tsc; api + frontend depend on its dist
npm run api:dev             # port 3001
npm run frontend:dev        # port 3000
npm run contracts:compile
npm run dev                 # full stack via scripts/start-dev.sh
```

**New commands PRD-G-FAST will add Jul 3:**

```bash
npm run smoke:concierge-onboard       # scripts/smoke-concierge-onboard.ts (~50 LOC)
npm run seed:public-agents             # scripts/seed-public-agents.ts (~40 LOC)
```

## What PRD-G-FAST does NOT touch

- `BrainKeyVaultV2` (FHE-wrapped vault) — unchanged
- `KnowledgeBaseRegistryV2` — unchanged
- `services/cognitiveMemoryService.ts` — unchanged
- `services/agentLinkOracle.ts` — unchanged
- `services/fherc20Verifier.ts` — unchanged
- `services/hostedRunner.ts` — unchanged
- Frontend `/brain`, `/marketplace`, `/studio`, `/chat` — unchanged (only new `/onboard` route added)
- `packages/zama-contracts/` — unchanged
- Any existing migration (000-032) — unchanged
- Any existing test file — unchanged

**Net new touch:** 1 migration + 2 service/route files + 1 frontend page + 1 smoke test + 1 seed script = **6 new files, 0 modified existing files**.

## Roll-back plan

1. Flip `FEATURE_PUBLIC_AGENT_ONBOARD=false` → endpoint returns 404
2. Frontend `/onboard` page renders "Coming soon" placeholder
3. Migration 033 stays in place (additive only; no `DROP` operations against existing data)
4. Public agents already in DB remain accessible via `/agent/[id]` (idempotent)
5. Service key rotation continues per 7-day cron

**Total rollback time: ~30 seconds** (flag flip + frontend rebuild + CDN cache invalidation).

## Cross-product alignment

PRD-G-FAST sits at the intersection of:
- **Jun 22 100-users plan PRD-22** (job bidding) — both ship Jul 1 in parallel
- **Jun 25 PRD-G** (full token+skill.md+verify) — PRD-G's G1 builds on the concierge primitive Jul 4-9
- **Hypermove Sprint 1 (Aug 1)** — PRD-G-FAST is cited as the "simplest agent-onboard primitive on the cryptographic web" alongside Toku
- **n-payment v0.30 candidate** — `@n-payment/concierge-onboard` helper wraps the OpenX endpoint for cross-marketplace use

End.
