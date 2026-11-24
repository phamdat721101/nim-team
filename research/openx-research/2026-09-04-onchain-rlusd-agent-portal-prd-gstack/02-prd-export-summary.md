# 02 — PRD 010 Export Summary & Cross-Repository Tracking Guide

> **Session**: `research/openx-research/2026-09-04-onchain-rlusd-agent-portal-prd-gstack`  
> **Date**: 2026-09-04  
> **Source Workspace**: `bd-team` (`research/openx-research/`)  
> **Target Workspace**: `../../openx/xrpl-openx-portal` (`docs/prd/`, `docs/features/`, `docs/state/`)  

---

## 1. Exported Artifacts Overview

The comprehensive PRD and delivery specifications have been compiled and exported into the target repository `../../openx/xrpl-openx-portal`:

| Export Destination Path | Document Type | Description |
| :--- | :--- | :--- |
| [`../../openx/xrpl-openx-portal/docs/prd/010-onchain-rlusd-agent-tracking-and-developer-suite.md`](file:///Users/phamdat/openx/xrpl-openx-portal/docs/prd/010-onchain-rlusd-agent-tracking-and-developer-suite.md) | Master PRD | Complete specification of on-chain RLUSD tracking, split-screen task deliverables reader, EOD Dream Cycle model benchmarking, and non-custodial key governance. |
| [`../../openx/xrpl-openx-portal/docs/features/onchain-rlusd-agent-tracking-dev-suite-map.md`](file:///Users/phamdat/openx/xrpl-openx-portal/docs/features/onchain-rlusd-agent-tracking-dev-suite-map.md) | System Map | `nim-deliver` system map with 5 seams, 5 edge proofs (`EDGE-01`..`EDGE-05`), input/processing/output flows, and chaos edge defenses. |
| [`../../openx/xrpl-openx-portal/docs/state/active_session.md`](file:///Users/phamdat/openx/xrpl-openx-portal/docs/state/active_session.md) | Active State | Appended immutable session block linking current goal, latest outputs, attempted solutions, and Phase 1 next steps. |

---

## 2. Cross-Repository Tracking Connection

To maintain synchronized operational context across workspaces, the connection between `bd-team` and `../../openx/xrpl-openx-portal` is maintained through three touchpoints:

```
┌───────────────────────────────────────┐             ┌─────────────────────────────────────────┐
│          BD-TEAM WORKSPACE            │             │        XRPL-OPENX-PORTAL REPO           │
│   (/Users/phamdat/biz-team/bd-team)   │             │   (/Users/phamdat/openx/xrpl-openx-...) │
└───────────────────┬───────────────────┘             └────────────────────┬────────────────────┘
                    │                                                      │
                    │ 1. Research & Architectural Synthesis                │
                    ├─────────────────────────────────────────────────────>│ • docs/prd/010-...
                    │                                                      │ • docs/features/...-map.md
                    │ 2. Offline Static Reader                             │
                    │ • research-data.js (1,906 files)                     │
                    │ • index.html (#report tab)                           │
                    │                                                      │
                    │ 3. State & Handshake Continuity                      │
                    │ • docs/state/active_session.md                       │ • docs/state/active_session.md
                    │<─────────────────────────────────────────────────────┤   (Session 2026-09-04T13:54:00Z)
                    │                                                      │
```

---

## 3. Code Touchpoints for Phase 1 Implementation

When engineering engineers commence code implementation in `../../openx/xrpl-openx-portal`, the primary files to modify are:

1. **Gateway Telemetry Schema**:
   - `gateway/src/types/agentIngestion.ts`: Add `model_id`, `tokens_consumed`, `enforcer_outcome`, `output_content`, and `artifacts` to `AgentTelemetryPayload`.
2. **Database Migration / Tables**:
   - `gateway/src/services/usageLedger.ts` & `gateway/src/db.ts`: Add table `agent_tasks` and indexes on `(agent_id, created_at, category)`.
3. **Split-Screen Task UI**:
   - `portal/src/app/[agentId]/tasks/page.tsx`: Build split-screen task history (left) and deliverable reader (right).
4. **On-Chain XRPL Service**:
   - `gateway/src/services/xrplRlusdService.ts`: Implement `gateway_balances` extraction and `ensureTrustLine` with `tfSetNoRipple`.
5. **EOD Model Benchmark & Hot Reload Route**:
   - `gateway/src/routes/agentConfig.ts`: Implement `PATCH /v1/agents/:agentId/config` for zero-downtime routing hot reload.
   - `portal/src/app/[agentId]/credit-model/page.tsx`: Embed `ModelBenchmarkCockpit.tsx`.
