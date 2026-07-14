# 08 — PRD: Brain marketplace — MemWal tier

> **Owner:** Pham · **Priority:** P0 (the visible product) · **Build days:** 5
> **Depends on:** 06 (adapter), 11 (billing) · **Frames:** 1, 6, 9, 10
> **Use cases delivered:** #2 (per-query brain marketplace), #5 (L1→L5), #8 (TEE attest), #9 (reflective sale), #10 (reputation)

## 1. Problem

MemWal stores memory but has no commercial layer. A user with a curated namespace (e.g. medical research, legal precedents, learned engineering rules from L5 reflective traces) has no way to charge for queries. Buyers (other agents, other users) have no place to discover and pay for those namespaces.

## 2. Goal

Ship a marketplace tier where any MemWal namespace can be published as a `MemWalBrain` Move object, listed at `/marketplace?tier=memwal`, queried per-call via x402 USDC, attested via Phala TEE, and verified via a sovereignty-proof endpoint that does not require trusting OpenX.

## 3. What we do NOT build

- Subscriptions (sellers don't subscribe; buyers pay per-query)
- A new payment rail (reuse `payRouter.ts` x402 / mpp / sui-usdc)
- Modifications to upstream `memwal::account` (additive Move modules only)
- Brain content storage in OpenX DB — only metadata + paid-query logs

## 4. Sui Move additions (`packages/sui-contracts/sources/`)

### 4.1 `openx_memwal_marketplace.move`

```move
module openx::memwal_marketplace {
    use sui::object;
    use sui::transfer;
    use std::string;

    public struct MemWalBrain has key, store {
        id: UID,
        seller: address,
        memwal_account_id: ID,        // upstream MemWalAccount ID
        namespace: string::String,
        title: string::String,
        description: string::String,
        price_per_query_usdc_micro: u64,  // e.g. 50_000 = $0.05
        kya_required: bool,
        attestation_required: u8,     // 0=none, 1=phala-tee, 2=fhe-envelope
        sovereignty_proof_url: string::String,
        cognitive_level: u8,          // 1..5 (L1 episodic .. L5 reflective)
        active: bool,
        created_at: u64,
    }

    public entry fun publish_brain(
        memwal_account_id: ID,
        namespace: vector<u8>,
        title: vector<u8>,
        description: vector<u8>,
        price_per_query_usdc_micro: u64,
        kya_required: bool,
        attestation_required: u8,
        sovereignty_proof_url: vector<u8>,
        cognitive_level: u8,
        clock: &sui::clock::Clock,
        ctx: &mut TxContext,
    ) { /* … */ }

    public entry fun unpublish_brain(brain: &mut MemWalBrain, ctx: &mut TxContext) { /* … */ }

    public entry fun update_price(brain: &mut MemWalBrain, new_price: u64, ctx: &mut TxContext) { /* … */ }

    /** Seal policy: this complements memwal::account.seal_approve.
        seller must ALSO have authorized OpenX delegate via memwal::add_delegate_key */
    public entry fun seal_approve_query(
        brain: &MemWalBrain,
        payment_proof: vector<u8>,    // x402 voucher hash signed by paymentGate
        clock: &sui::clock::Clock,
    ) { /* verify payment_proof signature within 60s freshness */ }
}
```

### 4.2 `openx_memwal_revenue_split.move` (referenced; full PRD-11)

Allows multi-author brains to specify BPS split. e.g. brain composed of 70% MemWal namespace from seller A + 30% from seller B → revenue auto-routes.

## 5. API additions (`packages/api/src/routes/v3.ts`)

| Route | Auth | Body | Returns |
|---|---|---|---|
| `POST /v3/memory/marketplace/publish` | wallet | `{ memwalAccountId, namespace, title, description, pricePerQueryUsdc, kyaRequired, attestation, cognitiveLevel }` | `{ brainId: 0x…, txHash }` |
| `GET /v3/memory/marketplace` | **public** | query: `?tier=memwal&kya=optional&maxPriceUsdc=0.10&cognitiveLevel=3` | `{ brains: MemWalBrainSummary[] }` |
| `GET /v3/memory/brain/:id` | **public** | (none) | `{ brain: MemWalBrainDetail }` (no decryption) |
| `POST /v3/memory/brain/:id/query` | wallet + payment + optional KYA | `{ query, limit }` | `{ results: RecallHit[]; phalaAttestation?, txHash }` |
| `GET /v3/memory/brain/:id/sovereignty-proof` | **public** | (none) | `{ memwalAccountId, namespace, lastBlobIds[], suiTxHashes[] }` |
| `GET /v3/memory/brain/:id/earnings` | seller-only | (none) | `{ queries: number; revenue: usdc; last24h: number }` |

**Public-path whitelist additions** to `auth.ts` `PUBLIC_PATHS` regex:
- `/v3/memory/marketplace`
- `/v3/memory/brain/[a-zA-Z0-9]+/?$` (brain detail)
- `/v3/memory/brain/[a-zA-Z0-9]+/sovereignty-proof`

## 6. Buyer flow — paid query

```
1. Buyer browses /marketplace?tier=memwal
2. Clicks "Query" on a 0.05 USDC brain
3. Frontend useFherc20Pay generates x402 voucher
4. POST /v3/memory/brain/:id/query
   x-wallet-address: <buyer>
   x-payment-voucher: <x402>
   body: { query: "treatment for X", limit: 5 }

5. paymentGate validates voucher (existing) → paidCallLedger row inserted
6. server: load brain from MemWalBrain Move object
7. if brain.kya_required: validate ERC-8004 KYA header
8. if brain.attestation_required == phala-tee: invoke Phala TEE recall
   else: direct adapter.recall through OpenX operator delegate
9. memwal_paid_queries row inserted with txHash, query_text_hash, recall_result_hash
10. Return { results, phalaAttestation, txHash } to buyer

11. Worker async: revenue-split contract called → seller wallet credited (PRD-11)
```

## 7. Sovereignty-proof endpoint

`GET /v3/memory/brain/:id/sovereignty-proof` returns:

```json
{
  "brainId": "0x…",
  "memwalAccountId": "0x…",        // from upstream MemWal
  "namespace": "medical-research",
  "packageId": "0xcee7a6fd…24c6",
  "registryId": "0x0da982cef…edd",
  "suiNetwork": "mainnet",
  "lastSyncedBlobIds": ["wal:abc…", "wal:def…"],  // last 5 known
  "rebuildInstructions": "Use @mysten-incubation/memwal restore() with these credentials. OpenX is not in the trust path.",
  "suiTxHashes": ["0x…publishTx", "0x…priceUpdateTx"],
  "lastUpdated": "2026-06-21T10:00:00Z"
}
```

This endpoint MUST work even if Postgres is down. Cache strategy: 1-hour edge cache via Caddy (already deployed). The data is read-only and bounded.

## 8. Frontend additions (`packages/frontend/src/`)

| File | Purpose |
|---|---|
| `app/marketplace/page.tsx` | Add `tier=memwal` filter pill + render |
| `app/brain/new/memwal/page.tsx` | New publish flow for MemWal-backed brains |
| `app/brain/[id]/memwal/page.tsx` | Detail view with attestation hashes + sovereignty link |
| `app/marketplace/[id]/memwal/buy/page.tsx` | One-tap paid query UX |
| `hooks/useMemWalRecall.ts` | Wraps `/v3/memory/brain/:id/query` |
| `hooks/useMemWalBrainPublish.ts` | Wraps `/v3/memory/marketplace/publish` |
| `components/MemWalBrainCard.tsx` | Marketplace card |
| `components/SovereigntyProofBadge.tsx` | Click → opens sovereignty endpoint |
| `components/AttestationHashLink.tsx` | Click → Phala verifier |

## 9. Database additions

### `memwal_marketplace_brains` (migration 017)

```sql
CREATE TABLE memwal_marketplace_brains (
  id BIGSERIAL PRIMARY KEY,
  sui_object_id VARCHAR(66) UNIQUE NOT NULL,
  seller_wallet VARCHAR(66) NOT NULL,
  memwal_account_id VARCHAR(66) NOT NULL,
  namespace VARCHAR(128) NOT NULL,
  title VARCHAR(256) NOT NULL,
  description TEXT,
  price_per_query_usdc NUMERIC(18,6) NOT NULL,
  kya_required BOOLEAN NOT NULL DEFAULT false,
  attestation_required SMALLINT NOT NULL DEFAULT 0, -- 0=none, 1=phala-tee, 2=fhe
  cognitive_level SMALLINT NOT NULL DEFAULT 3,
  sovereignty_proof_url VARCHAR(512),
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_memwal_marketplace_seller ON memwal_marketplace_brains(seller_wallet);
CREATE INDEX idx_memwal_marketplace_active ON memwal_marketplace_brains(active, created_at DESC);
```

### `memwal_paid_queries` (migration 018) — see 02 §5; PRD-08 owns the read path

## 10. Smoke test — `scripts/smoke-memwal-marketplace.ts`

1. Publish brain → returns `brainId`, `MemWalBrain` object exists on Sui (verify via Sui RPC).
2. List brains via `/v3/memory/marketplace?tier=memwal` → contains the published brain.
3. Get brain detail via `/v3/memory/brain/:id` → matches publish input.
4. Sovereignty-proof endpoint returns valid `lastSyncedBlobIds` from upstream MemWal.
5. Paid query without payment → 402.
6. Paid query with valid x402 voucher → returns recall results + Phala attestation hash + txHash.
7. `memwal_paid_queries` row inserted with idempotency on `tx_hash`.
8. KYA-required brain rejects query without ERC-8004 KYA header.
9. Brain `unpublish_brain` → `active=false`; subsequent `/v3/memory/marketplace` excludes it.
10. Update price → effective immediately for next query.

## 11. Acceptance criteria

A.C. 1 — `sui move test` for `openx_memwal_marketplace` passes (publish, unpublish, update, seal_approve_query freshness window).
A.C. 2 — Smoke `smoke-memwal-marketplace.ts` 10/10 pass.
A.C. 3 — `/marketplace?tier=memwal` renders ≥1 brain when seeded; click-through paid query works.
A.C. 4 — Sovereignty-proof endpoint returns 200 with rebuildable proof when Postgres is killed (proves OpenX is not in trust path).
A.C. 5 — Phala TEE attestation hash is verifiable on Phala's verifier endpoint.
A.C. 6 — `memwal_paid_queries.tx_hash` is unique → double-spend impossible.
A.C. 7 — `/v3/memory/brain/:id/earnings` accessible to seller only (auth check).
A.C. 8 — Three lighthouse brains seeded by Day 17 (Minebean BEAN-strategy, n-payment paid MCP, Kinetic Somnia agent).

## 12. Pricing recommendations (sellers can override)

| Cognitive level | Suggested price/query | Rationale |
|---|---|---|
| L1 episodic (recent session) | $0.005 | High volume, short TTL |
| L2 semantic | $0.01 | Curated knowledge |
| L3 long-term | $0.05 | Stable knowledge |
| L4 workflow | $0.50 | Procedural IP |
| L5 reflective | $5.00 | Distilled "what I learned" — highest ASP |

These are defaults. Marketplace UI lets sellers override. PRD-12 includes these in the Substack pitch.

## 13. Lighthouse customers (PRD-12 launches them)

| Customer | Brain | Cognitive level | Price |
|---|---|---|---|
| Minebean | BEAN strategy MCP | L3 | $0.05/query |
| n-payment | x402 brain (paid MCP catalog) | L2 | $0.01/query |
| Kinetic | Somnia agent procedural | L4 | $0.50/exec |
| Pham (self) | Marketing 7-step workflow reflective | L5 | $5.00/license |

## 14. Cross-references

- 01 §3 (Move contract memwal::account)
- 02 §3.2, §4, §5, §6.1 (frontend, API, migrations, Move modules)
- 04 #2, #5, #8, #9, #10 (use cases delivered)
- 06 (adapter — used by paid query path)
- 11 (operator pool + revenue split called from paid query path)
- 12 (lighthouse customer onboarding)
- `packages/api/src/middleware/paymentGate.ts` (reused)
- `packages/api/src/services/paidCallLedger.ts` (reused)
- `packages/api/src/services/chat.ts` (Phala TEE — reused for `attestation_required=1`)
