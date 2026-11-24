# 01 — End-to-End Manager User Flow Specification: OpenX Developer Portal

> **Session**: `research/openx-research/2026-09-04-manager-portal-performance-decision-flow`  
> **Date**: 2026-09-04  
> **Target Persona**: Engineering Managers, AI Ops Leads, DevOps & Technical PMs  
> **Target Substrate**: OpenX Developer Portal (XRPL Native Edition) + HyperMove Dream Cycle

---

## 1. Persona Profile & Manager Mental Model

| Attribute | Profile Description |
| :--- | :--- |
| **Role** | Engineering Manager / AI Operations Lead |
| **Primary Responsibility** | Maintain agent fleet availability ($\ge 99.5\%$), deliverable correctness ($VPR \ge 95\%$), and budget discipline ($< 100$ RLUSD/day). |
| **Pain Points Before Upgrade** | - Blind to model-level spend (only saw aggregate API bills at month end).<br>- No visibility into whether cheap models actually succeeded or required costly multi-turn heal loops.<br>- Inability to inspect real agent deliverables without SSHing into VPS instances.<br>- Fear of changing agent configurations due to downtime risks. |
| **Desired Workflow** | Morning review in $< 5$ minutes: Inspect fleet health $\to$ Audit flagged tasks $\to$ Review EOD model efficiency $\to$ Click to optimize routing $\to$ Close portal. |

---

## 2. Detailed Step-by-Step User Journey

### Stage 1: Access, Org Scoping & Fleet Triage (00:00 - 01:00)

1. **Authentication & Connection**:
   - The manager navigates to `https://portal.openx.ai` (or local `http://localhost:3010`).
   - Authenticates using their Web3 wallet (Xaman QR code on mobile or browser extension) or corporate SSO.
   - The portal resolves their connected XRPL account (`rDevManager92...`) and validates their **XLS-75 Manager Role** permissions on the company treasury vault.
2. **Organization & Project Scope**:
   - Selects workspace: `Org: FinTech Automations > Fleet: Liquidity & Market Intelligence`.
3. **Macro Fleet Overview Dashboard**:
   - **Agent Fleet Status Grid**:
     - `Deep Research Analyst` (`531167d0...`): 🟢 ONLINE · Idle · 84 tasks completed today.
     - `XRPL Arbitrage Bot` (`9a4b2c11...`): 🟢 ONLINE · Running task `tx_scan_882` · 42 tasks completed.
     - `Compliance & AML Agent` (`3f81e09a...`): 🟡 WARNING · 2 tasks failed schema validation.
   - **Economic Summary Banner**:
     - 24h Spend: **42.50 RLUSD** (out of 100.00 RLUSD daily budget cap).
     - Token Thrift Savings: **$13.58 USDC (73.8%)** saved via `nim-cache` prompt prefix reuse.
   - **Morning Alert Toast**:
     - *"🌙 HyperMove Dream Cycle Run #dad85b11 completed at 00:00 UTC. 142 episodes consolidated. 1 optimization opportunity detected: Switch research tasks to gemini-3.8-flash to save $12.40/day."*

```
+---------------------------------------------------------------------------------------------------------------+
| OpenX Developer Portal  [Org: FinTech Automations]  [rDevManager92...] [XLS-75 Lead] [● XRPL Mainnet]        |
+---------------------------------------------------------------------------------------------------------------+
| 📊 FLEET HEALTH OVERVIEW                                                                                       |
| Active Agents: 3/3 Online | 24h Spend: 42.50 RLUSD / 100.00 Cap | Fleet Pass Rate: 97.2% | Avg Latency: 1.42s     |
| [🔔 ALERT: EOD Dream Cycle #dad85b11 suggests switching Research to Flash to save 73.8% spend] [Review Now]  |
+---------------------------------------------------------------------------------------------------------------+
```

---

### Stage 2: Agent Deep-Dive & Deliverables Inspection (01:00 - 02:30)

The manager clicks on `Deep Research Analyst` (`531167d0...`) to investigate what the agent accomplished and verify output quality.

1. **Navigation**: Clicks the **`Tasks & Deliverables`** tab (`/[agentId]/tasks`).
2. **Filter & Sort**:
   - Uses the top filter bar: Selects `Status: All`, `Category: Research`, `Time: Past 24h`.
3. **Split-Screen Task Reader Interaction**:
   - **Left Pane (Task History)**:
     - The manager sees a chronological feed of tasks.
     - Selects task `task-8491` (*"Synthesize XRPL XLS-65 Vault Yield Curves against Aave v3"*).
     - Badges indicate: `Model: gemini-3.8-flash`, `Duration: 1.84s`, `Tokens: 2,410`, `Enforcer: PASS (0 Heals)`, `Cost: $0.0018`.
   - **Right Pane (Rich Markdown Deliverables Reader)**:
     - **Execution Stepper**: Displays verified milestones:
       - `[✓] Ingested raw rates from Ripple AMM pools & Aave Oracle`
       - `[✓] Calculated basis point spread (Spread: +142 bps for XLS-65)`
       - `[✓] Verified arithmetic and JSON schema with nim-enforcer`
     - **Artifact Chips**: Clicks `[📄 yield-comparison.md]` and `[📊 spread-matrix.json]`.
     - **Rendered Output**: Inspects the full GitHub-flavored Markdown deliverable complete with tables and mermaid flowcharts directly in the browser—with zero need to inspect server logs.

```
+---------------------------------------------------------------------------------------------------------------+
| Tasks & Deliverables > Deep Research Analyst                                                                  |
+-------------------------------------------------------+-------------------------------------------------------+
| TASK HISTORY (Filter: Past 24h · 84 Tasks)            | DELIVERABLE INSPECTOR: task-8491                      |
|                                                       |                                                       |
| [● COMPLETED] task-8491 (12 mins ago)                 | Goal: "Synthesize XRPL XLS-65 Vault Yield Curves"     |
| XLS-65 Vault Yield Curves                             | Model: gemini-3.8-flash | Latency: 1.84s | Spend: $0.0018|
| Model: gemini-3.8-flash · 1.84s · $0.0018             | Verification: ✅ First-Turn Pass (0 enforcer heals)   |
|                                                       |                                                       |
| [● COMPLETED] task-8490 (28 mins ago)                 | ----------------------------------------------------- |
| Smart Contract Security Audit #42                     | # Executive Summary: XLS-65 vs Aave v3 Yield Curves   |
| Model: claude-3.7-sonnet · 3.12s · $0.0240            |                                                       |
|                                                       | XLS-65 single-asset vaults demonstrate a +142 bps     |
| [⚠️ HEALED] task-8489 (45 mins ago)                   | yield spread over Aave v3 supply rates due to native  |
| DEX Orderbook Volume Scan                             | XRPL AMM fee recycling...                             |
| Model: deepseek-v3 · 4.20s · $0.0042 (2 heals)        |                                                       |
+-------------------------------------------------------+-------------------------------------------------------+
```

---

### Stage 3: Model Performance & EOD Dream Cycle Review (02:30 - 03:30)

The manager notices `task-8489` was marked `[⚠️ HEALED]` and cost more than anticipated. They switch to the **`Credit Model & Benchmark`** tab (`/[agentId]/credit-model`) to audit model performance across the entire day.

1. **Review High-Level Benchmark Cards**:
   - **Efficiency Winner**: `gemini-3.8-flash` ($0.0014 CPST, 1,120ms p50, 97.6% pass rate).
   - **Accuracy Winner**: `claude-3.7-sonnet` (100% pass rate, 0 heals, $0.0240 CPST).
   - **Daily Token Thrift**: 806k tokens cached, saving $13.58.
2. **Inspect 2D Comparative Leaderboard**:
   - The manager sorts by **Cost per Successful Task ($CPST$)**:
     - *Observation 1 (Over-spending)*: 38 research tasks ran on `gemini-2.5-pro` at $0.0182/task. The output quality was identical to `gemini-3.8-flash` ($0.0014/task). Total waste: **$0.64 on this agent alone, scaling to ~$20/day across 30 agents**.
     - *Observation 2 (Reliability Failure)*: 12 routing tasks ran on `deepseek-v3`. While advertised as low-cost ($0.0010 base), 33% of executions broke tool-calling schemas, requiring 2 retry turns that drove effective CPST up to **$0.0038/task** and latency to 4.1s.
     - *Observation 3 (Mission-Critical Zero-Defects)*: 20 smart contract audit tasks ran on `claude-3.7-sonnet`. Verification pass rate was 100.0% with zero enforcer retries.

---

### Stage 4: Workload Simulator & Trade-Off Evaluation (03:30 - 04:15)

In the **Dynamic Routing & Workload Optimization** section of the portal, the manager reviews the recommendation generated by the Dream Cycle:

```json
{
  "recommendation_id": "rec-2026-09-04-dad85b11",
  "policy_name": "Pareto-Optimal Cost-Thrift v2",
  "routing_rules": [
    {
      "category": "research_and_synthesis",
      "allocation_percent": 80,
      "primary_model": "gemini-3.8-flash",
      "fallback_model": "gemini-2.5-pro",
      "rationale": "97.6% verification pass rate at 12.8x lower CPST ($0.0014 vs $0.0182)."
    },
    {
      "category": "smart_contract_audit",
      "allocation_percent": 15,
      "primary_model": "claude-3.7-sonnet",
      "fallback_model": "gemini-2.5-pro",
      "rationale": "100.0% first-turn pass rate. High security stakes require zero defect tolerance."
    },
    {
      "category": "dex_order_dispatch",
      "allocation_percent": 5,
      "primary_model": "gemini-3.8-flash",
      "context_injection": "115-token XrplDecisionContextCard",
      "rationale": "Sub-second execution (840ms) essential for DEX mempool routing."
    }
  ],
  "projected_daily_impact": {
    "cost_savings": "73.8%",
    "daily_dollar_savings": "$13.58 RLUSD",
    "projected_pass_rate": "98.9%",
    "latency_reduction": "44.2%"
  }
}
```

The manager slides the **"Risk Tolerance"** dial between *Maximum Thrift* (100% Flash) and *Maximum Defense* (Pro/Sonnet only). The Dream Cycle recommendation sits at the optimal elbow of the Pareto frontier.

---

### Stage 5: Decision-Making & 1-Click Zero-Downtime Execution (04:15 - 05:00)

The manager decides to execute the optimization across the fleet.

1. **Action 1: Dynamic Routing Deployment**:
   - The manager clicks the primary action button:
     `[⚡ Apply Recommended Routing to Agent Config]`
   - **Under the Hood**:
     - The portal issues an authenticated `PATCH /api/v1/agents/531167d0-4b80-41f7-84d6-2b63ad750855/config`.
     - The Gateway Sidecar validates the schema and updates `harness.profile.dispatch_table`.
     - The Agent Host hot-reloads the policy in memory.
     - **In-flight tasks continue uninterrupted**; subsequent tasks immediately route according to the new policy.
   - **UI Feedback**:
     - Green toast appears: *"✅ Dynamic routing policy updated to v2026-09-04-dad85b11. In-flight tasks preserved. Estimated daily savings: $13.58 RLUSD."*
2. **Action 2: Treasury & Vault Quota Alignment** (Optional):
   - Switches to the **`Wallet & Audit`** tab (`/[agentId]/auditor`).
   - Verifies the agent's XLS-75 scoped operational balance has 45.20 RLUSD remaining.
   - Since the optimized routing reduces daily burn from 42.50 RLUSD to ~11.00 RLUSD, the manager confirms no top-up is needed for the next 72 hours.
3. **Session Closure**:
   - The manager logs out or minimizes the dashboard. Total elapsed time: **4 minutes, 30 seconds**.
