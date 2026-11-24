# 02 — Manager Decision Matrix & Workload Optimization Playbook

> **Session**: `research/openx-research/2026-09-04-manager-portal-performance-decision-flow`  
> **Date**: 2026-09-04  
> **Target Persona**: Engineering Managers & AI Ops Architects  
> **Target Substrate**: OpenX Developer Portal (XRPL Native Edition) + HyperMove Dream Cycle

---

## 1. The 4 Manager Decision Levers

In the upgraded OpenX Developer Portal, engineering managers operate 4 distinct levers to balance **accuracy**, **cost**, **throughput**, and **security**:

```
                                  MANAGER DECISION COCKPIT
                                             │
         ┌──────────────────┬────────────────┴─────────────────┬──────────────────┐
         ▼                  ▼                                  ▼                  ▼
┌──────────────────┐ ┌──────────────────┐             ┌──────────────────┐ ┌──────────────────┐
│     LEVER 1:     │ │     LEVER 2:     │             │     LEVER 3:     │ │     LEVER 4:     │
│  DYNAMIC MODEL   │ │  CONCURRENCY &   │             │ TREASURY & VAULT │ │ QUALITY & PROMPT │
│     ROUTING      │ │  THROTTLING RATE │             │  ECONOMIC LIMITS │ │ GUARD ENFORCEMENT│
└──────────────────┘ └──────────────────┘             └──────────────────┘ └──────────────────┘
  - Re-allocate        - Adjust max tasks               - Top up XLS-65    - Promote Dream
    traffic %            in flight (1..20)                treasury vault     Cycle lessons
  - Promote winner     - Nightly batching               - Set XLS-75 tx    - Add strict JSON
  - Demote broken        for heavy research               limit per key      schema validation
```

---

## 2. Quantitative Decision Matrix

The portal evaluates incoming telemetry against defined operational thresholds to recommend specific manager decisions:

| Operational Metric | Alert Condition | Root Cause Diagnosis | Recommended Manager Decision | Portal Execution Mechanism |
| :--- | :--- | :--- | :--- | :--- |
| **Verification Pass Rate ($VPR$)** | $VPR < 90\%$ in category | Model hallucinating schemas or failing mathematical checks. | **Demote Model** from primary category; enforce high-reasoning fallback model. | Toggle model off in **Model Leaderboard**; click *Save Routing*. |
| **Cost Per Success ($CPST$)** | $CPST > 5\times$ category benchmark | Over-provisioned heavy model used for simple ingestion/synthesis. | **Reallocate to Fast Model** (`gemini-3.8-flash`) with prefix caching. | Click **"Apply Recommended Routing"** on EOD Benchmark card. |
| **Latency ($p95$)** | $p95 > 5,000\text{ ms}$ on interactive tasks | High token generation count or slow model server queuing. | **Throttle Max Output Tokens** or switch to low-latency LPU/Flash endpoints. | Adjust `max_output_tokens` slider in *Agent Config*. |
| **Enforcer Heal Rate** | $\text{Heals} > 0.25\text{ / task}$ | Ambiguous prompt instructions or incompatible tool schemas. | **Promote Strict Guard Constraint** into system prompt. | Click *Promote Lesson to Guard* in **Dream Cycle Insights**. |
| **XLS-75 Quota Burn** | Operational wallet balance $< 20\%$ daily cap | High sprint volume or gas/fee spikes. | **Authorize Operational Top-Up** from XLS-65 vault via Xaman wallet. | Sign 1-click Payment transaction in **Wallet & Audit**. |

---

## 3. Workload Optimization Mathematics

### 3.1 The Multi-Objective Optimization Problem
A manager seeks to minimize total cost while maintaining throughput and error bounds:

$$\min_{\vec{w}} \sum_{i \in \mathcal{C}} \sum_{m \in \mathcal{M}} w_{i,m} \cdot \text{Tasks}_i \cdot CPST_{i,m}$$

**Subject to constraints**:
1. **Quality Floor**: $\sum_{m} w_{i,m} \cdot VPR_{i,m} \ge VPR_{\min}^{(i)}$ (e.g. 99% for security audits, 95% for research).
2. **Latency Ceiling**: $\sum_{m} w_{i,m} \cdot \text{Latency}_{i,m}^{(p50)} \le T_{\max}^{(i)}$ (e.g. 1,500 ms for DEX routing).
3. **Weight Summation**: $\sum_{m} w_{i,m} = 1 \quad \forall i \in \mathcal{C}, \quad w_{i,m} \ge 0$.

Where:
- $\mathcal{C}$ = Set of task categories (`research`, `code_audit`, `dex_orders`).
- $\mathcal{M}$ = Set of available models (`gemini-3.8-flash`, `gemini-2.5-pro`, `claude-3.7-sonnet`, `deepseek-v3`).
- $w_{i,m}$ = Traffic allocation proportion of category $i$ assigned to model $m$.

### 3.2 Automated Dream Cycle Solver
During the nightly Dream Cycle run, the consolidation service computes the exact simplex solution across the previous 24 hours of real execution telemetry. The resulting weights $\vec{w}^*$ form the **Pareto-Optimal Routing Recommendation** surfaced in the portal.

---

## 4. Failure Recovery & Fallback Disciplines

What happens if an engineering manager applies an optimized model configuration, but the selected model experiences an unexpected API outage or provider rate-limit during the day?

### 4.1 Automated In-Harness Circuit Breakers
The agent runtime (`nim-skill runHarnessed`) does not rely on human intervention during live execution:

```
                  ┌───────────────────────────────┐
                  │ Task Dispatched to Primary    │
                  │ Model (e.g. gemini-3.8-flash) │
                  └──────────────┬────────────────┘
                                 │
                     Did task succeed verification?
                     ├── Yes ──> Emit Telemetry -> Ship Deliverable
                     │
                     └── No / API Error (HTTP 429/500)
                                 │
                     ┌───────────▼───────────┐
                     │ Tripped Circuit       │
                     │ Breaker (3 failures)  │
                     └───────────┬───────────┘
                                 │
                     ┌───────────▼────────────────────────┐
                     │ Failover to Designated Fallback    │
                     │ Model (e.g. gemini-2.5-pro)        │
                     └───────────┬────────────────────────┘
                                 │
                     ┌───────────▼────────────────────────┐
                     │ Notify Portal via Telemetry Webhook│
                     │ (State: 🟡 FALLBACK_ACTIVE)        │
                     └────────────────────────────────────┘
```

1. **Local Circuit Breaker**: If a model fails 3 consecutive attempts or returns 429/500 errors, the harness immediately falls back to the declared secondary model (`fallback_model`).
2. **Telemetry Tagging**: The fallback task is tagged with `fallback_triggered: true`, surfacing an amber warning badge in the manager's portal task view.
3. **Audit Log Persistence**: The failover event is recorded in `.nim/agent-support-log.md` and flagged for the next EOD Dream Cycle review.

---

## 5. Portal Audit Trail & Change Governance

Every action executed by a manager in the portal is governed by immutable on-chain and cryptographic records:

1. **Config Versioning**: Each routing update generates an incremental SHA-256 policy hash (e.g., `policy_dad85b11_v2`).
2. **Actor Attribution**: The manager's XLS-75 public key (`rDevManager92...`) is attached to the config update record.
3. **Rollback Capability**: In the **History & Rollback** sub-view, managers can revert to any prior configuration version with a single click, restoring the previous dispatch table in $< 500\text{ ms}$.
