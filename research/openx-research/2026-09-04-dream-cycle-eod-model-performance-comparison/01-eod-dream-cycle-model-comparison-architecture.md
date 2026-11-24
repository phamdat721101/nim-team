# 01 — End-of-Day Dream Cycle Model Performance Comparison Architecture

> **Session**: `research/openx-research/2026-09-04-dream-cycle-eod-model-performance-comparison`  
> **Date**: 2026-09-04  
> **Target Substrate**: HyperMove REM Dream Cycle + OpenX Gateway (:7411) + Next.js Portal (:3010)

---

## 1. System Overview & The Day-to-Night Lifecycle

Modern autonomous agents do not operate with a static single model. Development teams routinely run agents across multiple foundation models to balance speed, intelligence, and token cost. However, without an automated consolidation layer, developers have no systematic way to know at the end of the day:
- Which model was most cost-effective for research?
- Which model caused tool execution errors or hallucinations?
- Which model achieved the highest first-turn verification pass rate?

The **Dream Cycle End-of-Day (EOD) Model Review** solves this through a continuous 24-hour cycle:

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        24-HOUR AGENT MODEL REVIEW LIFECYCLE                            │
└────────────────────────────────────────────────────────────────────────────────────────┘
                                            │
   ┌────────────────────────────────────────┴────────────────────────────────────────┐
   ▼                                                                                 ▼
[DAYTIME: REAL-TIME EXECUTION]                                    [END-OF-DAY: DREAM CONSOLIDATION]
Agent executes tasks across multiple models                       Gateway triggers 6-Stage Dream Cycle
• gemini-3.8-flash (Research & Data)                              • Ingests 24h task telemetry & episodes
• gemini-2.5-pro (Complex Synthesis)                              • Clusters by [Task Category] × [Model]
• claude-3.7-sonnet (Smart Contract Audit)                        • Calculates Verification Pass & CPST
• deepseek-v3 (Code Generation)                                   • Generates Morning Brief Model Matrix
                                            │                                        │
                                            └────────────────────┬───────────────────┘
                                                                 ▼
                                               [PORTAL: DEVELOPER DECISION COCKPIT]
                                               • Visual Model Benchmark Leaderboard
                                               • Category-by-Category Win Badges
                                               • 1-Click "Apply Recommended Routing"
```

---

## 2. Daytime Data Collection Contract

During daytime execution, every task completion emits telemetry containing model identification and execution metrics over `POST /v1/agent/telemetry`:

```typescript
export interface ModelTaskExecutionRecord {
  task_id: string;
  agent_id: string;
  task_category: 'research' | 'code_audit' | 'transaction' | 'routing' | 'general';
  model_id: string;              // e.g. "gemini-3.8-flash", "claude-3.7-sonnet"
  provider: string;              // e.g. "google", "anthropic", "deepseek"
  latency_ms: number;
  tokens: {
    input: number;
    output: number;
    cached_prompt: number;       // from nim-cache
    reasoning: number;
  };
  enforcer_verification: {
    passed_first_turn: boolean;  // passed without healing
    heals_needed: number;        // retry attempts under nim-enforcer
    status: 'passed' | 'failed' | 'circuit_broken';
  };
  tools_invoked: string[];
  tool_errors_count: number;
  cost_micro_usdc: number;       // micro-precision actual cost
}
```

---

## 3. The 6-Stage EOD Dream Cycle Comparative Pipeline

At the end of the day (e.g. 23:00 UTC or upon explicit operator request), the Gateway calls:
`POST /v1/agents/:agentId/dream/trigger` with an on-chain XRPL testnet settlement (0.05 RLUSD).

HyperMove's Dream Cycle processes the day's records through 6 specialized stages:

### Stage 1: Ingestion & Telemetry Normalization
- Aggregates all $N$ tasks completed by the agent over the past 24 hours.
- Normalizes token costs using provider-specific pricing matrices ($/1M tokens for input, output, and cached prompt).

### Stage 2: 2D Matrix Clustering (`[Category] × [Model]`)
- Rather than clustering purely by topic embeddings, the algorithm constructs a 2-dimensional cluster space:
  $$\text{Cluster}(c, m) = \{ \text{task}_i \mid \text{category}(\text{task}_i) = c \land \text{model}(\text{task}_i) = m \}$$
- Grouping examples:
  - `(research, gemini-3.8-flash)`
  - `(research, gemini-2.5-pro)`
  - `(code_audit, claude-3.7-sonnet)`
  - `(code_audit, deepseek-v3)`

### Stage 3: Quantitative Metric Synthesis
For each cluster $(c, m)$, the cognitive pipeline computes:

1. **Verification Pass Rate ($VPR$)**:
   $$VPR(c, m) = \frac{\sum \mathbb{I}(\text{status} = \text{'passed'})}{|\text{Tasks}(c, m)|} \times 100\%$$

2. **First-Turn Quality Score ($FTQ$)**:
   $$FTQ(c, m) = \frac{\sum \mathbb{I}(\text{heals\_needed} = 0)}{|\text{Tasks}(c, m)|} \times 100\%$$

3. **Cost Per Successful Task ($CPST$)**:
   $$CPST(c, m) = \frac{\sum \text{cost\_micro\_usdc}(\text{Tasks}(c, m))}{\sum \mathbb{I}(\text{status} = \text{'passed'})}$$

4. **Latency Profile**:
   - $\text{p50\_latency}$ (median responsiveness)
   - $\text{p95\_latency}$ (worst-case tail latency)

### Stage 4: Pareto-Optimal Routing Frontier
The consolidation engine plots each model on a 3-axis Pareto curve:
- **Axis 1**: Verification Accuracy ($VPR$)
- **Axis 2**: Unit Cost ($CPST$)
- **Axis 3**: Wall-Clock Latency ($\text{p50}$)

A model $M_1$ dominates $M_2$ in category $c$ if:
$$VPR(M_1) \ge VPR(M_2) \land CPST(M_1) \le CPST(M_2) \land \text{Latency}(M_1) \le \text{Latency}(M_2)$$
with at least one strict inequality.

If no single model dominates, the engine applies the **Dev-Team Preference Weighting** (e.g. Accuracy $\times 0.5$ + Cost $\times 0.3$ + Latency $\times 0.2$).

### Stage 5: Anomaly Pruning & Network Outlier Rejection
- Filters out tasks where errors were caused by external infrastructure outages (e.g. HTTP 502 Bad Gateway from a third-party RPC) rather than model reasoning failures.
- Ensures models are not penalized for network-level drops.

### Stage 6: The Morning Brief Model Digest & Constraints Promotion
Dream Cycle generates two concrete outputs:
1. **The Human-Readable Morning Brief**: A structured Markdown scorecard rendered on the portal dashboard.
2. **Promoted Dynamic Routing Rules**: Submits structured routing constraints into the agent's wake context (`GET /v1/agents/:id/wake`):
   ```json
   {
     "type": "model_routing_rule",
     "rules": [
       { "category": "research", "recommended_model": "gemini-3.8-flash", "rationale": "97.6% VPR at 12.8x lower cost" },
       { "category": "code_audit", "recommended_model": "claude-3.7-sonnet", "rationale": "100% FTQ with 0 heals" }
     ]
   }
   ```

---

## 4. End-to-End Sequence Flow

```mermaid
sequenceDiagram
    autonumber
    participant Agent as Agent Worker (Kiro/ADK)
    participant Gateway as OpenX Gateway (:7411 SQLite)
    participant HyperMove as HyperMove Dream Cycle
    participant Portal as OpenX Portal (:3010)
    participant Dev as Dev Team Operator

    Note over Agent,Gateway: DAYTIME TASK EXECUTION (8:00 - 23:00)
    loop Each Task Completed
        Agent->>Gateway: POST /v1/agent/telemetry (model, latency, tokens, heals, status)
        Gateway->>Gateway: Insert into SQLite WAL (telemetry_events)
    end

    Note over Gateway,HyperMove: END-OF-DAY CONSOLIDATION (23:00)
    Dev->>Gateway: POST /v1/agents/:id/dream/trigger (or automated cron)
    Gateway->>HyperMove: start_dream(agent_id, budget_usd: 0.05, xrpl_memo_proof)
    HyperMove->>HyperMove: Stage 1-5: 2D Clustering, VPR, CPST, Pareto Analysis
    HyperMove-->>Gateway: Return Morning Brief + Model Performance Matrix

    Note over Gateway,Portal: MORNING REVIEW (8:00 NEXT DAY)
    Dev->>Portal: Open http://localhost:3010/[agentId]/credit-model
    Portal->>Gateway: GET /v1/agents/:id/dream/latest
    Gateway-->>Portal: Deliver Morning Brief Scorecard
    Portal-->>Dev: Display Comparative Matrix & Category Winners
    Dev->>Portal: Click "Apply Recommended Routing"
    Portal->>Gateway: POST /v1/agents/:id/model-routing
    Gateway-->>Agent: Dynamic router updates agent default model per category
```
