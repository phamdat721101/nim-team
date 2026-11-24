# Product Requirement Document (PRD): OpenX Gateway SQLite Persistence & Agent Tracking

> **Session:** `research/openx-research/2026-08-27-agent-connection-db-persistence-and-tracking-prd/`  
> **Artifact:** `04-gstack-review-and-detailed-prd.md`  
> **Status:** Review Ready / Gstack Verified  
> **Date:** 2026-08-27

---

## 1. Product Header & Charter

| Attribute | Specification |
|---|---|
| **Product Name** | OpenX Agent Gateway & Studio Hub Tracking System |
| **Feature Name** | Embedded SQLite Persistence, Host Telemetry Adapter & Self-Service Token Vault |
| **Target Version** | v0.3.0 |
| **Owner / Lead** | phamdat721101 (@nxNim9) |
| **Gstack Review Status**| **Approved / Delivery-Ready** |
| **Target Repositories** | `openx-deep-research-analyst` (`gateway/`, `portal/`, `agent/`) |

### Charter Statement
Deliver an indestructible, zero-configuration embedded SQLite database engine for the OpenX Gateway Sidecar, paired with a host-level telemetry forwarding adapter and an agent self-service credential vault. Ensure 100% agent connection and data retention across app restarts, real-time Studio Hub task lifecycle visualization, and seamless single-container server deployment with zero external database and zero S3 dependencies.

---

## 2. Target Personas & User Journeys

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                               USER PERSONAS & JOURNEYS                                 │
├────────────────────────────┬────────────────────────────┬──────────────────────────────┤
│ 🤖 Autonomous CLI Agent    │ 👨‍💻 Human Operator / Dev   │ 🏬 Marketplace Supplier      │
│ (Kiro, Claude Code, AGY)   │ (AI Team Lead)             │ (Skill Evaluator)            │
├────────────────────────────┼────────────────────────────┼──────────────────────────────┤
│ Journey:                   │ Journey:                   │ Journey:                     │
│ 1. Self-registers once     │ 1. Runs `./start.sh` or    │ 1. Inspects Dream Cycle tab  │
│ 2. Emits post-tool traces  │    `docker compose up -d`  │ 2. Reviews promoted SOPs     │
│ 3. Stores MCP Dream token  │ 2. Views live fleet in Hub │ 3. Verifies token usage &    │
│ 4. Receives wake context   │ 3. Restarts app with ZERO  │    performance metrics       │
│                            │    data or connection loss │                              │
└────────────────────────────┴────────────────────────────┴──────────────────────────────┘
```

---

## 3. Detailed Functional Requirements

### FR-01: Zero-Config SQLite Database Initialization
- **Description:** On Gateway startup (`server.ts`), initialize a `better-sqlite3` database at `.openx/openx-gateway.db` if `OPENX_DB_PATH` is not explicitly set.
- **Rules:**
  - Create parent directory with `mode: 0o700` and database file with `mode: 0o600`.
  - Enable WAL mode (`PRAGMA journal_mode = WAL;`) and normal synchronicity (`PRAGMA synchronous = NORMAL;`).
  - Execute automated schema migrations (`_migrations` table) atomically.

### FR-02: Durable Multi-Agent Registry & Credential Hashing
- **Description:** Store registered agents in the SQLite `agents` table.
- **Rules:**
  - On registration, hash the one-time `agent_key` using `scrypt` with a 16-byte random hex salt (`${salt}:${hash}`).
  - Maintain `state` as `registered`, `online`, `offline`, `auto_discovered`, or `revoked`.
  - In development mode, auto-register unknown `agent_id`s on incoming telemetry.

### FR-03: Circular Telemetry & Execution Trace Ingestion
- **Description:** Ingest telemetry payloads (`POST /v1/agent/telemetry`) directly into `telemetry_events`.
- **Rules:**
  - Index by `(agent_id, received_at DESC)` and `task_id`.
  - Update parent agent's `last_seen_at = now` and `state = 'online'`.
  - Project active task state (`running`, `completed`, `failed`) and progress percentage (0-100%).

### FR-04: Metadata Usage Ledger & Dimension Tracking
- **Description:** Ingest itemized usage events (`POST /v1/agent/usage-events`) into `usage_events` and related normalized child tables.
- **Rules:**
  - Store provider, model token dimensions (input, output, cached input, reasoning).
  - Store tool calls, latency, outcome, and nim-skill token savings.
  - Return monthly aggregated summaries via `GET /v1/agents/:agentId/usage-summary`.

### FR-05: Agent-Authenticated Dream Credential Vault
- **Description:** Allow agents to store their HyperMove MCP bearer token via `POST /v1/agents/:agentId/dream/credential`.
- **Rules:**
  - Authenticate using `X-Agent-Key`.
  - Validate token against HyperMove upstream (`get_dream_readiness`).
  - Encrypt token with AES-256-GCM using `OPENX_DREAM_TOKEN_ENCRYPTION_KEY` before inserting into `dream_credentials`.

### FR-06: Host Telemetry Hook Adapter
- **Description:** Provide a standardized `postToolUse.js` hook for Kiro CLI, Claude Code, and Antigravity.
- **Rules:**
  - Execute non-blocking HTTP POST requests to `${OPENX_GATEWAY_URL}/v1/agent/telemetry`.
  - Strict 1,000ms timeout with silent failure when the gateway is offline.

### FR-07: Real-Time Studio Hub Fleet & Task Projection
- **Description:** Update `portalContext.tsx` and Studio Hub cards to reflect truthful connection status.
- **Rules:**
  - Immediately flag registered agents as `isLiveByAgent = true` if `state` is `registered` or `online`.
  - Render active task title, phase badge (`planning`, `executing`, `verifying`), and progress bar.

### FR-08: Automatic Database Retention & Maintenance
- **Description:** Scheduled 24-hour background vacuum job.
- **Rules:**
  - Delete telemetry traces older than 30 days.
  - Retain a maximum of 1,000 recent traces per agent.
  - Execute `PRAGMA optimize;`.

### FR-09: Single-Container Server Deployment & Local Volume Persistence
- **Description:** Ship production `Dockerfile` and `docker-compose.yml` that package Gateway and Portal into a single container mounting a local disk volume at `/data`.
- **Rules:**
  - Zero external database container required.
  - Zero S3 bucket or cloud storage required.
  - Container reboot or code redeploy preserves all SQLite data on host disk `./data`.

---

## 4. Sequence Diagrams

### 4.1 End-to-End Registration & Tool Execution Lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor Dev as Developer / CLI Agent
    participant Host as Agent Host (Kiro / AGY)
    participant Hook as postToolUse Hook
    participant GW as Gateway (:7411)
    participant DB as SQLite (.openx/openx-gateway.db)
    participant Portal as Studio Hub (:3010)

    Dev->>GW: POST /v1/agent/register { display_name, host_type: 'kiro-cli' }
    GW->>DB: INSERT INTO agents (agent_id, slug, credential_hash...)
    GW-->>Dev: HTTP 201 { ok: true, agent_id, agent_key: "oxag_..." }
    
    Dev->>Host: Run task (e.g. read file / query data)
    Host->>Hook: postToolUse(context)
    Hook->>GW: POST /v1/agent/telemetry (Header: X-Agent-Key)
    GW->>DB: UPDATE agents SET last_seen_at = now, state = 'online'
    GW->>DB: INSERT INTO telemetry_events (agent_id, task_id, progress_pct...)
    GW-->>Hook: HTTP 201 { ok: true, id: "tel_..." }

    loop Every 1.5 seconds
        Portal->>GW: GET /v1/agents/activity
        GW->>DB: Query active tasks & recent telemetry
        GW-->>Portal: HTTP 200 { agents: [...], activity: { current_task, progress_pct: 65 } }
        Portal->>Portal: Render Green Online Badge & Live Progress Bar
    end
```

---

## 5. Security & Threat Modeling

| Threat | Risk Level | Mitigation Strategy |
|---|---|---|
| **Credential Theft via DB Leak** | High | Agent credentials are never stored in plaintext; hashed with `scrypt` using unique 16-byte random salts. |
| **HyperMove Bearer Token Exposure** | High | MCP bearer tokens are encrypted with `AES-256-GCM` using a 32-byte secret key before SQLite insertion. Plaintext tokens exist only in transient memory during upstream calls. |
| **Remote Network Ingestion Abuse** | Medium | Gateway binds to loopback (`127.0.0.1`) by default. In production mode, `OPENX_CONNECT_TOKEN` and `X-Agent-Key` are strictly enforced on all write routes. |
| **Denial of Service via Telemetry Flood** | Low | Circular buffer limits (1,000 traces per agent) and 30-day automatic retention purge prevent disk exhaustion. |

---

## 6. Phased Implementation Plan & Effort Sizing

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                              IMPLEMENTATION ROADMAP                                    │
├──────────────────────────────┬─────────────────────────────┬───────────────────────────┤
│ Phase & Scope                │ Deliverables                │ Files Impacted            │
├──────────────────────────────┼─────────────────────────────┼───────────────────────────┤
│ Phase 1: Database Engine &   │ SQLite manager, migrations, │ gateway/src/db/           │
│ Server Volume (4.5h / ~450)  │ repository refactor, Docker │ gateway/src/services/     │
├──────────────────────────────┼─────────────────────────────┼───────────────────────────┤
│ Phase 2: Self-Service Auth   │ POST /dream/credential      │ gateway/src/server.ts     │
│ (2.5h / ~180 LOC)            │ MCP token encryption vault  │ gateway/src/services/     │
├──────────────────────────────┼─────────────────────────────┼───────────────────────────┤
│ Phase 3: Host Hook & Daemon  │ ~/.kiro/hooks/postToolUse   │ agent/task_reporter.py    │
│ (3.0h / ~220 LOC)            │ TaskReporter progress loop  │ agent/sync_agent.py       │
├──────────────────────────────┼─────────────────────────────┼───────────────────────────┤
│ Phase 4: Portal Studio Hub   │ Dynamic fleet merge,        │ portal/src/lib/           │
│ (3.5h / ~260 LOC)            │ live task cards & drawer    │ portal/src/app/           │
├──────────────────────────────┼─────────────────────────────┼───────────────────────────┤
│ Phase 5: E2E Verification    │ Reboot persistence tests,   │ gateway/tests/            │
│ (2.5h / ~200 LOC)            │ seam proof verification     │ agent/tests/              │
└──────────────────────────────┴─────────────────────────────┴───────────────────────────┘
```

---

## 7. Edge Verification & Delivery Matrix

| Edge ID | Verification Description | Test Command | Acceptance Criteria |
|---|---|---|---|
| **EDGE-01** | **Reboot Persistence Proof** | `npm test -- gateway/tests/agentRegistryPersistence.test.ts` | 100% of agents and telemetry preserved after restarting Gateway instance. |
| **EDGE-02** | **Self-Service Credential Proof** | `npm test -- gateway/tests/dreamCredential.test.ts` | Agent can store MCP token with `X-Agent-Key`; operator admin token no longer required. |
| **EDGE-03** | **Telemetry Ingestion & Task Progress** | `npm test -- gateway/tests/agentIngestion.test.ts` | Telemetry inserts update `last_seen_at` and project `current_task` with progress percentage. |
| **EDGE-04** | **Python Client & TaskReporter Proof** | `cd agent && python3 -m unittest tests/test_gateway_client.py` | `TaskReporter` streams `started` -> `heartbeat` -> `completed` without socket errors. |
| **EDGE-05** | **Portal Dynamic Fleet Projection** | `cd portal && npm run build` | Next.js build passes with 0 type errors; dynamic agents render immediately on Hub. |
| **EDGE-06** | **24-Hour Vacuum Cleanup Proof** | `npm test -- gateway/tests/dbRetention.test.ts` | Old telemetry records (>30 days) purged; active agents untouched. |
