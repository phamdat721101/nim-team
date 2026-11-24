# 01 — Local Prompt Sync Architecture & Execution Specification

> **Session**: `research/xrpl/2026-09-04-sync-agent-data-to-xrpl-portal-prompt`  
> **Date**: 2026-09-04  
> **Source Prompt**: `research/openx-research/2026-08-27-agent-connection-db-persistence-and-tracking-prd/05-copy-paste-agent-connection-prompt-local-vps.md`  
> **Target Substrate**: OpenX Gateway Sidecar (`:7411`), Portal Management Studio (`:3010`), and `xrpl-openx-portal`  

---

## 1. The Local Prompt Contract

The synchronization adheres strictly to the safe operational instructions codified in **PRD 003 / 004**:
- **Safety Invariant**: No raw prompts, private keys, wallet seeds, or confidential business files are transmitted.
- **Data Grounding**: Emits observed telemetry only. Rejects synthetic estimations.
- **Idempotency**: Usage events and working log entries use unique, deterministic UUIDs or hash-based event IDs.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                          LOCAL AGENT PROMPT EXECUTION FLOW                             │
└───────────────────────────────────┬────────────────────────────────────────────────────┘
                                    │
    ┌───────────────────────────────┼───────────────────────────────┐
    ▼                               ▼                               ▼
┌───────────────────────┐       ┌───────────────────────┐       ┌───────────────────────┐
│ 1. HEALTH & SYNC      │       │ 2. TASKS & LOGS       │       │ 3. ECONOMICS & MEMORY │
│ • GET /health         │ ----> │ • POST /telemetry     │ ----> │ • POST /usage-events  │
│ • POST /v1/agent/sync │       │ • POST /working-log   │       │ • POST /memory/episode│
│   (tools & skills)    │       │   (seq 0..4 stepper)  │       │ • POST /candidate     │
└───────────────────────┘       └───────────────────────┘       └───────────────────────┘
                                    │
                                    ▼
                        ┌───────────────────────┐
                        │ 4. 5-STAGE READ VERIFY│
                        │ • GET /v1/agents/:id  │
                        │ • GET /activity       │
                        │ • GET /telemetry      │
                        │ • GET /usage-detail   │
                        │ • GET /tasks/:taskId  │
                        └───────────────────────┘
```

---

## 2. Gateway API Endpoint Mapping

| Step | Gateway Route | HTTP Method | Payload Content | UI Impact in Portal |
| :--- | :--- | :--- | :--- | :--- |
| **1** | `/health` | `GET` | Null | Confirms gateway process and SQLite WAL liveness. |
| **2** | `/v1/agent/sync` | `POST` | `agent_id`, `model`, `tools[]`, `skills[]`, `plan_id` | Flips agent from `offline` to `online` on Studio Hub. |
| **3** | `/v1/agent/telemetry` | `POST` | `task_id`, `task_title`, `model`, `tokens`, `status: 'success'`, `deliverable_markdown` | Populates Task History list in `/[agentId]/tasks`. |
| **4** | `/v1/agents/:id/tasks/:taskId/working-log` | `POST` | `event_id`, `sequence`, `phase`, `kind`, `progress_pct`, `markdown` | Renders multi-step chronological stepper in Deliverables Reader. |
| **5** | `/v1/agent/usage-events` | `POST` | `event_id`, `model_usage`, `tool_calls`, `nim_savings` | Populates public token consumption and cost charts in `/[agentId]/credit-model`. |
| **6** | `/v1/agent/memory/episode` | `POST` | `episode_type`, `summary`, `confidence`, `entities[]` | Populates Wake Context and Dream Cycle lesson candidates in `/[agentId]/dream-cycle`. |
| **7** | `/v1/agent/skills/candidate` | `POST` | `skill_slug`, `display_name`, `capability_ids[]` | Surfaces candidate skills for human audit in `/[agentId]/auditor`. |

---

## 3. Execution Verification via `sync-xrpl-research-to-portal.ts`

The execution was codified and executed using [`scripts/sync-xrpl-research-to-portal.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/sync-xrpl-research-to-portal.ts):

```bash
npx tsx sync-xrpl-research-to-portal.ts
```

### Execution Log Summary
```
================================================================================
   SYNCING LATEST XRPL RESEARCH AGENT DATA TO XRPL-AGENT-PORTAL
================================================================================
Gateway Base URL: http://localhost:7411
Agent ID:         531167d0-4b80-41f7-84d6-2b63ad750855
Model:            gemini-3.8-flash
Plan ID:          pro

1. Verifying Gateway Health...
   ✓ Gateway is ONLINE (openx-deep-research-analyst-gateway, db: /Users/phamdat/openx/xrpl-openx-portal/gateway/.openx/openx-gateway.db)

2. Syncing Agent Capabilities, Tools, and Skills...
   ✓ Agent Synchronized: state=online, seen_at=2026-09-04T15:11:45.461Z

3. Submitting 3 XRPL Research Tasks & Chronological Working Logs...
   ▶ Submitting Task: [task-xrpl-rlusd-scope-20260904] "Scope Down BD-Team Research Agents to On-Chain RLUSD & Trustline Intelligence"
      ✓ Telemetry Ingested (tokens: 2450, latency: 1840ms)
      ✓ Working Log [Seq 0..4]: started -> phase -> decision -> artifact -> completed
      ✓ Usage Event Ingested (cached tokens: 8200, nim savings: 7200)

   ▶ Submitting Task: [task-xrpl-eod-dream-cycle-20260904] "End-of-Day Agent Model Performance Review via Dream Cycle Service"
      ✓ Telemetry Ingested (tokens: 3120, latency: 1420ms)
      ✓ Working Log [Seq 0..3]: started -> phase -> decision -> completed
      ✓ Usage Event Ingested (cached tokens: 11400, nim savings: 9600)

   ▶ Submitting Task: [task-xrpl-prd010-gstack-20260904] "Gstack-Verified PRD 010: On-Chain RLUSD Agent Tracking & Fleet Management Suite"
      ✓ Telemetry Ingested (tokens: 4800, latency: 2890ms)
      ✓ Working Log [Seq 0..3]: started -> phase -> artifact -> completed
      ✓ Usage Event Ingested (cached tokens: 14200, nim savings: 12000)

4. Syncing Reusable Memory Episodes (XRPL Research Lessons)...
   ✓ Memory Episode Recorded: "Mandatory tfSetNoRipple (0x00020000) must be set on all agent RLU..."
   ✓ Memory Episode Recorded: "XLS-30 native AMM pool for XRP/RLUSD holds $48.6M liquidity at 0...."
   ✓ Memory Episode Recorded: "Nightly Dream Cycle clusters agent episodes by [Category] x [Mode..."

5. Registering Candidate Skills...
   ✓ Candidate Skill Registered: "RLUSD On-Chain Auditor & Reserve Guard" (rlusd-onchain-auditor)
   ✓ Candidate Skill Registered: "EOD Dream Cycle Model Evaluator" (eod-model-evaluator)

6. Running Read-Only Verification Checks...
   ✓ GET /health                                                  : 200 OK
   ✓ GET /v1/agents/:id                                           : 200 OK
   ✓ GET /v1/agents/:id/activity                                  : 200 OK
   ✓ GET /v1/agent/telemetry?agentId                              : 200 OK
   ✓ GET /v1/agents/:id/usage-detail                              : 200 OK
   ✓ GET /v1/agents/:id/tasks                                     : 200 OK
   ✓ GET /v1/agents/:id/tasks/task-xrpl-rlusd-scope-20260904      : 200 OK
```

All data now lives persistently in SQLite WAL mode and renders seamlessly across `http://localhost:3010`.
