# 02 — OpenX current state: codebase map for MemWal integration

> **Source:** `/Users/phamdat/privacy/fhe-ai-context` snapshot 2026-06-04
> **Purpose:** Identify the exact files / packages / routes that MemWal integration touches — and the ones it must leave alone.
> **Companion:** `docs/PROJECT_CONTEXT.md` (engineering snapshot, 31 surfaces lifecycle table)

## 1. Monorepo packages — at a glance

| Package | Role | MemWal involvement |
|---|---|---|
| `packages/sdk` | Shared TS schemas + cognitive memory + signing + Walrus bridges | **Primary** — `@openx/memwal-adapter` lands here |
| `packages/api` | Express + Postgres + Redis backend (`/v1`, `/v2`, `/v3`, future `/v4`) | **Primary** — new `/v3/memory/*` routes + paymentGate hooks |
| `packages/openx-mcp` | Existing MCP server | **Primary** — gateway tools layered above MemWal MCP |
| `packages/sui-contracts` + `packages/sui-sdk` | Sui Move contracts + TS bindings (Trustless tier) | **Secondary** — new Move policy modules for delegate-add billing |
| `packages/contracts` | Solidity v2 (Fhenix EVM) — BrainKeyVaultV2 + KnowledgeBaseRegistryV2 + SubscriptionControllerV2 | **Untouched** (Standard tier) |
| `packages/zama-contracts` | Zama FHEVM contracts | **Untouched** |
| `packages/agent` | Agent runtime | **Touched** — wrap with withMemWal-compatible middleware |
| `packages/worker` | BullMQ background jobs | **Touched** — handlers for restore + bulk-remember |
| `packages/frontend` | Next.js 14 app router | **Touched** — new `/marketplace?tier=memwal` view + brain-detail decryption flow |
| `packages/ui` | Shared design tokens | Untouched |
| `packages/runtime-utils` | resilientCall + HMAC helpers | **Touched** — wrap MemWal calls in resilientCall |
| `packages/shared` | Types + DB config + ABIs | **Touched** — new types + migrations |

## 2. Already-shipped Walrus + MemWal touchpoints

These exist *today* and must not be re-implemented:

### 2.1 `packages/sdk/src/walrusMemoryBridge.ts` — G4 isolation

Already enforces:
- `tier === 'trustless'` requirement → throws clear error otherwise
- `@mysten-incubation/memwal` is **optional peer-dep** → throws actionable install hint when missing

The smoke test `scripts/smoke-walrus-memory-bridge.ts` validates both.

**Action**: rename to `packages/sdk/src/memwal/legacyBridge.ts` after PRD-06 ships, deprecate over 60 days.

### 2.2 `packages/sdk/src/cognitive/*` — L1→L5 schema + signing

Files:
- `types.ts`: `Workflow`, `ReflectiveTrace`, `Skill`, `WorkflowStep`, `ProceduralBundle`, `WorkflowRunReceipt`, plus signing-message + verify functions for each
- `consolidator.ts`: `promoteToWorkflow` (≥3 distinct procedureKeys, G3-tier-guard filters standard-tier bundles), `promoteToReflective` (≥3 success + ≥1 fail, |corr|>0.7 emits a rule)

The smoke test `scripts/smoke-cognitive-l4-l5.ts` validates DAG validity, sign+verify round-trip, tier guards, dedup, threshold.

**Action**: PRD-10 maps each level to a MemWal namespace convention (`L1-episodic-<brainId>`, `L2-semantic-<brainId>`, …) and adds restore semantics.

### 2.3 `packages/sdk/src/payment/payRouter.ts` — multi-rail dispatcher

Currently routes `x402` / `mpp` / `sui_usdc`. **Action**: PRD-06 + PRD-11 add a `memwal_per_call` adapter that pairs payments with `memwal_recall` / `memwal_remember` calls.

### 2.4 `packages/sdk/src/client/cofheClient.ts` — singleton CoFHE client

The canonical `getCofheClient()`. **Action**: PRD-07 reuses this for the FHE × MemWal envelope.

### 2.5 `packages/api/src/services/agentLinkOracle.ts` — EVM↔Sui binding

Idempotent identity binding via `POST /v3/identity/link`, runs once on first Sui wallet connect. **Action**: PRD-09 extends with MemWal account binding (EVM agent ↔ Sui MemWalAccount object id).

### 2.6 `packages/api/src/services/cognitiveMemoryService.ts` — L1/L2/L3 consolidator

Postgres-backed today. **Action**: PRD-10 adds dual-write to MemWal namespaces (writes go both to Postgres + MemWal; reads can choose either).

### 2.7 `packages/api/src/middleware/paymentGate.ts` — `/v3` paywall

Multi-rail (x402 / mpp / sui_usdc), HMAC-signed challenges. **Action**: PRD-08 adds `memwal_query` price tier that maps to MemWal recall calls.

### 2.8 `packages/openx-mcp/` — existing MCP server

Already publishes OpenX-internal tools. **Action**: PRD-09 layers MemWal tools above (gateway pattern, NOT duplicate).

### 2.9 Smoke-test scaffolding (`scripts/`)

| Script | What it validates |
|---|---|
| `smoke-walrus.ts` | HTTP round-trip via Tatum publisher/aggregator |
| `smoke-walrus-memory-bridge.ts` | G4 isolation (tier + peer-dep) |
| `smoke-cognitive-l4-l5.ts` | L4 + L5 sign/verify + promotion thresholds |
| `smoke-marketing-workflow.ts` | Lighthouse 7-step DAG runs in <90s |
| `smoke-tatum.ts` | Tatum gateway smoke |
| `smoke-x402.ts` | x402 paywall |
| `smoke-fhenix-onboard.ts` | Fhenix onboarding |
| `seed-tri-marketplace.ts` | 3 brains + 3 skills + 1 workflow seed |

**Action**: PRD-06 adds `smoke-memwal-adapter.ts`; PRD-07 adds `smoke-fhe-memwal-envelope.ts`; PRD-08 adds `smoke-memwal-marketplace.ts`; PRD-09 adds `smoke-mcp-gateway.ts`; PRD-11 adds `smoke-operator-billing.ts`.

## 3. Frontend integration surfaces

### 3.1 Already-shipped routes

- `/` landing
- `/brain` publish + manage
- `/marketplace` browse
- `/studio` agent builder
- `/chat/[agentId]` per-agent paywalled chat
- `/settings` wallet + permits + networks
- `/launch` publish wizard
- `/bundles/[id]` multi-skill agents

### 3.2 New frontend work for MemWal integration

| Route | PRD | New |
|---|---|---|
| `/brain/new?backend=memwal` | 08 | Toggle between v3-Sui-Trustless and v3-MemWal-Trustless |
| `/brain/[id]?backend=memwal` | 08 | Detail view shows MemWal account ID, namespace, delegate-key status, restore button |
| `/marketplace?tier=memwal` | 08 | Filter for MemWal-backed brains |
| `/account/memwal` | 11 | Manage delegate keys, view storage usage, set rate-limit alerts |
| `/account/memwal/billing` | 11 | Per-namespace earnings + buyer query history |

### 3.3 Frontend hooks already shipped

- `useChat`, `usePermit`, `useFherc20Pay`, `useAgentBilling`, `usePayments`, `useFheClient`

**New hooks**:
- `useMemWalAdapter` (PRD-06) — wraps `@openx/memwal-adapter`
- `useMemWalDelegateKey` (PRD-11) — manages local delegate ed25519 + onchain registration
- `useMemWalRecall` (PRD-08) — buyer-side recall with payment integration
- `useFheMemWalEnvelope` (PRD-07) — CoFHE × MemWalManual

## 4. API surfaces — additions, not replacements

The existing `/v3/*` router (auth + agentKya middleware) is the right home. **All MemWal routes opt out of the `/v4` private-payment workstream** — they are additive, parallel.

| New route | PRD | Public? | Purpose |
|---|---|---|---|
| `POST /v3/memory/account/create` | 06 | No (auth) | Provision MemWalAccount + register OpenX delegate |
| `POST /v3/memory/account/link` | 06, 11 | No (auth) | Bind EVM agent ↔ MemWalAccount in agentLinkOracle |
| `POST /v3/memory/remember` | 06 | No (auth + payment) | Adapter passthrough to MemWal `remember` |
| `POST /v3/memory/recall` | 06 | No (auth + payment) | Adapter passthrough to MemWal `recall` |
| `POST /v3/memory/analyze` | 06 | No (auth + payment) | Adapter passthrough to MemWal `analyze` |
| `POST /v3/memory/restore` | 06 | No (auth) | Adapter passthrough to MemWal `restore` |
| `GET /v3/memory/status/:jobId` | 06 | No (auth) | Job-poll proxy |
| `POST /v3/memory/delegate/grant` | 11 | No (auth) | Add buyer delegate to seller account (delegate-add pattern) |
| `POST /v3/memory/delegate/revoke` | 11 | No (auth) | Remove buyer delegate after access window |
| `GET /v3/memory/marketplace` | 08 | **Yes** (whitelist via `PUBLIC_PATHS`) | Browse MemWal-backed brains |
| `GET /v3/memory/brain/:id` | 08 | **Yes** (whitelist) | Brain metadata (no decryption) |
| `POST /v3/memory/brain/:id/query` | 08 | No (auth + payment) | Paid query against a published brain |
| `GET /v3/memory/brain/:id/sovereignty-proof` | 08 | **Yes** (whitelist) | Prove the brain is MemWal-backed without OpenX in trust path |
| `POST /v3/memory/fhe/remember` | 07 | No (auth + payment) | FHE-encrypt-then-MemWalManual flow |
| `POST /v3/memory/fhe/recall` | 07 | No (auth + payment) | MemWalManual fetch → CoFHE compute → FHE-decrypt |
| `GET /v3/memory/operator/stats` | 11 | No (auth) | Per-seller earnings + storage usage |

**Important**: `/v3/memory/marketplace`, `/v3/memory/brain/:id`, and `/v3/memory/brain/:id/sovereignty-proof` MUST be added to `auth.ts`'s `PUBLIC_PATHS` regex array — same pattern as existing `/v3/discover` and `/v3/brains/:id/sovereignty-proof`. Lessons captured in PROJECT_CONTEXT.md from the 2026-06-03 verify.png debug.

## 5. Database migrations needed

| Migration | PRD | Tables |
|---|---|---|
| `015_memwal_accounts` | 06 | `memwal_accounts(wallet_address PK, sui_account_id, created_at, server_url, delegate_count)` |
| `016_memwal_delegate_keys` | 11 | `memwal_delegate_keys(id PK, owner_wallet, delegate_pubkey_hex, sui_address, role, label, created_at, revoked_at NULLABLE)` |
| `017_memwal_marketplace_brains` | 08 | `memwal_marketplace_brains(id PK, seller_wallet, sui_account_id, namespace, title, description, price_per_query_usdc, kya_required, attestation_required, sovereignty_proof_url, created_at)` |
| `018_memwal_paid_queries` | 08, 11 | `memwal_paid_queries(id PK, brain_id FK, buyer_wallet, payment_rail, amount_usdc, query_text_hash, recall_result_hash, ms_elapsed, created_at)` indexed on `(brain_id, created_at)` for billing |
| `019_memwal_fhe_envelope_logs` | 07 | `memwal_fhe_envelope_logs(id PK, owner, namespace, blob_id, fhe_keypair_hash, cofhe_attestation, created_at)` |

All migrations live in `packages/shared/migrations/` (already 17 there; this adds 5).

## 6. Smart contract additions

### 6.1 Sui Move (additive — `packages/sui-contracts/sources/`)

| Module | PRD | Purpose |
|---|---|---|
| `openx_memwal_billing.move` | 11 | Lock USDC payment + emit `MemWalQueryAuthorized` event consumed by relayer-side filter |
| `openx_memwal_marketplace.move` | 08 | List `MemWalBrain` Move objects with `sui_account_id`, `namespace`, `price_per_query_usdc`, `seller`, `attestation_required`, …; `seal_approve_query(brain, payment_proof)` Seal policy alongside `memwal::account.seal_approve` |
| `openx_memwal_revenue_split.move` | 11 | Multi-author royalty split — sellers can compose brains from upstream MemWal namespaces with on-chain BPS split |

**Critical design choice**: We do NOT modify the upstream `memwal::account` module. We compose alongside it. Buyers register as *delegates on the seller's MemWalAccount* (delegate-add pattern, PRD-11) — that's the only authorization channel into MemWal.

### 6.2 Solidity (Fhenix Arbitrum — additive)

No new contracts for MemWal integration. The FHE × MemWal envelope (PRD-07) reuses existing `BrainKeyVaultV2` + `WrappedStablecoin` — the FHE keypair lives in the existing CoFHE infrastructure.

## 7. Existing PRD baseline (do not duplicate)

`docs/prd/` already contains four shipped PRDs:

| PRD | Status | Carries over |
|---|---|---|
| PRD-A contracts | shipped | KnowledgeBaseRegistryV2 + BrainKeyVaultV2 + SubscriptionControllerV2 already deployed |
| PRD-B pay-stack | shipped | x402 / mpp / sui-usdc dispatcher |
| PRD-C one-tap-ui | shipped | Privy + MetaMask single-tap login |
| PRD-D wireup-kpi-rollout | shipped | KPIs + 30-day rollout for v3 cognitive memory |

**This session's PRDs (05-12) are explicitly additive** to PRD-A through PRD-D. No PRD here re-derives v3 baseline.

## 8. Configuration / env additions

`/Users/phamdat/privacy/fhe-ai-context/.env.example` already covers Privy, OpenAI, Phala, Tatum, Fhenix, Walrus publisher/aggregator. Additions needed:

```
# MemWal — staging
MEMWAL_NETWORK=testnet
MEMWAL_PACKAGE_ID=0xcf6ad755a1cdff7217865c796778fabe5aa399cb0cf2eba986f4b582047229c6
MEMWAL_REGISTRY_ID=0xe80f2feec1c139616a86c9f71210152e2a7ca552b20841f2e192f99f75864437
MEMWAL_RELAYER_URL=https://relayer-staging.memory.walrus.xyz

# OpenX-operated MemWal delegate pool (PRD-11)
OPENX_MEMWAL_DELEGATE_PRIVATE_KEYS=hex1,hex2,hex3,...
OPENX_MEMWAL_DELEGATE_LABEL=openx-operator-prod

# OpenX MCP gateway (PRD-09)
OPENX_MCP_GATEWAY_PORT=3007
OPENX_MCP_GATEWAY_AUTH_REQUIRED_MODE=true

# FHE × MemWal envelope (PRD-07) — already have CoFHE keys via Fhenix
FHE_MEMWAL_ENABLE=false  # gated, default off
```

## 9. Build + test integration

The existing `scripts/run-all-smokes.sh` runs:
- 5 packages tsc green
- 36 Move tests
- 22 cognitive cases
- 13 workflow runner cases (G2 verified)
- 18 marketing-workflow cases
- 2 WalrusMemoryBridge cases (G4 verified)
- seed-tri-marketplace dry-run

**Targets after MemWal integration**:
- 6 packages tsc green (add `@openx/memwal-adapter`)
- 36 Move tests + new openx_memwal_* test cases
- +5 MemWal smokes (adapter, FHE envelope, marketplace, MCP gateway, operator-billing)

CI lives at `.github/workflows/regression.yml` — already runs all of the above on every PR.

## 10. The G1–G5 isolation guarantees (carried forward)

These are non-negotiable. Any MemWal integration that breaks one of these is wrong by definition:

| ID | Guarantee | How MemWal honors it |
|---|---|---|
| G1 | UX clarity | MemWal-only product cards in marketplace surface a `SwitchToSuiPrompt` for non-Sui wallets |
| G2 | Server-side guard | `requireSuiWallet` middleware on `/v3/memory/*` POSTs |
| G3 | Promotion guard | `promoteToWorkflow` already filters by `tier === 'trustless'`; same gate applies before promoting MemWal-backed bundles |
| G4 | Install isolation | `@mysten-incubation/memwal` stays optional peer-dep — adapter throws actionable error if missing |
| G5 | Regression suite | New MemWal smokes added to `run-all-smokes.sh` and CI |

## 11. The "do not touch" list

These files / packages MUST be left alone (Standard tier, parked work, or upstream code):

- `packages/contracts/contracts/*` — Solidity v2 (Fhenix EVM) ⚠ not in MemWal scope
- `packages/zama-contracts/*` — Zama FHEVM ⚠ not in MemWal scope
- `fhe-pay/PRD-*.md` — pre-existing FHE-pay PRDs (parked workstream)
- `node_modules/@mysten-incubation/memwal*` — upstream code
- The MemWal Move contract — `memwal::account` is not ours

## 12. Mapping PRDs to packages

| PRD | Touches |
|---|---|
| 05 (master) | All — top-level vision |
| 06 (adapter SDK) | `packages/sdk` (primary), `packages/shared` (types), `packages/runtime-utils` (resilientCall) |
| 07 (FHE × MemWal) | `packages/sdk` (envelope module), `packages/api` (FHE routes), `packages/contracts` (read-only) |
| 08 (marketplace) | `packages/api` (routes), `packages/frontend` (views + hooks), `packages/sui-contracts` (Move modules), `packages/shared` (migrations) |
| 09 (MCP gateway) | `packages/openx-mcp` (primary) |
| 10 (cognitive L1→L5) | `packages/sdk/src/cognitive` (extend), `packages/api/src/services/cognitiveMemoryService.ts` (dual-write) |
| 11 (operator + billing) | `packages/api` (routes + ledger), `packages/sui-contracts` (billing/revenue-split), `packages/frontend` (account views) |
| 12 (GTM) | none directly — docs + landing copy + Substack |

## 13. Why this map matters

A new engineer joining this work should be able to read this file once and know exactly which line to touch. Every PRD that follows references the surfaces here by package + filename. The integration is wide (8 PRDs) but **vertically slim** at every layer — adapter in SDK, routes in api, tools in mcp, modules in sui-contracts, hooks in frontend. No file is touched by more than two PRDs. That's the design discipline.
