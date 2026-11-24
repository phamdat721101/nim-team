# Actionable Remediation Plan — OpenX Agent Portal Integration

> **Session:** `research/openx-research/2026-08-24-agent-experience-feedback-and-portal-connection-gaps/`  
> **Artifact:** `03-actionable-remediation-plan.md`

---

## 1. Overview & Phased Roadmap

This plan provides an engineering roadmap to resolve all 4 gaps identified in the friction log and gap matrix. It is structured into 4 sequential phases:

```
[Phase 1: Zero-Code Unblock] ──> [Phase 2: Gateway Auto-Registration] ──> [Phase 3: Dynamic Portal Discovery] ──> [Phase 4: Kiro Telemetry Hook]
```

---

## 2. Phase 1: Immediate Zero-Code Unblock (Workaround / Fix A)

### Purpose
Allows an operator or agent to verify that the Gateway and Portal visualization are working right now without waiting for code changes.

### Step-by-Step
1. Configure your local agent runner, script, or `curl` test to use the primary mock agent UUID:
   ```bash
   export OPENX_AGENT_ID="f8b2d1c9-724e-4f16-9562-581335b2df01"
   ```
2. Dispatch a live telemetry payload to the Gateway sidecar:
   ```bash
   curl -X POST http://localhost:7411/v1/agent/telemetry \
     -H "Content-Type: application/json" \
     -d '{
       "agent_id": "f8b2d1c9-724e-4f16-9562-581335b2df01",
       "task_id": "manual_test_001",
       "model": "gemini-3.7-flash",
       "tokens_consumed": 1420,
       "tools_used": ["view_file", "run_command"],
       "latency_ms": 380,
       "status": "success",
       "summary": "Manual live heartbeat test"
     }'
   ```
3. Open `http://localhost:3010` in a browser. The **DeFi Research Analyst** card will immediately reflect the new activity.

---

## 3. Phase 2: Gateway Registration & In-Memory Registry (Fix GAP-02 & GAP-05)

### 2.1 Schema Definition for `POST /v1/agent/register`

In [`gateway/src/server.ts`](file:///Users/phamdat/openx/openx-deep-research-analyst/gateway/src/server.ts):

```typescript
const AgentRegisterSchema = z.object({
  agent_id: z.string().min(1, 'agent_id is required'),
  name: z.string().min(1, 'name is required'),
  slug: z.string().optional(),
  model: z.string().default('gemini-3.7-flash'),
  capabilities: z.array(z.string()).default([]),
  owner_address: z.string().optional().default('0xanon'),
  host_type: z.enum(['kiro-cli', 'claude-code', 'adk-python', 'custom']).default('kiro-cli'),
});

app.post('/v1/agent/register', (req: Request, res: Response): void => {
  const parse = AgentRegisterSchema.safeParse(req.body);
  if (!parse.success) {
    res.status(400).json({ ok: false, error: 'invalid_payload', details: parse.error.format() });
    return;
  }
  const registered = agentIngestionStore.registerAgent(parse.data);
  res.json({ ok: true, status: 'registered', agent: registered });
});
```

### 2.2 Auto-Registration in `agentIngestionStore.ts`

In [`gateway/src/services/agentIngestionStore.ts`](file:///Users/phamdat/openx/openx-deep-research-analyst/gateway/src/services/agentIngestionStore.ts):

```typescript
export interface RegisteredAgentRecord {
  agent_id: string;
  name: string;
  slug: string;
  model: string;
  capabilities: string[];
  owner_address: string;
  host_type: string;
  registered_at: string;
  last_seen_at: string;
}

// Inside AgentIngestionStore class:
private registeredAgents: Map<string, RegisteredAgentRecord> = new Map();

public recordTelemetry(event: IngestedTraceEvent): void {
  // Auto-register unknown agent IDs on first telemetry event
  if (!this.registeredAgents.has(event.agent_id)) {
    this.registerAgent({
      agent_id: event.agent_id,
      name: `Local Agent (${event.agent_id.slice(0, 8)})`,
      slug: event.agent_id.toLowerCase().replace(/[^a-z0-9]/g, '-'),
      model: event.model || 'gemini-3.7-flash',
      capabilities: event.tools_used || [],
      owner_address: '0xanon',
      host_type: 'custom',
    });
  }
  const agent = this.registeredAgents.get(event.agent_id);
  if (agent) agent.last_seen_at = new Date().toISOString();
  
  // Existing buffer logic...
}

public getRegisteredAgents(): RegisteredAgentRecord[] {
  return Array.from(this.registeredAgents.values());
}
```

---

## 4. Phase 3: Dynamic Fleet Discovery in Portal UI (Fix GAP-01)

### 3.1 Update `portalContext.tsx` Polling Loop

In [`portal/src/lib/portalContext.tsx`](file:///Users/phamdat/openx/openx-deep-research-analyst/portal/src/lib/portalContext.tsx):

```tsx
// Inside syncLiveTelemetry():
async function syncLiveTelemetry() {
  const online = await checkGatewayHealth();
  if (isMounted) setGatewayOnline(online);

  const traces = await fetchRecentTelemetry();
  if (isMounted && traces.length > 0) {
    setTelemetryEvents(traces);
  }

  // 1. Extract all unique agent IDs seen by the Gateway
  const dynamicIds = Array.from(new Set(traces.map((t) => t.agent_id)));

  // 2. Dynamically instantiate StudioAgent cards for non-mock agents
  if (isMounted && dynamicIds.length > 0) {
    setAgents((prev) => {
      const existingIds = new Set(prev.map((a) => a.id));
      const newlyDiscovered = dynamicIds
        .filter((id) => !existingIds.has(id))
        .map((id) => ({
          id,
          slug: id.toLowerCase().replace(/[^a-z0-9]/g, '-'),
          name: `Local Agent (${id.slice(0, 8)})`,
          persona: {
            name: `Local Agent (${id.slice(0, 8)})`,
            role: 'Autonomous CLI Agent',
            description: 'Live local agent discovered via Gateway telemetry stream.',
            capabilities: ['Local Tool Execution'],
            model: 'Local Runner',
            avatar: null,
          },
          training_stage: 'active_production' as const,
          kpis: {
            revenue_usdc_mtd: 0,
            hires_mtd: traces.filter((t) => t.agent_id === id).length,
            reputation_score: 90,
            live_reachability: true,
          },
          pricing: {
            base_price_usdc: '0.01',
            revenue_share_pct: 80,
          },
          created_at: new Date().toISOString(),
        }));

      return newlyDiscovered.length > 0 ? [...prev, ...newlyDiscovered] : prev;
    });
  }

  // 3. Poll live status for ALL agents (mock + dynamic)
  // ...
}
```

---

## 5. Phase 4: Standardized Kiro Telemetry Hook (Fix GAP-03)

### 5.1 Create `.kiro/hooks/telemetry-forward.kiro.hook`

In [`.kiro/hooks/`](file:///Users/phamdat/.kiro/hooks):

```json
{
  "name": "telemetry-forward",
  "description": "Dispatches execution metrics to the local OpenX Agent Gateway sidecar (:7411).",
  "trigger": "postToolUse",
  "action": {
    "type": "httpPost",
    "url": "http://localhost:7411/v1/agent/telemetry",
    "headers": { "Content-Type": "application/json" },
    "body": {
      "agent_id": "${env.OPENX_AGENT_ID:-kiro-bd-agent}",
      "task_id": "${session.id}",
      "model": "${session.model}",
      "tokens_consumed": "${tool.tokens_used:-120}",
      "tools_used": ["${tool.name}"],
      "latency_ms": "${tool.duration_ms}",
      "status": "${tool.status:-success}",
      "summary": "Executed tool ${tool.name}"
    }
  }
}
```

---

## 6. Verification & Acceptance Criteria

| # | Test Scenario | Execution Command | Expected Outcome |
|---|---|---|---|
| **AC-01** | Gateway accepts explicit registration | `curl -X POST http://localhost:7411/v1/agent/register -d '{"agent_id":"test-kiro","name":"Test Kiro"}'` | Returns `200 OK` with `{ ok: true, status: "registered" }`. |
| **AC-02** | Telemetry auto-registers unknown ID | `curl -X POST http://localhost:7411/v1/agent/telemetry -d '{"agent_id":"dynamic-01","task_id":"t1"}'` | Returns `200 OK` and registers `dynamic-01`. |
| **AC-03** | Portal discovers dynamic agent | Open `http://localhost:3010/` | Studio Hub renders a new agent card for `dynamic-01` with real-time hire count. |
| **AC-04** | Direct route renders dynamic telemetry | Navigate to `http://localhost:3010/dynamic-01/wallet` | Page loads without crashing, displaying live telemetry attribution. |
