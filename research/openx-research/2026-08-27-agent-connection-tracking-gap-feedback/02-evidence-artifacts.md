# Evidence Artifacts — Agent Connection/Tracking Behavior

**Session:** 2026-08-27-agent-connection-tracking-gap-feedback  
**Artifact:** `02-evidence-artifacts.md`

---

## 1. Code Evidence

### 1.1 Gateway Registration Endpoint

**File:** `gateway/src/server.ts:114-137`

```typescript
app.post('/v1/agent/register', (req: Request, res: Response): void => {
  const parsed = AgentRegisterSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ ok: false, error: 'invalid_payload', message: parsed.error.errors.map((error) => `${error.path.join('.')}: ${error.message}`).join(', ') });
    return;
  }
  if (process.env.OPENX_AGENT_REGISTRATION_MODE === 'production') {
    const configuredToken = process.env.OPENX_CONNECT_TOKEN;
    const authorization = req.headers.authorization;
    if (!configuredToken) {
      res.status(503).json({ ok: false, error: 'registration_unavailable', message: 'Production connect-token verification is not configured' });
      return;
    }
    if (authorization !== `Bearer ${configuredToken}`) {
      res.status(401).json({ ok: false, error: 'invalid_connect_token', message: 'A valid connect token is required' });
      return;
    }
  }
  try {
    const credential = req.headers['x-agent-key'];
    const result = agentRegistry.register(parsed.data, typeof credential === 'string' ? credential : undefined);
    res.status(result.created ? 201 : 200).json({
      ok: true,
      status: 'registered',
      agent: result.agent,
      ...(result.credential ? { credential: { agent_key: result.credential, shown_once: true } } : {}),
      telemetry_endpoint: `http://localhost:${PORT}/v1/agent/telemetry`,
    });
  } catch (error) {
    if (error instanceof AgentRegistryError) {
      res.status(error.status).json({ ok: false, error: error.code, message: error.code.replace(/_/g, ' ') });
      return;
    }
    res.status(500).json({ ok: false, error: 'internal_error', message: 'Unable to register agent' });
  }
});
```

**Verification:** Endpoint exists, accepts `agent_id` (optional), `display_name`, `slug`, `model`, `capabilities`, `host_type`, `owner_address`. Returns one-time `agent_key` on creation.

---

### 1.2 Agent Registry Auto-Discovery

**File:** `gateway/src/services/agentRegistry.ts:63-73`

```typescript
public recordHeartbeat(agentId: string, metadata: { model?: string; capabilities?: string[] }): AgentProjection {
  this.assertAvailable();
  let agent = this.records.get(agentId);
  if (!agent) {
    if (this.mode === 'production' || process.env.OPENX_ALLOW_ANONYMOUS_TELEMETRY === 'false') {
      throw new AgentRegistryError('agent_not_registered', 401);
    }
    agent = this.createAutoDiscovered(agentId, metadata);
    this.records.set(agentId, agent);
  }
  agent.last_seen_at = new Date().toISOString();
  agent.state = 'online';
  // ...
}
```

**Verification:** In development mode, unknown agent_ids are auto-discovered and registered with `registration_source: 'auto_discovered'`.

---

### 1.3 Portal Fleet Discovery

**File:** `portal/src/lib/portalContext.tsx:93-97`

```typescript
const agentsForSync = registered.length > 0
  ? [...MOCK_AGENTS.filter((agent) => !registered.some((record) => record.agent_id === agent.id)), ...registered.map(projectGatewayAgent)]
  : MOCK_AGENTS;
if (isMounted && registered.length > 0) {
  setAgents((previous) => {
    const gatewayIds = new Set(registered.map((agent) => agent.agent_id));
    const demos = previous.filter((agent) => !gatewayIds.has(agent.id));
    return [...demos, ...registered.map(projectGatewayAgent)];
  });
}
```

**Verification:** Portal merges registered agents with mock demos. Each registered agent is projected into `StudioAgent` shape with `is_demo: false`.

---

### 1.4 Dream Cycle Link Verification

**File:** `gateway/src/server.ts:196-203`

```typescript
app.post('/v1/agents/:agentId/dream/link', async (req: Request, res: Response): Promise<void> => {
  const parsed = DreamLinkSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ ok: false, error: 'invalid_payload' }); return; }
  if (!agentRegistry.get(req.params.agentId)) { res.status(404).json({ ok: false, error: 'agent_not_found' }); return; }
  try {
    const owned = await hyperMove.call('list_my_dream_agent_ids', {}, mcpTokenFor(req.params.agentId));
    const ids = Array.isArray(owned) ? owned : owned.agent_ids || owned.ids || [];
    if (!ids.includes(parsed.data.hypermove_agent_id)) { res.status(403).json({ ok: false, error: 'dream_agent_not_owned' }); return; }
    res.status(201).json({ ok: true, link: dreamState.link(req.params.agentId, parsed.data.hypermove_agent_id) });
  } catch (error) { respondMcpError(res, error); }
});
```

**Verification:** Linking calls HyperMove MCP to verify ownership. The `hypermove_agent_id` must belong to the authenticated caller.

---

### 1.5 Telemetry Circular Buffer

**File:** `gateway/src/services/agentIngestionStore.ts:39-53`

```typescript
public recordTelemetry(payload: AgentTelemetryPayload): StoredTelemetry {
  const agentId = payload.agent_id;
  const item: StoredTelemetry = {
    ...payload,
    id: `tel_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    received_at: new Date().toISOString(),
    tools_used: payload.tools_used || [],
    latency_ms: payload.latency_ms || 0,
  };

  const list = this.telemetryByAgent.get(agentId) || [];
  list.unshift(item); // prepend newest
  // Cap at 100 recent entries per agent
  if (list.length > 100) list.pop();
  this.telemetryByAgent.set(agentId, list);
  this.persistTelemetry();

  return item;
}
```

**Verification:** Telemetry stored per-agent with 100-entry circular buffer. Persists to `OPENX_TELEMETRY_STORE_PATH` if set.

---

### 1.6 Dream Credential Admin Gate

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
  // ...
});
```

**Verification:** Requires admin token. No agent-self-service path exists.

---

## 2. Trace Evidence from Prior Sessions

### 2.1 2026-08-24 — Agent Registration Verified

From `.nim/agent-support-log.md`:

```
| 2026-08-24T13:49:59.810Z | [FIX] | nim-enforcer+nim-memory+nim-logcompact+nim-workrule+nim-workspace | Registered local agent with OpenX Gateway (agent_id: c1707b30-ae0f-4557-817e-a64e1acd68da, slug: my-research-agent). Configured agent/.env with gateway URL, agent ID, and one-time agent key. Dispatched real execution traces and cognitive memory episodes via curl and agent/main.py, successfully verifying end-to-end telemetry ingestion and introspection status. | 24000 |
```

**Conclusion:** Registration endpoint works end-to-end.

---

### 2.2 2026-08-26 — Empty Registry Detection

From `.nim/agent-support-log.md`:

```
| 2026-08-26T15:12:25.147Z | [FIX] | nim-error-handler | Detected empty in-memory Gateway registry, re-registered the existing agent ID, rotated the one-time key securely, and verified authenticated sync | 0 |
```

**Conclusion:** Registry is in-memory; restarts clear state. Persistence requires `OPENX_AGENT_REGISTRY_PATH`.

---

## 3. Test Evidence

### 3.1 Gateway Test Suite

**File:** `gateway/tests/agentIngestion.test.ts`

Tests for:
- Telemetry recording and retrieval
- Circular buffer eviction
- Task activity projection
- Memory summary aggregation

**File:** `gateway/tests/agentStatus.test.ts`

Tests for:
- Agent status composition
- Field projection
- Error handling

**File:** `gateway/tests/dreamGateway.test.ts`

Tests for:
- Dream state persistence
- Link management
- Run lifecycle

---

## 4. Document Evidence

### 4.1 PRD 001 — Agent Introspection Read Path

Implemented in `gateway/src/services/agentStatusComposer.ts`. Returns `info`, `status`, `model`, `memory` fields.

### 4.2 PRD 002 — Agent Ingestion Write Path

Implemented in `gateway/src/server.ts`:
- `POST /v1/agent/telemetry`
- `POST /v1/agent/memory/episode`
- `POST /v1/agent/skills/candidate`

---

## 5. Conclusion

All core infrastructure is implemented and verified. The remaining gaps are:

1. **Host telemetry hook** — convention, not code
2. **Dream credential self-service** — endpoint + auth check
3. **New agent live badge** — cosmetic state logic

No architectural redesign is needed.
