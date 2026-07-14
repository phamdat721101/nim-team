# 10 — Implementation plan (writing-plans bite-sized)

> **Skill applied:** `/Users/phamdat/.kiro/skills/writing-plans/SKILL.md` — every task is 2-5 minutes of single-builder work, has an explicit file path, an explicit acceptance criterion, and is reversible by `git revert HEAD`.
> **Sequencing rule:** PRD-14 first (foundation: seller table + FK), then PRD-16 in parallel (privacy router + types), PRD-15 last (workflow listing builds on both).
> **Velocity assumption:** 6 tasks/day single-builder; ~60 tasks total → 10 days.
> **Buffer:** Day-30 GA target leaves 5-7 days of buffer after this plan completes.
> **Feature flag:** `FEATURE_MARKETPLACE_V1_SELLER_FIRST` (off by default until smoke green).

This file lists every bite-sized task across the three new sub-PRDs. Each task carries: number, owner, file path(s), action, expected output, acceptance check.

---

## Section 1 — PRD-14 (seller↔agent identity split)

### 1.1 Schema + backfill (3 tasks)

**Task 14-01 — Migration 024 SQL file**
- File: `packages/shared/migrations/024_sellers_and_agent_fk.sql`
- Action: write the `CREATE TABLE sellers` + `ALTER TABLE agents ADD seller_id` per PRD-14 §3.1-3.2
- Acceptance: `npm run migrate:up` applies clean against local Postgres

**Task 14-02 — Backfill script**
- File: `scripts/backfill-sellers.ts`
- Action: SELECT DISTINCT `wallet_address` FROM `agents`, INSERT into `sellers`, then UPDATE `agents.seller_id`
- Acceptance: row count of `sellers` = distinct count of pre-existing `agents.wallet_address`; `SELECT count(*) FROM agents WHERE seller_id IS NULL` = 0

**Task 14-03 — Update PROJECT_CONTEXT.md migration table**
- File: `/Users/phamdat/privacy/fhe-ai-context/docs/PROJECT_CONTEXT.md`
- Action: add migration 024 row to the migrations section
- Acceptance: row appears

### 1.2 Service layer (4 tasks)

**Task 14-04 — sellerService.ts skeleton**
- File: `packages/api/src/services/sellerService.ts` (new)
- Action: define interfaces + `findOrCreateSeller`, `getSellerById`, `getSellerByWallet`, `updateSeller`
- Acceptance: tsc clean; basic CRUD smoke

**Task 14-05 — sellerService aggregate methods**
- Same file
- Action: add `aggregateEarnings`, `aggregateReputation`, `archiveSeller`
- Acceptance: aggregate query joins `paid_calls` correctly via `agents.seller_id`

**Task 14-06 — KYA proof attach**
- Same file
- Action: `attachKyaProof` calls `kyaClient.verify`; persists `kya_proof_id` + `kya_min_reputation`
- Acceptance: verify against MockKyaClient passes

**Task 14-07 — Wire sellerService into sellerPublishService**
- File: `packages/api/src/services/sellerPublishService.ts`
- Action: call `sellerService.findOrCreateSeller` before INSERT into `agents`; inject `seller_id`
- Acceptance: existing `smoke-marketplace-seller-flow.ts` still passes

### 1.3 Routes (2 tasks)

**Task 14-08 — New routes file mounted**
- File: `packages/api/src/routes/v3-marketplace-seller.ts` (new)
- Action: implement 9 routes per PRD-14 §6
- Acceptance: `curl -H 'x-wallet-address: 0xabc...' /v3/marketplace/seller/me` returns 200

**Task 14-09 — Mount in server.ts**
- File: `packages/api/src/server.ts`
- Action: `app.use('/v3/marketplace/seller', auth, agentKya, v3MarketplaceSellerRouter)`
- Acceptance: server boots; route reachable

### 1.4 Frontend (5 tasks)

**Task 14-10 — Wizard step 2 (seller profile form)**
- File: `packages/frontend/src/app/seller/onboard/page.tsx`
- Action: add Step 2 component with display_name + identity_proof + bio + contact_email + support_url
- Acceptance: form submit calls `/v3/marketplace/seller` POST

**Task 14-11 — Sub-step picker (Step 4)**
- File: `packages/frontend/src/app/seller/onboard/components/SubStepPicker.tsx` (new)
- Action: 3-radio card picker (API / Workflow / Skill); each routes to existing wizard flow or new workflow composer (Task 15-09)
- Acceptance: picker renders; routes correctly

**Task 14-12 — Spawn-another-agent shortcut**
- File: same wizard
- Action: after Step 5 success card, "Spawn another agent" CTA returns to Step 4 with seller profile + privacy posture pre-filled
- Acceptance: 2 agents publishable in one wizard session

**Task 14-13 — `/seller/dashboard` page**
- File: `packages/frontend/src/app/seller/dashboard/page.tsx`
- Action: per PRD-14 §7 layout — header + earnings tile + per-agent table + reputation summary + quick actions + audit trail
- Acceptance: dashboard loads with seed data

**Task 14-14 — Earnings tile + per-agent table components**
- File: `packages/frontend/src/app/seller/dashboard/components/EarningsTile.tsx` + `AgentTable.tsx` (new)
- Action: split components for reusability
- Acceptance: components render; CSV export button works

### 1.5 Smoke + acceptance (2 tasks)

**Task 14-15 — smoke-seller-multi-agent-flow**
- File: `scripts/smoke-seller-multi-agent-flow.ts` (new)
- Action: publish 2 agents under one seller; assert `seller_id` matches; assert dashboard returns rolled-up data
- Acceptance: `npm run smoke:seller-multi-agent-flow` exits 0

**Task 14-16 — Run-all-smokes update**
- File: `scripts/run-all-smokes.sh`
- Action: add new smoke to suite
- Acceptance: full smoke suite passes locally

### 1.6 Docs (2 tasks)

**Task 14-17 — Update PROJECT_CONTEXT.md**
- File: `docs/PROJECT_CONTEXT.md`
- Action: add `sellers` table + new routes + `sellerService.ts` to lifecycle table
- Acceptance: file updated

**Task 14-18 — Amend yesterday's master PRD §10**
- File: `../2026-06-08-agentcash-blockrun-openx-marketplace/06-prd-master-marketplace.md` (edit-in-place)
- Action: add §10 cross-reference pointing at PRD-14/15/16
- Acceptance: cross-reference present

**PRD-14 subtotal: 18 tasks · ~10 hours.**

---

## Section 2 — PRD-15 (workflow listing as first-class peer)

### 2.1 Schema (2 tasks)

**Task 15-01 — Migration 025**
- File: `packages/shared/migrations/025_agent_kind_and_workflow_ref.sql`
- Action: ALTER `agents` to add `kind` + `workflow_ref` columns
- Acceptance: migrate clean

**Task 15-02 — Backfill kind on existing rows**
- File: `scripts/backfill-agent-kind.ts`
- Action: UPDATE rows: `kind='brain'` if `brain_id` not null, else `kind='api'`
- Acceptance: 0 rows with default 'api' that should be 'brain'

### 2.2 Service + routes (3 tasks)

**Task 15-03 — Extend sellerPublishService for kind=workflow**
- File: `packages/api/src/services/sellerPublishService.ts`
- Action: when manifest.listing.type=workflow, also INSERT into `cognitive_workflows`; set `agents.kind='workflow'`, `agents.workflow_ref=<workflow_key>`
- Acceptance: publish-workflow path round-trips

**Task 15-04 — New routes file**
- File: `packages/api/src/routes/v3-marketplace-workflows.ts` (new)
- Action: 5 routes per PRD-15 §6
- Acceptance: `curl /v3/marketplace/workflows` returns array

**Task 15-05 — Extend discoveryService**
- File: `packages/api/src/services/discoveryService.ts`
- Action: extend corpus to include workflow rows (joined to `cognitive_workflows`); add `?type=workflow|api|skill` filter; add per-step JTBD to ranking signal
- Acceptance: existing concierge tests still pass; workflows appear in concierge

### 2.3 Frontend page + DAG viz (4 tasks)

**Task 15-06 — `/marketplace/workflow/[slug]` page skeleton**
- File: `packages/frontend/src/app/marketplace/workflow/[slug]/page.tsx` (new)
- Action: layout per PRD-15 §5.1
- Acceptance: page renders with seed workflow

**Task 15-07 — DAG visualization component**
- File: `packages/frontend/src/components/WorkflowDagViz.tsx` (new)
- Action: horizontal flow chart of steps; click → step detail panel
- Acceptance: marketing-7-step renders 7 nodes left-to-right

**Task 15-08 — Step detail panel**
- File: `packages/frontend/src/components/WorkflowStepPanel.tsx` (new)
- Action: per PRD-15 §5.2
- Acceptance: panel shows step type / tool ref / price / TEE attestation badge

**Task 15-09 — Tri-tab on /marketplace**
- File: `packages/frontend/src/app/marketplace/page.tsx`
- Action: tabs Agents / Workflows / Skills above the listing grid; querystring drives default
- Acceptance: tabs filter listings

### 2.4 Wizard composer (3 tasks)

**Task 15-10 — Workflow composer W1-W6**
- File: `packages/frontend/src/app/seller/onboard/components/WorkflowComposer.tsx` (new)
- Action: 6-step composer per PRD-15 §7
- Acceptance: composer publishes a 3-step workflow end-to-end

**Task 15-11 — DAG composer drag-reorder**
- Same file
- Action: dnd-kit step re-ordering; live YAML preview
- Acceptance: reorder updates manifest YAML

**Task 15-12 — Template gallery**
- Files: `packages/sdk/src/manifest/templates/marketing-7-step.yaml`, `finance-monthly-burn.yaml`, `research-3-step.yaml`, `video-content-shop.yaml`, `blank.yaml`
- Action: 5 manifest YAML templates
- Acceptance: composer "Start from template" picker shows 5

### 2.5 MCP tool (1 task)

**Task 15-13 — `openx_workflow_run` MCP tool**
- File: `packages/sdk/src/mcp/tools.ts`
- Action: add tool definition + impl call to `/v3/marketplace/workflows/<slug>/run`
- Acceptance: callable from `claude mcp add openx ... → openx_workflow_run`

### 2.6 Smoke + docs (2 tasks)

**Task 15-14 — smoke-workflow-marketplace-listing**
- File: `scripts/smoke-workflow-marketplace-listing.ts` (new)
- Action: publish workflow → list → discover → run → receipt
- Acceptance: exits 0

**Task 15-15 — Update PROJECT_CONTEXT.md**
- File: `docs/PROJECT_CONTEXT.md`
- Action: add new routes + `kind` column + `workflow_ref` to lifecycle table
- Acceptance: file updated

**PRD-15 subtotal: 15 tasks · ~13 hours.**

---

## Section 3 — PRD-16 (network-aware privacy router)

### 3.1 Schema (2 tasks)

**Task 16-01 — Migration 026**
- File: `packages/shared/migrations/026_agent_privacy_mode.sql`
- Action: ALTER `agents` add `privacy_mode` + `privacy_source` + `connected_chain_id`
- Acceptance: migrate clean

**Task 16-02 — Backfill**
- File: `scripts/backfill-agent-privacy-mode.ts`
- Action: SET privacy_mode='fhe', privacy_source='auto' on existing rows
- Acceptance: 0 NULL rows after run

### 3.2 SDK types + utilities (3 tasks)

**Task 16-03 — Extend PrivacyMode types**
- File: `packages/sdk/src/privacy/types.ts`
- Action: add `'seal_walrus'` to PrivacyMode union; add `PrivacyTier` ('standard' | 'trustless'); add `tier` + `source` to PrivacyConfig
- Acceptance: tsc clean; unit test for type guards

**Task 16-04 — networkDetect.ts**
- File: `packages/sdk/src/privacy/networkDetect.ts` (new)
- Action: implement `detectPrivacyMode(opts)` per PRD-16 §4
- Acceptance: 5 unit tests pass (Arbitrum/Base/Sui-mainnet/manual-override/none)

**Task 16-05 — privacyModeRouter.ts (SDK)**
- File: `packages/sdk/src/privacy/privacyModeRouter.ts` (new)
- Action: `routeStorage` + `routeKeyCustody` switches per PRD-16 §5.1
- Acceptance: builds with both `MockSealKeyClient` and `MockMemWal`

### 3.3 API service + wiring (2 tasks)

**Task 16-06 — privacyModeRouter.ts (API)**
- File: `packages/api/src/services/privacyModeRouter.ts` (new)
- Action: `publishAgentWithPrivacyRouting` per PRD-16 §5.2
- Acceptance: routes between Postgres and Walrus storage adapters correctly

**Task 16-07 — Wire into sellerPublishService**
- File: `packages/api/src/services/sellerPublishService.ts`
- Action: call `publishAgentWithPrivacyRouting`; persist `privacy_mode` + `privacy_source` + `connected_chain_id`
- Acceptance: smoke from Arbitrum sets `'fhe'`; smoke from Sui sets `'seal_walrus'`

### 3.4 Frontend (4 tasks)

**Task 16-08 — useConnectedPrivacyMode hook**
- File: `packages/frontend/src/hooks/useConnectedPrivacyMode.ts` (new)
- Action: per PRD-16 §6.1
- Acceptance: hook returns auto-detected mode based on wagmi chain

**Task 16-09 — Wizard step 3 (privacy posture)**
- File: `packages/frontend/src/app/seller/onboard/page.tsx`
- Action: insert step 3 between profile and agent-spawn; banner + collapsed override
- Acceptance: step renders correct tier per connected chain

**Task 16-10 — PrivacyBadge component**
- File: `packages/frontend/src/components/PrivacyBadge.tsx` (new)
- Action: badge per PRD-16 §8 with tooltip
- Acceptance: badge renders on `/marketplace/agent/<slug>` and `/marketplace/workflow/<slug>`

**Task 16-11 — Privacy migration UI link**
- File: `packages/frontend/src/app/seller/agents/[id]/settings/page.tsx`
- Action: "Migrate privacy" link → existing `MigrationStepper` molecule
- Acceptance: link triggers existing migration flow

### 3.5 Smoke (2 tasks)

**Task 16-12 — smoke-privacy-mode-router**
- File: `scripts/smoke-privacy-mode-router.ts` (new)
- Action: assert detection table; round-trip test for both modes
- Acceptance: exits 0

**Task 16-13 — smoke-sui-trustless-publish**
- File: `scripts/smoke-sui-trustless-publish.ts` (new)
- Action: simulate Sui-connected wizard publish; assert `privacy_mode='seal_walrus'`
- Acceptance: exits 0

### 3.6 Docs (2 tasks)

**Task 16-14 — Update PROJECT_CONTEXT.md**
- File: `docs/PROJECT_CONTEXT.md`
- Action: add migration 026 + privacyModeRouter to lifecycle table
- Acceptance: file updated

**Task 16-15 — Substack #6 demo recording (BD task; not eng)**
- (out of eng scope)

**PRD-16 subtotal: 14 tasks · ~10 hours.**

---

## Section 4 — Cross-cutting + integration tasks (4 tasks)

**Task X-01 — Update yesterday's master PRD master §10**
- File: `../2026-06-08-agentcash-blockrun-openx-marketplace/06-prd-master-marketplace.md`
- Action: add §10 amendment table — sub-PRDs 14/15/16 cross-link
- Acceptance: file updated

**Task X-02 — Workspace README update**
- File: `/Users/phamdat/biz-team/bd-team/README.md`
- Action: add 2026-06-09 row to Recent sessions table; bump OpenX session count from 10 to 11; update OpenX topic last-updated date
- Acceptance: file updated

**Task X-03 — OpenX topic README update**
- File: `/Users/phamdat/biz-team/bd-team/research/openx/README.md`
- Action: add new session row at top
- Acceptance: file updated

**Task X-04 — Run all smokes**
- Action: `bash scripts/run-all-smokes.sh`
- Acceptance: 53+ smoke tests pass (the 2 new ones from PRD-14/15/16 added)

**Cross-cutting subtotal: 4 tasks · ~1 hour.**

---

## Total

| Section | Tasks | Hours | Days @ 6 tasks/day |
|---|:-:|:-:|:-:|
| PRD-14 | 18 | 10 | 3 |
| PRD-15 | 15 | 13 | 2.5 |
| PRD-16 | 14 | 10 | 2.5 |
| Cross-cutting | 4 | 1 | <1 |
| **Total** | **51** | **34** | **~9 days** |

Combined with yesterday's ~180 tasks (cumulative ~231 tasks for marketplace v1) and the Day-30 GA target dating from 2026-06-08, this stays inside the 25-task-day buffer.

## Sequencing critical path

```
Day 1-2  : 14-01..03 (schema+backfill); 16-01..03 (privacy schema+types)
Day 3    : 14-04..09 (sellerService + routes)
Day 4    : 14-10..14 (frontend wizard + dashboard)
Day 5    : 14-15..18 (smoke + docs)  +  start 16-04..07
Day 6    : 16-04..11 (privacy router + UI)
Day 7    : 16-12..14 (privacy smoke + docs)
Day 8-9  : 15-01..09 (workflow schema + service + page)
Day 10   : 15-10..15 (composer + MCP + smoke + docs)
```

## Risk-adjusted buffer

If any task spills:
- Day 1-7 PRD-14/16 work has 5-day buffer before Day-30 GA
- PRD-15 workflow page is the latest critical path; if it slips, MVP `/marketplace/workflow/<slug>` ships as a **read-only listing** (no DAG viz) on Day-30 with full DAG viz landing Day-32

This keeps the Day-30 GA promise.

## Sprint kickoff checklist

Before starting Day 1:
- [ ] Yesterday's marketplace v1 smoke green
- [ ] FEATURE_MARKETPLACE_V1 flag confirmed off in production
- [ ] Local Postgres at migration 023
- [ ] `npm run sdk:build` clean
- [ ] PROJECT_CONTEXT.md last commit reflects 2026-06-08 state
- [ ] BD outreach sent: BlockRun (@bc1max), AgentCash (Merit), Mysten Labs, Fhenix Foundation
