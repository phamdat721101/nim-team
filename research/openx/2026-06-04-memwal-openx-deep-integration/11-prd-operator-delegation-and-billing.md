# 11 — PRD: Operator delegation + per-call billing economics

> **Owner:** Pham · **Priority:** P0 (the cash-flow primitive) · **Build days:** 4
> **Lives in:** `packages/api/src/services/memwalOperator.ts` + `packages/sui-contracts/sources/openx_memwal_*.move`
> **Frames driven:** 1 (cash flow), 9 (structural forcing), 13 (rebalancing), 15 (burden-of-undoing)
> **Use cases delivered:** #3 (operator pool), #6 (team budget), #7 (cross-app license), #9 (revenue split), #10 (reputation)

## 1. Problem

MemWal's hard limits *force* an operator pattern (see Frame 9 in scorecard 03):
- **Max 20 delegate keys per account.** A popular brain can't onboard >20 buyers as direct delegates.
- **30 pts/min per delegate.** A high-traffic brain saturates one key in seconds.
- **60 pts/min, 500 pts/hr per account.** Sustained traffic blocks even with full key pool.
- **1 GB Walrus storage per account.** Multi-tenant brain storage exceeds this in weeks.

OpenX runs the operator. Sellers list namespaces → OpenX provisions a delegate-key pool on the seller's account → buyers pay OpenX → OpenX runs the recall + bills the seller a 95/5 split.

## 2. Goal

Ship two Move modules, one operator service, one billing flow, and one revenue-split contract such that:
1. A seller publishing a `MemWalBrain` (PRD-08) auto-provisions an OpenX-operator delegate.
2. A buyer's paid query routes through OpenX delegate, returns recall result + Phala attestation.
3. Revenue splits 95% to seller / 5% to OpenX, paid out via on-chain `revenue_split.move` to USDC.
4. Multi-author brains (composed from upstream MemWal namespaces) further split BPS to upstream authors.
5. Delegate-add (high-trust) pattern is opt-in for enterprise: buyer registers as delegate on seller's account directly.

## 3. What we do NOT build

- Subscriptions — sellers don't pay OpenX; OpenX takes per-query cut.
- A custodian wallet for sellers — sellers receive USDC directly to their wallet from `revenue_split.move`.
- Pre-authorized debits — every payment is per-query x402 voucher.
- Refunds at the seller's expense — failed recalls are refunded by OpenX (cost of doing business).

## 4. Two operator patterns

### 4.1 Operator pattern (default, low-friction)

```
Seller: publishes MemWalBrain
  ↓
OpenX backend: calls memwal::add_delegate_key(seller_account, openx_pool_keyN)
  ↓
N OpenX-controlled keys live on the seller's MemWalAccount (up to 20)
  ↓
Buyer pays via x402 → OpenX calls MemWal recall through pool → returns result
  ↓
revenue_split: seller 95%, OpenX 5%
```

**Pro:** O(1) Sui writes per buyer.
**Con:** OpenX is in the trust path for that buyer.

### 4.2 Delegate-add pattern (opt-in enterprise)

```
Seller: publishes MemWalBrain with `direct_delegate_only: true`
  ↓
Buyer pays for `M`-second access window (M ∈ {300, 1800, 86400})
  ↓
OpenX calls memwal::add_delegate_key(seller_account, buyer_delegate)
  ↓
Buyer hits MemWal relayer DIRECTLY (no OpenX in trust path)
  ↓
At expiry: OpenX calls memwal::remove_delegate_key(seller_account, buyer_delegate)
  ↓
revenue_split: seller 95%, OpenX 5%
```

**Pro:** OpenX never sees plaintext.
**Con:** O(2) Sui writes per buyer (add + remove). Delegate-key cap applies (max 20 concurrent buyers per seller).

## 5. Sui Move additions

### 5.1 `openx_memwal_billing.move`

Records each paid query as an on-chain billing event.

```move
module openx::memwal_billing {
    public struct PaidQuery has key, store {
        id: UID,
        brain_id: ID,                  // MemWalBrain object
        buyer: address,
        seller: address,
        operator: address,             // OpenX wallet
        amount_usdc_micro: u64,
        revenue_split_bps_seller: u64, // 9500 = 95%
        revenue_split_bps_operator: u64, // 500 = 5%
        attestation_hash: vector<u8>,  // Phala TEE
        x402_tx_hash: vector<u8>,      // off-chain payment proof
        timestamp_ms: u64,
    }

    public entry fun record_paid_query(
        brain: &MemWalBrain,
        buyer: address,
        amount_usdc_micro: u64,
        attestation_hash: vector<u8>,
        x402_tx_hash: vector<u8>,
        clock: &sui::clock::Clock,
        ctx: &mut TxContext,
    ) { /* … */ }

    /// Settles N paid-queries in a single tx (gas amortization)
    public entry fun settle_batch(queries: vector<&PaidQuery>, ctx: &mut TxContext) { /* … */ }
}
```

### 5.2 `openx_memwal_revenue_split.move`

Multi-author royalty split for composed brains.

```move
module openx::memwal_revenue_split {
    public struct CompositionPolicy has key, store {
        id: UID,
        brain_id: ID,
        authors: vector<AuthorShare>,  // sums to 9500 BPS (after OpenX 500)
    }

    public struct AuthorShare has store, drop, copy {
        wallet: address,
        bps: u64,                      // out of 10000
    }

    public entry fun set_policy(
        brain: &MemWalBrain,
        authors: vector<AuthorShare>,
        ctx: &mut TxContext,
    ) { /* enforce sum = 9500 (operator BPS = 500) */ }

    public entry fun distribute(
        policy: &CompositionPolicy,
        coin: Coin<USDC>,              // from buyer payment
        ctx: &mut TxContext,
    ) { /* split + transfer to each author + 5% to operator */ }
}
```

### 5.3 Why two contracts

`billing.move` is **append-only ledger**: every paid query gets a Move object on chain for sovereignty + audit. `revenue_split.move` is **payment fan-out**: takes one buyer USDC payment, splits to N recipients in one tx. Separating them keeps each module ≤200 lines of Move.

## 6. Backend service — `packages/api/src/services/memwalOperator.ts`

Responsibilities:
1. **Provision pool**: on seller `publish_brain`, call `memwal::add_delegate_key` N times with N keys from `OPENX_MEMWAL_DELEGATE_PRIVATE_KEYS`. Default N=5; configurable per-brain via `pool_size` field.
2. **Round-robin recall**: pick next key from pool for each query; sticky-session for cache locality.
3. **Settle**: every 60 seconds, batch all paid queries into a single `settle_batch` tx (gas amortization) → `revenue_split.distribute`.
4. **Rotate**: weekly key rotation. Old keys removed via `remove_delegate_key`; new keys added.
5. **Refund**: if recall fails after payment, mark `paidCallLedger` row as `refunded=true`; do not call `record_paid_query`. OpenX eats the gas.
6. **Quota track**: per-seller storage usage queried via `adapter.usage()`; alert at 80% of 1GB; freeze writes at 95%.

## 7. Backend routes (additions to `/v3/memory`)

| Route | Auth | Purpose |
|---|---|---|
| `POST /v3/memory/operator/provision` | seller | Add OpenX-pool to seller's account (called on `publish_brain`) |
| `POST /v3/memory/operator/derovision` | seller | Remove OpenX-pool (called on `unpublish_brain`) |
| `GET /v3/memory/operator/stats` | seller | Earnings, queries, storage usage |
| `POST /v3/memory/delegate/grant` | seller (or self-buyer in enterprise) | Delegate-add pattern: register buyer as delegate for M seconds |
| `POST /v3/memory/delegate/revoke` | seller (or auto on expiry) | Remove buyer delegate |
| `POST /v3/memory/team/budget` | team-owner | Set per-delegate USDC cap for team brain (use case #6) |
| `POST /v3/memory/composition/set` | brain-owner | Define multi-author BPS shares (use case #9 / #10) |

## 8. Database additions

### `memwal_delegate_keys` (migration 016)

```sql
CREATE TABLE memwal_delegate_keys (
  id BIGSERIAL PRIMARY KEY,
  owner_wallet VARCHAR(66) NOT NULL,        -- seller Sui address
  memwal_account_id VARCHAR(66) NOT NULL,
  delegate_pubkey_hex VARCHAR(66) NOT NULL,
  delegate_sui_address VARCHAR(66) NOT NULL,
  role VARCHAR(16) NOT NULL,                -- 'openx-operator' | 'buyer' | 'team-member'
  buyer_wallet VARCHAR(66),                 -- nullable; for delegate-add pattern
  label VARCHAR(64),
  expires_at TIMESTAMPTZ,                   -- nullable; for time-bound delegate-add
  budget_usdc NUMERIC(18,6),                -- nullable; for team-budget mode
  spent_usdc NUMERIC(18,6) DEFAULT 0,
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX idx_memwal_delegate_active ON memwal_delegate_keys(memwal_account_id, delegate_pubkey_hex) WHERE revoked_at IS NULL;
CREATE INDEX idx_memwal_delegate_expiry ON memwal_delegate_keys(expires_at) WHERE expires_at IS NOT NULL AND revoked_at IS NULL;
```

Cron worker (every minute): scans `expires_at < now()` rows + calls `delegate/revoke`.

### `memwal_revenue_settlements` (migration 020 — out-of-band, this PRD)

```sql
CREATE TABLE memwal_revenue_settlements (
  id BIGSERIAL PRIMARY KEY,
  brain_id VARCHAR(66) NOT NULL,
  settlement_tx_hash VARCHAR(66) UNIQUE NOT NULL,
  total_usdc NUMERIC(18,6) NOT NULL,
  query_count INT NOT NULL,
  seller_wallet VARCHAR(66) NOT NULL,
  seller_amount_usdc NUMERIC(18,6) NOT NULL,
  operator_amount_usdc NUMERIC(18,6) NOT NULL,
  composition_authors JSONB,            -- array of {wallet, bps, amount_usdc}
  settled_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_memwal_settlements_brain ON memwal_revenue_settlements(brain_id, settled_at);
```

## 9. Smoke test — `scripts/smoke-operator-billing.ts`

1. Provision pool of 5 keys on seller account → 5 delegate keys live on chain.
2. Buyer pays $0.05 → recall succeeds → `paidCallLedger` + `memwal_paid_queries` rows created.
3. After 60-sec settlement window → `record_paid_query` Move event emitted; `settle_batch` runs; `revenue_split.distribute` transfers $0.0475 to seller, $0.0025 to operator wallet.
4. Multi-author composition: brain has 2 authors (70% / 30%); 1 paid query → 3 wallets receive USDC (seller 0.0475*0.70, co-author 0.0475*0.30, operator 0.0025).
5. Delegate-add pattern: buyer pays for 5-min window → `memwal::add_delegate_key` lands → buyer hits MemWal directly → after 5 min, `remove_delegate_key` lands.
6. Quota: seller storage approaches 1GB → alert fires at 80% → writes blocked at 95% with clear error.
7. Rotation: weekly cron rotates pool key 1 → old key removed; new key added; in-flight queries continue.
8. Failed recall: payment refunded; `record_paid_query` NOT emitted; `paidCallLedger.refunded=true`.
9. Team budget: 5-agent team with $1/day per agent → exceeding agent's daily budget triggers 402.
10. Reputation hook: external reviewer signs `MemWalRepClaim` → claim visible in `/v3/memory/brain/:id` response.

## 10. Acceptance criteria

A.C. 1 — `sui move test` for `openx_memwal_billing` + `openx_memwal_revenue_split` passes.
A.C. 2 — Smoke 10/10 pass.
A.C. 3 — End-to-end: 100 paid queries → 100 settlements → seller wallet has 95% of total USDC.
A.C. 4 — Delegate-add pattern: 5-min access window honored; revocation lands within 30s of expiry.
A.C. 5 — Storage quota: seller hitting 1GB cannot write more (clear error), can still read.
A.C. 6 — Pool rotation: weekly cron removes stale keys without dropping in-flight queries.
A.C. 7 — Failed recall: idempotent — same `tx_hash` cannot be billed twice (DB unique constraint enforces).
A.C. 8 — `/v3/memory/operator/stats` shows accurate earnings within 1% of on-chain settlement totals.

## 11. Operator economics

| Metric | Target |
|---|---|
| OpenX cut | 5% of every paid query |
| Settlement gas (Sui) | ≤ $0.001 amortized per query (batched ≥ 100 queries / settle) |
| Storage cost (per seller, 1GB) | ~$0.028/year on Walrus (Mainnet pricing) |
| Refund rate target | <1% of paid queries |
| Rotation gas | ~$0.05/week per active seller (5 keys removed + 5 added) |
| Break-even | ~20 paid queries/day per seller covers OpenX gas overhead |

## 12. Cross-references

- 01 §3.4 (delegate-add vs operator pattern), §4.2 (key-pool trick)
- 02 §6.1 (Move module list)
- 04 #3, #6, #7, #9, #10 (use cases)
- 05 §11 (top risk: relayer rate-limit on OpenX account)
- 06 §6.7 (operator-pool fanout in adapter)
- 08 §4.1 (`MemWalBrain.attestation_required`, `pool_size`)
- 10 (cognitive levels — reused for L4/L5 reflective IP sale at §6.6)
- `packages/api/src/services/paidCallLedger.ts` (reused for idempotency)
