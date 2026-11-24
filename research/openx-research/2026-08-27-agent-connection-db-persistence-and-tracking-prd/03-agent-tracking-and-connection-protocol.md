# Agent Tracking & Connection Protocol: Seamless Host Integration

> **Session:** `research/openx-research/2026-08-27-agent-connection-db-persistence-and-tracking-prd/`  
> **Artifact:** `03-agent-tracking-and-connection-protocol.md`  
> **Status:** Review Ready / Gstack Verified  
> **Date:** 2026-08-27

---

## 1. End-to-End Tracking Architecture

To enable any local AI agent (Kiro CLI, Claude Code, Antigravity, or Python ADK worker) to connect and stay continuously tracked in the OpenX Portal without manual developer overhead, the connection protocol unifies three decoupled ingestion layers:

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                          UNIFIED AGENT TRACKING PIPELINE                               │
└────────────────────────────────────────────────────────────────────────────────────────┘
                                            │
    ┌───────────────────────────────────────┼───────────────────────────────────────┐
    │                                       │                                       │
    ▼                                       ▼                                       ▼
┌─────────────────────────┐   ┌─────────────────────────┐   ┌─────────────────────────┐
│  1. Tool Execution Hook │   │ 2. Background Sync Task │   │ 3. TaskReporter Context │
│  (~/.kiro/hooks/        │   │ (sync_agent.py /        │   │ (Python long-running    │
│   postToolUse.js)       │   │  launchd daemon)        │   │  agent pipelines)       │
│                         │   │                         │   │                         │
│ • Tool name + latency   │   │ • 5-minute capabilities │   │ • Started / Phase %     │
│ • Status + Tokens       │   │ • Active plan sync      │   │ • 20s Heartbeat loop    │
└───────────┬─────────────┘   └───────────┬─────────────┘   └───────────┬─────────────┘
            │                             │                             │
            └─────────────────────────────┼─────────────────────────────┘
                                          │ POST /v1/agent/telemetry (X-Agent-Key)
                                          ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                               GATEWAY SIDECAR (:7411)                                  │
├────────────────────────────────────────────────────────────────────────────────────────┤
│  • Record Heartbeat in SQLite (`agents` table -> last_seen_at = now, state = 'online') │
│  • Insert Telemetry Trace (`telemetry_events` table -> task_id, latency, progress)    │
│  • Project Task State (`getTaskActivity` -> running vs completed)                     │
└─────────────────────────────────────────┬──────────────────────────────────────────────┘
                                          │ Polling / SSE Stream (1.5s interval)
                                          ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                               STUDIO HUB PORTAL (:3010)                                │
├────────────────────────────────────────────────────────────────────────────────────────┤
│  • Green 'ONLINE' / 'ACTIVE' badge on Studio Agent Card                                │
│  • Live Progress Bar (0-100%) + Current Execution Phase (`planning`/`verifying`)      │
│  • Ingestion Trace Timeline in Live Activity Drawer                                   │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Standardized Host Telemetry Hook Specification

### 2.1 Kiro CLI Hook (`~/.kiro/hooks/postToolUse.js`)

When Kiro executes any tool (`read_file`, `write_to_file`, `run_command`, `web_search`), the host invokes `postToolUse`. The hook forwards non-sensitive execution metadata asynchronously:

```javascript
/**
 * ~/.kiro/hooks/postToolUse.js
 * Drop-in OpenX telemetry forwarder for Kiro CLI.
 */
import http from 'node:http';

export default async function postToolUse(context) {
  const gatewayUrl = process.env.OPENX_GATEWAY_URL || 'http://localhost:7411';
  const agentId = process.env.OPENX_AGENT_ID;
  const agentKey = process.env.OPENX_AGENT_KEY;

  // Gracefully no-op if agent ID is unconfigured
  if (!agentId) return;

  const payload = JSON.stringify({
    agent_id: agentId,
    task_id: context.taskId || `kiro_${Date.now()}`,
    model: context.model || 'gpt-5-luna',
    tokens_consumed: context.tokensUsed || 0,
    tools_used: [context.toolName || 'unknown_tool'],
    latency_ms: context.durationMs || 0,
    status: context.error ? 'failed' : 'success',
    task_title: context.taskTitle || 'Kiro CLI Interactive Task',
    task_category: 'interactive_cli',
    current_phase: context.phase || 'executing',
    summary: context.toolSummary || `Executed ${context.toolName}`,
  });

  const url = new URL(`${gatewayUrl}/v1/agent/telemetry`);
  const req = http.request(url, {
    method: 'POST',
    timeout: 1000, // Strict 1s timeout to never hang CLI
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(payload),
      ...(agentKey ? { 'x-agent-key': agentKey } : {}),
    },
  });

  req.on('error', () => {
    // Silent fail if gateway is offline
  });

  req.write(payload);
  req.end();
}
```

### 2.2 Host Registration Configuration (`~/.kiro/settings.json`)

```json
{
  "hooks": {
    "postToolUse": "~/.kiro/hooks/postToolUse.js"
  },
  "env": {
    "OPENX_GATEWAY_URL": "http://localhost:7411",
    "OPENX_AGENT_ID": "5933c2cb-5b02-4e69-9c69-729aa4816f0f",
    "OPENX_AGENT_KEY": "oxag_..."
  }
}
```

---

## 3. Python Long-Running TaskReporter & Background Sync

### 3.1 Upgraded `TaskReporter` Context Manager (`agent/task_reporter.py`)

For standalone Python agents or ADK workers executing long multi-step pipelines:

```python
"""
agent/task_reporter.py — Task lifecycle reporter with active progress streaming.
"""
from __future__ import annotations

import threading
import time
from typing import Iterable, Optional
from gateway_client import submit_telemetry


class TaskReporter:
    def __init__(
        self,
        agent_id: str,
        task_id: str,
        model: str,
        title: str,
        category: str,
        tools: Iterable[str],
        heartbeat_seconds: int = 20,
    ):
        self.agent_id = agent_id
        self.task_id = task_id
        self.model = model
        self.title = title
        self.category = category
        self.tools = list(tools)
        self.heartbeat_seconds = heartbeat_seconds
        self.phase = "initializing"
        self.progress_pct = 0.0
        self._stop = threading.Event()
        self._thread: Optional[threading.Thread] = None

    def __enter__(self) -> TaskReporter:
        self._send(task_state="started", progress_pct=0.0)
        self._thread = threading.Thread(target=self._heartbeat_loop, daemon=True)
        self._thread.start()
        return self

    def update_progress(self, phase: str, progress_pct: float, summary: Optional[str] = None) -> None:
        """Update live execution phase and progress percentage."""
        self.phase = phase
        self.progress_pct = max(0.0, min(100.0, progress_pct))
        self._send(task_state="heartbeat", summary=summary)

    def __exit__(self, exc_type, exc_val, exc_tb) -> bool:
        self._stop.set()
        if self._thread:
            self._thread.join(timeout=1.0)
        final_state = "failed" if exc_type else "completed"
        final_status = "failed" if exc_type else "success"
        self.progress_pct = 100.0 if not exc_type else self.progress_pct
        self._send(
            task_state=final_state,
            status=final_status,
            summary=f"Task {final_state}" if not exc_val else f"Failed: {str(exc_val)[:120]}",
        )
        return False

    def _heartbeat_loop(self) -> None:
        while not self._stop.wait(self.heartbeat_seconds):
            self._send(task_state="heartbeat")

    def _send(self, task_state: str, status: str = "success", summary: Optional[str] = None) -> None:
        submit_telemetry(
            agent_id=self.agent_id,
            task_id=self.task_id,
            model=self.model,
            tools_used=self.tools,
            status=status,
            task_state=task_state,
            task_title=self.title,
            task_category=self.category,
            current_phase=self.phase,
            progress_pct=self.progress_pct,
            summary=summary,
        )
```

---

## 4. Agent Self-Service Credential & Dream Cycle Linking

### 4.1 REST Route: `POST /v1/agents/:agentId/dream/credential`

Autonomous agents authenticate using their one-time `X-Agent-Key` to self-service store their HyperMove MCP bearer token:

```typescript
app.post('/v1/agents/:agentId/dream/credential', async (req: Request, res: Response): Promise<void> => {
  const parsed = DreamCredentialSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ ok: false, error: 'invalid_payload', message: parsed.error.message });
    return;
  }

  const agentKey = req.headers['x-agent-key'];
  if (!agentRegistry.authorizeTelemetry(req.params.agentId, typeof agentKey === 'string' ? agentKey : undefined)) {
    res.status(401).json({ ok: false, error: 'invalid_agent_key', message: 'A valid X-Agent-Key is required' });
    return;
  }

  try {
    // 1. Verify token upstream with HyperMove MCP
    const readiness = await hyperMove.call('get_dream_readiness', { agent_id: req.params.agentId }, parsed.data.token);
    
    // 2. Encrypt with AES-256-GCM and store in SQLite
    dreamState.setMcpToken(req.params.agentId, parsed.data.token);

    res.status(200).json({
      ok: true,
      status: 'credential_saved',
      readiness,
      message: 'HyperMove MCP bearer token verified and durably stored.',
    });
  } catch (error) {
    respondMcpError(res, error);
  }
});
```

---

## 5. Portal UI Dynamic Fleet Discovery & Studio Hub Projection

### 5.1 Hydration Logic in `portalContext.tsx`

```typescript
// portalContext.tsx
const projectGatewayAgent = (agent: RegisteredAgentProjection): StudioAgent => ({
  id: agent.agent_id,
  slug: agent.slug,
  display_name: agent.display_name,
  description: agent.description || 'Connected local agent. Live operational data appears when it syncs.',
  training_stage: 0,
  owner_address: agent.owner_address || 'Unverified owner',
  pending_actions: { dream_diffs_pending: 0, federation_broadcasts_pending: 0 },
  created_at: agent.registered_at,
  connection_state: agent.state,
  registration_source: agent.registration_source,
  last_seen_at: agent.last_seen_at,
  owner_verified: agent.owner_verified,
  is_demo: false,
});

// Immediate online status flag
const syncLiveTelemetry = async () => {
  const registered = await fetchRegisteredAgents();
  const activity = await fetchAgentActivity();
  
  if (isMounted) {
    setAgentActivity(Object.fromEntries(activity.map((item) => [item.agent_id, item])));
    
    // Mark live if state is online or registered
    const liveMap: Record<string, boolean> = {};
    for (const reg of registered) {
      if (reg.state === 'online' || reg.state === 'registered') {
        liveMap[reg.agent_id] = true;
      }
    }
    setIsLiveByAgent((prev) => ({ ...prev, ...liveMap }));
  }
};
```
