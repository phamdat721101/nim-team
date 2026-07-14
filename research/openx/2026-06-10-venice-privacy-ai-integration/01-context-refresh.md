# 01 — Context refresh (OpenX June 10 2026 source state)

> Goal: refresh OpenX product context from source code so this session builds on what's actually shipped, not on stale snapshots. Cross-references prior sessions (2026-06-04, 2026-06-08, 2026-06-09) without duplicating their findings.

## Source-of-truth files re-read this session

- `/Users/phamdat/privacy/fhe-ai-context/docs/PROJECT_CONTEXT.md` (33 672 bytes, refreshed Jun 10 04:16)
- `/Users/phamdat/privacy/fhe-ai-context/packages/` directory tree (13 packages, 28 scripts)
- `/Users/phamdat/privacy/fhe-ai-context/packages/shared/migrations/` (26 SQL files, latest `026_chain_ops_queue.sql` Jun 10 04:09)
- `/Users/phamdat/privacy/fhe-ai-context/packages/api/src/services/chat.ts` (Phala TEE primary, Bedrock Claude fallback — confirmed model is hardcoded)
- `/Users/phamdat/privacy/fhe-ai-context/packages/sui-contracts/sources/` (11 Move modules: brain_registry, skill, workflow, reflective, openx_memwal_marketplace, openx_memwal_billing, openx_memwal_revenue_split, agent_module, agent_billing, kya_gate, subscription_policy)
- `/Users/phamdat/privacy/fhe-ai-context/packages/sdk/src/privacy/{networkDetect,privacyModeRouter,types}.ts` (PRD-16 network-aware privacy router — shipped)

## OpenX architecture as of 2026-06-10 (one diagram)

```
                    ┌──────────── Frontend (Next.js 14) ────────────┐
                    │  /  /brain  /marketplace  /studio  /chat       │
                    │  /seller/onboard (PRD-14, 5-step wizard)       │
                    │  /docs (one-click prompt + Fhenix permit)      │
                    │  /dashboard (seller earnings + CSV)            │
                    │  Privy embedded wallet · MetaMask · wagmi      │
                    └───────────────┬────────────────┬───────────────┘
                                    │                │
                  encrypted ingest  │                │  paid query (x402 USDC)
                                    ▼                ▼
            ┌──────────── API (Express @ :3001) ──────────────────────────┐
            │  /api/v1/<slug>      → public, x402 + FHERC20 paid          │
            │  /v2/*               → opaque brain CRUD                    │
            │  /v3/*               → agentic-marketplace internal         │
            │  /v3/marketplace/*   → seller publish + workflow + skill    │
            │  /v4/*               → freemium + private payment           │
            │  paymentGate.ts (multi-rail: x402 / mpp / sui_usdc)         │
            │  paidCallLedger.ts  · fherc20Verifier.ts · auth.ts          │
            │  cognitiveMemoryService.ts (L1–L3 + planned L4–L5)          │
            │  discoveryService.ts (LLM concierge + TF-IDF fallback)      │
            │  sellerPublishService.ts (atomic brain+agent+permit consume)│
            │  chainOpsQueue.ts (PRD-19 gasless seller onboarding)        │
            │  chat.ts ← THIS IS WHERE VENICE PLUGS IN                    │
            └────────┬─────────────────────┬────────────────────┬─────────┘
                     │                     │                    │
        Worker (PRD-19)         Phala TEE inference     Bedrock Claude
        (chain-relayer +        (Confidential AI,         (fallback when
         5s polling, EIP-2771    attestation hash          TEE unavailable)
         path = PRD-20 future)   returned)                 ← MODEL IS HARDCODED
                     │                     │
                     ▼                     ▼
              Smart contracts      Sui Move modules
              (Arbitrum Sepolia,   (Mainnet + testnet,
               Fhenix CoFHE)        Seal IBE + Walrus + MemWal)
              ├── BrainKeyVaultV2  ├── brain_registry
              ├── KnowledgeBase    ├── skill
              ├── WrappedStable    ├── workflow
              ├── AgentBilling     ├── reflective
              └── SettlementLedger └── openx_memwal_marketplace + billing + revenue_split + kya_gate
```

## What's shipped (load-bearing for this session)

### Inference layer — `packages/api/src/services/chat.ts`

**Status:** Single hardcoded model (Claude via Phala TEE primary, Claude via Bedrock fallback). Per `PROJECT_CONTEXT.md`:

> *"chat (LLM gateway) | services/chat.ts | shipped | Phala TEE primary, Bedrock Claude fallback"*

**Critical finding:** there is NO model picker. There is NO concept of "buyer chooses model." The model selection is structural — the entire OpenX trust story rests on a single model running inside one Phala enclave. This is the seam Venice plugs into.

### Privacy layer — `packages/sdk/src/privacy/`

Per PRD-16 (shipped 2026-06-09):

- `types.ts` — `PrivacyMode = 'fhe' | 'seal_walrus' | 'auto'`, `PrivacyTier`, `PrivacySource`
- `networkDetect.ts` — pure chain-id → mode helper (`8453` Base → `'fhe'`-eligible; `1` Ethereum → `'fhe'`; Sui mainnet → `'seal_walrus'`)
- `privacyModeRouter.ts` — SOLID router with `routeStorage` + `routeKeyCustody`, swaps between Postgres/Fhenix and Walrus/Seal adapter pairs
- Frontend hook `useConnectedPrivacyMode.ts` — reads `useNetwork()`, projects `{detected, override, chainId}`

**Critical finding:** the privacy router knows about *storage* and *key custody*. It does NOT know about *inference backend*. There is no `routeInferenceBackend` method. Adding `'phala' | 'bedrock' | 'venice-tee' | 'venice-e2ee' | 'venice-anonymized'` to the router is exactly where this session's Play A wires.

### Payment layer — `packages/api/src/middleware/paymentGate.ts` + `packages/api/src/services/paidCallLedger.ts`

Per PROJECT_CONTEXT.md and the 2026-06-08 marketplace v1 session:

- `paymentGate.ts` — 402 multi-rail (x402, mpp, sui_usdc), HMAC-signed challenges
- `paidCallLedger.ts` — single insertion point for `paid_calls`; idempotent on `(network, tx_hash)`
- `fherc20Verifier.ts` — on-chain verification of `WrappedStablecoin.Transfer`
- `useFherc20Pay.ts` (frontend) — silent CoFHE encrypt → `WrappedStablecoin.encryptedTransfer`

**Critical finding:** OpenX already speaks x402 USDC on Base. Venice ALSO speaks x402 USDC on Base. **Same wallet auth (SIWE-on-Base), same Circle USDC contract `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`, same x402 client SDK pattern.** The integration cost on the payment side is composing two settlements into one buyer signature, not building new rails.

### MCP layer — `packages/openx-mcp/`

Per the 2026-06-08 marketplace v1 session:
- `openx_marketplace_search` (free) — keyword + LLM concierge
- `openx_agent_invoke` (paid) — invokes a brain via /v3/agents/:slug, returns -32402 envelope on payment-required
- `openx_workflow_run` (paid) — invokes a workflow via /v3/marketplace/workflows/:slug/run

**Critical finding:** Venice ships an MCP server too. Two MCP servers + two registries = an opportunity for cross-marketplace discovery. Venice agents (Claude Code, Cursor, OpenClaw, Hermes, NanoClaw) can become OpenX buyers with zero net new auth flow if the OpenX MCP gateway exposes Venice-aware tools.

### Migrations — `packages/shared/migrations/`

26 migrations. Most relevant for this session:
- `024_seller_first_marketplace.sql` (Jun 9) — `sellers` table + `agents.seller_id`/`kind`/`workflow_ref`/`privacy_mode`/`privacy_source`/`connected_chain_id`
- `025_onboard_permits_spent.sql` (Jun 9) — `(jti, wallet_address, used_at, expires_at)` for one-shot Fhenix permits
- `026_chain_ops_queue.sql` (Jun 10) — `chain_ops_queue` for relayer-driven onchain calls

This session adds a small migration `027_venice_listing_model.sql` (NEW, planned in PRD-V1):
```sql
ALTER TABLE agents
  ADD COLUMN IF NOT EXISTS inference_backend TEXT NOT NULL DEFAULT 'phala',
  ADD COLUMN IF NOT EXISTS venice_model_id TEXT,
  ADD COLUMN IF NOT EXISTS venice_privacy_mode TEXT;
-- inference_backend ∈ {'phala', 'bedrock', 'venice-tee', 'venice-e2ee', 'venice-anonymized'}
-- venice_model_id e.g. 'tee-qwen3-5-122b-a10b' or 'claude-opus-4-7'
-- venice_privacy_mode ∈ {'tee', 'e2ee', 'private', 'anonymized'}
CREATE INDEX agents_inference_backend_idx ON agents(inference_backend);
```

## What's NOT shipped (relevant gaps)

| Gap | Why it matters this session |
|---|---|
| Model picker on seller wizard | PRD-V1 needs the seller to declare which Venice model their brain is published against. Without this, the buyer can't pick a model that's compatible with the seller's encrypted persona. |
| Buyer-side model selector at chat time | Even with seller defaults, buyers may want to override (e.g., "use Kimi K2.6 for the long-context reasoning"). PRD-V1 ships both. |
| TEE attestation surface in the UI | OpenX returns `attestation_hash` from Phala but the UI doesn't display it. PRD-V1 reuses the slot for Venice's `signing_address` and Intel TDX quote. |
| x402 splitter | Today's `paymentGate.ts` settles to one payee. PRD-V2 splits one buyer payment into two settlements (Venice escrow + OpenX `paidCallLedger`). |
| Streaming end-to-end | E2EE requires streaming. OpenX `/v1Public/*` and `/v3/agents/*` use non-streaming JSON. PRD-V1 wires SSE for `tee-*` and `e2ee-*` model paths. |

## Recent OpenX sessions stitched (no duplication)

| Date | Session | What this session reuses |
|---|---|---|
| 2026-06-04 | MemWal × OpenX deep integration (8 PRDs) | Reuses PRD-09 MCP gateway, PRD-10 cognitive L1→L5; Venice's MCP plugs into the same gateway shape |
| 2026-06-04 | Cognitive memory marketplace on Sui (Walrus L1→L5) | Reuses skills + brains + workflows tri-marketplace; Venice multimodal becomes a 4th `kind` value |
| 2026-06-08 | AgentCash × BlockRun × OpenX marketplace v1 | Reuses PRD-10 payment metering (x402 / mpp / Sui USDC), PRD-11 MCP gateway, PRD-12 reputation |
| 2026-06-09 | OpenX seller→agent onboarding v2 | Reuses PRD-14 seller↔agent split, PRD-15 workflow listing, PRD-16 network-aware privacy router |

This session does NOT re-derive any of those. It plugs Venice into the seam each session left open.

## Locked technology choices for this session

| Choice | Rationale |
|---|---|
| **Phala stays primary inference, Venice goes third (Phala → Bedrock → Venice)** | Phala is the existing trust anchor; flipping the order forces a re-attestation and breaks the sovereignty-proof endpoint. |
| **Streaming required for E2EE Venice paths** | Venice E2EE only supports streaming. Add SSE to `/v3/agents/:slug/chat` for `e2ee-*` models. |
| **Tools/web-search use Venice TEE (Tier 3), not E2EE (Tier 4)** | Venice E2EE disables function calling, web search, file uploads. Workflow agents (PRD-15) need these → use TEE Tier 3. |
| **No new wallet auth flow** | Reuse SIWE-on-Base from existing `useFherc20Pay`/Privy stack. Venice's `X-Sign-In-With-X` header is built from the same EIP-4361 SIWE message. |
| **DIEM/VVV deferred** | Tokenomics complexity > buyer benefit for v0.27. Re-evaluate Day 60. |
| **Migration 027 additive only** | Default `inference_backend='phala'` preserves existing brains byte-identical. |
