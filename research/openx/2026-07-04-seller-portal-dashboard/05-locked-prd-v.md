# 05-locked-prd-v.md — PRD-V master + 6 sub-PRDs

**Status**: Locked design v1.0 · Sprint window: Mon Sep 8 → Fri Sep 19, 2026 (2 weeks) · Master flag: `FEATURE_SELLER_PORTAL_V1=false` · Total effort: ~55h engineering + ~10h docs/BD = ~65h Pham time.

---

## PRD-V Master — OpenX Seller Portal + Dashboard v1

**Goal**: Ship the seller-facing surface that makes every PRD-U primitive (auto-dream, sub-agent orchestration, federation, multi-rail payments) + PRD-T training pipeline + PRD-K credits + PRD-H v2 comms visible and operable in a browser tab. Every UI element consumes an existing back-end endpoint; PRD-V ships zero new business logic.

**Prerequisite**: PRD-U production-flip Wed Sep 3 (5-day staging soak after Aug 29 ship-gate). PRD-V starts Mon Sep 8.

**Rollout gates**:
- Week 1 (Sep 8-12): V1 Seller Home + V2 Agent Overview + backend endpoints + migration 046
- Week 2 (Sep 15-19): V3 Training + V4 Tasks + V5 Memory + V6 Federation + ship-gate

**Mid-sprint gate**: Fri Sep 12 — V1 + V2 + backend endpoints deployed to staging + smoke test green. If not, delay V3-V6 by 2 days.

**Ship-gate Fri Sep 19** with 5-of-7 criteria:
1. All 6 sub-modules deployed to staging + Lighthouse ≥85 mobile
2. `/studio/[agentId]/memory` dream-diff approve/reject writes new persona version end-to-end
3. `/studio/[agentId]/tasks` renders 20+ mock hires with TTFB ≤ 800ms + LCP ≤ 2.5s
4. `/studio/[agentId]/federation` shows real listing status for ≥3 registries (live-fetched, not mocked)
5. Master flag rollback tested — flip → Jul 3 mega-page + zero 500s
6. Substack #32 draft ready
7. Zero WCAG-AA blocking accessibility violations

If 5-of-7 → production-flip Wed Sep 24 (5-day soak). If 3-4/7 → fix critical + delay 3 days. If ≤2/7 → freeze + retro.

---

## PRD-V1 — Seller Home (`/studio` rewrite)

**Effort**: ~10h · **LOC**: ~500 · **Files**: 1 new + 1 moved (legacy) · **Sub-flag**: `FEATURE_SELLER_PORTAL_HOME`

**Scope**:
- Rewrite `/studio/page.tsx` (Jul 3 mega-page 36.8KB) as clean multi-agent list
- Move existing 36.8KB Jul 3 mega-page to `/studio/(legacy)/page.tsx` as fallback
- Multi-agent list with cards showing per-agent: display_name + training_stage + KPI mini-cards
- Aggregate header: total_revenue_usdc_mtd + total_hires_mtd + avg_reputation
- Quick actions: "Onboard new agent" (opens OnboardPanel from Jul 3) + "Browse Kits" (opens KitBrowser from Jul 3)
- Empty state: for sellers with zero agents, shows onboarding CTA + quick-onboard entry

**Components used**:
- New: `<KPICard />` + `<AgentGridCard />` (both new, ~180 LOC combined)
- Reused: `<OnboardPanel />` (Jul 3) + `<KitBrowser />` (Jul 3)

**Backend consumed**: `GET /v3/studio/agents`

**Acceptance criteria**:
1. Seller with 3 agents sees 3 cards + aggregate header with correct KPI sums
2. Empty state renders CTA to `/studio?tab=onboard` (falls into OnboardPanel)
3. Click agent card → navigates to `/studio/[agentId]` (V2)
4. Lighthouse ≥85 mobile

---

## PRD-V2 — Agent Overview (`/studio/[agentId]`)

**Effort**: ~8h · **LOC**: ~450 (330 page + 120 layout) · **Files**: 2 new · **Sub-flag**: `FEATURE_SELLER_PORTAL_OVERVIEW`

**Scope**:
- `layout.tsx` with tab bar (Overview / Training / Tasks / Memory / Federation / Settings) — persists across children
- `page.tsx` renders default Overview tab with:
  - Agent header (display_name + slug + endpoint + last-hire timestamp + editable pencil for basic fields)
  - `<TrainingStagePill />` — current stage 0-4 with tooltip explaining requirements to next stage
  - 4 KPI cards (revenue MTD + hires + reputation + credits) with 7-day sparklines
  - `<SetupChecklist />` — Toku-inspired 6-8 step checklist with inline-fix descriptors
  - `<AgentRecentCalls />` (reused Jun 15) — live activity feed (auto-refresh every 15s via SWR)
  - Quick actions sidebar: "Upload skill" / "Approve pending diff" (badge if >0) / "Broadcast to federation"

**Components used**:
- New: `<TrainingStagePill />` (~80 LOC) + `<KPICard />` (from V1) + `<SetupChecklist />` (~120 LOC)
- Reused: `<AgentRecentCalls />` (Jun 15) + `<TopUpModal />` (Jun 29, for credit balance display)

**Backend consumed**: `GET /v3/studio/agents/:id`

**Acceptance criteria**:
1. Renders correctly for Stage 0 (Onboarded), Stage 2 (Evaluated), Stage 4 (Dreamed) agents — verified with fixture data
2. Setup checklist inline-fix button opens correct modal (upload / register / configure endpoint)
3. Tab bar persists on navigation to child tabs (no re-render)
4. Live activity feed updates within 15s of new paid_call
5. Quick actions badge count matches pending_actions in API response

---

## PRD-V3 — Training Pipeline (`/studio/[agentId]/training`)

**Effort**: ~10h · **LOC**: ~550 · **Files**: 1 new · **Sub-flag**: `FEATURE_SELLER_PORTAL_TRAINING`

**Scope**:
- Stage 0-4 progression viz — 5 stage cards horizontal, current highlighted, completed checkmarked
- `<EvalScorecard />` — 6-canonical-task grid (pay-via-x402 · mint-MPT · transfer-USDC · query-XRPL · fetch-RLUSD-balance · call-paidTool) with pass/fail/pending icons + last-run timestamp + score history mini-chart
- `<SkillsPanel />` (Jul 3, moved from mega-page) — per-agent skill inventory with typed trigger patterns visible + kit dependency edges
- `<SkillUploadModal />` (Jul 3, bound to "Upload SKILL.md" CTA)
- Kit dependencies section — shows which of 7 kits (n-payment, payment-skill, etc.) this agent uses
- "Run eval harness now" button — triggers manual eval-harness run (idempotent, rate-limited to 1/hour)

**Components used**:
- New: `<EvalScorecard />` (~180 LOC) + stage progression viz (~140 LOC inline in page.tsx)
- Reused: `<SkillsPanel />` (Jul 3, 5.5KB) + `<SkillUploadModal />` (Jul 3, 6.8KB)

**Backend consumed**: `GET /v3/studio/agents/:id` (training_stage + stage_progress) + existing `GET /v3/agents/:id/skills` + `GET /v3/kits`

**Acceptance criteria**:
1. Stage 0 agent shows Stage 0 highlighted + progress-to-Stage-1 = "Upload your first SKILL.md"
2. Stage 4 agent shows all 5 stages checkmarked
3. EvalScorecard shows 5/6 pass state for Stage-2 agent
4. Upload SKILL.md → agent's skill count increments + training_stage updates if needed
5. "Run eval harness" button rate-limits correctly + returns updated scorecard

---

## PRD-V4 — Tasks & Hires (`/studio/[agentId]/tasks`)

**Effort**: ~10h · **LOC**: ~500 · **Files**: 1 new · **Sub-flag**: `FEATURE_SELLER_PORTAL_TASKS`

**Scope**:
- 3 sub-tabs at top of page: **Primary** (this agent was primary orchestrator) · **Sub-Agent** (this agent was hired as sub-agent) · **All**
- Filterable list of hires with columns: trace_id · role · buyer · duration · cost / revenue / platform-fee split · attestation hash · status
- Click row → drawer with:
  - `<TaskChain />` — attestation chain viewer (primary → sub-agents → nested)
  - Buyer prompt (if permission granted)
  - Sub-agent list with individual costs
  - Revenue breakdown (primary_share + sub_agent_share + platform_fee)
- Aggregate footer: total hires + total revenue MTD

**Components used**:
- New: `<TaskChain />` (~200 LOC) + task list (~230 LOC inline) + revenue breakdown widget (~70 LOC)

**Backend consumed**: `GET /v3/studio/agents/:id/tasks?role=primary|sub&limit=20&offset=0`

**Acceptance criteria**:
1. Primary tab shows hires where agent is primary; Sub-Agent tab shows hires where agent is a sub-hire
2. Attestation chain viewer traverses `parent_hash` pointers correctly (verified via smoke test)
3. Revenue breakdown sums to total cost (primary + sub-agents + platform = total)
4. Empty state renders "No hires yet" CTA to browse marketplace
5. Load 20+ hires with pagination in <500ms per page

---

## PRD-V5 — Dream Memory Console (`/studio/[agentId]/memory`)

**Effort**: ~10h · **LOC**: ~500 · **Files**: 1 new · **Sub-flag**: `FEATURE_SELLER_PORTAL_MEMORY`

**Scope**:
- Top section: **Pending dream diffs** (if any) — `<DreamDiffReview />` for each pending diff with approve / reject / request-revision actions
- Middle: **Auto-dream run history** — timeline of past runs (weekly Sunday 03:00 UTC per PRD-U4) with status (approved / rejected / pending) + cost + duration + diffs approved/rejected count
- Bottom: **L1-L5 memory viewer** — `<CognitiveLanes />` (Jun 26, 19KB reused) showing current memory state
- Persona version history — list of persona versions with rollback button (only owner can rollback)

**Components used**:
- New: `<DreamDiffReview />` (~250 LOC) — the workhorse component; diff view + rationale + approve/reject
- Reused: `<CognitiveLanes />` (Jun 26, 19KB)

**Backend consumed**: `GET /v3/studio/agents/:id/dream/runs` + `POST /v3/agents/:id/dream/:runId/approve` (existing PRD-U4)

**Acceptance criteria**:
1. Pending diff renders with old text + new text + rationale + predicted eval delta
2. Approve → writes new persona version → agent inference immediately uses new version on next hire
3. Reject → preserves current state; no orphan skill rows
4. Approve requires EIP-712 signature (owner-only per PRD-U4 security)
5. Version history shows chronological list; rollback button restores previous persona atomically
6. CognitiveLanes renders L1-L5 memory correctly (verified via existing test suite)

---

## PRD-V6 — Federation & Revenue (`/studio/[agentId]/federation`)

**Effort**: ~7h · **LOC**: ~400 · **Files**: 1 new · **Sub-flag**: `FEATURE_SELLER_PORTAL_FEDERATION`

**Scope**:
- Top section: **Federation status grid** — `<FederationStatusGrid />` with rows for each of 7 external registries (x402scan + mppscan + agentcash + agent-tools + satring + signal402 + 402radar). Each row: status badge (green/yellow/red) + listed URL + last-synced + reputation ingested + actions (broadcast / delist / resync)
- Middle: **Reputation snapshots** — `<ReputationSnapshotChart />` showing latency + uptime + price + accuracy from 402radar + signal402
- Composite reputation score (used in marketplace search ranking) prominently displayed
- Bottom: **Revenue ledger** — table of payouts + cross-token settlement history (buyer paid X token → seller received Y token via AnySpend)
- Bulk action: "Broadcast to all registries" button — one-click cross-list to all 7 opt-ed-in registries

**Components used**:
- New: `<FederationStatusGrid />` (~200 LOC) + `<ReputationSnapshotChart />` (~150 LOC) + revenue ledger table (~50 LOC inline)

**Backend consumed**: `GET /v3/studio/agents/:id/federation` + `GET /v3/studio/agents/:id/revenue` + `POST /v3/marketplace/broadcast` (existing PRD-U6)

**Acceptance criteria**:
1. All 7 registries render with correct status (verified against real API responses on staging)
2. Composite reputation score matches OpenX-native scoring computation
3. Revenue ledger sums correctly across primary + sub-agent + credit-pool sources
4. Cross-token settlement rows show AnySpend swap route
5. Broadcast-to-all button completes in <30s and updates all row statuses

---

## PRD-V7 — Settings (placeholder)

**Effort**: ~2h · **LOC**: ~100 · **Files**: 1 new · **Sub-flag**: reuses `FEATURE_SELLER_PORTAL_OVERVIEW` (bundled)

**Scope**:
- `/studio/[agentId]/settings` renders existing `/settings/page.tsx` content pre-scoped to this agent's context (agent-specific settings only, not user-global)
- Nothing new built — just routing wire-up

**Acceptance criteria**:
1. Settings tab loads existing settings page content
2. Wallet/network config affects only this agent's settings

---

## New backend endpoints (6 read-only)

All at `packages/api/src/routes/v3-studio.ts` (~150 LOC). Behind `FEATURE_SELLER_PORTAL_V1=true`; return 501 otherwise. Backed by `packages/api/src/services/studioService.ts` (~350 LOC).

Full endpoint contracts in [04-portal-architecture.md](./04-portal-architecture.md).

---

## Migration 046

`packages/shared/migrations/046_studio_dashboards.sql` + `046_down.sql` (~80 LOC SQL + ~20 LOC down).

Materialized view `studio_agent_metrics` + 2 indexes on `sub_agent_hires`.

Full SQL in [04-portal-architecture.md](./04-portal-architecture.md) §Migration.

---

## Total sprint arithmetic

| PRD | Effort (h) | LOC | Files new | Files reused |
|---|---|---|---|---|
| V1 | 10 | 500 | 1 | 4 |
| V2 | 8 | 450 | 2 | 3 |
| V3 | 10 | 550 | 1 | 2 |
| V4 | 10 | 500 | 1 | 0 |
| V5 | 10 | 500 | 1 | 1 |
| V6 | 7 | 400 | 1 | 0 |
| V7 | 2 | 100 | 1 | 1 |
| **Frontend total** | **57** | **3 000** | **8** | **11** |
| **Backend** (studioService + v3-studio + mig 046) | | 500 + 150 + 80 SQL | 3 | 0 |
| **Docs/BD** | ~10 | 0 | (Substack #32 + PRD-V in-tree) | — |
| **Grand total** | **~67h** | **~3 730 LOC** | **11** | **11** |

Cushioned budget: 55h engineering + 10h docs/BD = **65h Pham time over 2 weeks = ~32h/week**, well within 60h/week cap post-PRD-U sprint.

---

## Feature-flag rollback contract

- **`FEATURE_SELLER_PORTAL_V1=false`** → `/studio` falls back to Jul 3 (legacy) mega-page · `/studio/[agentId]/*` returns 404 · `GET /v3/studio/*` returns 501
- Per-module sub-flags: any V-module can be individually disabled; that module's tab greys out with tooltip "Coming soon"
- Migration 046 stays applied even at flag=false — materialized view sits unused
- Existing routes (`/agent/[id]` buyer-side, `/marketplace`, `/inbox`, `/messages`) unaffected

Byte-identical rollback verified in ship-gate criterion 5.

---

## Cross-product synergies

- **PRD-U** (Aug 29 ship) — V-panels are UIs for PRD-U primitives; **PRD-V requires PRD-U to be production-flipped first (Sep 3)**
- **PRD-T v1.0** (Jul 3 shipped) — V3 Training extends the Jul 3 SkillsPanel + SkillUploadModal
- **PRD-K K1-K4** (Jun 29 shipped) — V1/V2 KPI cards use `useCredits` hook; V6 shows credit-pool contribution
- **PRD-H v2** (Jul 1 shipped) — V2 quick-actions "Message buyer" links to /inbox thread; V4 Tasks reuses thread patterns
- **PRD-G-FAST** (Jun 26 shipped) — V1 quick-onboard reuses OnboardPanel
- **PRD-E** (Jun 15 shipped) — buyer-facing `/agent/[id]` remains untouched; V2 is the seller-mirror route
- **Substack #32** — publishes Wed Sep 24 (production-flip day) as follow-up to Substack #29 "OpenX is a protocol"

---

## Locked sentence per sub-PRD

- **V1 Seller Home**: *"Multi-agent seller home with aggregate KPI cards. Empty state shepherds new sellers to concierge NL onboard (PRD-G-FAST reuse) or Kit Browser (Jul 3 reuse). Existing Jul 3 mega-page becomes fallback for FEATURE_SELLER_PORTAL_HOME=false."*
- **V2 Agent Overview**: *"Per-agent dashboard with tab bar. Overview tab shows TrainingStagePill + 4 KPI cards + Setup Checklist (Toku pattern) + live activity feed (AgentRecentCalls reuse). Quick actions sidebar surfaces pending dream diffs count from PRD-U4."*
- **V3 Training Pipeline**: *"Stage 0-4 progression viz + eval-harness scorecard for the 6 canonical tasks (pay-via-x402 + mint-MPT + transfer-USDC + query-XRPL + fetch-RLUSD-balance + call-paidTool). SkillsPanel + SkillUploadModal from Jul 3 move here. 'Run eval now' triggers manual harness run."*
- **V4 Tasks & Hires**: *"3-tab list: Primary (this agent orchestrated) · Sub-Agent (this agent was hired as sub) · All. TaskChain drawer shows attestation-chain traversal via parent_hash pointers. Revenue breakdown per hire = primary_share + sub_agent_share + platform_fee. The ONLY marketplace with sub-agent revenue-split viewer in production."*
- **V5 Dream Memory Console**: *"Pending dream diffs at top with approve/reject/request-revision (EIP-712 signed). Auto-dream run history middle. L1-L5 CognitiveLanes viewer bottom (Jun 26 reuse). Persona version history with rollback. Rung-2 seller-approve gate enforced — no auto-apply."*
- **V6 Federation & Revenue**: *"7-registry federation status grid + reputation snapshots ingested from 402radar + signal402 + cross-token settlement history via AnySpend. Composite reputation score visible + drives marketplace search ranking. Bulk 'Broadcast to all' one-click."*

Implementation task list in [06-implementation-tasks.md](./06-implementation-tasks.md).
