# Current State & Feedback Analysis: OpenX Agent Tracking & Persistence Gaps

> **Session:** `research/openx-research/2026-08-27-agent-connection-db-persistence-and-tracking-prd/`  
> **Artifact:** `01-current-state-and-feedback-analysis.md`  
> **Status:** Review Ready / Gstack Verified  
> **Date:** 2026-08-27

---

## 1. Introduction & Context

On 2026-08-26, comprehensive user testing and end-to-end integration runs were conducted across `openx-deep-research-analyst` (`gateway/` :7411, `portal/` :3010, and `agent/` python client). While the prototype demonstrated successful manual telemetry emission, dynamic agent registration, and HyperMove Dream Cycle trigger flows, **critical operational friction and state-loss bugs were observed**.

This document provides a root-cause forensic analysis of why local agents lose connection, why telemetry stops flowing when processes restart, and how each component currently behaves.

---

## 2. Forensic Codebase Audit: The 4 Structural Breakdowns

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                CURRENT FAILURE MODES                                   │
├────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                        │
│  [1. Persistence Failure]                                                              │
│  Gateway restart / reset app  ──>  In-Memory Maps cleared  ──>  All agent records lost │
│                                    (OPENX_AGENT_REGISTRY_PATH unconfigured)            │
│                                                                                        │
│  [2. Telemetry Isolation]                                                              │
│  Kiro/AGY runs tool in CLI    ──>  No PostToolUse hook      ──>  0 telemetry emitted   │
│                                    (Agent runs in silence)                             │
│                                                                                        │
│  [3. Credential Deadlock]                                                              │
│  Agent tries linking Dream    ──>  PUT /dream/credential    ──>  HTTP 401 Admin Token  │
│                                    (Requires operator token)     (Agent blocked)       │
│                                                                                        │
│  [4. UI Sync Gap]                                                                      │
│  Agent registers on Gateway   ──>  portalContext checks     ──>  Shows 'Offline'       │
│                                    fetchLiveAgentStatus()        (Requires 1st trace)  │
│                                                                                        │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### 2.1 Failure Mode 1: Volatile In-Memory State & JSON Race Conditions

#### Current Implementation (`gateway/src/services/agentRegistry.ts`):
```typescript
// agentRegistry.ts:78-89
export class AgentRegistry {
  private readonly records = new Map<string, RegisteredAgent>();
  private readonly mode: 'development' | 'production';
  private readonly registryPath?: string;

  constructor(options: AgentRegistryOptions = {}) {
    this.mode = options.mode || (process.env.OPENX_AGENT_REGISTRATION_MODE === 'production' ? 'production' : 'development');
    this.registryPath = options.registryPath || process.env.OPENX_AGENT_REGISTRY_PATH;
    this.load();
  }
  // ...
  private persist(): void {
    if (!this.registryPath) return; // Silent no-op if env var is unset!
    mkdirSync(dirname(this.registryPath), { recursive: true, mode: 0o700 });
    const temporaryPath = `${this.registryPath}.tmp`;
    writeFileSync(temporaryPath, JSON.stringify(Array.from(this.records.values()), null, 2));
    renameSync(temporaryPath, this.registryPath);
  }
}
```

#### The Real Failure:
1. **Unconfigured Path by Default:** In default dev environments running via `start.sh`, `process.env.OPENX_AGENT_REGISTRY_PATH` is `undefined` unless the user creates and edits a `.env` file. As a result, `persist()` silently returns without writing anything.
2. **Same Issue Across All Stores:**
   - `agentIngestionStore.ts:33` (`OPENX_TELEMETRY_STORE_PATH`)
   - `usageLedger.ts:38` (`OPENX_USAGE_LEDGER_PATH`)
   - `dreamGateway.ts:73` (`OPENX_DREAM_STATE_PATH`)
3. **Atomic Rename Race Hazard:** As captured in lesson `06646fc6-8b64-4c8f-a9cf-5197b9d0fa26`, concurrent writes from tests or high-frequency telemetry heartbeats sharing a fixed `.tmp` filename trigger file locking and `ENOENT` rename exceptions.

---

### 2.2 Failure Mode 2: Missing Host-Level Telemetry Forwarding Hook

#### Current State in Host Environments (`~/.kiro/`, Antigravity CLI, Claude Code):
- When an agent runs a tool (e.g. `google-workspace-cli`, bash command, web search), the host executes the tool in a local subprocess.
- The repository provides `agent/main.py`, `agent/sync_agent.py`, and `agent/task_reporter.py`.
- **The Gap:** These Python scripts are standalone worker scripts. The agent host itself (e.g. Kiro CLI or AGY prompt runner) does **not** automatically execute `agent/task_reporter.py` after each tool invocation.
- Unless the developer explicitly executes `python agent/sync_agent.py` in a separate terminal or sets up a cron daemon, the OpenX Portal receives zero live heartbeats while the agent is actively working.

---

### 2.3 Failure Mode 3: Privileged Admin Gate on Dream Cycle Credentials

#### Current Implementation (`gateway/src/server.ts:264-271`):
```typescript
app.put('/v1/agents/:agentId/dream/credential', (req: Request, res: Response): void => {
  const parsed = DreamCredentialSchema.safeParse(req.body);
  const adminToken = process.env.OPENX_DREAM_CREDENTIAL_ADMIN_TOKEN;
  if (!adminToken) { res.status(503).json({ ok: false, error: 'credential_admin_unconfigured' }); return; }
  if (req.headers.authorization !== `Bearer ${adminToken}`) { 
    res.status(401).json({ ok: false, error: 'invalid_credential_admin_token' }); 
    return; 
  }
  if (!parsed.success || !agentRegistry.get(req.params.agentId)) { 
    res.status(400).json({ ok: false, error: 'invalid_payload' }); 
    return; 
  }
  try { 
    dreamState.setMcpToken(req.params.agentId, parsed.data.token); 
    res.status(204).end(); 
  } catch (error) { 
    respondMcpError(res, error); 
  }
});
```

#### The Real Failure:
- An autonomous agent holding its own `X-Agent-Key` (issued at `POST /v1/agent/register`) cannot store its HyperMove MCP bearer token.
- It is blocked with `401 invalid_credential_admin_token` unless an operator manually shares the secret `OPENX_DREAM_CREDENTIAL_ADMIN_TOKEN`.
- This violates the autonomous agent operating contract defined in `CONSTITUTION.md`.

---

### 2.4 Failure Mode 4: Portal UI Sync Lag & Cosmetic Offline Badge

#### Current Implementation (`portal/src/lib/portalContext.tsx:171-196`):
```typescript
// 3. Sync live agent status
for (const agent of agentsForSync) {
  try {
    const live = await fetchLiveAgentStatus(agent.id);
    if (live && live.ok && isMounted) {
      setIsLiveByAgent((prev) => ({ ...prev, [agent.id]: true }));
    }
  } catch (_) {}
}
```

#### The Real Failure:
- `fetchLiveAgentStatus(agent.id)` queries `GET /v1/agent/status?agentId=...` which inspects `agentIngestionStore.getLiveAgentDelta(agent.id)`.
- If an agent has just registered but has not yet emitted its first telemetry trace event, `hasLiveData` is `false`, causing `isLiveByAgent[agent.id]` to remain `undefined`.
- On the Studio Hub page, the agent renders with an amber `OFFLINE` badge instead of a green `CONNECTED` or `REGISTERED` badge, causing user confusion.

---

## 3. Comprehensive Gap Matrix

| Seam ID | Component | Current Implementation | Root Cause | Impact | Required Fix |
|---|---|---|---|---|---|
| **GAP-01** | Gateway Registry Store | In-memory `Map` with opt-in JSON path | Unconfigured `OPENX_AGENT_REGISTRY_PATH` | All registered agents lost on server reboot | Embedded SQLite database (`better-sqlite3`) with WAL mode |
| **GAP-02** | Gateway Telemetry Store | Circular array in memory | No default DB table, opt-in JSON dump | Telemetry history wiped on restart | SQLite `telemetry_events` table with index on `(agent_id, received_at)` |
| **GAP-03** | Gateway Usage Ledger | In-memory array | Missing auto-persisting ledger | Token billing & usage events lost on restart | SQLite `usage_events` table with atomic transaction inserts |
| **GAP-04** | Dream State & Links | In-memory `Map` | `dream-state.json` path unconfigured by default | Agent HyperMove links lost on restart | SQLite `dream_links` and `dream_runs` tables |
| **GAP-05** | Host Telemetry Hook | Manual Python scripts | Host environments lack default `postToolUse` hook | Local agent runs in dark, no traces generated | Standardized `~/.kiro/hooks/postToolUse.js` forwarder |
| **GAP-06** | Dream Credential Auth | `PUT` route gated by admin token | Operator-only authorization design | Agents cannot store their own MCP tokens | `POST /v1/agents/:agentId/dream/credential` authenticated by `X-Agent-Key` |
| **GAP-07** | Portal Live Status | Checked via `hasLiveData` | Requires trace before showing online | Freshly registered agents show offline | Set `isLiveByAgent = true` upon registration or if `state === 'registered'` |
| **GAP-08** | Studio Hub Task Card | Static metadata only | No live SSE / WebSocket task progress | Operator cannot see what agent is doing live | Real-time task polling / SSE stream showing phase & progress bar |

---

## 4. Key Learnings from Historical Runs & BM25 Audit

Reviewing the historical logs in `.nim/agent-support-log.md` and `.nim/lessons.jsonl`:

1. **Lesson `f45fc1d0` (2026-08-24):** "Local CLI agents (such as Kiro) failed to be tracked in OpenX Portal because portalContext.tsx only polled hardcoded MOCK_AGENTS UUIDs and the Gateway lacked auto-registration..." — *Resolved in gateway, but persistence was missed.*
2. **Lesson `06646fc6` (2026-08-26):** "Parallel gateway tests shared a fixed .tmp name for Dream state persistence, causing rename ENOENT and a timeout." — *Proves that filesystem JSON files are unsuited for concurrent multi-agent environments.*
3. **Lesson `9f92e027` (2026-08-26):** "The new `/v1/agents/activity` route was initially declared after `/v1/agents/:agentId`, so Express treated activity as an agent ID..." — *Reinforces strict route ordering in Express.*
4. **Lesson `7db0db6c` (2026-08-26):** "The prior removal audit missed an unmounted RevenueEstimator component... Search all portal source before declaring UI removed." — *Must keep the scope focused on agent tracking, task progress, and zero-loss persistence.*

---

## 5. Architectural Objectives for the Resolution

To definitively resolve these gaps, the system must achieve:
1. **Zero Data Loss Guarantee:** All entities (`agents`, `telemetry`, `usage`, `dream_links`, `credentials`, `lessons`) must be durably stored in an embedded SQLite database (`.openx/openx-gateway.db`) initialized automatically on startup.
2. **Zero-Configuration Developer Experience:** Running `./start.sh` must immediately spin up the SQLite database and create tables without requiring any environment variable setup.
3. **Autonomous Host Forwarding:** Agents executing tools in CLI hosts must automatically emit telemetry to the Gateway with zero manual developer intervention.
4. **Autonomous Self-Service Credentials:** Agents must be able to securely store their HyperMove MCP bearer tokens using their own `X-Agent-Key`.
5. **Truthful, Real-Time Portal Visualization:** The Portal must render truthful registration status, live task phases, and progress bars within <1.5s of emission.
