# 06-implementation-tasks.md — 2-week sprint task list

**Sprint window**: Mon Sep 8 → Fri Sep 19, 2026 (10 working days + 2 mandatory rest Sundays) · **Total**: ~55h engineering + ~10h docs/BD = 65h Pham time.

Every task has ID · file path(s) · LOC estimate · acceptance criterion · day-of-sprint.

Mandatory rest: **Sun Sep 14** ✓ · **Sun Sep 21** ✓ (post-ship)

---

## Week 1 (Sep 8-12) — V1 Home + V2 Overview + backend foundation (~28h)

### T-101 · Migration 046 · packages/shared/migrations · 2h · Mon Sep 8

- File: `packages/shared/migrations/046_studio_dashboards.sql` + `046_down.sql`
- LOC: ~80 SQL + ~20 down
- Creates `studio_agent_metrics` materialized view + 2 indexes on `sub_agent_hires` + `refresh_studio_agent_metrics()` function
- Acceptance: Applied cleanly on staging DB; refresh function callable; indexes recognized by `EXPLAIN`

### T-102 · StudioService · packages/api/src/services/studioService.ts · 6h · Mon-Tue Sep 8-9

- LOC: ~350
- 6 public methods (listSellerAgents · getAgentOverview · getAgentTasks · getDreamRuns · getFederationStatus · getRevenue) + private helpers (computeSetupChecklist · computeTrainingStage)
- Acceptance: 8 unit tests pass; integration test hits materialized view + returns aggregate correctly

### T-103 · Route: v3-studio.ts · packages/api/src/routes/v3-studio.ts · 3h · Tue Sep 9

- LOC: ~150 (6 endpoint handlers + auth middleware + response shaping)
- Wired into `server.ts` router
- Behind `FEATURE_SELLER_PORTAL_V1=true`; returns 501 otherwise
- Acceptance: 6 endpoints callable; auth rejects non-owner requests with 403

### T-104 · Refresh cron worker · packages/api/src/workers/refreshStudioMetricsCron.ts · 1h · Tue Sep 9

- LOC: ~40
- Runs every 5min via `node-cron` — calls `refresh_studio_agent_metrics()` PL/pgSQL function
- Acceptance: Cron fires on schedule; materialized view refreshes without lock contention

### T-105 · Legacy fallback move · packages/frontend/src/app/studio · 1h · Wed Sep 10

- Move `studio/page.tsx` (36.8KB Jul 3 mega-page) to `studio/(legacy)/page.tsx`
- Update imports of `OnboardPanel` + `KitBrowser` + `SkillsPanel` + `SkillUploadModal` — no code changes to components themselves
- Acceptance: `/studio` with `FEATURE_SELLER_PORTAL_V1=false` returns Jul 3 mega-page byte-identical

### T-106 · KPICard + AgentGridCard components · packages/frontend/src/components/studio · 3h · Wed Sep 10

- LOC: ~180 (80 KPICard + 100 AgentGridCard)
- KPICard renders label + value + 7-day sparkline + delta arrow
- AgentGridCard renders agent card for V1 Seller Home list
- Acceptance: Storybook stories render for 3 KPI variants + 3 agent-card states

### T-107 · V1 Seller Home page · packages/frontend/src/app/studio/page.tsx · 4h · Wed-Thu Sep 10-11

- LOC: ~500 (fresh implementation)
- Multi-agent list with cards + aggregate header + quick actions
- Empty state for zero-agent sellers
- Server Component fetching `GET /v3/studio/agents`
- Acceptance: Renders correctly for 0, 1, 3 agent seller states; Lighthouse ≥85 mobile

### T-108 · V2 Agent Overview layout + tab bar · packages/frontend/src/app/studio/[agentId]/layout.tsx · 2h · Thu Sep 11

- LOC: ~120
- Tab bar with 6 tabs (Overview/Training/Tasks/Memory/Federation/Settings) sticky at top
- Agent header + agent selector top-right
- Persists across children routes
- Acceptance: Tab switching doesn't re-render layout; URL updates correctly

### T-109 · TrainingStagePill component · packages/frontend/src/components/studio/TrainingStagePill.tsx · 2h · Thu Sep 11

- LOC: ~80
- Renders current stage (0-4) badge with tooltip explaining requirements to next
- Uses `training_stage` + `stage_progress` from API response
- Acceptance: Renders correctly for all 5 stages; tooltip readable + accessible

### T-110 · SetupChecklist component · packages/frontend/src/components/studio/SetupChecklist.tsx · 3h · Thu-Fri Sep 11-12

- LOC: ~120
- Toku-inspired: score bar + steps with inline-fix buttons
- Opens correct modal/drawer per step (upload / register / configure endpoint)
- Acceptance: 6-8 canonical steps render; fix buttons open correct modals

### T-111 · V2 Overview page · packages/frontend/src/app/studio/[agentId]/page.tsx · 3h · Fri Sep 12

- LOC: ~330
- Composes header + TrainingStagePill + 4 KPICards + SetupChecklist + AgentRecentCalls + quick actions sidebar
- Live activity feed polls every 15s via SWR
- Acceptance: All widgets render with real data on staging

**W1 smoke test — T-112**: `scripts/smoke-studio-portal-w1.ts` (~150 LOC, 2h · Fri Sep 12)
- E2E: register test agent → check `/studio` list → click card → verify V2 Overview renders correctly
- Acceptance: E2E completes in <30s; added to `run-all-smokes.sh`

**W1 checkpoint (Fri Sep 12 EOD)**: V1 + V2 + backend + migration on staging. If <2/3 core capabilities working (V1 renders + V2 renders + backend endpoints respond), delay W2 by 2 days.

**Mandatory rest Sun Sep 14** ✓

---

## Week 2 (Sep 15-19) — V3-V6 + ship-gate (~27h)

### T-113 · EvalScorecard component · packages/frontend/src/components/studio/EvalScorecard.tsx · 4h · Mon Sep 15

- LOC: ~180
- 6-task grid with pass/fail/pending icons + last-run timestamp + score history mini-chart
- "Run eval now" button with rate-limit UI feedback
- Acceptance: Renders correctly for 0/6, 3/6, 5/6, 6/6 pass states

### T-114 · V3 Training Pipeline page · packages/frontend/src/app/studio/[agentId]/training/page.tsx · 4h · Mon-Tue Sep 15-16

- LOC: ~550
- Stage 0-4 progression viz (horizontal 5-card layout)
- EvalScorecard integration
- SkillsPanel (existing Jul 3) + SkillUploadModal (existing Jul 3) integration
- Kit dependencies section
- Acceptance: All widgets render with real data; SKILL.md upload flow works end-to-end

### T-115 · TaskChain component · packages/frontend/src/components/studio/TaskChain.tsx · 4h · Tue Sep 16

- LOC: ~200
- Attestation chain viewer — traverses parent_hash pointers
- Displays primary → sub-agents nested tree with attestation hashes
- Verified via clicking = opens Phala attestation verification link
- Acceptance: Renders 3-level nested chain correctly; parent_hash lookup working

### T-116 · V4 Tasks & Hires page · packages/frontend/src/app/studio/[agentId]/tasks/page.tsx · 4h · Tue-Wed Sep 16-17

- LOC: ~500
- 3 sub-tabs (Primary / Sub-Agent / All)
- Filterable list + click-row drawer with TaskChain viewer + revenue breakdown
- Pagination (20 per page)
- Acceptance: Filter tabs work; TaskChain drawer opens correctly; revenue breakdown sums to total

### T-117 · DreamDiffReview component · packages/frontend/src/components/studio/DreamDiffReview.tsx · 5h · Wed-Thu Sep 17-18

- LOC: ~250
- Pending diff card with old text + new text + rationale + predicted delta
- Approve/Reject/Request-revision actions
- EIP-712 signature flow for approve action
- Acceptance: Approve triggers backend POST correctly + writes new persona version; reject preserves state; sig required for approve

### T-118 · V5 Dream Memory Console page · packages/frontend/src/app/studio/[agentId]/memory/page.tsx · 3h · Thu Sep 18

- LOC: ~500
- Pending diffs section (DreamDiffReview) + auto-dream run history timeline + CognitiveLanes (Jun 26 reuse) + persona version history
- Rollback button per version (owner-only + confirmation modal)
- Acceptance: Renders correctly for agent with 0, 1, 5 pending diffs; rollback works atomically

### T-119 · FederationStatusGrid + ReputationSnapshotChart · packages/frontend/src/components/studio · 3h · Thu-Fri Sep 18-19

- LOC: ~350 combined (200 grid + 150 chart)
- Grid: 7 rows × status/URL/last-synced/reputation/actions columns
- Chart: latency + uptime + price + accuracy over time (line chart)
- Acceptance: 7 registries render with correct statuses; chart displays multi-metric time series

### T-120 · V6 Federation & Revenue page · packages/frontend/src/app/studio/[agentId]/federation/page.tsx · 2h · Fri Sep 19

- LOC: ~400
- Composes FederationStatusGrid + ReputationSnapshotChart + revenue ledger table
- Bulk "Broadcast to all" action button
- Acceptance: All widgets render; broadcast triggers POST /v3/marketplace/broadcast correctly

### T-121 · V7 Settings placeholder · packages/frontend/src/app/studio/[agentId]/settings/page.tsx · 1h · Fri Sep 19

- LOC: ~100
- Renders existing `/settings` content scoped to agent context
- Acceptance: Tab loads; existing settings functionality intact

### T-122 · Ship-gate smoke test · scripts/smoke-studio-portal-full.ts · 3h · Fri Sep 19

- LOC: ~350
- E2E: full 6-tab traversal with fixture agent · dream diff approval · task chain traversal · federation broadcast
- Acceptance: All 7 ship-gate criteria verified programmatically

### T-123 · Ship-gate documentation · docs/prd/PRD-V-seller-portal-v1.md + release notes · 2h · Fri Sep 19

- LOC: ~200 (PRD spec) + 50 (release notes)
- Deployment steps + rollback contract + Day-30 KPIs
- Acceptance: PR merged; CI green; staging deploy successful

**W2 ship-gate (Fri Sep 19 EOD)**: All 6 V-modules deployed to staging + 5-of-7 criteria green → production-flip Wed Sep 24.

---

## Docs + BD tasks (parallel across both weeks, ~10h)

### T-124 · PRD-V in-tree docs · docs/prd/PRD-V-seller-portal-v1.md · 3h · Sat Jul 5 (Day 0)

- LOC: ~500
- Copy of [05-locked-prd-v.md](./05-locked-prd-v.md) adapted for in-tree PRD format
- Committed to OpenX repo pre-sprint

### T-125 · Substack #32 outline + draft · 5h · W1-W2 · Publishes Wed Sep 24

- LOC: ~2 000 words
- Title: *"The seller cockpit for OpenX v2 — six tabs, one browser"*
- Sections: The gap (no per-agent UI) + The 5 patterns + The 6 tabs + The ship gate + Day-30 KPIs + CTA "sign up as OpenX seller"
- 3 screenshots (V2 Overview + V5 Memory Console + V6 Federation Grid)

### T-126 · 3 outbound DMs · 1h · Sat Sep 20 (post-ship)

- Targets: Toku Setup Checklist author · Stripe Connect Express PM · Vercel DevRel
- Message: "Here's how we surfaced YOUR pattern for the agent-marketplace vertical"

### T-127 · Vietnamese tutorial · 1h · Sat Sep 27 (post-production-flip)

- LOC: ~800 words
- OpenX seller portal walkthrough for Vietnamese devs
- Cross-post: sqrDAO + APAC DAO + Superteam VN

---

## Post-ship (Sep 20+)

- Week 3 (Sep 22-26): Production flip Wed Sep 24 + staging soak + monitor metrics
- Week 4-5: Day-30 KPI measurement (Sun Oct 19)
- Substack #33 retro Wed Oct 22

---

## Task summary

| Week | Tasks | Effort (h) | Cumulative |
|---|---|---|---|
| W1 | T-101 to T-112 | ~28 | 28 |
| W2 | T-113 to T-123 | ~27 | 55 |
| Docs/BD | T-124 to T-127 | ~10 | 65 |

**Total: 27 tasks · ~65h Pham time · 2 weeks · avg 32.5h/week**

Well within 60h/week cap post-PRD-U sprint.
