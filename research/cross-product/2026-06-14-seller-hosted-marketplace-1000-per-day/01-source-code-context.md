# 01 · Source-code context — three monorepos

> Direct read of `/Users/phamdat/privacy/arb-mem`, `/Users/phamdat/privacy/fhe-ai-context`, and `/Users/phamdat/pqd/web-mcp` on **2026-06-14**. All claims here are grounded in file paths, package.json scripts, and `PROJECT_CONTEXT.md` lifecycle tables.

## A · arb-mem (Arbitrum-side OpenX / arb-loop)

**Path:** `/Users/phamdat/privacy/arb-mem` · **Package name:** `arb-mem` · **PROJECT_CONTEXT.md:** 53 KB, last refreshed 2026-06-13 14:40

### Architecture (from `PROJECT_CONTEXT.md` §Architecture)

```
Frontend (Next.js 14)
  ├─ /, /brain, /marketplace, /studio, /chat
  ├─ Privy embedded wallet · MetaMask · wagmi
  └─ /seller/onboard (5-step wizard, PRD-14/15/16)
        │
        ▼
API (Express @ :3001) — packages/api
  ├─ /api/v1/<slug>      → public, x402 + FHERC20 paid
  ├─ /v2/*               → opaque brain CRUD
  ├─ /v3/*               → agentic-marketplace internal
  ├─ /v3/marketplace/*   → seller-first marketplace v1+v2
  ├─ /v3/arbloop/*       → 44 KB router, loop + x402 modes
  └─ /v4/*               → freemium + private payment + admin stats
        │
        ▼
BrainKeyVaultV2 (Arbitrum Sepolia, Fhenix CoFHE)
KnowledgeBaseRegistryV2 (Arbitrum Sepolia)
arbloop/* contracts:
  AgentRegistryV2.sol  LoopJob.sol  LoopJobFactory.sol
  FheLoopMemory.sol    X402Router.sol
  AgentMemoryNamespace.sol  JobMemoryNamespace.sol
        │
        ▼
Phala TEE (Confidential AI, attestation hash)
  ↓ fallback
Bedrock Claude
```

### Lifecycle table summary (31 surfaces from `PROJECT_CONTEXT.md`)

| Category | shipped | stub | PRD-only | parked |
|---|---|---|---|---|
| Frontend routes | 9 | 0 | 0 | 0 |
| API routers | 7 | 0 | 0 | 1 |
| API services | 13 | 0 | 0 | 0 |
| Smart contracts | 6 | 3 (WrappedStablecoin, AgentBilling, SettlementLedger) | 0 | 5 |
| SDK modules | 14 | 0 | 1 (private-adapter) | 0 |
| **Total** | **49** | **3** | **1** | **6** |

### What's already done (the killer findings for the pivot)

1. **PRD-19 gasless onboarding shipped (2026-06-10)** — sellers sign up with email/Google via Privy embedded wallet (MPC), platform relayer signs `KnowledgeBaseRegistryV2.createBrain()` on Arbitrum Sepolia. **Closes audit F1 from `FHENIX_FLOW_VERIFICATION.md`.** Migration 026 + `chain-relayer.ts` worker + `chainOpsQueue.ts` + `OnchainBadge` all live.
2. **PRD-18 permit-authenticated onboarding (2026-06-09)** — `/docs` mints scoped single-use Fhenix child-permit (`name=openx-onboard:<jti>`, 15-min TTL); MCP-aware agent calls `openx_seller_publish` with `x-fhenix-permit` header; replays return HTTP 409. **Means an AI agent can self-onboard as a seller with no human in the loop.**
3. **PRD-14/15/16 seller-first v2 marketplace (2026-06-09)** — sellers table + agents extensions (`seller_id`, `kind`, `workflow_ref`, `privacy_mode`, `privacy_source`, `connected_chain_id`); 5-step wizard (listing/profile/privacy/kind/pricing); WorkflowComposer + SkillComposer; PrivacyBadge per-tier chip; **`networkDetect` auto-routes Fhenix vs Sui+Walrus from chain-id**.
4. **`arbloop` v0.0 simple shipped (2026-06-12)** — 7 Solidity contracts (`AgentRegistryV2`, `LoopJob`, `LoopJobFactory`, `FheLoopMemory`, `X402Router`, `AgentMemoryNamespace`, `JobMemoryNamespace`); `v3-arbloop.ts` router (44 KB); `smoke-arbloop-x402.ts` + `smoke-arbloop-fhe.ts` + `smoke-arbloop-permit2-hire.ts` + `smoke-arbloop-translation.ts` smokes. **Two invocation modes (x402 fast lane + loop hire) sharing one AgentRegistryV2.**
5. **MCP marketplace tools shipped (2026-06-08)** — `openx_marketplace_search` (free) + `openx_agent_invoke` (paid, -32402 envelope) + `openx_workflow_run` (paid) + `openx_seller_publish` (free). All in `packages/sdk/src/mcp/tools.ts`.
6. **discoveryService LLM concierge (2026-06-08)** — Bedrock Claude → OpenAI fallback → TF-IDF floor; 60s in-memory corpus cache; capped at 50 agents; **dual MemWal + Postgres index** (PRD-17, 2026-06-09). **Means buyer concierge already works.**

### What's NOT done (the gap for the seller-hosted pivot)

| Gap | What's missing | Effort |
|---|---|---|
| Seller-deployed endpoint registry | No table or contract for `seller_endpoint_url + manifest_hash + verification_tier`; today the platform stores manifests but invokes *its own* `chat.ts` runtime | New contract `SellerEndpointRegistry.sol` + migration 027 + `routes/v3-marketplace.ts` extension; ~340 LOC |
| Buyer routing to seller endpoint | `routes/v1Public.ts` (12 KB) and `routes/v3-arbloop.ts` (44 KB) both invoke `services/chat.ts` (LLM gateway). For seller-hosted, the marketplace must reverse-proxy or 307-redirect to the seller's URL | Modify `chat.ts` + `routes/v1Public.ts` to support `endpoint_mode='hosted-by-seller'` + `endpoint_mode='hosted-by-system'`; keep both; ~280 LOC |
| Receipt verification for off-platform calls | `paidCallLedger` only records calls that pass through the platform; for seller-hosted the seller must POST a signed receipt back to the marketplace | New `routes/v3-marketplace/seller-receipt.ts` + signed-receipt verifier + `paid_calls.endpoint_kind` column; ~220 LOC |
| Silver/Gold pricing tier | `sellers` table has no `subscription_tier` column; no monthly billing recurring | Migration 028 + Stripe Connect or x402-recurring; ~260 LOC |

**Total pivot effort estimate: ~1 100 LOC + ~340 LOC tests across 6 file edits + 2 new contracts = ~9 days at 6 h/day.**

## B · fhe-ai-context (Sui-side OpenX / OpenLoop)

**Path:** `/Users/phamdat/privacy/fhe-ai-context` · **Package name:** `fhe-ai-context` · **PROJECT_CONTEXT.md:** 37 KB, last refreshed 2026-06-14 12:16

### What's identical to arb-mem

- Same 11 packages: `agent`, `api`, `contracts`, `frontend`, `openx-mcp`, `runtime-utils`, `sdk`, `shared`, `ui`, `worker`, `zama-contracts`.
- Same `seller/onboard` wizard, same MCP tools, same discovery service, same chain-ops-queue.
- Same lifecycle table (49 shipped surfaces); the divergence is in the chain stack (Sui Move vs Arbitrum Solidity) and the privacy stack (Seal IBE + Walrus + MemWal vs Fhenix CoFHE + Postgres).

### What's different — the Sui-specific surface

1. **Migrations now 30 files** (vs 31 in arb-mem) — Supabase migration script `migrate-to-supabase.ts` was added Jun 14 morning. The DB is moving off self-hosted Postgres onto Supabase for the Sui-side.
2. **No arbloop contracts.** Instead the Sui side ships the **OpenLoop v0.1 PRD package** (2026-06-11) with 6 Sui Move modules (`agent`, `loop_job`, `iteration_receipt`, `agent_memory_namespace`, `job_memory_namespace`, `checkpoint_approval`) — but those are still PRD-only / partial; the live contract surface is `KnowledgeBaseRegistryV2` (Sui equivalent) + `BrainKeyVaultV2`.
3. **Translator agent example shipped (Jun 14)** — `examples/translator/manifest.yaml` + `scripts/seed-translator-agent.ts` + `scripts/smoke-translator-e2e.ts`. **This is the lighthouse demo agent we use for buyer demos.**
4. **MEMWAL_PEERDEP_ENABLED feature flag** — when enabled, MemWal becomes the primary recall layer (PRD-17). Postgres becomes the metadata-only store.

### Pivot mapping for fhe-ai-context (cherry-pick after arb-mem ships)

The same `SellerEndpointRegistry` becomes a **Sui Move object** (immutable seller manifest + endpoint URL); the same `seller-receipt` route exists in `packages/api`; the same `subscription_tier` Postgres column lives in Supabase. **All 6 file edits in arb-mem map 1:1 to fhe-ai-context.** Estimate: 4 days marginal, after arb-mem ships.

## C · web-mcp (`@phamnim/web3-webmcp`) — shipped TODAY

**Path:** `/Users/phamdat/pqd/web-mcp` · **Package name:** `web3-webmcp` · **Status:** v0.1.0-alpha shipped 2026-06-14, **56/56 tests green**

### The package layout (verified by `read` on `package.json` + `Directory` listing)

```
packages/
  shared/      Primitive base · WalletAdapter · WebMCPError · JWT (HS256)
  sdk/         @phamnim/web3-webmcp — declarative + imperative + 20 tools + 4 adapters + emitter
  scanner/     static fetch + 15 detectors (data-driven JSON), <1s per scan
  mcp-host/    Hono server :3002 — JSON-RPC 2.0
  cli/         bin web3-webmcp — login · whoami · quota · emit-mcp · upgrade
apps/
  api/         Hono :3001 — 11 endpoints (auth, scan, generate, x402 webhook)
  portal/      Next.js 14 :3000 — single-page 4-step wizard
examples/
  minimal.html
deploy/
  Dockerfile + Caddyfile
docker-compose.yml
run.sh         single-command full-lifecycle dev (no Docker required for dev)
```

### The 15-primitive web3 catalog (20 tools, from `PRODUCT.md` §3)

| Category | File | Tools | Server-OK? |
|---|---|---|---|
| wallet | `primitives/wallet.ts` | `wallet.connect` · `wallet.disconnect` · `chain.switch` | no (browser-only) |
| tx | `primitives/tx.ts` | `tx.send` · `tx.signMessage` · `tx.signTypedData` | no |
| payment | `primitives/payment.ts` | `payment.send` · `payment.x402` | partial (`payment.x402` server-OK via `@phamnim/n-payment`) |
| defi | `primitives/defi.ts` | `swap.execute` · `lend.deposit/borrow/repay` | no |
| nft | `primitives/nft.ts` | `nft.buy/list/transfer` | no |
| governance | `primitives/governance.ts` | `bridge.send` · `dao.vote` · `stake.deposit/withdraw` · `reputation.read` (ERC-8004) | partial (read-only OK on server) |

The emitter at `packages/sdk/src/emitter/index.ts` (3 154 bytes) filters by `serverCompatible: true` — browser-only tools become stubs in the generated Node MCP server. **This is exactly the seller-hosted-agent emitter we need.**

### The freemium model (already wired)

From `supabase/migrations/20260614000001_init.sql`:

- **Schema:** `webmcp.users` (id, privy_id, wallet_address, tier, quota_remaining=3) · `webmcp.mcp_servers` (slug, manifest, paid_per_call) · `webmcp.mcp_calls` (per-call telemetry) · `webmcp.mcp_generations` (audit) · `webmcp.subscriptions` (tier, tx_hash unique, period_end).
- **Free tier:** 3 lifetime MCP generations across portal + SDK + CLI + agent-skill (atomic Postgres `FOR UPDATE` decrement via `consume_free_quota(uuid)` SQL function).
- **Pro tier:** 5 USDC/month via x402-USDC payment to treasury; `n-payment` HMAC-signed webhook flips `users.tier='pro'` for 30 days; idempotent on `tx_hash`.
- **Past-due cleanup:** `expire_past_due_subscriptions()` SQL function reverts past-due Pro back to Free; preserves existing MCPs (no clawback).
- **402 alignment:** quota exhaustion returns HTTP 402 with `WWW-Authenticate: x402-USDC realm="…"` — same body across portal + SDK + CLI + agent-skill.

### The 11 API endpoints (from `apps/api/src/routes.ts`)

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/health` | – | Liveness |
| POST | `/api/v1/auth/privy` | – | Verify Privy token → upsert user → 7d JWT |
| GET | `/auth/cli` | – | CLI login callback HTML |
| GET | `/api/v1/me/quota` | yes | `{tier, remaining}` |
| POST | `/api/v1/scan` | yes | Run scanner against URL (rate-limit 100/day free) |
| POST | `/api/v1/generate` | yes | Atomic-decrement quota + persist mcp_servers row |
| GET | `/api/v1/mcps/:slug` | owner | Per-MCP analytics |
| GET | `/api/v1/mcps/:slug/download` | owner | Streamed zip (server.ts + package.json + Dockerfile + README) |
| POST | `/api/v1/upgrade/x402` | yes | Issue payment intent (treasury, asset, amount, memo=userId) |
| POST | `/api/v1/webhooks/n-payment` | HMAC | Insert subscription + flip `users.tier='pro'` |
| – | `(error handler)` | – | RFC-7807 + 402 with `WWW-Authenticate: x402-USDC` |

### Performance budget (from `PRODUCT.md` §8, all green)

| Metric | Budget | Actual |
|---|---|---|
| Scanner p95 | <1s | ~300-800ms |
| API `/health` | <50ms | ~5ms |
| Test suite | <10s | 2.4s (56 tests) |
| Cold-start `npm run dev` | <8s | ~5s |
| Largest file | <300 LOC | 268 LOC (portal/page.tsx) |

### Why this is the seller-hosted-agent SDK we need (the bridge to arb-mem)

**Today's flow inside arb-mem (system-hosted):**
- Seller publishes manifest → marketplace stores brain in Postgres → buyer queries via `/v1Public/<slug>` → marketplace's `services/chat.ts` runs the inference → marketplace charges buyer x402 USDC at `/v1Public` → marketplace pays seller royalty.

**Tomorrow's flow with web-mcp (seller-hosted):**
- Seller installs `npm i @phamnim/web3-webmcp` → wraps their service in `definePrimitive(...)` calls → optionally runs `npx web3-webmcp emit-mcp -o ./mcp-server.ts` → deploys to Vercel/Cloudflare/AWS/their server → registers `https://seller.example.com/mcp` URL on arb-mem's marketplace → arb-mem stores `{slug, endpoint_url, manifest_hash, payment_terms, seller_wallet}` → buyer asks concierge → concierge picks the right seller endpoint → buyer signs x402 EIP-3009 to `seller_wallet` directly → seller's web-mcp host validates payment via `n-payment` → seller serves the call → seller posts signed receipt back to arb-mem → arb-mem updates ERC-8004 reputation + records 5% take from a separate marketplace fee header.

**The web-mcp Pro x402 webhook flow is already a working end-to-end x402 settlement reference.** The arb-mem pivot is to **invert the producer/consumer**: instead of arb-mem being the x402 server (collecting buyer USDC), arb-mem becomes the catalog of seller-hosted x402 servers and only collects subscription USDC from sellers (the inverse).

## D · Cross-monorepo dependency graph

```
                       ┌── @phamnim/n-payment (payment SDK, 27 chains × 14 protocols)
                       │       │
                       │       ├── XRPL adapter (v0.22 RLUSD, v0.24 AMM v2)
                       │       ├── Stellar adapter (v0.21 MGUSD)
                       │       ├── Initia adapter (v0.23 iUSD)
                       │       ├── Celo adapter (v0.25 fee abstraction)
                       │       ├── Flare adapter (FAssets bridge)
                       │       └── x402 adapter (Base + Solana + Ethereum)
                       │
                       ▼
              @phamnim/web3-webmcp (this session's anchor SDK, v0.1.0-alpha shipped Jun 14)
                       │       │
                       │       ├── 15 primitives wrapping n-payment + adapters
                       │       ├── 4 wallet adapters (wagmi, walletconnect, privy, rainbowkit)
                       │       ├── MCP server emitter (Node JSON-RPC 2.0)
                       │       └── Freemium x402-USDC subscription
                       │
        ┌──────────────┼──────────────┐
        ▼              ▼              ▼
   arb-mem         fhe-ai-context   payment-skill
   (Arbitrum-side  (Sui-side        (npx-installable
   marketplace      marketplace      agent skill)
   catalog)         catalog)
```

**Net cross-monorepo touch for the pivot:**
- `n-payment` — 0 changes (already supports x402 + RLUSD + iUSD + Initia + Flare from prior versions)
- `web-mcp` — 0 changes (shipped today)
- `arb-mem` — 6 file edits + 2 new contracts (~1 100 LOC)
- `fhe-ai-context` — same 6 file edits + Sui Move object equivalent (~800 LOC, deferred 1 week)
- `payment-skill` — 0 changes; the Vietnamese-tutorial-distribution channel stays the same

## Source-of-truth files for follow-up agents

| Key file | Path | Why it matters |
|---|---|---|
| arb-mem PROJECT_CONTEXT | `/Users/phamdat/privacy/arb-mem/docs/PROJECT_CONTEXT.md` | The 31-surface lifecycle table |
| fhe-ai-context PROJECT_CONTEXT | `/Users/phamdat/privacy/fhe-ai-context/docs/PROJECT_CONTEXT.md` | Sui-side equivalent + Supabase migration runbook |
| web-mcp PRODUCT | `/Users/phamdat/pqd/web-mcp/PRODUCT.md` | The locked thesis + 22-task build sequence |
| web-mcp AGENTS | `/Users/phamdat/pqd/web-mcp/AGENTS.md` | Conventions every AI agent must follow |
| Migration 026 | `/Users/phamdat/privacy/arb-mem/packages/shared/migrations/026_chain_ops_queue.sql` | The relayer pattern that stays after pivot |
| sellerPublishService | `/Users/phamdat/privacy/arb-mem/packages/api/src/services/sellerPublishService.ts` | The single insertion point we extend with `endpoint_url` field |
| `discoveryService.ts` | `/Users/phamdat/privacy/arb-mem/packages/api/src/services/discoveryService.ts` | Buyer concierge that picks the right seller |
| `routes/v3-marketplace.ts` | `/Users/phamdat/privacy/arb-mem/packages/api/src/routes/v3-marketplace.ts` | The route the wizard POSTs to; extends with `endpoint_kind='hosted-by-seller'` |
