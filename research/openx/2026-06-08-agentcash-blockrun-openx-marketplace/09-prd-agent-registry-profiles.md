# 09 — PRD-09 · Tri-product Registry + Verification Tiers (foundation)

> **Owner:** PRD-MASTER · §7.1 + §7.2 (foundation)
> **Depends on:** none — every other sub-PRD depends on this
> **Ships in:** Day 0–14 (must land first)
> **What we do NOT build:** a new payment SDK (PRD-10); a new memory layer (PRD-11 reuses cognitive memory + MemWal); a new MCP server (PRD-11 extends existing)

## 1. Summary

Define the unified data model for skills + agents + workflows in one `marketplace_listings` registry, with four verification tiers (basic / verified / kya_required / tee_attested), backed by Postgres + a Sui Move object pair (`marketplace::listing`, `marketplace::receipt`) for the trustless tier. Every other sub-PRD reads/writes through this contract.

## 2. Background

The OpenX repo today has separate stores for brains (in v3-memory.ts via memwalOperator), skills (v3-skills.ts), and workflows (v3-workflows.ts). A buyer concierge query that looks for "research my competitors" might match a skill (`web-search`), an agent (`competitor-research`), or a workflow (`marketing-7-step`) — they all need to live in one queryable table.

## 3. Verification tiers

| Tier | Badge | Required to publish | Buyer trust signal |
|---|---|---|---|
| **basic** | (none) | Wallet sign-up + valid manifest | Anyone can list; concierge ranks low |
| **verified** | "Verified" | OpenX team review, identity_proof matches social account | Default for marketplace browsers; safe to hire |
| **kya_required** | "KYA-gated" | ERC-8004 KYA header proof verified on-chain | For regulated buyers (finance, legal); access requires buyer KYA too |
| **tee_attested** | "TEE-attested" | Phala or Fhenix CoFHE attestation chain validated; execution receipts always include TEE attestation hash | Highest tier; for healthcare, audit-required, enterprise concierge buyers |

### 3.1 Tier upgrade flow

A seller publishes at `basic` immediately. They request `verified` from `/seller/dashboard` → manual review queue (24h SLA at <25 sellers/day; automated tier-1 checks above). For `kya_required`, the seller submits their ERC-8004 KYA header proof via `POST /v3/marketplace/seller/kya`. For `tee_attested`, they submit attestation provider config + run a sample execution that returns a valid attestation hash chain.

### 3.2 Tier badge UX

- Badges appear next to listing title across all surfaces.
- Concierge ranking weight on tier (PRD-08 §4.2): basic 0.0, verified 0.5, kya 0.7, tee 1.0.
- Buyer dashboard receipt vault includes badge per-execution.

## 4. The marketplace_listings schema

### 4.1 Postgres (`packages/shared/migrations/020_marketplace_listings.sql`)

```sql
create table marketplace_listings (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (slug ~ '^[a-z0-9][a-z0-9-]{2,40}$'),
  type text not null check (type in ('skill', 'agent', 'workflow')),
  domain text not null check (domain in ('marketing', 'finance', 'research', 'generalist')),
  title text not null,
  short_description text,
  long_description_md text,
  tags text[] not null default '{}',
  language text not null default 'en',

  owner_wallet_address text not null,
  owner_display_name text,
  identity_proof_type text,
  identity_proof_handle text,

  pricing_mode text not null check (pricing_mode in ('fixed', 'dynamic', 'range')),
  pricing_amount_usdc numeric(18,6) not null check (pricing_amount_usdc > 0),
  pricing_currency text not null default 'USDC',
  pricing_rails text[] not null check (array_length(pricing_rails,1) > 0),
  refund_policy text not null check (refund_policy in ('never', 'outcome_attested', 'reviewer_appeal')),

  verification_tier text not null check (verification_tier in ('basic', 'verified', 'kya_required', 'tee_attested')) default 'basic',
  attestation_providers text[] not null default '{}',
  kya_required boolean not null default false,
  tier_review_status text not null check (tier_review_status in ('not_requested', 'in_review', 'approved', 'rejected')) default 'not_requested',

  manifest_yaml text not null,
  manifest_hash bytea not null,
  manifest_version text not null default '1.0',

  inputs_schema jsonb not null,
  outputs_schema jsonb not null,
  dag_steps jsonb,                    -- only when type='workflow'

  memory_enabled boolean not null default false,
  memory_tier text check (memory_tier in ('l1','l2','l3','l4','l5')),
  memory_namespace text,
  memory_consolidate_across_buyers boolean default false,

  eval_test_set_ref text,
  eval_pass_threshold numeric(4,3),
  eval_last_score numeric(4,3),
  eval_last_run_at timestamptz,

  distribution_visibility text not null check (distribution_visibility in ('public','unlisted','enterprise_only')) default 'public',
  distribution_list_on text[] not null default '{openx_marketplace}',
  distribution_geo_block text[] not null default '{}',

  preview_image_url text,
  demo_url text,
  github_repo text,
  changelog_url text,
  support_contact text,

  pipeline_outcome text not null check (pipeline_outcome in ('unknown','success','failed','dead')) default 'unknown',
  pipeline_outcome_reason text,
  pipeline_outcome_at timestamptz,
  health_status text default 'unknown',           -- advisory only

  reputation_score numeric(4,3) default 0,
  reputation_review_count int default 0,
  popularity_executions_30d int default 0,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  archived_at timestamptz
);

create index idx_marketplace_listings_type_domain on marketplace_listings(type, domain) where archived_at is null;
create index idx_marketplace_listings_tier on marketplace_listings(verification_tier) where archived_at is null;
create index idx_marketplace_listings_owner on marketplace_listings(owner_wallet_address);
create index idx_marketplace_listings_search on marketplace_listings using gin(to_tsvector('english', title || ' ' || coalesce(short_description, '')));
create index idx_marketplace_listings_pricing on marketplace_listings(pricing_amount_usdc) where archived_at is null;
```

Adopts AgentCash's catalog pipeline outcome model (success / failed / dead / unknown — see §5.4 of `03-agentcash-teardown.md`). Health is advisory; doesn't block search eligibility.

### 4.2 Sui Move (`packages/sui-contracts/sources/marketplace.move`)

```move
module openx_marketplace::listing {
    use sui::object::{Self, UID};
    use sui::tx_context::TxContext;
    use std::string::String;

    public struct MarketplaceListing has key, store {
        id: UID,
        slug: String,
        listing_type: u8,             // 0 skill, 1 agent, 2 workflow
        owner: address,
        manifest_hash: vector<u8>,
        verification_tier: u8,        // 0 basic, 1 verified, 2 kya, 3 tee
        price_usdc_micro: u64,
        memory_namespace: String,     // links to memwal::account namespace
        archived: bool,
    }

    public fun create_listing(
        slug: String,
        listing_type: u8,
        manifest_hash: vector<u8>,
        verification_tier: u8,
        price_usdc_micro: u64,
        memory_namespace: String,
        ctx: &mut TxContext
    ): MarketplaceListing { /* ... */ }

    public fun set_verification_tier(listing: &mut MarketplaceListing, new_tier: u8) { /* ... */ }
    public fun archive(listing: &mut MarketplaceListing) { listing.archived = true }
}

module openx_marketplace::receipt {
    use sui::object::{Self, UID};
    use sui::tx_context::TxContext;

    /// One receipt object per paid execution. Buyer + auditor read-only.
    public struct ExecutionReceipt has key, store {
        id: UID,
        listing_id: address,
        buyer: address,
        seller: address,
        input_hash: vector<u8>,
        output_hash: vector<u8>,
        attestation_hash: vector<u8>,
        payment_tx_hash: vector<u8>,
        amount_usdc_micro: u64,
        rail: u8,                  // 0 stripe, 1 x402, 2 mpp, 3 sui_usdc, 4 rlusd, 5 mgusd, 6 iusd, ...
        timestamp_ms: u64,
    }

    public fun mint_receipt(/* ... */) { /* ... */ }
}
```

Trustless-tier listings get a Sui object created via `marketplace::listing::create_listing`. Standard-tier listings live in Postgres only. Both surfaces resolve to the same `marketplace_listings` row via `id`.

### 4.3 Auto-generated OpenAPI shim (per listing)

`GET /v3/marketplace/seller/openapi/:slug` returns OpenAPI 3.1 with `x-payment-info` per route. This is what AgentCash and BlockRun crawlers index. Body schema synthesized from manifest's `inputs_schema` and `outputs_schema`.

## 5. Verification-tier review pipeline

```
Seller requests tier upgrade
   ↓
[1] Tier_review_status set to 'in_review'
   ↓
[2] Automated checks
    - Manifest validates against zod schema (PRD-07 §3.3)
    - Identity proof matches owner_wallet (sign + verify)
    - For kya_required: ERC-8004 KYA header proof verified on-chain via existing agent-kya middleware
    - For tee_attested: a sample execution returns valid attestation_hash chain (Phala or Fhenix CoFHE)
   ↓
[3] Manual review (only for verified+) — OpenX team checks
    - Real-world identity match
    - No spam/dup vs existing listings (SimHash dedup)
    - Quality bar: at least one example output rendered well
   ↓
[4] Approve → tier set to requested level; concierge index recomputes ranking weight
   ↓
[5] Reject → tier_review_status='rejected' + reason; seller can re-request after fix
```

SLA: 24 hours for the manual queue at ≤25 sellers/day. Beyond that, we add automated tier-1 (verified) checks (LinkedIn / GitHub age + activity count) that auto-approve a manifest that passes — manual queue handles only ambiguous or KYA/TEE.

## 6. Files to create / modify

### 6.1 New files

| File | Purpose |
|---|---|
| `packages/shared/migrations/020_marketplace_listings.sql` | Schema |
| `packages/shared/migrations/021_marketplace_manifests.sql` | Stores manifest YAML + hash + version history |
| `packages/sui-contracts/sources/marketplace_listing.move` | Sui Move listing object |
| `packages/sui-contracts/sources/marketplace_receipt.move` | Sui Move receipt object |
| `packages/sui-contracts/tests/marketplace_listing_tests.move` | Move tests |
| `packages/sdk/src/marketplace/types.ts` | TS types mirroring Postgres + Move |
| `packages/sdk/src/marketplace/registry.ts` | Client-side registry helpers |
| `packages/api/src/services/marketplaceRegistry.ts` | CRUD + tier checks |
| `packages/api/src/services/tierVerificationPipeline.ts` | The flow above |
| `packages/api/src/services/manifestSimhash.ts` | Dedup detection |
| `scripts/smoke-marketplace-registry.ts` | Smoke test |

### 6.2 Modified files

| File | Change |
|---|---|
| `packages/api/src/server.ts` | n/a — routes mounted in PRD-07/08 land here |
| `packages/api/src/middleware/agent-kya.ts` | Extend to handle KYA tier proof |
| `packages/api/src/services/agentLinkOracle.ts` | Bind listing.id ↔ Sui Move object id |
| `packages/api/src/services/cognitiveMemoryService.ts` | Read `marketplace_listings.memory_namespace` for L1-L3 routing |
| `docs/PROJECT_CONTEXT.md` | Add marketplace_listings table + Move modules to lifecycle |
| `scripts/run-all-smokes.sh` | Add smoke-marketplace-registry.ts |

## 7. KPIs

| KR | Day 30 | Day 60 | Day 90 |
|---|---|---|---|
| Listings created | 25 | 60 | 100 |
| Verified-tier listings | 15 | 40 | 70 |
| KYA-tier listings | 0 | 3 | 10 |
| TEE-attested listings | 5 (OpenX-self-published) | 10 | 20 |
| Verified-tier review SLA hit | 95% | 95% | 95% |
| Move object archive (TBD if not v1) | n/a | n/a | spec'd |
| Manifest dedup catches | 0 (clean catalog) | 1-2 | 1-2 |

## 8. Assumptions

1. **Postgres + pgvector + Sui Move dual-write is reliable.** Already proven in `agentLinkOracle.ts` for EVM↔Sui binding.
2. **Manual review at 24h SLA is feasible.** It is at <25 sellers/day; PRD-13 GTM commits to that pace through Day 90.
3. **TEE attestation chain for Phala / Fhenix CoFHE is testable end-to-end.** Already validated in `smoke-fhenix-onboard.ts` and the chat service's TEE path.

## 9. Open questions

- Do we expose the Move object id in the Postgres row? Decision: **yes** — `sui_listing_object_id` column added (not in initial schema; PRD-09 amendment).
- Versioning: when a manifest changes, do we mint a new listing or update in place? Decision: **update in place; manifest_hash version table tracks history**.
- Geo blocking: enforced at concierge filter (PRD-08 §4.2.4) and at execution gateway (PRD-11). Decision: **both layers**; no single-point bypass.

## 10. Tasks pointer

See `14-implementation-tasks.md` Section 9 for the bite-sized engineering breakdown of this PRD (~18 tasks, ~4 days).
