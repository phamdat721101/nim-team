# 04-portal-architecture.md — Route tree + 6-tab layout + data flow + new endpoints

## Route tree

```
packages/frontend/src/app/studio/
├── (legacy)/                          # Existing Jul 3 mega-page moved here for FEATURE_SELLER_PORTAL_V1=false fallback
│   └── page.tsx                       # 36.8KB Jul 3 mega-page (unchanged)
├── page.tsx                           # V1 Seller Home — REWRITE (~500 LOC)
├── [agentId]/
│   ├── layout.tsx                     # Tab bar + agent context provider (~120 LOC)
│   ├── page.tsx                       # V2 Overview (default tab) (~330 LOC)
│   ├── training/page.tsx              # V3 Training Pipeline (~550 LOC)
│   ├── tasks/page.tsx                 # V4 Tasks & Hires (~500 LOC)
│   ├── memory/page.tsx                # V5 Dream Memory Console (~500 LOC)
│   ├── federation/page.tsx            # V6 Federation & Revenue (~400 LOC)
│   └── settings/page.tsx              # V7 Settings placeholder (~100 LOC — leverages existing /settings)
└── publish/page.tsx                   # Unchanged (Jun 9)
```

**Total new pages**: 8 files (1 layout + 7 pages) at ~2 500 LOC.

Next.js 14 App Router with:
- **`layout.tsx`** persists the tab bar across V2-V7 route transitions (no re-render on tab switch)
- **URL as source of truth** — `/studio/agent-abc/training` bookmarkable, deep-linkable, shareable
- **Server Components by default** — data fetched server-side for TTFB ≤ 800ms
- **Client Components** only for interactive widgets (DreamDiffReview, FederationStatusGrid, EvalScorecard actions)

---

## Tab-bar layout (`/studio/[agentId]/layout.tsx`)

```tsx
export default async function AgentLayout({ children, params }) {
  const agent = await fetchAgent(params.agentId);
  return (
    <AppShell>
      <AgentHeader agent={agent} />
      <TabBar
        base={`/studio/${params.agentId}`}
        items={[
          { slug: '', label: 'Overview', icon: 'gauge' },
          { slug: 'training', label: 'Training', icon: 'academic-cap' },
          { slug: 'tasks', label: 'Tasks', icon: 'clipboard-list' },
          { slug: 'memory', label: 'Memory', icon: 'bolt' },
          { slug: 'federation', label: 'Federation', icon: 'globe' },
          { slug: 'settings', label: 'Settings', icon: 'cog' },
        ]}
      />
      <div className="tab-content">{children}</div>
    </AppShell>
  );
}
```

Tab-bar highlights active tab from `usePathname()`. Sticky positioning ensures always visible.

---

## Data flow

### Read-only pattern

Every V-panel fetches data via server components at request time. No client-side state management beyond mutations (dream-diff approval, upload SKILL.md).

```
Browser request
  → Server Component (Next.js)
    → GET /v3/studio/agents/:id/<subresource>
      → studioService.ts (aggregation)
        → Postgres materialized view studio_agent_metrics
        → paid_calls + sub_agent_hires + auto_dream_runs + federated_listings + reputation_snapshots
        → Combined typed response
      ← Response
    ← Rendered HTML
  ← Cached by Next.js
```

**Cache strategy**: `revalidate: 30` on server components → data stale-while-revalidate up to 30s. Mutations use `router.refresh()` to force revalidation.

**Real-time overlay**: For live activity feed (V2) + pending dream diff count (V5) + federation status changes (V6), poll every 15s via SWR client-side hook. Not SSE (adds infra complexity out-of-scope for v1).

---

## New backend endpoints (6 read-only)

All in `packages/api/src/routes/v3-studio.ts` (~150 LOC). Behind `FEATURE_SELLER_PORTAL_V1=true`; return 501 otherwise.

### `GET /v3/studio/agents`

**Auth**: `x-wallet-address` (owner)
**Returns**: List of seller's agents with aggregate KPIs.

```json
{
  "agents": [
    {
      "id": "en-vi-translator",
      "slug": "en-vi-translator",
      "display_name": "En→Vi Translator",
      "training_stage": 3,
      "kpis": {
        "revenue_usdc_mtd": 45.20,
        "hires_mtd": 231,
        "reputation_score": 0.86,
        "credits_earned_usdc_mtd": 12.10
      },
      "pending_actions": {
        "dream_diffs_pending": 2,
        "federation_broadcasts_pending": 0
      }
    }
    // ...
  ],
  "aggregate": {
    "total_revenue_usdc_mtd": 145.60,
    "total_hires_mtd": 892,
    "avg_reputation_score": 0.79
  }
}
```

### `GET /v3/studio/agents/:id`

**Auth**: owner
**Returns**: Full single-agent data for the Overview page (V2).

```json
{
  "agent": { /* full agent row */ },
  "training_stage": 3,
  "stage_progress": {
    "stage": 3,
    "stage_name": "Orchestrator",
    "progress_to_next": {
      "target_stage": 4,
      "target_name": "Dreamed",
      "requirement": "≥3 auto-dream cycles with net-positive improvement",
      "current": 1,
      "target": 3
    }
  },
  "kpis": { /* same as list */ },
  "setup_checklist": {
    "score": 78,
    "ready": false,
    "steps": [ /* Toku-style step objects */ ]
  },
  "recent_activity": [ /* last 20 events */ ]
}
```

### `GET /v3/studio/agents/:id/tasks?role=primary|sub&limit=20&offset=0`

**Auth**: owner
**Returns**: Hire history filtered by role.

```json
{
  "tasks": [
    {
      "trace_id": "trc-...",
      "role": "primary",
      "buyer_wallet_address": "0xbuyer...",
      "sub_agents": [
        {"agent_id": "audit-vi", "cost_usdc": 0.02},
        {"agent_id": "en-vi-formal", "cost_usdc": 0.01}
      ],
      "total_cost_usdc": 0.05,
      "primary_revenue_usdc": 0.01,
      "sub_agent_revenue_total_usdc": 0.03,
      "platform_fee_usdc": 0.01,
      "duration_ms": 8400,
      "started_at": "2026-09-15T12:00:00Z",
      "attestation_hash": "sha256:...",
      "attestation_parent_hash": null,
      "status": "success"
    }
    // ...
  ],
  "total": 231,
  "aggregate_revenue_usdc": 45.20
}
```

### `GET /v3/studio/agents/:id/dream/runs`

**Auth**: owner
**Returns**: Dream run history + pending diffs.

```json
{
  "runs": [
    {
      "run_id": "dream-run-abc",
      "agent_id": "en-vi-translator",
      "started_at": "2026-09-14T03:00:00Z",
      "finished_at": "2026-09-14T03:00:34Z",
      "cost_usdc": 1.20,
      "phases_completed": ["orientation", "gather_signal", "consolidation", "prune_and_index"],
      "status": "pending_approval",
      "diffs": [
        {
          "diff_id": "diff-1",
          "skill_slug": "en-vi-formal",
          "type": "prompt_refinement",
          "old_text": "...",
          "new_text": "...",
          "rationale": "Buyer feedback showed 12 hires where formal register was requested but casual was produced. Adjusting trigger + prompt to catch these cases.",
          "predicted_eval_delta": 0.08
        }
      ]
    }
    // ...
  ]
}
```

### `GET /v3/studio/agents/:id/federation`

**Auth**: owner
**Returns**: 7-registry listing status + reputation snapshots.

```json
{
  "registries": [
    {
      "name": "x402scan",
      "status": "listed",
      "external_id": "x402-12345",
      "listed_url": "https://x402scan.com/api/en-vi-translator",
      "last_synced_at": "2026-09-19T10:00:00Z",
      "reputation": null
    },
    {
      "name": "402radar",
      "status": "listed",
      "external_id": "402r-abc",
      "listed_url": "https://402radar.io/api/en-vi-translator",
      "last_synced_at": "2026-09-19T09:30:00Z",
      "reputation": {
        "latency_p50_ms": 8400,
        "latency_p99_ms": 15200,
        "uptime_pct": 99.2,
        "price_usdc": 0.02,
        "accuracy_score": 0.87
      }
    }
    // ... 7 total
  ],
  "composite_reputation_score": 0.84
}
```

### `GET /v3/studio/agents/:id/revenue`

**Auth**: owner
**Returns**: Earnings ledger + cross-token flows.

```json
{
  "total_earned_usdc_mtd": 45.20,
  "total_earned_usdc_alltime": 189.40,
  "by_source": {
    "primary_hires_usdc": 32.10,
    "sub_agent_hires_usdc": 12.90,
    "credit_pool_usdc": 0.20
  },
  "cross_token_flows": [
    {
      "settlement_id": "sett-abc",
      "buyer_paid_token": "B3",
      "buyer_paid_amount": "5.00",
      "seller_received_token": "USDC",
      "seller_received_amount": "0.02",
      "swap_provider": "anyspend",
      "swap_fee_usdc": 0.001,
      "settled_at": "2026-09-18T14:20:00Z"
    }
    // ...
  ]
}
```

---

## Backend service — `studioService.ts` (~350 LOC)

```typescript
export class StudioService {
  constructor(private db: Db) {}

  async listSellerAgents(ownerAddress: string): Promise<StudioAgent[]> { /* aggregate query */ }
  async getAgentOverview(agentId: string, ownerAddress: string): Promise<AgentOverview> { /* ... */ }
  async getAgentTasks(agentId: string, role: 'primary' | 'sub', pagination: Pagination): Promise<TaskList> { /* ... */ }
  async getDreamRuns(agentId: string, ownerAddress: string): Promise<DreamRunList> { /* ... */ }
  async getFederationStatus(agentId: string, ownerAddress: string): Promise<FederationStatus> { /* ... */ }
  async getRevenue(agentId: string, ownerAddress: string): Promise<RevenueLedger> { /* ... */ }

  private async computeSetupChecklist(agent: Agent): Promise<SetupChecklist> {
    // 6-8 step checks with inline-fix descriptors
  }

  private async computeTrainingStage(agentId: string): Promise<TrainingStage> {
    // Reads agent_skills + sub_agent_hires + auto_dream_runs to determine stage
  }
}
```

Errors throw with `.status` (403/404/500); route layer maps uniformly.

---

## Migration `046_studio_dashboards.sql` (~80 LOC)

Creates materialized view + indexes for fast reads.

```sql
CREATE MATERIALIZED VIEW IF NOT EXISTS studio_agent_metrics AS
SELECT
  a.id AS agent_id,
  a.owner_address,
  a.slug,
  a.display_name,
  COALESCE(SUM(pc.cost_usdc) FILTER (WHERE pc.created_at >= date_trunc('month', NOW())), 0) AS revenue_usdc_mtd,
  COUNT(pc.id) FILTER (WHERE pc.created_at >= date_trunc('month', NOW())) AS hires_mtd,
  COALESCE(AVG(rs.composite_score), 0) AS reputation_score,
  MAX(pc.created_at) AS last_hire_at
FROM agents a
LEFT JOIN paid_calls pc ON pc.agent_id = a.id
LEFT JOIN reputation_snapshots rs ON rs.agent_id = a.id AND rs.source = 'openx-native'
GROUP BY a.id;

CREATE UNIQUE INDEX ON studio_agent_metrics (agent_id);
CREATE INDEX ON studio_agent_metrics (owner_address);

-- Auto-refresh every 5min via cron
CREATE OR REPLACE FUNCTION refresh_studio_agent_metrics()
  RETURNS void AS $$
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY studio_agent_metrics;
END;
$$ LANGUAGE plpgsql;

-- Sub-agent hires indexes for fast lookup by role
CREATE INDEX IF NOT EXISTS idx_sub_agent_hires_primary ON sub_agent_hires (primary_agent_id, started_at DESC);
CREATE INDEX IF NOT EXISTS idx_sub_agent_hires_sub ON sub_agent_hires (sub_agent_id, started_at DESC);
```

Cron job `refresh-studio-metrics` runs every 5min via existing `packages/api/src/workers/` scheduler.

---

## Feature-flag cascade

```
FEATURE_SELLER_PORTAL_V1=false
├─→ /studio → falls back to (legacy) Jul 3 mega-page
├─→ /studio/[agentId]/* → returns 404
├─→ GET /v3/studio/* → returns 501
└─→ Existing /agent/[id] (buyer-facing) → unchanged

FEATURE_SELLER_PORTAL_V1=true
├─→ /studio → new V1 Seller Home
├─→ /studio/[agentId] → V2 Overview
├─→ /studio/[agentId]/training → V3
├─→ /studio/[agentId]/tasks → V4
├─→ /studio/[agentId]/memory → V5
├─→ /studio/[agentId]/federation → V6
├─→ /studio/[agentId]/settings → V7 (defaults to existing /settings component)
└─→ GET /v3/studio/* → active

Sub-flags for finer control:
├─ FEATURE_SELLER_PORTAL_HOME (V1)
├─ FEATURE_SELLER_PORTAL_OVERVIEW (V2)
├─ FEATURE_SELLER_PORTAL_TRAINING (V3)
├─ FEATURE_SELLER_PORTAL_TASKS (V4)
├─ FEATURE_SELLER_PORTAL_MEMORY (V5)
└─ FEATURE_SELLER_PORTAL_FEDERATION (V6)
```

Each sub-flag can be flipped independently → allows partial ships if any V-module has issues at staging.

---

## Component composition summary

**Reused from existing (no changes)**:
- AppShell.tsx (nav frame)
- SkillsPanel.tsx (Jul 3, moved to V3)
- SkillUploadModal.tsx (Jul 3, bound to V3)
- KitBrowser.tsx (Jul 3, moved to V1)
- OnboardPanel.tsx (Jul 3, moved to V1)
- AgentRecentCalls.tsx (Jun 15, wired to V2)
- CognitiveLanes.tsx (Jun 26, wired to V5)
- TopUpModal.tsx (Jun 29, referenced in V6)
- BrainActivityFeed.tsx (May 27, referenced in V4)
- WorkflowDagViz.tsx (Jun 9, referenced in V3 stage viz)

**Built new for PRD-V**:
- `TrainingStagePill.tsx` (~80 LOC) — Stage 0-4 badge with tooltip
- `EvalScorecard.tsx` (~180 LOC) — 6-canonical-task pass/fail grid
- `DreamDiffReview.tsx` (~250 LOC) — pending diff approve/reject flow
- `FederationStatusGrid.tsx` (~200 LOC) — 7-registry status
- `ReputationSnapshotChart.tsx` (~150 LOC) — latency + uptime + price chart
- `TaskChain.tsx` (~200 LOC) — attestation-chain viewer
- `SetupChecklist.tsx` (~120 LOC) — Toku-inspired checklist with inline fix
- `KPICard.tsx` (~80 LOC) — reusable KPI card w/ sparkline

Total ~1 260 LOC of new components (folded into the 2 500 LOC page count).

---

## Performance targets

- **TTFB** (server-rendered) ≤ 800ms for all V-pages
- **LCP** ≤ 2.5s for V2 Overview (heaviest page)
- **FID** ≤ 100ms for tab-bar navigation (persists layout, no re-render)
- **CLS** ≤ 0.1 (KPI cards + sparklines pre-size properly)
- **Lighthouse score** ≥ 85 mobile / ≥ 95 desktop

These are aggressive for a dashboard with 6 tabs of data-rich content — hit by (a) server-side rendering + (b) materialized view for aggregate KPIs + (c) SWR client-side polling for live overlays only.
