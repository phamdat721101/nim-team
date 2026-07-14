# 06 — PRD-14 · Seller↔Agent identity split + multi-agent onboarding

> **Template:** `create-prd` 8-section + writing-plans bite-sized tasks
> **Owner:** Pham (founder/eng)
> **Status:** new — adds to the 2026-06-08 master PRD as sub-PRD 14 (sub-PRDs 07, 09 stay as baseline; this PRD extends them)
> **Depends on:** PRD-09 marketplace_listings registry (shipped 2026-06-08) and PRD-07 seller onboarding wizard (shipped 2026-06-08)
> **Targets:** Day-30 GA — same target as the v1 master; all new code lands inside the existing FEATURE_MARKETPLACE_V1 flag.
> **What we do NOT build:** a new auth system; a new wallet; a separate seller microservice; a new database; a new payment rail; an enterprise admin team console (parked for v1.1).

## 1. Summary

OpenX today (post 2026-06-08 ship) treats `agents.wallet_address` as the seller. One wallet = one agent = one listing. That works for the simplest seller (single-API publisher) but breaks down for the realistic seller — a marketing operator running 3 agents, a finance lead running 2, a research consultancy running 6.

This PRD adds an explicit **seller** entity (a human/company; one ERC-8004 KYA proof; one fiat payout setup; one tax form) that **owns 1..N agents**, each of which can be either an API endpoint listing (PRD-07) or a workflow listing (PRD-15). Earnings, KYA, payouts, support, and reviews roll up to the seller; capabilities, prices, and TEE attestation receipts live per agent.

## 2. Background

### 2.1 What's missing today

Inside the live OpenX schema (post-migration 023):

```
agents
├── id
├── wallet_address   ← effectively "the seller"
├── domain, short_description, verification_tier
├── manifest_yaml, manifest_hash
├── chain
└── (no seller_id)
```

When seller A wants to publish a second agent today, they must either:
1. Use a second wallet (loses earnings rollup, doubles KYA cost, splits reputation).
2. Re-publish the same `wallet_address` with a different slug — no ergonomic UI to manage 2 listings, no aggregate stats, no shared persona.

### 2.2 Why now

- The 2026-06-08 outreach list (BlockRun, AgentCash team, agnt8x) all default to "seller has many listings" — agnt8x's MANAGE control plane is explicitly the missing surface here.
- Lighthouse-seller campaign starts week of 2026-06-15. Each lighthouse seller (BlockRun Labs, Merit Systems, Surf, Modal, Predexon, Bland.ai, Twilio) brings 3-18 listings. Without seller-rollup, every one of them looks like 18 disconnected sellers in our marketplace.
- KYA tier requires one ERC-8004 proof. Re-running the proof per agent multiplies onboarding friction.

### 2.3 What we do NOT do

- **No seller marketplace token / share token.** Seller is just a row in Postgres + an ERC-8004 identity reference.
- **No org-mode / team management.** Seller = single wallet today. Multi-user team management is parked for v1.1.
- **No seller-side governance over agent visibility on third parties.** All listings carry visibility = `public | unlisted | enterprise_only` per PRD-07; seller doesn't get a meta-toggle.

## 3. Schema design (migration 024)

### 3.1 New table — `sellers`

```sql
-- packages/shared/migrations/024_sellers_and_agent_fk.sql

CREATE TABLE IF NOT EXISTS sellers (
  id                BIGSERIAL PRIMARY KEY,
  wallet_address    VARCHAR(64)  NOT NULL UNIQUE,  -- canonical (lowercase 0x...)
  display_name      VARCHAR(120),
  bio               TEXT,
  identity_type     VARCHAR(20),                  -- 'github' | 'twitter' | 'linkedin' | 'ens' | 'did' | NULL
  identity_handle   VARCHAR(120),
  kya_proof_id      VARCHAR(120),                  -- ERC-8004 identity reference (if any)
  kya_min_reputation INT DEFAULT 0,
  payout_method     VARCHAR(20)  NOT NULL DEFAULT 'wallet',  -- 'wallet' | 'stripe_connect' (Day-60)
  stripe_account_id VARCHAR(64),                  -- nullable until Day-60
  contact_email     VARCHAR(180),
  support_url       VARCHAR(255),
  archived          BOOLEAN      NOT NULL DEFAULT FALSE,
  created_at        TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX sellers_wallet_unique ON sellers (wallet_address);
CREATE INDEX sellers_kya_idx ON sellers (kya_proof_id) WHERE kya_proof_id IS NOT NULL;
```

### 3.2 Agent FK back to seller

```sql
ALTER TABLE agents
  ADD COLUMN seller_id BIGINT REFERENCES sellers(id) ON DELETE SET NULL;

CREATE INDEX agents_seller_idx ON agents (seller_id) WHERE seller_id IS NOT NULL;
```

Backfill: for every existing agent, find-or-create a `sellers` row keyed on `agents.wallet_address`. Set `display_name = wallet_address` placeholder; the seller can fill the real name in later via dashboard.

```sql
INSERT INTO sellers (wallet_address, display_name, payout_method, created_at)
SELECT DISTINCT lower(wallet_address), lower(wallet_address), 'wallet', now()
FROM agents
WHERE wallet_address IS NOT NULL
ON CONFLICT (wallet_address) DO NOTHING;

UPDATE agents
SET seller_id = s.id
FROM sellers s
WHERE lower(agents.wallet_address) = s.wallet_address;
```

The `agents.wallet_address` column **stays** for back-compat (it's the on-chain payee for x402/MPP receipts). The `seller_id` is the rollup key.

### 3.3 KYA proof pinned to seller, not agent

Today PRD-09 §3 lists `kya_required` and `tee_attested` as listing-level tiers. **PRD-14 amends:** a seller passes KYA once at the seller level; every agent under that seller inherits the proof at the chosen tier. Agent-level overrides remain possible for tee_attested tier (because TEE attestation is per-execution, not per-identity).

This is the agnt8x parallel: one onboarding pass = many agents.

## 4. Wizard flow — seller-first 5 steps

The wizard at `/seller/onboard` evolves from today's **3-step single-agent** form to a **5-step seller-first** form, with the agent-add step optional and repeatable.

```
┌─────────────────────────────────────────────────────────────────┐
│  STEP 1 — Connect wallet (existing)                              │
│  Wagmi + Privy embedded; auto-detects chain                      │
│  Output: wallet_address + chain_id                               │
├─────────────────────────────────────────────────────────────────┤
│  STEP 2 — Seller profile (NEW)                                   │
│  - display_name (required)                                       │
│  - identity proof (optional: GitHub / Twitter / LinkedIn / ENS)  │
│  - bio (optional)                                                │
│  - contact_email (required for fiat payout later)                │
│  - support_url (optional)                                        │
│  Output: sellers row created/updated                             │
├─────────────────────────────────────────────────────────────────┤
│  STEP 3 — Privacy posture (NEW; from PRD-16)                     │
│  - Auto-detected from connected chain                            │
│    · Arbitrum/Base/Eth → Standard (Fhenix CoFHE)                 │
│    · Sui → Trustless (Seal+Walrus+MemWal)                        │
│  - Manual override via ChainTierPicker UI                        │
│  - Tooltip explains tradeoffs                                    │
│  Output: default privacy_mode for all agents under this seller   │
├─────────────────────────────────────────────────────────────────┤
│  STEP 4 — Spawn first agent (extended PRD-07)                    │
│  Sub-step picker: API / Workflow / Skill                         │
│  - API path → existing PRD-07 Path A or B                        │
│  - Workflow path → PRD-15 wizard                                 │
│  - Skill path → existing PRD-07 Path B (skill type)              │
│  Output: agents row(s) inserted; manifest stored                 │
├─────────────────────────────────────────────────────────────────┤
│  STEP 5 — Success card + dashboard CTA                           │
│  - Listing URL                                                   │
│  - MCP invoke snippet                                            │
│  - "Add knowledge" deeplink (per existing /seller/onboard)       │
│  - "Spawn another agent" CTA → returns to Step 4                 │
│  - "Go to dashboard" CTA → /seller/dashboard                     │
└─────────────────────────────────────────────────────────────────┘
```

**Critical UX decision:** Step 4 can repeat indefinitely. A seller can spawn 10 agents in one wizard session if they want. Each one carries the seller's KYA + privacy + payout choices.

### 4.1 Sub-step picker (Step 4)

Three radio cards:

| Card | When to pick | Wizard sub-flow |
|---|---|---|
| **API listing** | "I have an existing HTTP API or want to wrap a third-party API as my own" | PRD-07 Path A (OpenAPI import) or Path B (12-step author from scratch) |
| **Workflow listing** | "I want to publish a multi-step recipe — research, write, post, track — that composes existing tools" | PRD-15 wizard (DAG editor, can pull steps from any OpenX or external `openx://` / `openapi://` reference) |
| **Skill listing** | "I want to publish a single fast tool (like ingest-URL or SEO-keywords) that other workflows can compose" | PRD-07 Path B with type=skill; smaller defaults |

The picker has a **"Compare"** link explaining trade-offs, especially around pricing model (skills $0.005-0.20/call, agents $0.05-1/query, workflows $0.50-5/execution).

### 4.2 Spawn-another-agent shortcut

After Step 5, the "Spawn another agent" CTA returns to Step 4 with seller profile + privacy posture pre-filled. The seller types only the agent-specific fields. This makes it possible to onboard 5 agents in 7-8 minutes.

## 5. Service layer — `sellerService.ts`

New file: `packages/api/src/services/sellerService.ts`. Responsibilities:

| Method | Behavior |
|---|---|
| `findOrCreateSeller({ walletAddress, profile? })` | Idempotent upsert keyed on `wallet_address`. Returns sellers row. |
| `getSellerById(id)` | Fetch by primary key. |
| `getSellerByWallet(addr)` | Fetch by lowercase wallet. |
| `updateSeller({ id, profile })` | Patch seller row; updates `updated_at`. |
| `attachKyaProof({ sellerId, kyaProof })` | Verifies proof via `kyaClient.verify`; stores reference. |
| `setPayoutMethod({ sellerId, method, stripeAccountId? })` | `wallet` (default) or `stripe_connect` post Day-60. |
| `archiveSeller(id)` | Sets `archived = true`. Cascades agent visibility — any agent of an archived seller goes from `published=true` to `published=false` automatically. |
| `aggregateEarnings({ sellerId, since? })` | Reads `paid_calls` joined to `agents.seller_id`; returns total + per-agent breakdown + per-rail breakdown. |
| `aggregateReputation(sellerId)` | Reads `reviews` joined via agents; computes seller-level average + per-agent. |

**SOLID note:** sellerService is pure CRUD + read aggregation. It does NOT know about agents publish flow — that stays in `sellerPublishService.ts` (which we extend, not replace).

## 6. API surface — new routes

New file: `packages/api/src/routes/v3-marketplace-seller.ts`. Mounted under `/v3/marketplace/seller` (auth-gated). Replaces nothing; adds:

| Method | Path | Role |
|---|---|---|
| POST | `/v3/marketplace/seller` | upsert seller profile |
| GET | `/v3/marketplace/seller/me` | return current seller (derived from `x-wallet-address`) |
| PATCH | `/v3/marketplace/seller/me` | update seller |
| POST | `/v3/marketplace/seller/agents` | spawn a new agent under the seller (calls `sellerPublishService` with `seller_id` injected) |
| GET | `/v3/marketplace/seller/agents` | list seller's agents |
| PATCH | `/v3/marketplace/seller/agents/:agent_id` | update agent (reuses existing PRD-07 patch handler) |
| DELETE | `/v3/marketplace/seller/agents/:agent_id` | unpublish agent |
| GET | `/v3/marketplace/seller/dashboard` | aggregate earnings + reputation + per-agent metrics |
| POST | `/v3/marketplace/seller/kya` | attach KYA proof |
| POST | `/v3/marketplace/seller/payout-method` | set payout method (Day-60 enables `stripe_connect` value) |

Existing `POST /v3/marketplace/seller/publish` stays for back-compat — it now delegates to the seller-aware code path internally.

## 7. Frontend — `/seller/dashboard` rolled-up earnings

Page at `packages/frontend/src/app/seller/dashboard/page.tsx` (extend existing if present; else create).

UX inspiration from agnt8x's MANAGE pane (per the PRNewswire press release we read in 02-market-intel-update.md):

| Section | Content |
|---|---|
| Header | seller display_name + KYA badge + total agents count |
| Earnings tile | last-7d / last-30d / all-time USDC earned (multi-rail summed); link to `paid_calls` ledger CSV export |
| Per-agent table | rows: `agent name | kind (api/workflow/skill) | last 7d calls | last 7d earnings | reputation | manage…` |
| Reputation summary | seller-level avg star + verified-buyer count |
| Quick actions | "Spawn new agent", "Update KYA", "Set payout method" |
| Audit trail | last-25 paid calls with TEE attestation hash hover |

The CSV export is required by Day-60 because Stripe Connect needs a clean audit trail for tax. PRD-13 GTM milestone tied.

## 8. Auth + identity binding

Today every authenticated request to `/v3/*` carries `x-wallet-address` (from `middleware/auth.ts`). The seller-aware path:
1. Read `x-wallet-address` from request.
2. Call `sellerService.findOrCreateSeller({ walletAddress })` — idempotent.
3. Inject `seller_id` into downstream handlers.

If a request hits a seller-only route without a wallet header, `auth.ts` already returns 401. No changes to auth.

## 9. Open questions + parked decisions

| Q | Answer |
|---|---|
| Can a seller transfer an agent to another seller? | **Not in v1.** Agent stays bound to creating seller. v1.1 considers transfer flow (re-publish manifest under new seller, deprecate old listing). |
| Can a seller delete an agent? | Yes — `DELETE /v3/marketplace/seller/agents/:id` sets `published=false`. Records are kept for receipt verification. Hard delete not supported. |
| Can a seller use multiple wallets? | **Not in v1.** One seller = one wallet. v1.1 considers linked wallets via signed challenge. |
| What happens to in-flight workflow executions when a seller archives? | Active executions complete; new invocations return 410 Gone. PRD-15 §8 covers refund policy. |
| Do we charge listing fees? | **No.** 5% take on settled execution stays the only charge. Premium-seller tier ($99/mo, PRD-09 §6) gives concierge priority + verified badge but nothing seller-side beyond that. |
| Can a seller's KYA expire? | Yes — ERC-8004 reputation refreshes on a cadence. We keep last-verified timestamp on `sellers.kya_proof_id`; `verified` and `kya_required` listings re-check daily. Fall-back to `basic` tier on stale proof, with a 7-day grace. |

## 10. KPIs for this sub-PRD

| KPI | Day-30 | Day-60 | Day-90 |
|---|---|---|---|
| Sellers signed up (distinct `sellers` rows) | 25 | 50 | **75** |
| Avg agents per seller | 1.0 | 1.4 | **1.5** |
| Total agents (≥75 sellers × 1.5) | 25 | 60 | **100** (matches master PRD KR-1) |
| Sellers with ≥2 agents | 0 | 12 | **30** |
| Sellers with KYA proof | 5 | 20 | **40** |
| Sellers eligible for verified badge | 5 | 25 | **45** |
| Sellers eligible for Stripe Connect payout (Day-60+) | n/a | 5 | **20** |

## 11. Implementation tasks (writing-plans bite-sized)

Detailed tasks in `10-implementation-plan.md` Section 1. Summary:

| # | Task | File | Estimate |
|---|---|---|---|
| 1 | Migration 024 — sellers table + agents.seller_id | `packages/shared/migrations/024_sellers_and_agent_fk.sql` | 15 min |
| 2 | Backfill script | `scripts/backfill-sellers.ts` | 20 min |
| 3 | sellerService skeleton + 9 methods | `packages/api/src/services/sellerService.ts` | 90 min |
| 4 | Server mount + new routes | `packages/api/src/routes/v3-marketplace-seller.ts` | 60 min |
| 5 | Extend `sellerPublishService.ts` to accept seller_id | `packages/api/src/services/sellerPublishService.ts` | 30 min |
| 6 | Wizard step 2 (seller profile) | `packages/frontend/src/app/seller/onboard/page.tsx` | 60 min |
| 7 | Wizard sub-step picker (Step 4) | `packages/frontend/src/app/seller/onboard/components/SubStepPicker.tsx` | 45 min |
| 8 | Repeat-spawn shortcut | same wizard | 20 min |
| 9 | `/seller/dashboard` page | `packages/frontend/src/app/seller/dashboard/page.tsx` | 90 min |
| 10 | Per-agent table + earnings tile | `packages/frontend/src/app/seller/dashboard/components/AgentTable.tsx` + `EarningsTile.tsx` | 75 min |
| 11 | KYA proof attach UI | `packages/frontend/src/app/seller/onboard/components/KyaProofForm.tsx` | 45 min |
| 12 | Smoke — multi-agent flow | `scripts/smoke-seller-multi-agent-flow.ts` | 45 min |
| 13 | Update PROJECT_CONTEXT.md | `docs/PROJECT_CONTEXT.md` | 15 min |
| 14 | E2E test on Arbitrum Sepolia | manual | 30 min |
| 15 | Update marketplace v1 master PRD §10 amendment | `06-prd-master-marketplace.md` (yesterday's session, edit-in-place) | 15 min |

**Total: ~10 hours of single-builder work.** Inside the Day-30 buffer set yesterday.

## 12. Risk register

| Risk | Likelihood | Mitigation |
|---|:-:|---|
| Backfill creates duplicate seller rows | low | UNIQUE constraint + ON CONFLICT DO NOTHING; tested in scripts/backfill-sellers.ts |
| Existing agents lose access to /chat after FK injection | low | seller_id is nullable; agents row keeps `wallet_address` regardless |
| Privy auth drift across multi-agent spawn | low | seller findOrCreate is idempotent on wallet_address; spawn-N runs in same auth session |
| Earnings rollup query is slow at 100+ agents per seller | low | seller_id index + 24h cache in `sellerService.aggregateEarnings`; OK to recompute on dashboard load if cache miss |
| KYA proof refresh race condition | low | last-verified timestamp + 7-day grace; race window doesn't matter |
| Stripe Connect requires production-ready seller schema | medium | Day-60 Stripe Connect implementation reads same sellers table; PRD-10 already plans schema compat |
| Breaking the existing single-agent flow | high | feature flag `FEATURE_MARKETPLACE_V1_SELLER_FIRST` defaults off until smoke green; 1-task toggle to ship |

## 13. Acceptance criteria (sign-off checklist)

- [ ] Migration 024 applied; backfill produced 1 seller per existing agent wallet
- [ ] `/v3/marketplace/seller/me` returns the auth'd seller profile after first connect
- [ ] Wizard at `/seller/onboard` shows 5 steps; Step 4 repeats indefinitely
- [ ] A seller can spawn 3 agents in one session (manual test)
- [ ] `/seller/dashboard` shows rolled-up earnings + per-agent table
- [ ] KYA proof attaches at seller level; agents inherit the tier
- [ ] All existing smoke scripts still pass
- [ ] `smoke-seller-multi-agent-flow.ts` passes
- [ ] PROJECT_CONTEXT.md updated to reflect new tables + routes + services

## 14. References

- **Yesterday's PRD-07** (seller onboarding wizard, OpenAPI import, manifest YAML schema): `../2026-06-08-agentcash-blockrun-openx-marketplace/07-prd-seller-onboarding.md`
- **Yesterday's PRD-09** (registry foundation, verification tiers): `../2026-06-08-agentcash-blockrun-openx-marketplace/09-prd-agent-registry-profiles.md`
- **AgentCash provider 3-step flow**: `03-agentcash-onboarding-deep-dive.md` §2
- **BlockRun seller path** (TG-only): `04-blockrun-onboarding-deep-dive.md` §2
- **agnt8x MANAGE control plane** (UX inspiration for `/seller/dashboard`): `02-market-intel-update.md` §3
- **Source schema baseline**: `/Users/phamdat/privacy/fhe-ai-context/packages/shared/migrations/023_marketplace_seller_fields.sql`
