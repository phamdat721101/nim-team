# TL;DR — Manager User Flow: Performance Analysis, Workload Optimization & Decision Making

> **Session**: `research/openx-research/2026-09-04-manager-portal-performance-decision-flow`  
> **Date**: 2026-09-04  
> **Target Persona**: Engineering Managers, AI Ops Leads, and Technical Product Managers  
> **Core Objective**: Define how managers navigate the OpenX Developer Portal, analyze agent performance, optimize model workloads, and execute operational decisions with zero downtime.

---

## 1. Executive Summary

Autonomous AI agents in production incur real economic costs (foundation model tokens, x402 settlement fees, and on-chain capital locks) while producing mission-critical deliverables. Without an integrated developer portal, engineering managers are blind to model-level ROI, trapped between over-provisioning expensive models or suffering high failure rates with cheaper models.

The **OpenX Developer Portal (XRPL Native Edition)**, upgraded with the **HyperMove Dream Cycle Service** and **Split-Screen Task Deliverables Reader**, provides a streamlined 5-stage workflow for managers:
1. **Open & Fleet Triage**: Log in via Web3/Xaman, inspect fleet-wide health, 24h spend vs. budget, and review the nightly Dream Cycle morning alert banner.
2. **Deep-Dive Task Audit**: Inspect running and past tasks in the Split-Screen Reader, verifying goal progress, execution steps, and rendered Markdown/JSON outputs.
3. **Analyze Model Performance**: Review the End-of-Day (EOD) 2D benchmark matrix (`[Category] × [Model]`), comparing models by **Cost Per Successful Task ($CPST$)**, Verification Pass Rate ($VPR$), and enforcer heal loops.
4. **Evaluate Optimization Trade-Offs**: Identify misallocated workloads (e.g., using expensive models for routine research) and model failure hotspots using interactive scenario projections.
5. **Execute Decisions with Zero Downtime**: Apply Pareto-optimal dynamic routing with 1 click, reallocate XLS-65 treasury quotas, or promote prompt guard constraints without disrupting in-flight tasks.

---

## 2. End-to-End Manager User Flow Diagram

```mermaid
sequenceDiagram
    autonumber
    actor Mgr as Engineering Manager
    participant Portal as OpenX Developer Portal UI
    participant Gateway as Agent Gateway Sidecar
    participant Dream as HyperMove Dream Cycle
    participant Agent as Autonomous Agent Host

    %% Stage 1: Triage
    Mgr->>Portal: 1. Opens portal & connects Xaman/SSO
    Portal->>Gateway: GET /v1/fleet/overview
    Gateway-->>Portal: 24h Spend, Active Agents, Alert Banner
    Portal-->>Mgr: Displays Fleet Dashboard & Morning Alert

    %% Stage 2: Task Inspection
    Mgr->>Portal: 2. Clicks Agent -> "Tasks & Deliverables"
    Portal->>Gateway: GET /v1/agents/:id/tasks?limit=50
    Gateway-->>Portal: Task list + Metadata + Rendered Deliverables
    Portal-->>Mgr: Split-Screen view (History on Left, Markdown Report on Right)

    %% Stage 3: Performance Review
    Mgr->>Portal: 3. Switches to "Credit Model & Benchmark"
    Portal->>Dream: GET /v1/agents/:id/eod-benchmark (Digest #dad85b11)
    Dream-->>Portal: 2D Matrix [Category × Model], CPST, VPR, Heals
    Portal-->>Mgr: Visual Scorecard: Efficiency Winner, Accuracy Winner, Spend

    %% Stage 4: Decision & Optimization
    Mgr->>Portal: 4. Reviews Pareto Recommendation (Flash for Research, Sonnet for Audit)
    Mgr->>Portal: 5. Clicks "[⚡ Apply Recommended Routing]"
    Portal->>Gateway: PATCH /v1/agents/:id/config (Dynamic Dispatch Policy)
    Gateway->>Agent: Hot-reloads nim-profile dispatch table
    Agent-->>Gateway: 200 OK (Zero Downtime reload)
    Gateway-->>Portal: 200 OK (Updated config version)
    Portal-->>Mgr: Instant Toast: "Routing policy updated to v2026-09-04-dad85b11"
```

---

## 3. Manager Decision Playbook Summary

| Trigger Observed in Portal | Root Cause Identified | Manager Decision & Action | Portal Mechanism | Expected Impact |
| :--- | :--- | :--- | :--- | :--- |
| **High Daily Spend ($45+ for 50 tasks)** | Expensive frontier model (`gemini-2.5-pro`) assigned to routine research. | Route research traffic (80%) to `gemini-3.8-flash`. | Click **"Apply Recommended Routing"** on Benchmark card. | **73.8% cost reduction** ($13.58/day saved), identical deliverable quality. |
| **High Enforcer Heal Rate (0.42 heals/task)** | Cheap model (`deepseek-v3`) breaking JSON schemas on tool calling. | Demote model from transactional routing; restrict to draft summarization. | Toggle model off in dynamic dispatch table. | **Zero schema crashes**, latency reduced from 4.1s to 1.1s. |
| **Critical Audit Failure Risk** | High-value smart contract tasks routed to non-reasoning model. | Enforce `claude-3.7-sonnet` for all `code_audit` and `smart_contracts`. | Lock category in Routing Table. | **100% first-turn verification pass**, eliminate undetected code vulnerabilities. |
| **Treasury Quota 85% Exhausted** | High sprint workload consuming operational funds. | Top up agent's operational vault or increase XLS-75 daily limit from 50 to 100 RLUSD. | Xaman Wallet one-click signature in **"Wallet & Audit"** tab. | Ensures uninterrupted 24/7 autonomous agent execution. |

---

> **Locked sentence:** The upgraded OpenX Developer Portal empowers engineering managers to transition from reactive troubleshooting to proactive governance by combining fleet-wide task inspection with EOD Dream Cycle model benchmarking, enabling empirical workload optimization and 1-click dynamic routing deployment with zero downtime.
