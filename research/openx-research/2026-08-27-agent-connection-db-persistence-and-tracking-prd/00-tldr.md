# TL;DR — OpenX Portal Agent Connection, DB Persistence & Tracking PRD

> **Session:** `research/openx-research/2026-08-27-agent-connection-db-persistence-and-tracking-prd/`  
> **Artifact:** `00-tldr.md`  
> **Status:** Review Ready / Gstack Verified  
> **Date:** 2026-08-27

---

## 1. Executive Summary

A deep audit of `openx-deep-research-analyst` and recent user feedback reveals that while the OpenX Portal and Gateway have established core API routes for telemetry ingestion, agent registration, and Dream Cycle linking, **local autonomous agents (Kiro, Claude Code, Antigravity) cannot stay tracked across app restarts or emit telemetry effortlessly**.

This breakdown is caused by **four architectural root causes**:
1. **Volatile In-Memory Storage & Fragile File Writes:** Gateway state (`agentRegistry.ts`, `agentIngestionStore.ts`, `dreamGateway.ts`, `usageLedger.ts`) defaults to in-memory `Map` structures. Without manual `.env` path configuration, every gateway process restart wipes all registered agents, telemetry streams, and Dream Cycle links. Even with file paths enabled, concurrent `writeFileSync`/`renameSync` operations risk race conditions and file corruption.
2. **Missing Host-Level Telemetry Forwarding Hook:** Standard agent host distributions (`~/.kiro/hooks/`, Claude Code settings, Antigravity) run tasks in isolated subshells without automatically dispatching execution metrics to `http://localhost:7411/v1/agent/telemetry`.
3. **Privileged Admin Gate on Dream Cycle Credentials:** The `PUT /v1/agents/:agentId/dream/credential` route enforces an operator-only `OPENX_DREAM_CREDENTIAL_ADMIN_TOKEN`, preventing autonomous agents from self-servicing their HyperMove MCP bearer tokens.
4. **Portal UI Fleet Sync Lag & Cosmetic Offline State:** Portal UI (`portalContext.tsx`) only marks agents as "online" after receiving a trace heartbeat, making freshly registered agents appear erroneously offline upon initial connection.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        OPENX UNIFIED AGENT CONNECTION ARCHITECTURE                    │
└────────────────────────────────────────────────────────────────────────────────────────┘
                                           │
             ┌─────────────────────────────┴─────────────────────────────┐
             ▼                                                           ▼
┌─────────────────────────┐                                 ┌─────────────────────────┐
│   LOCAL CLI AGENT HOST  │                                 │   PYTHON / ADK WORKER   │
│   (Kiro / Antigravity)  │                                 │   (sync_agent / runner) │
│                         │                                 │                         │
│  • ~/.kiro/hooks/       │                                 │  • TaskReporter ctx mgr │
│    postToolUse.js       │                                 │  • 5-min daemon sync    │
│  • Auto-telemetry hook  │                                 │  • Usage event ledger   │
└────────────┬────────────┘                                 └────────────┬────────────┘
             │                                                           │
             └─────────────────────────────┬─────────────────────────────┘
                                           │ POST /v1/agent/telemetry (X-Agent-Key)
                                           ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                               GATEWAY SIDECAR (:7411)                                  │
├────────────────────────────────────────────────────────────────────────────────────────┤
│  ✅ Self-Service Registration & Token Vault:                                           │
│     • POST /v1/agent/register → One-time credential key                                │
│     • POST /v1/agents/:agentId/dream/credential → Self-service MCP key storage         │
│                                                                                        │
│  💾 Embedded SQLite WAL Database Engine (.openx/openx-gateway.db):                     │
│     • Zero-config automatic initialization on startup (Local & Server)                 │
│     • Zero external DB dependencies, Zero S3 bucket required                           │
│     • Server Deployment: Colocated container with local persistent volume (/data)      │
│     • Tables: agents, telemetry_events, usage_events, dream_links, credentials, runs  │
│     • ACID transactions, WAL mode, zero data loss across app resets/restarts           │
└──────────────────────────────────────────┬─────────────────────────────────────────────┘
                                           │ HTTP / SSE Stream
                                           ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                               PORTAL FRONTEND (:3010)                                  │
├────────────────────────────────────────────────────────────────────────────────────────┤
│  ⚡ Studio Hub & Dynamic Fleet Discovery:                                              │
│     • Auto-hydrates registered agents immediately with 'registered'/'online' status     │
│     • Live process drawer with active task, phase, progress bar, and latency metrics   │
│     • Server-verified Dream Cycle linking with one-click self-service setup            │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Core Pillars of the Resolution

### Pillar 1: Embedded SQLite Database Engine (Zero Setup, Zero External DB, Zero S3)
- **Engine:** `better-sqlite3` embedded SQLite engine configured with **WAL (Write-Ahead Logging)** mode, `synchronous = NORMAL`, and automated schema migrations.
- **Local Dev Location:** Automatically initializes at `<project_root>/.openx/openx-gateway.db`.
- **Server Deployment Model:** Single container or VM mounting a local persistent disk volume (e.g. `/data/openx-gateway.db` mapped via `docker-compose.yml` or PM2). **Zero cloud DB instances, Zero S3 buckets required.**
- **Durable Entities:** `agents`, `telemetry_events`, `usage_events`, `usage_breakdowns`, `dream_links`, `dream_credentials` (AES-256-GCM encrypted), `dream_runs`, `lessons`, `memory_episodes`, and `candidate_skills`.
- **Guarantee:** 100% data retention across app restarts, zero race conditions on concurrent multi-agent writes.

### Pillar 2: Standardized Host Telemetry Forwarder
- **Hook Specification:** Drop-in `~/.kiro/hooks/postToolUse.js` (and equivalent Claude Code/AGY wrapper) that inspects executed tool names, execution duration, token counts, and completion status.
- **Non-Blocking Forwarding:** Dispatches asynchronous HTTP POST requests to `${OPENX_GATEWAY_URL}/v1/agent/telemetry` signed with `X-Agent-Key`.
- **Failsafe:** Gracefully no-ops in <2ms if the Gateway is offline or if telemetry is disabled.

### Pillar 3: Agent Self-Service Credential & Linking Protocol
- **Endpoint:** `POST /v1/agents/:agentId/dream/credential` authenticated via `X-Agent-Key`.
- **Verification:** Automatically validates the HyperMove MCP token by querying `get_dream_readiness` upstream before saving.
- **Security:** Encrypts token with AES-256-GCM using `OPENX_DREAM_TOKEN_ENCRYPTION_KEY` before writing to SQLite.

### Pillar 4: Studio Hub Real-Time Fleet Projection
- **State Hydration:** Freshly registered agents immediately project `state: 'registered'` or `state: 'online'` without waiting for external task telemetry.
- **Active Task Projection:** Studio Hub cards render active task titles, phases (`planning`, `executing`, `verifying`), live progress bars (0-100%), and elapsed duration.
- **History View:** Drawer renders the recent 20 task events with tool call breakdown and error diagnostics.

---

## 3. High-Level Delivery Plan & Effort Sizing

| Phase | Milestone | Scope | Est. LOC | Est. Time |
|---|---|---|---|---|
| **Phase 1** | **Embedded SQLite Engine & Server Volume** | Schema migrations, SQLite connection manager, DAO layer, single-container Dockerfile & Compose volume | ~450 LOC | 4.5 hours |
| **Phase 2** | **Self-Service Credential & API** | `POST /dream/credential` with `X-Agent-Key`, token validator, auto-discovery persistence | ~180 LOC | 2.5 hours |
| **Phase 3** | **Host Telemetry Hook & Daemon** | `~/.kiro/hooks/postToolUse.js`, Python `TaskReporter` upgrades, launchd daemon config | ~220 LOC | 3.0 hours |
| **Phase 4** | **Portal UI Fleet Sync & Hub** | `portalContext.tsx` dynamic merge fix, live task progress cards, drawer telemetry stream | ~260 LOC | 3.5 hours |
| **Phase 5** | **E2E Verification & Delivery Gate** | Vitest suite (18 tests), Python suite (10 tests), persistence reboot smoke test | ~200 LOC | 2.5 hours |
| **Total** | **Full Feature Delivery** | **End-to-End Production Package** | **~1,310 LOC** | **16.0 hours** |

---

## 4. Key Metrics & Success Criteria

1. **Reboot Persistence:** Server restart, container rebuild, or `SIGKILL` retains 100% of registered agents, historical telemetry events, and Dream links.
2. **Zero-Config Developer Onboarding:** Running `./start.sh` locally or `docker compose up -d` on a server has a fully functioning persistent SQLite DB with zero external database configuration.
3. **Telemetry Latency:** Hook dispatch adds `<5ms` overhead to local tool execution.
4. **Live Studio Hub Activity:** Tool executions initiated by Kiro or Antigravity reflect on `http://localhost:3010` within `<1500ms`.
