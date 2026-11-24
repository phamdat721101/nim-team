# 02 — OpenX Portal UI: Model Performance & Benchmark Cockpit Spec

> **Session**: `research/openx-research/2026-09-04-dream-cycle-eod-model-performance-comparison`  
> **Date**: 2026-09-04  
> **Target Component**: Next.js 14 Management Studio (`portal/src/app/[agentId]/credit-model/page.tsx` & `dream-cycle/page.tsx`)

---

## 1. UI Layout Overview

The **Model Benchmark Cockpit** provides dev-teams with an intuitive, data-dense view of how foundation models performed across all tasks executed by an agent. It sits directly inside the **Credit Model & Pricing** and **Dream Cycle Bridge** tabs.

```
+---------------------------------------------------------------------------------------------------------+
| [OpenX LOGO]   OpenX Developer Portal [XRPL NATIVE]           [● XRPL Testnet] [XLS-75 Scoped] [rDev..]  |
+---------------------------------------------------------------------------------------------------------+
| [⚡ Tasks & Deliverables]  [🛠️ Skills & Tools]  [💳 Token Economics]  [🌙 Dream Cycle]  [🛡️ Wallet & Audit]|
+---------------------------------------------------------------------------------------------------------+
|                                  MODEL PERFORMANCE & EOD BENCHMARK                                      |
|                             Aggregated via HyperMove Dream Cycle (Run #dad85b11)                        |
|                                                                                                         |
| ┌───────────────────────────┐ ┌───────────────────────────┐ ┌───────────────────────────┐               |
| │ 🏆 EFFICIENCY WINNER      │ │ 🎯 ACCURACY WINNER        │ │ 💰 TOTAL SAVINGS TODAY    │               |
| │ gemini-3.8-flash          │ │ claude-3.7-sonnet         │ │ $13.58 USDC (73.8%)       │               |
| │ $0.0014 / successful task │ │ 100% verification pass    │ │ via nim-cache + routing   │               |
| │ 12.8x cheaper than Pro    │ │ 0 enforcer heals          │ │ 806k tokens saved         │               |
| └───────────────────────────┘ └───────────────────────────┘ └───────────────────────────┘               |
|                                                                                                         |
| 📊 Comparative Model Leaderboard (Past 24h · 142 Tasks)                                                 |
| +---------------------+-------+-------+-----------+---------+-----------+-------------+---------------+ |
| | Model Name          | Tier  | Tasks | Pass Rate | p50 Lat | Heals/Task| Total Spend | Cost / Success| |
| +---------------------+-------+-------+-----------+---------+-----------+-------------+---------------+ |
| | gemini-3.8-flash    | Fast  | 84    | 97.6%     | 1,120ms | 0.04      | $0.1176     | $0.0014 [Win] | |
| | gemini-2.5-pro      | Pro   | 38    | 94.7%     | 3,450ms | 0.08      | $0.6916     | $0.0182       | |
| | claude-3.7-sonnet   | Pro   | 20    | 100.0%    | 2,890ms | 0.00      | $0.4800     | $0.0240 [Acc] | |
| +---------------------+-------+-------+-----------+---------+-----------+-------------+---------------+ |
|                                                                                                         |
| 🧭 Pareto-Optimal Routing Recommendations (From EOD Dream Cycle Morning Brief)                          |
| ┌─────────────────────────────────────────────────────────────────────────────────────────────────────┐ │
│ │ • Research & Data Extraction (84 tasks): Assign to gemini-3.8-flash (97.6% accuracy, 12.8x cheaper)│ │
│ │ • Smart Contract Audit & FHE (20 tasks): Assign to claude-3.7-sonnet (100% 1st-turn pass, 0 heals)  │ │
│ │ • DEX Order & Mempool (38 tasks): Assign to gemini-3.8-flash with 115-token XrplContextCard         │ │
│ └─────────────────────────────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                                         |
│ [⚡ Apply Recommended Routing to Agent Config] (1-Click Update)    [📄 View Raw Dream Cycle JSON]        |
+---------------------------------------------------------------------------------------------------------+
```

---

## 2. Component Specifications

### 2.1 Top KPI Highlight Cards (`ModelBenchmarkKPICards.tsx`)
1. **Efficiency Winner Card**:
   - Computes $\min(CPST)$ across all models with $VPR \ge 90\%$.
   - Displays model name, unit cost per success, and cost delta multiplier compared to the next model.
2. **Accuracy Winner Card**:
   - Computes $\max(VPR)$ and $\min(\text{heals\_needed})$.
   - Renders 100% verification badge with emerald shield icon.
3. **Daily Token Savings Card**:
   - Computes total dollars saved via prompt prefix caching (`nim-cache`) and dynamic model routing compared to running all tasks on frontier Pro models.

### 2.2 Comparative Leaderboard Table (`ModelLeaderboardTable.tsx`)
- **Columns**:
  - `Model Name` (with provider icon: Google, Anthropic, DeepSeek).
  - `Tier Badge` (`Fast`, `Pro`, `Open-Weights`).
  - `Tasks Completed` (count).
  - `Verification Pass Rate` (with color-coded progress bar: $\ge 95\%$ green, $90-95\%$ cyan, $<90\%$ amber).
  - `p50 Latency` (ms).
  - `Enforcer Heals per Task` (measures hallucination/retry frequency).
  - `Total Spend ($)` (actual micro-USDC consumed).
  - `Cost per Successful Task ($)` (the ultimate efficiency metric).
  - `Grade` (`A+`, `A`, `B+`, `C`).
- **Sorting**: Click any column header to sort ascending/descending.

### 2.3 Recommended Routing Card (`ParetoRoutingCard.tsx`)
- Sourced directly from HyperMove Dream Cycle's `morning_brief.model_routing_recommendation`.
- Groups recommendations by **Task Category**:
  - *Research & General Synthesis*
  - *Code Generation & Smart Contract Security*
  - *Transaction Construction & Low-Latency Signing*
- Action CTA: **`Apply Recommended Routing`**:
  - Calls `POST /v1/agents/:agentId/model-routing` on the Gateway.
  - Updates the agent's dynamic dispatch configuration (`nim-profile`) with zero downtime.

---

## 3. Data Integration Contract (`GET /v1/agents/:agentId/model-performance`)

The Portal fetches this data from a dedicated Gateway endpoint:

```typescript
export interface ModelPerformanceResponse {
  ok: boolean;
  agent_id: string;
  evaluated_at: string;
  dream_run_id: string;
  total_tasks_24h: number;
  models: Array<{
    model_id: string;
    provider: string;
    tier: 'fast' | 'pro' | 'open-weights';
    tasks_count: number;
    pass_rate_pct: number;
    p50_latency_ms: number;
    p95_latency_ms: number;
    heals_per_task: number;
    total_cost_usd: number;
    cost_per_successful_task_usd: number;
    is_efficiency_winner: boolean;
    is_accuracy_winner: boolean;
    grade: 'A+' | 'A' | 'B+' | 'B' | 'C' | 'D';
  }>;
  category_assignments: Array<{
    category: string;
    recommended_model: string;
    current_model: string;
    rationale: string;
    savings_monthly_projected_usd: number;
  }>;
}
```
