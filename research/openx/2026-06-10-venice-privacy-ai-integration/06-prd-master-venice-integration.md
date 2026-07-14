# 06 — Master PRD: Venice × OpenX integration v0.27

> The single source of truth for the v0.27 sprint. Aggregates PRD-V1, V2, V3, and ride-along V4 into one shippable feature flag (`FEATURE_VENICE_BACKEND`).

## Vision

> *OpenX becomes the first AI agent marketplace where a buyer can pick from 250+ models for the inference call, the buyer's prompt is end-to-end encrypted into the same Phala enclave OpenX already attests, the seller's brain stays FHE-wrapped on Fhenix, and a single x402 USDC signature on Base atomically pays both the model provider (Venice) and the knowledge owner (seller) — with zero new trust anchors and zero new wallet auth flows.*

## Scope

In scope:
- **PRD-V1** Venice as 3rd inference backend (`venice-tee`, `venice-e2ee`, `venice-anonymized`)
- **PRD-V2** Unified x402 wallet payment (atomic split into Venice escrow + OpenX paidCallLedger)
- **PRD-V3** Cross-marketplace MCP discovery (`openx_venice_inference`, `openx_browse_venice_models`)
- **PRD-V4** Venice Crypto RPC fallback for chain-relayer + `kind: 'media-skill'` for multimodal listings

Out of scope:
- DIEM/VVV staking integration (deferred to v0.28+)
- FHE-native LLM inference (Tier 5 — research)
- Solana x402 path on OpenX side (Venice supports it; OpenX deferred)
- Replacing Phala TEE as primary inference (stays primary)

## Feature flag matrix

| Flag | Default | Gates |
|---|---|---|
| `FEATURE_VENICE_BACKEND` | `false` | All v0.27 changes (single switch for byte-identical rollback) |
| `FEATURE_VENICE_E2EE` | `false` (sub-gate) | Only Tier 4 E2EE paths; Tier 3 TEE works whenever `FEATURE_VENICE_BACKEND=true` |
| `FEATURE_VENICE_MCP` | `true` (when `FEATURE_VENICE_BACKEND=true`) | MCP tool exposure |
| `FEATURE_MEDIA_SKILL` | `false` | Multimodal listing kind |

Existing flags untouched: `FEATURE_FHE_PAY`, `FEATURE_MARKETPLACE_V1`, `FEATURE_MARKETPLACE_V1_SELLER_FIRST`, `FEATURE_PERMIT_AUTH`, `FEATURE_GASLESS_ONBOARD`.

## Migration sequence

Single migration `027_venice_listing_model.sql`:

```sql
ALTER TABLE agents
  ADD COLUMN IF NOT EXISTS inference_backend TEXT NOT NULL DEFAULT 'phala',
  ADD COLUMN IF NOT EXISTS venice_model_id TEXT,
  ADD COLUMN IF NOT EXISTS venice_privacy_mode TEXT;

-- inference_backend: 'phala' | 'bedrock' | 'venice-tee' | 'venice-e2ee' | 'venice-anonymized'
-- venice_model_id e.g. 'tee-qwen3-5-122b-a10b' or 'claude-opus-4-7'
-- venice_privacy_mode: 'tee' | 'e2ee' | 'private' | 'anonymized' (mirrors Venice /models)

CREATE INDEX IF NOT EXISTS agents_inference_backend_idx ON agents(inference_backend);

-- Backfill: every existing agent stays on phala (default).
-- New publishes via PRD-V1 set the picker explicitly.

CREATE TABLE IF NOT EXISTS venice_attestation_cache (
  cache_key   TEXT PRIMARY KEY,            -- model_id
  signing_key TEXT NOT NULL,
  signing_address TEXT NOT NULL,
  tee_provider TEXT NOT NULL,
  intel_quote_b64 TEXT NOT NULL,
  fetched_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at  TIMESTAMPTZ NOT NULL          -- typically now() + 5 minutes
);

CREATE INDEX IF NOT EXISTS venice_attestation_cache_expires_idx
  ON venice_attestation_cache(expires_at);

CREATE TABLE IF NOT EXISTS venice_x402_settlements (
  id              BIGSERIAL PRIMARY KEY,
  paid_call_id    BIGINT REFERENCES paid_calls(id),
  buyer_address   TEXT NOT NULL,
  total_amount_usdc NUMERIC(38, 6) NOT NULL,
  venice_amount_usdc NUMERIC(38, 6) NOT NULL,
  seller_amount_usdc NUMERIC(38, 6) NOT NULL,
  venice_tx_hash  TEXT,
  openx_tx_hash   TEXT,
  state           TEXT NOT NULL CHECK (state IN ('pending', 'venice_settled', 'both_settled', 'failed')),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  settled_at      TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS venice_x402_state_idx ON venice_x402_settlements(state);
```

## File deltas (high level)

### New files (15)

```
packages/api/src/services/veniceInference.ts                    (PRD-V1, ~340 LOC)
packages/api/src/services/x402Splitter.ts                       (PRD-V2, ~280 LOC)
packages/api/src/services/veniceAttestationCache.ts             (PRD-V1, ~120 LOC)

packages/sdk/src/privacy/veniceModelCatalog.ts                  (PRD-V1, ~150 LOC)
packages/sdk/src/privacy/veniceE2EE.ts                          (PRD-V1, ~220 LOC)
packages/sdk/src/payment/x402Splitter.ts                        (PRD-V2, ~180 LOC)
packages/sdk/src/manifest/skillTemplates.ts (extend existing)   (PRD-V4, +60 LOC)

packages/openx-mcp/src/tools/veniceInference.ts                 (PRD-V3, ~180 LOC)
packages/openx-mcp/src/tools/browseVeniceModels.ts              (PRD-V3, ~90 LOC)

packages/frontend/src/components/ModelPicker.tsx                (PRD-V1, ~200 LOC)
packages/frontend/src/components/VenicePrivacyBadge.tsx         (PRD-V1, ~80 LOC)
packages/frontend/src/components/MediaSkillComposer.tsx         (PRD-V4, ~150 LOC)
packages/frontend/src/hooks/useVeniceE2EE.ts                    (PRD-V1, ~210 LOC)
packages/frontend/src/hooks/useVeniceModels.ts                  (PRD-V1, ~80 LOC)

packages/shared/migrations/027_venice_listing_model.sql         (above, ~50 LOC)
```

### Modified files (8)

```
packages/api/src/services/chat.ts                               (PRD-V1, +80 LOC: 3rd backend branch)
packages/api/src/middleware/paymentGate.ts                      (PRD-V2, +60 LOC: invoke splitter)
packages/api/src/routes/v3.ts                                   (PRD-V1, +40 LOC: SSE for venice paths + attestation route)
packages/api/src/services/paidCallLedger.ts                     (PRD-V2, +30 LOC: split-aware insert)
packages/api/src/middleware/auth.ts                             (PRD-V1, +5 LOC: whitelist /v3/agents/:id/attestation)
packages/sdk/src/mcp/tools.ts                                   (PRD-V3, +90 LOC: register two new tools)
packages/sdk/src/privacy/privacyModeRouter.ts                   (PRD-V1, +50 LOC: route inference backend)
packages/worker/src/jobs/chain-relayer.ts                       (PRD-V4, +70 LOC: Venice RPC fallback)
packages/frontend/src/app/seller/onboard/page.tsx               (PRD-V1, +120 LOC: ModelPicker + privacy mode picker step 4)
packages/frontend/src/app/marketplace/agent/[slug]/page.tsx     (PRD-V1, +60 LOC: ModelPicker for buyer override)
packages/frontend/src/app/chat/[agentId]/page.tsx               (PRD-V1, +110 LOC: SSE streaming + decryption)
.env.example                                                    (+12 lines: 4 new flags)
```

### Smoke scripts

```
scripts/smoke-venice-tee-flow.ts             (PRD-V1, anchor smoke)
scripts/smoke-venice-e2ee-flow.ts            (PRD-V1, separate to gate behind FEATURE_VENICE_E2EE)
scripts/smoke-x402-splitter.ts               (PRD-V2)
scripts/smoke-venice-mcp.ts                  (PRD-V3)
scripts/smoke-media-skill-publish.ts         (PRD-V4)
```

## Architectural rules (preserved from prior PRDs)

| Rule | How this PRD complies |
|---|---|
| SOLID at module boundaries | `veniceInference.ts` is a single-purpose adapter; `x402Splitter.ts` is a single-purpose splitter; both injected into `chat.ts` and `paymentGate.ts` via constructor. |
| One CoFHE client wrapper | Unchanged; we don't touch `cofheClient.ts`. |
| One paywall middleware per surface | `paymentGate.ts` extended; no new middleware. |
| Resilient I/O | Every Venice API call wrapped in `resilientCall` from `runtime-utils`. |
| Structured logging | Pino logger throughout new files. Correlation ID propagated through Venice headers. |
| Public types in `packages/sdk/src/index.ts` | New types (`InferenceBackend`, `VeniceModelSpec`, `X402SplitRequirement`) re-exported. |
| Owner-only decryption | E2EE response keys never leave the buyer's browser; OpenX server only sees ciphertext on the Venice leg. |

## Trust-anchor reasoning (locked)

Buyer trusts:
1. Phala enclave attestation (already trusted today via OpenX Phala TEE)
2. Intel TDX hardware root of trust (already implicit via Phala)
3. NVIDIA Confidential Computing (already implicit via Phala)
4. Venice's correct routing of the encrypted prompt into the attested enclave (NEW — but verifiable via attestation receipt)

The fourth is the only **new** trust dependency. Mitigation: every Venice request triggers `/api/v1/tee/attestation` verification with a fresh 32-byte nonce; on attestation failure, the system falls back to OpenX-direct Phala TEE and surfaces a yellow "Venice attestation pending" badge.

## Buyer journey diagram

```
1. Connect MetaMask on Base. ✓ already supported
2. Browse marketplace, click brain X.
3. ModelPicker UI shows:
   ┌────────────────────────────────────────────┐
   │ Choose model:                              │
   │   ⚪ tee-qwen3-5-122b-a10b   (Phala TEE)   │
   │   ⚪ e2ee-glm-5              (E2EE - max)  │
   │   ⚪ kimi-k2-6               (Private)     │
   │   ⚪ claude-opus-4-7         (Anonymized)  │
   │   ⚪ openx-default           (Phala TEE)   │
   │ Privacy: 🟢 TEE-attested                   │
   │ Cost preview: $0.10 per query              │
   │   $0.04 → Venice (compute)                 │
   │   $0.06 → seller (royalty)                 │
   └────────────────────────────────────────────┘
4. Type prompt. Hit send.
5. Browser: ECDH against attested model pubkey, encrypt, sign x402.
6. Wait ~3 seconds (most of it streaming).
7. Response arrives, attestation pill turns green:
   ┌────────────────────────────────────────────┐
   │ ✓ Phala TEE attested                       │
   │ ✓ Buyer prompt: encrypted                  │
   │ ✓ Seller brain: FHE-wrapped (Fhenix)       │
   │ ✓ Settled: $0.04 Venice + $0.06 seller     │
   │ tx: 0xabc... (Base)                        │
   │ attestation: 0xdef...                      │
   └────────────────────────────────────────────┘
8. Cognitive memory L1 writeback (encrypted) → MemWal.
```

## Seller journey diagram

```
1. Seller already onboarded (PRD-14, v2 wizard).
2. Goes to /seller/onboard → step 4 (privacy mode) now extended:
   ┌────────────────────────────────────────────┐
   │ Inference backend:                         │
   │   ⚪ OpenX default (Phala TEE)             │
   │   ⚪ Venice TEE (250+ models, more choice) │
   │   ⚪ Venice E2EE (max privacy, no tools)   │
   │ Default Venice model:                      │
   │   ⚪ tee-qwen3-5-122b-a10b                 │
   │   ⚪ tee-deepseek-r2                       │
   │   ⚪ kimi-k2-6 (private)                   │
   │ Allow buyer to override: ☑                 │
   └────────────────────────────────────────────┘
3. Publishes. Listing carries new fields:
   inference_backend = 'venice-tee'
   venice_model_id   = 'tee-qwen3-5-122b-a10b'
4. Listing surfaces in marketplace with badge:
   "🚀 250+ model options · Phala TEE attested"
```

## Day-by-day milestone checkpoint

(Detailed task list lives in `11-implementation-plan.md`.)

```
Day 1 (Mon Jun 16) — migration 027 + Venice attestation cache + Venice model catalog SDK helper
Day 2 (Tue)        — services/veniceInference.ts (TEE Tier 3 path) + smoke
Day 3 (Wed)        — services/veniceInference.ts (E2EE Tier 4 path) + frontend useVeniceE2EE hook
Day 4 (Thu)        — services/x402Splitter.ts + paymentGate wiring + smoke
Day 5 (Fri)        — frontend ModelPicker.tsx + VenicePrivacyBadge.tsx + seller wizard step 4
Day 6 (Sat)        — frontend chat surface SSE wiring + buyer model override
Day 7 (Sun)        — openx-mcp tools + sdk/mcp/tools.ts wiring + smoke
Day 8 (Mon Jun 23) — Crypto RPC fallback in chain-relayer + media-skill composer
Day 9 (Tue Jun 24) — End-to-end smoke (publish → buy → settle → attestation surface) + docs + release notes
Day 10 (Wed Jun 25) — Ship v0.27 (FEATURE_VENICE_BACKEND off by default; flip to true after 24h soak)
```

## Sub-PRD index

| Sub-PRD | File | Maintainer notes |
|---|---|---|
| Master | `06-prd-master-venice-integration.md` (this file) | Single source of truth |
| PRD-V1 | `07-prd-V1-venice-inference-backend.md` | Inference backend wiring, model picker, E2EE flow |
| PRD-V2 | `08-prd-V2-x402-unified-payment.md` | x402 splitter, atomic settlement, SIWE reuse |
| PRD-V3 | `09-prd-V3-mcp-cross-marketplace.md` | MCP tools, Venice cross-listing |
| PRD-V4 (in master) | combined here under §V4 | Crypto RPC fallback + media-skill |

## Key open decisions (logged for self-review)

1. **Should the buyer's model override fee differ from the listing default?** Default: yes — Venice prices vary 10× across models. ModelPicker shows live cost.
2. **Should we surface Phala-on-Phala wording in the UI?** Default: yes — emphasizes "same trust anchor on both sides," a positive marketing fact.
3. **Should we enable Solana x402 in v0.27?** Default: no — Venice supports it but OpenX hasn't yet wired Solana. Defer.
4. **Should we sign release notes with the Phala attestation address?** Default: no for v0.27 — adds OPS overhead. Logged for future.
5. **Should we offer DIEM as a payment rail in v0.27?** Default: no — see Play E deferred reasoning.

## Success criteria (Day 30)

| Criterion | Target |
|---|---|
| `FEATURE_VENICE_BACKEND` flipped to true on prod | Yes |
| Brains using Venice as backend | ≥5 |
| Buyer queries through Venice TEE | ≥100 |
| Buyer queries through Venice E2EE | ≥10 |
| GMV through unified x402 | ≥$50 |
| Mean time to attestation verified | <300ms |
| 99th percentile latency for `tee-*` query | <2s |
| Seller onboarding wizard published with `inference_backend != 'phala'` | ≥3 |
| Substack post live citing the integration | Yes |
| Phala or Venice DevRel mention/RT | Yes (warm-ask, not blocker) |
| Bug regressions on existing 5 feature flags | 0 |
