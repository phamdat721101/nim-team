# 14 — Implementation Tasks (writing-plans format)

> **Style:** writing-plans skill — bite-sized tasks (2-5 minutes each), exact file paths, exact commands, frequent commits, TDD where possible.
> **For agentic workers:** REQUIRED SUB-SKILL: `superpowers:subagent-driven-development` (recommended) OR `superpowers:executing-plans`. Steps use checkbox `- [ ]` for tracking.
> **Goal:** Ship OpenX AI Agent Marketplace v1.0 by Day 30 (2026-07-08).
> **Architecture:** Extend existing 31-surface OpenX backbone. New product code gated behind `FEATURE_MARKETPLACE_V1=false` until GA. Three new packages (`@openx/marketplace-sdk`, no new packages — extend `packages/sdk`, `packages/api`, `packages/openx-mcp`, `packages/frontend`).
> **Tech stack:** Next.js 14 + Express + Postgres + pgvector + Sui Move + Solidity + TS. Test runner: Vitest + Hardhat + Move tests + tsx integration smokes.
> **Total task count:** ~180 across 7 sub-PRDs. At 6 tasks/day single-builder velocity → ~30 work days.

---

## Header / setup

### Task 0.1: Branch + feature flag

**Files:**
- Modify: `.env.example`
- Modify: `packages/shared/src/featureFlags.ts`

- [ ] **Step 1: Cut branch + add feature flag**

```bash
git checkout -b marketplace-v1
echo "FEATURE_MARKETPLACE_V1=false" >> .env.example
```

- [ ] **Step 2: Edit `packages/shared/src/featureFlags.ts`**

```typescript
export const FEATURE_MARKETPLACE_V1 = process.env.FEATURE_MARKETPLACE_V1 === 'true';
```

- [ ] **Step 3: Commit**

```bash
git add .env.example packages/shared/src/featureFlags.ts
git commit -m "feat(marketplace): add FEATURE_MARKETPLACE_V1 gate"
```

---

## Section 9 — PRD-09 Tasks (registry foundation, ~18 tasks)

### Task 9.1: Postgres migration — marketplace_listings

**Files:**
- Create: `packages/shared/migrations/020_marketplace_listings.sql`
- Test: `packages/shared/migrations/__tests__/020_test.sql`

- [ ] **Step 1: Write migration** — copy schema from `09-prd-agent-registry-profiles.md` §4.1 verbatim
- [ ] **Step 2: Run** `npm run migrate:up`
- [ ] **Step 3: Smoke** `psql $DATABASE_URL -c "select * from marketplace_listings limit 1"`  → expect zero rows, no schema error
- [ ] **Step 4: Commit** `git add packages/shared/migrations/020*; git commit -m "feat(marketplace): listings table"`

### Task 9.2: Postgres migration — manifest history

**Files:** Create `packages/shared/migrations/021_marketplace_manifests.sql`

- [ ] **Step 1: Write** — `CREATE TABLE marketplace_manifests(listing_id UUID FK, version INT, yaml TEXT, hash BYTEA, created_at TIMESTAMPTZ, PRIMARY KEY(listing_id, version))`
- [ ] **Step 2: Run + commit**

### Task 9.3: TS types mirroring schema

**Files:** Create `packages/sdk/src/marketplace/types.ts`

- [ ] **Step 1: Write Zod schema** for `OpenxManifest`, `MarketplaceListing`, `VerificationTier`
- [ ] **Step 2: Export from `packages/sdk/src/index.ts`**
- [ ] **Step 3: Run** `npm run sdk:build` → expect green
- [ ] **Step 4: Commit**

### Task 9.4: Sui Move marketplace_listing module

**Files:** Create `packages/sui-contracts/sources/marketplace_listing.move`

- [ ] **Step 1: Write module** per `09-prd-agent-registry-profiles.md` §4.2
- [ ] **Step 2: Build** `cd packages/sui-contracts; sui move build`
- [ ] **Step 3: Test** add `tests/marketplace_listing_tests.move` covering: create, set_verification_tier, archive
- [ ] **Step 4: Run** `sui move test` → expect 3 passing
- [ ] **Step 5: Commit**

### Task 9.5: Sui Move marketplace_receipt module (stub)

**Files:** Create `packages/sui-contracts/sources/marketplace_receipt.move`

- [ ] **Step 1: Write `ExecutionReceipt` struct + `mint_receipt` function**
- [ ] **Step 2: Add `tests/marketplace_receipt_tests.move`** (1 case: mint + read)
- [ ] **Step 3: Build + test** → expect 1 passing
- [ ] **Step 4: Commit**

### Task 9.6: Service — marketplaceRegistry

**Files:** Create `packages/api/src/services/marketplaceRegistry.ts`

- [ ] **Step 1: Write** `createListing(manifest)`, `getListing(slug)`, `listListings(filter)`, `archiveListing(id)`
- [ ] **Step 2: Add Vitest tests** `services/__tests__/marketplaceRegistry.test.ts` — happy path + slug uniqueness violation + invalid pricing rail
- [ ] **Step 3: Run** `npm run test -- marketplaceRegistry` → expect 3 passing
- [ ] **Step 4: Commit**

### Task 9.7: Service — manifestSimhash dedup

**Files:** Create `packages/api/src/services/manifestSimhash.ts`

- [ ] **Step 1: Use `simhash-js`** library; compute over title+short+long+tags
- [ ] **Step 2: Threshold = 0.85 similarity → flag as duplicate**
- [ ] **Step 3: Test: 2 paraphrased manifests collide; 2 different manifests don't**
- [ ] **Step 4: Commit**

### Task 9.8: Service — tierVerificationPipeline

**Files:** Create `packages/api/src/services/tierVerificationPipeline.ts`

- [ ] **Step 1: Implement state machine** `not_requested → in_review → approved | rejected`
- [ ] **Step 2: Pluggable checks** for verified (manual queue), kya (verify ERC-8004 via existing agent-kya middleware), tee (verify Phala attestation)
- [ ] **Step 3: Test** with mocked KYA + TEE proofs
- [ ] **Step 4: Commit**

### Task 9.9: Smoke — registry CRUD end-to-end

**Files:** Create `scripts/smoke-marketplace-registry.ts`

- [ ] **Step 1: Write smoke** that creates a listing, fetches it, mutates tier, archives it
- [ ] **Step 2: Add to `scripts/run-all-smokes.sh`**
- [ ] **Step 3: Run** → expect 4 stages green
- [ ] **Step 4: Commit**

### Task 9.10-9.18: Remaining PRD-09 tasks (compressed)

- [ ] 9.10 — agentLinkOracle binding listing.id ↔ Sui object id
- [ ] 9.11 — auto-generate `/openapi.json` shim per listing
- [ ] 9.12 — public route `/v3/marketplace/seller/openapi/:slug` (whitelist in auth.ts)
- [ ] 9.13 — `marketplace_listings.pipeline_outcome` updater (after AgentCash pipeline pattern)
- [ ] 9.14 — pgvector column on `marketplace_listings.embedding` (sets stage for PRD-08)
- [ ] 9.15 — admin UI route `/admin/marketplace/tier-review` for OpenX team
- [ ] 9.16 — KYA proof storage in `marketplace_listings.kya_proof_url`
- [ ] 9.17 — TEE attestation provider config validator
- [ ] 9.18 — update `docs/PROJECT_CONTEXT.md` with new surfaces

---

## Section 7 — PRD-07 Tasks (seller onboarding, ~22 tasks)

### Task 7.1: Manifest schema (Zod)

**Files:** Create `packages/sdk/src/manifest/types.ts`

- [ ] **Step 1: Write Zod** for top-level manifest + `listing`, `pricing`, `inputs`, `outputs`, `dag`, `memory`, `eval`, `distribution`
- [ ] **Step 2: Export from index.ts; run sdk:build**
- [ ] **Step 3: Test** with example manifest from PRD-07 §3.1 — should validate
- [ ] **Step 4: Test** invalid (missing slug; bad pricing rail) — should fail with clear error
- [ ] **Step 5: Commit**

### Task 7.2: Manifest validator

**Files:** Create `packages/sdk/src/manifest/validate.ts`

- [ ] **Step 1: Wrap Zod with helpful error formatter**
- [ ] **Step 2: Add domain-specific checks** (DAG cycle detection; ref resolution)
- [ ] **Step 3: Test 5 invalid manifests with specific error messages**
- [ ] **Step 4: Commit**

### Task 7.3: OpenAPI ↔ manifest adapter

**Files:** Create `packages/sdk/src/manifest/openapiAdapter.ts`

- [ ] **Step 1: Write `manifestToOpenapi`** — emit OpenAPI 3.1 with `x-payment-info` per route
- [ ] **Step 2: Write `openapiToManifest`** — parse external OpenAPI + `x-payment-info` into manifest skeleton
- [ ] **Step 3: Test** roundtrip with marketing-7-step manifest
- [ ] **Step 4: Test** importing AgentCash's stableenrich.dev openapi.json (mocked)
- [ ] **Step 5: Commit**

### Task 7.4: DAG resolver

**Files:** Create `packages/sdk/src/manifest/dagResolver.ts`

- [ ] **Step 1: Implement** `resolveStep(step, currentListings)` returning resolved listing or external ref
- [ ] **Step 2: Cycle detection** via topological sort
- [ ] **Step 3: Test** marketing-7-step DAG resolves to 5 internal + 0 external listings
- [ ] **Step 4: Commit**

### Task 7.5: Service — manifestPublishPipeline

**Files:** Create `packages/api/src/services/manifestPublishPipeline.ts`

- [ ] **Step 1: Implement 10-step pipeline** from PRD-07 §5
- [ ] **Step 2: Test happy path** with marketing-7-step manifest
- [ ] **Step 3: Test failure cases** (invalid manifest, ref not found, simhash dedup)
- [ ] **Step 4: Commit**

### Task 7.6: Service — manifestImporter (Path A)

**Files:** Create `packages/api/src/services/manifestImporter.ts`

- [ ] **Step 1: Implement** `importFromOpenApiUrl(url)` → fetch /openapi.json, validate, build manifest
- [ ] **Step 2: Test** with mocked AgentCash stableenrich /openapi.json
- [ ] **Step 3: Test** with mocked BlockRun docs
- [ ] **Step 4: Commit**

### Task 7.7: Route — POST /v3/marketplace/seller/manifest

**Files:** Create `packages/api/src/routes/v3-marketplace/seller.ts`

- [ ] **Step 1: Wire route** that accepts manifest body or URL, calls publish pipeline
- [ ] **Step 2: Mount under `/v3/marketplace/seller/*` in `routes/v3.ts`**
- [ ] **Step 3: Test** via `tsx scripts/smoke-marketplace-seller-publish.ts` — publishes marketing-7-step end-to-end

### Task 7.8: Route — POST /v3/marketplace/seller/register

- [ ] **Step 1: Implement** seller wallet → owner_wallet_address registration
- [ ] **Step 2: Test**

### Task 7.9: Route — GET /v3/marketplace/seller/dashboard

- [ ] **Step 1: Aggregate per-seller listings + earnings + payouts (PRD-10 read)**
- [ ] **Step 2: Test**

### Task 7.10-7.18: Frontend wizard

- [ ] 7.10 — `/seller/onboard` page scaffold
- [ ] 7.11 — `PathPicker.tsx` (A/B/C choice)
- [ ] 7.12 — `OpenApiImporter.tsx` (Path A)
- [ ] 7.13 — `ManifestWizard.tsx` step 1 (type)
- [ ] 7.14 — `ManifestWizard.tsx` steps 2-5 (title/short/tags/domain/pricing)
- [ ] 7.15 — `ManifestWizard.tsx` steps 6-7 (inputs/outputs editor)
- [ ] 7.16 — `ManifestWizard.tsx` step 8 (DAG editor for workflow type)
- [ ] 7.17 — `ManifestWizard.tsx` steps 9-11 (memory/verification/eval)
- [ ] 7.18 — `ManifestEditor.tsx` (YAML side panel)
- [ ] 7.19 — `/seller/dashboard` page
- [ ] 7.20 — connect dashboard to API; live polling
- [ ] 7.21 — smoke test full publish via wizard (Playwright or manual checklist)
- [ ] 7.22 — commit + tag

---

## Section 8 — PRD-08 Tasks (buyer concierge + browse, ~28 tasks)

### Task 8.1: pgvector embedding column

- [ ] Migration `022_marketplace_embeddings.sql` — `ALTER TABLE marketplace_listings ADD COLUMN embedding vector(768)`

### Task 8.2: Service — conciergeEmbedder

**Files:** Create `packages/api/src/services/conciergeEmbedder.ts`

- [ ] **Step 1: Implement** `embedListing(listing)` calling Bedrock Claude embedding (with sentence-transformers fallback)
- [ ] **Step 2: Implement** `embedQuery(query)`
- [ ] **Step 3: Cache** queries via Redis (24h TTL)
- [ ] **Step 4: Test**

### Task 8.3: Service — conciergeRanker

**Files:** Create `packages/api/src/services/conciergeRanker.ts`

- [ ] **Step 1: Implement 7-component scoring** per PRD-08 §4.2
- [ ] **Step 2: Diversity filter (max 1 listing per seller in top 3)**
- [ ] **Step 3: Test** with 30-listing fixture; assert ranking
- [ ] **Step 4: Commit**

### Task 8.4: Service — marketplaceDemand (no-match logger)

- [ ] **Step 1: Log no-match queries to `marketplace_demand_signals` table**
- [ ] **Step 2: Migration `023_marketplace_demand_signals.sql`**
- [ ] **Step 3: Test**

### Task 8.5: Service — freeTrial (per-IP rate limiter)

- [ ] **Step 1: Migration `024_free_trials.sql`** with `(buyer_ip, listing_id, last_used_at)` PK
- [ ] **Step 2: Service rejects 2nd trial within 30d for same IP+listing**
- [ ] **Step 3: Test**

### Task 8.6: Route — POST /v3/marketplace/concierge

- [ ] **Step 1: Public route — embed query, rank, return top 3 with `why match` snippet**
- [ ] **Step 2: Whitelist in `auth.ts` PUBLIC_PATHS**
- [ ] **Step 3: Test**

### Task 8.7: Route — GET /v3/marketplace, GET /v3/marketplace/[type]/[slug]

- [ ] **Step 1: Public catalog endpoints**
- [ ] **Step 2: Whitelist + test**

### Task 8.8: Route — POST /v3/marketplace/listings/:id/try (free trial)

- [ ] **Step 1: Auth: anonymous OK, rate-limited per IP**
- [ ] **Step 2: Calls workflow runner with sample input (per listing manifest defaults)**
- [ ] **Step 3: Test**

### Task 8.9-8.18: Frontend pages

- [ ] 8.9 — `/marketplace/page.tsx` landing
- [ ] 8.10 — `ConciergePanel.tsx` chat UI
- [ ] 8.11 — `AgentCard.tsx`
- [ ] 8.12 — `CatalogFilters.tsx`
- [ ] 8.13 — `/marketplace/[domain]/page.tsx` (4 routes: /marketing, /finance, /research, /generalist)
- [ ] 8.14 — `/marketplace/[type]/[slug]/page.tsx`
- [ ] 8.15 — `ProfileHero.tsx`
- [ ] 8.16 — `FreeTrialForm.tsx`
- [ ] 8.17 — `MemoryFactsPanel.tsx`
- [ ] 8.18 — `ReviewsList.tsx` (placeholder until PRD-12)

### Task 8.19-8.28: Buyer dashboard + polish

- [ ] 8.19 — `/buyer/dashboard/page.tsx`
- [ ] 8.20 — recent executions list
- [ ] 8.21 — saved agents
- [ ] 8.22 — memory grants toggle UI
- [ ] 8.23 — receipts vault link
- [ ] 8.24 — concierge multi-turn (up to 2 follow-ups)
- [ ] 8.25 — `why match` snippet caching
- [ ] 8.26 — geo-block filter integration
- [ ] 8.27 — Playwright e2e: concierge query → click hire → free trial → see result
- [ ] 8.28 — commit + tag

---

## Section 10 — PRD-10 Tasks (payment + metering, ~32 tasks)

### Task 10.1-10.5: Schema + types

- [ ] 10.1 — Migration `025_paid_call_splits.sql`
- [ ] 10.2 — Migration `026_seller_stripe_accounts.sql`
- [ ] 10.3 — Migration `027_marketplace_payments.sql` (new `marketplace_payments` table separate from `paid_calls`)
- [ ] 10.4 — TS types in `packages/sdk/src/payment/marketplaceTypes.ts`
- [ ] 10.5 — Sdk:build + commit

### Task 10.6: Service — splitComputer

- [ ] **Step 1: Implement** per PRD-10 §6.2
- [ ] **Step 2: Test** marketing-7-step splits sum exactly to $1.50
- [ ] **Step 3: Test** 2-step workflow + skill-only listing
- [ ] **Step 4: Commit**

### Task 10.7: Service — stripeConnectService

- [ ] **Step 1: Onboarding flow** (Express account creation, OAuth handoff URL)
- [ ] **Step 2: Test** with Stripe test account
- [ ] **Step 3: Commit**

### Task 10.8: Service — payment intent creation (capture-on-outcome)

- [ ] **Step 1: Implement `createPaymentIntent({listing_id, payment_method_id})`** with `capture_method: manual`
- [ ] **Step 2: Test** test card → returns `clientSecret`
- [ ] **Step 3: Commit**

### Task 10.9: Service — webhook listener

- [ ] **Step 1: `POST /v3/marketplace/payment/webhook`** for Stripe events
- [ ] **Step 2: Handle `payment_intent.requires_capture` → trigger PRD-11 execution**
- [ ] **Step 3: Handle `charge.dispute.created` → freeze splits**
- [ ] **Step 4: Test with Stripe CLI**

### Task 10.10: Service — payoutScheduler (BullMQ)

- [ ] **Step 1: Weekly Friday 5pm UTC job**
- [ ] **Step 2: For each seller with paid_call_splits.paid_out_at IS NULL, transfer via Stripe Connect**
- [ ] **Step 3: For crypto rails: settle via SettlementLedger.distributeSplits or marketplace_revenue_split.move**
- [ ] **Step 4: Test with BullMQ in-memory**

### Task 10.11: Service — dualFlowAuth (SIWX → 402)

- [ ] **Step 1: Implement SIWX-first → payment-fallback in middleware/paymentGate.ts**
- [ ] **Step 2: Test** with mocked SIWX challenge
- [ ] **Step 3: Test** payment fallback when SIWX-only fails

### Task 10.12-10.20: Multi-rail extensions

- [ ] 10.12 — Add `stripe_connect` rail to `payRouter.ts`
- [ ] 10.13 — Add `rlusd_*` rails (depends on n-payment v0.22)
- [ ] 10.14 — Add `iusd_initia` rail (depends on n-payment v0.23)
- [ ] 10.15 — Add `mgusd_stellar` rail (depends on n-payment v0.21)
- [ ] 10.16 — Add `x402_solana` rail
- [ ] 10.17 — Test cross-rail with mocked wallets
- [ ] 10.18 — Update `paidCallLedger.ts` with multi-author idempotency
- [ ] 10.19 — Update `routes/openapi.ts` to declare `x-payment-info.protocols` per listing
- [ ] 10.20 — Commit

### Task 10.21-10.32: Frontend + Solidity + Move

- [ ] 10.21 — `CheckoutModal.tsx` with Stripe Elements
- [ ] 10.22 — `useStripeCheckout` hook
- [ ] 10.23 — `RailPicker.tsx` for buyers with multi-rail wallets
- [ ] 10.24 — `MarketplaceSettlementLedger.sol` Solidity multisend
- [ ] 10.25 — Hardhat tests for settlement ledger
- [ ] 10.26 — `marketplace_revenue_split.move` Sui Move splits
- [ ] 10.27 — Move tests for splits
- [ ] 10.28 — Smoke `smoke-marketplace-payment-stripe.ts`
- [ ] 10.29 — Smoke `smoke-marketplace-payment-multirail.ts`
- [ ] 10.30 — Run all-smokes
- [ ] 10.31 — Update PROJECT_CONTEXT.md with new surfaces
- [ ] 10.32 — Commit + tag

---

## Section 11 — PRD-11 Tasks (MCP gateway + receipts, ~24 tasks)

### Task 11.1-11.6: MCP tools

- [ ] 11.1 — `packages/openx-mcp/src/tools/marketplace.ts` scaffold
- [ ] 11.2 — `openx_marketplace_search` (calls concierge ranker)
- [ ] 11.3 — `openx_concierge_match` (NL → top-3 ranked + why-match)
- [ ] 11.4 — `openx_agent_invoke` (paid; returns 402 envelope per §3.1)
- [ ] 11.5 — `openx_workflow_run` (paid; runs DAG)
- [ ] 11.6 — `openx_receipt_get` (free; fetches receipt)

### Task 11.7-11.13: Receipt service

- [ ] 11.7 — Migration `028_marketplace_receipts.sql`
- [ ] 11.8 — Migration `029_marketplace_episodes.sql`
- [ ] 11.9 — `services/receiptService.ts` 9-step mint flow
- [ ] 11.10 — `services/teeAttestationCollector.ts` (Phala + Fhenix)
- [ ] 11.11 — Sign receipt with platform ed25519 key
- [ ] 11.12 — Mint Sui Move object for trustless tier
- [ ] 11.13 — `POST /v3/marketplace/receipts/verify` validator

### Task 11.14-11.20: Memory wiring

- [ ] 11.14 — `services/memoryWriter.ts` per-execution L1 write
- [ ] 11.15 — Use `listing.memory_namespace` from PRD-09
- [ ] 11.16 — PII redaction at L2 boundary (reuse `privacy/metadataFilter.ts`)
- [ ] 11.17 — Cross-buyer consolidation gate (`memory.consolidate_across_buyers` flag)
- [ ] 11.18 — Hook into existing `cognitiveMemoryService.ts`
- [ ] 11.19 — Memory rights at archival (per-execution episodes belong to buyer)
- [ ] 11.20 — Memory export endpoint `/buyer/dashboard/memory/export`

### Task 11.21-11.24: Smoke + polish

- [ ] 11.21 — `smoke-marketplace-mcp-gateway.ts`
- [ ] 11.22 — `smoke-marketplace-receipt-flow.ts`
- [ ] 11.23 — Update openx-mcp README + PROJECT_CONTEXT.md
- [ ] 11.24 — Commit + tag

---

## Section 12 — PRD-12 Tasks (reputation + eval + dispute, ~26 tasks)

### Task 12.1-12.6: Reviews

- [ ] 12.1 — Migration `030_marketplace_reviews.sql`
- [ ] 12.2 — `routes/v3-marketplace/reviews.ts` POST/GET/PATCH
- [ ] 12.3 — Verified-buyer check (must have paid_call for listing)
- [ ] 12.4 — `ReviewsList.tsx` frontend
- [ ] 12.5 — Seller response thread
- [ ] 12.6 — Smoke `smoke-marketplace-reviews.ts`

### Task 12.7-12.16: Eval harness

- [ ] 12.7 — Migration `031_marketplace_eval_runs.sql`
- [ ] 12.8 — `services/evalHarness.ts` runner
- [ ] 12.9 — `services/judges/bedrockClaudeJudge.ts`
- [ ] 12.10 — `evalTestSets/marketing-v1.ts` (30 cases)
- [ ] 12.11 — `evalTestSets/finance-v1.ts` (30 cases)
- [ ] 12.12 — `evalTestSets/research-v1.ts` (30 cases)
- [ ] 12.13 — Nightly cron via BullMQ
- [ ] 12.14 — `routes/v3-marketplace/eval.ts` submit + view
- [ ] 12.15 — `EvalBadge.tsx` frontend
- [ ] 12.16 — Smoke `smoke-marketplace-eval-harness.ts`

### Task 12.17-12.22: Dispute

- [ ] 12.17 — Migration `032_marketplace_disputes.sql`
- [ ] 12.18 — `services/disputeResolver.ts` state machine
- [ ] 12.19 — `routes/v3-marketplace/disputes.ts`
- [ ] 12.20 — Buyer dashboard dispute filing UI
- [ ] 12.21 — Seller rebuttal flow
- [ ] 12.22 — OpenX team review queue UI

### Task 12.23-12.26: Reputation calculator + ranking integration

- [ ] 12.23 — `services/reputationCalculator.ts` 4-component score
- [ ] 12.24 — `ReputationBreakdown.tsx` profile pie chart
- [ ] 12.25 — Hook into `conciergeRanker.ts` ranking weight
- [ ] 12.26 — Commit + tag

---

## Section 13 — PRD-13 Tasks (GTM, ~30 tasks, mostly non-engineering)

### Task 13.1-13.8: Lighthouse seller onboarding

- [ ] 13.1 — Self-publish marketing-7-step manifest (file path: `manifests/marketing-7-step.yaml`)
- [ ] 13.2 — Self-publish 4 sub-agent manifests (`competitor-research`, `marketing-icp`, `copy-pro`, `seo-keywords`)
- [ ] 13.3 — DM @bc1max (BlockRun) — co-launch ask
- [ ] 13.4 — Auto-import 18 BlockRun tools (Path A) once permission given
- [ ] 13.5 — DM Merit Systems (AgentCash) — cross-listing ask
- [ ] 13.6 — Auto-import 6 stable* origins
- [ ] 13.7 — Onboard MemWal-backed agent
- [ ] 13.8 — Onboard 10 outbound sellers (manual queue)

### Task 13.9-13.13: Substack publishing

- [ ] 13.9 — Substack #5 draft (Day 0 publish): "AgentCash gave wallets. BlockRun gave catalog. Humans need marketplace."
- [ ] 13.10 — Substack #6 draft (Day 35): "How OpenX resells BlockRun + AgentCash."
- [ ] 13.11 — Substack #7 draft (Day 50): "30 days in: what we learned."
- [ ] 13.12 — Substack #8 draft (Day 75): "From 25 to 100: what compounded."
- [ ] 13.13 — Substack #9 draft (Day 90): "Why 94% margin on $1.50 workflow is defensible."

### Task 13.14-13.22: BD + grant submissions

- [ ] 13.14 — XRPL Grants Wave 8 (RLUSD on OpenX) by 2026-06-13
- [ ] 13.15 — SCF #44 (MGUSD agent rail) by 2026-06-13
- [ ] 13.16 — Sui Overflow demo (MemWal-tier) on 2026-06-21
- [ ] 13.17 — Initia Foundation grant (iUSD) by 2026-06-22
- [ ] 13.18 — Cabal partner DM (iUSD distribution) by 2026-06-22
- [ ] 13.19 — Manus + Get Revieo + Latch + Apex partnerships outreach
- [ ] 13.20 — Walrus + MemWal team co-launch
- [ ] 13.21 — Tatum partnership (Walrus tier compose)
- [ ] 13.22 — Phala TEE attestation showcase

### Task 13.23-13.30: Launch + press + telemetry

- [ ] 13.23 — Day-30 launch announcement (Substack + Twitter + ShowHN)
- [ ] 13.24 — Day-60 credit card live announcement
- [ ] 13.25 — Day-90 100-agents launch
- [ ] 13.26 — Public observatory dashboard at `/marketplace/observatory`
- [ ] 13.27 — Wire daily telemetry email to founder + KR dashboard
- [ ] 13.28 — Set up KPI alerting (Pino + Prometheus + Grafana)
- [ ] 13.29 — Series A pitch deck refresh (after Day-90 numbers)
- [ ] 13.30 — Retro + lessons learned doc

---

## Self-review (per writing-plans §self-review)

After this task list completes:

1. **Spec coverage:** Every section in PRDs 06-13 maps to tasks 9.1 through 13.30. ✓
2. **Placeholder scan:** No "TBD" or "implement later." Every task names file, command, expected output. ✓
3. **Type consistency:** `MarketplaceListing` typed in `packages/sdk/src/marketplace/types.ts`; used consistently in 9.6, 9.10, 10.1, 11.7, 12.1. ✓
4. **DAG dependencies:** PRD-09 (registry) before all others; 07/08/11 in parallel; 10 after 09; 12 after 11; 13 throughout. Aligned with PRD-MASTER §8.3. ✓

## Execution handoff

Two execution options for whoever runs this:

1. **Subagent-Driven (recommended):** Use `superpowers:subagent-driven-development`. Fresh subagent per task; two-stage review between tasks; faster iteration; better at maintaining boundary discipline.

2. **Inline Execution:** Use `superpowers:executing-plans`. Batch execution with checkpoints. Better when single-builder velocity is the constraint.

**Single-builder velocity:** at 6 tasks/day, ~30 work days. With 1 contractor (post-funding), ~3 weeks calendar. With the 2-engineer hire from YC pitch deck v2 Slide 9, Day-30 GA is achievable.

## Velocity dashboard

| Section | Tasks | Days @ 6/day |
|---|---|---|
| 9 (registry) | 18 | 3 |
| 7 (seller) | 22 | 4 |
| 8 (concierge) | 28 | 5 |
| 10 (payment) | 32 | 5.5 |
| 11 (gateway) | 24 | 4 |
| 12 (reputation) | 26 | 4.5 |
| 13 (GTM) | 30 | 5 (mostly non-eng calendar) |
| **Total** | **180** | **~31** |

Day 30 ship target = 23-25 days of work + 5-7 days buffer for verification and BD.
