# Gap Matrix — Agent Connection/Tracking Behavior

**Session:** 2026-08-27-agent-connection-tracking-gap-feedback  
**Artifact:** `01-gap-matrix.md`

---

## 1. Connection Lifecycle Gap Matrix

| Seam | Component | Expected Behavior | Actual Behavior | Evidence Location | Status |
|------|-----------|-------------------|-----------------|-------------------|--------|
| **Host Hook** | `~/.kiro/hooks/postToolUse` | Agent host auto-forwards execution metrics to Gateway after each tool call | No standardized hook exists; hosts execute in isolation | No file at `~/.kiro/hooks/postToolUse*` in standard Kiro install | ❌ Open |
| **Registration Endpoint** | `POST /v1/agent/register` | Autonomous agents can self-register with display_name, model, host_type | Endpoint exists and works; generates agent_id and one-time key | `gateway/src/server.ts:114-137` | ✅ Fixed |
| **Telemetry Ingestion** | `POST /v1/agent/telemetry` | Trace events stored per-agent with circular buffer | Works; 100-entry cap per agent, 30-day persistence | `gateway/src/services/agentIngestionStore.ts:39-53` | ✅ Working |
| **Agent Registry** | `agentRegistry.ts` | Persistent file-backed registry with credential hashing | Works; uses scrypt for key verification | `gateway/src/services/agentRegistry.ts:56-75` | ✅ Working |
| **Portal Fleet Discovery** | `portalContext.tsx syncLiveTelemetry()` | Portal polls Gateway for all registered agents | Works; merges registered agents with mock demos | `portal/src/lib/portalContext.tsx:93-97` | ✅ Fixed |
| **Live Agent Badge** | `isLiveByAgent` state | Newly registered agents show "online" immediately | Only true after first successful `fetchLiveAgentStatus()` call | `portal/src/lib/portalContext.tsx:85-90` | ⚠️ Cosmetic |
| **Dream Cycle Link** | `POST /v1/agents/:agentId/dream/link` | Server-verifies HyperMove ownership before linking | Works; calls HyperMove MCP `list_my_dream_agent_ids` | `gateway/src/server.ts:196-203` | ✅ Fixed |
| **Dream Credential Storage** | `PUT /v1/agents/:agentId/dream/credential` | Agents can self-store HyperMove MCP token | Requires admin token; no agent-self-service path | `gateway/src/server.ts:172-175` | ❌ Open |
| **Dream Trigger** | `POST /v1/agents/:agentId/dream/trigger` | Converts telemetry to episodes, calls HyperMove `start_dream` | Works; auto-converts traces to episodes | `gateway/src/server.ts:225-241` | ✅ Working |
| **Wake Context** | `GET /v1/agents/:agentId/wake` | Returns HyperMove wake context + OpenX constraint overlay | Works; merges constraints from lessons | `gateway/src/server.ts:260-266` | ✅ Working |

---

## 2. Gap A: Host Telemetry Hook — Detailed Analysis

### Problem Statement

Agent hosts (Kiro, Claude Code, Antigravity) do not have a built-in mechanism to forward execution metrics to an external telemetry endpoint. The agent must be explicitly programmed to call `agent/main.py` or use the `gateway_client.py` library.

### Evidence

**File:** `agent/main.py` (exists, functional, but not invoked by host)
```python
# agent/main.py
# Sends telemetry to Gateway sidecar
# Requires explicit invocation; host does not auto-call
```

**File:** `agent/gateway_client.py` (functional retry transport)
```python
# agent/gateway_client.py:47-63
def _request_json_with_retry(self, method: str, path: str, payload: dict | None = None) -> dict:
    # Exponential backoff for network/408/429/5xx
    # No retry on 400/401/403/404/422
```

**File:** `~/.kiro/hooks/` (standard distribution)
```
# No postToolUse hook convention exists
# Hosts execute tool calls without forwarding
```

### Impact

- Local CLI agents produce zero telemetry unless explicitly programmed
- Studio Hub shows no activity for autonomous agents
- Dream Cycle cannot receive episode logs from tool executions

### Remediation Shape

```typescript
// ~/.kiro/hooks/postToolUse.ts (proposed)
export const config = {
  trigger: 'postToolUse',
  type: 'runCommand',
  command: 'node ~/.kiro/scripts/forward-telemetry.js',
  timeout: 5000,
};

// ~/.kiro/scripts/forward-telemetry.js (proposed)
const payload = {
  agent_id: process.env.OPENX_AGENT_ID,
  task_id: process.env.KIRO_TASK_ID,
  model: process.env.KIRO_MODEL,
  tokens_consumed: process.env.KIRO_TOKENS_USED,
  tools_used: [process.env.KIRO_TOOL_NAME],
  latency_ms: process.env.KIRO_LATENCY_MS,
  status: process.env.KIRO_OUTCOME,
};

await fetch(`${process.env.OPENX_GATEWAY_URL}/v1/agent/telemetry`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'X-Agent-Key': process.env.OPENX_AGENT_KEY },
  body: JSON.stringify(payload),
});
```

---

## 3. Gap B: Dream Credential Self-Service — Detailed Analysis

### Problem Statement

The `PUT /v1/agents/:agentId/dream/credential` endpoint requires `OPENX_DREAM_CREDENTIAL_ADMIN_TOKEN`, which is typically only available to the operator. An autonomous agent cannot store its own HyperMove MCP bearer token.

### Evidence

**File:** `gateway/src/server.ts:172-175`
```typescript
app.put('/v1/agents/:agentId/dream/credential', (req: Request, res: Response): void => {
  const parsed = DreamCredentialSchema.safeParse(req.body);
  const adminToken = process.env.OPENX_DREAM_CREDENTIAL_ADMIN_TOKEN;
  if (!adminToken) { res.status(503).json({ ok: false, error: 'credential_admin_unconfigured' }); return; }
  if (req.headers.authorization !== `Bearer ${adminToken}`) {
    res.status(401).json({ ok: false, error: 'invalid_credential_admin_token' });
    return;
  }
  // ...token storage logic
});
```

**Impact:** Agent must coordinate with operator to link Dream Cycle.

### Remediation Shape

```typescript
// Proposed: POST /v1/agents/:agentId/dream/credential (agent-self-service)
app.post('/v1/agents/:agentId/dream/credential', (req, res) => {
  const agentKey = req.headers['x-agent-key'];
  if (!agentRegistry.authorizeTelemetry(req.params.agentId, typeof agentKey === 'string' ? agentKey : undefined)) {
    res.status(401).json({ error: 'invalid_agent_key' });
    return;
  }
  // Verify token works by calling HyperMove get_dream_readiness
  // If valid, encrypt and store via dreamState.setMcpToken()
});
```

---

## 4. Gap C: New Agent Live Badge — Detailed Analysis

### Problem Statement

The `isLiveByAgent` state is only set to `true` after `fetchLiveAgentStatus()` returns a successful response. A newly registered agent with no prior telemetry will appear "offline" even though it is actively connected.

### Evidence

**File:** `portal/src/lib/portalContext.tsx:85-90`
```typescript
for (const agent of agentsForSync) {
  const live = await fetchLiveAgentStatus(agent.id);
  if (live && live.ok && isMounted) {
    setIsLiveByAgent((prev) => ({ ...prev, [agent.id]: true }));
  }
}
```

**Impact:** Cosmetic — registered agents show "offline" until first heartbeat.

### Remediation Shape

```typescript
// Option 1: Treat registration as live
const result = await registerGatewayAgent(input);
if (result.ok) {
  setIsLiveByAgent((prev) => ({ ...prev, [result.agent.agent_id]: true }));
}

// Option 2: Treat state='registered' as live in sync loop
if (agent.state === 'registered' || agent.state === 'online') {
  setIsLiveByAgent((prev) => ({ ...prev, [agent.id]: true }));
}
```

---

## 5. Gap Interdependencies

```
Gap A (Host Hook)
    │
    ├──> Enables telemetry emission
    │        │
    │        └──> Triggers isLiveByAgent = true (Gap C)
    │
    └──> Provides episode logs for Dream Cycle

Gap B (Dream Credential)
    │
    └──> Required before Dream Cycle linking/triggering

Gap C (Live Badge)
    │
    └──> Purely cosmetic; does not block other flows
```

**Conclusion:** Gap A is the highest-leverage fix. Once hosts forward telemetry, agents immediately appear live in Studio Hub, and Dream Cycle receives the episodes it needs.
