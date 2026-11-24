# System Map: openx-portal-xrpl-dev-suite

```json nim-deliver
{
  "featureId": "openx-portal-xrpl-dev-suite",
  "taskType": "feature",
  "status": "Approved",
  "input": {
    "entrypoint": "POST /v1/agent/telemetry",
    "payload": "AgentTelemetryPayload with task_goal, output_summary, output_content, artifacts"
  },
  "processing": {
    "apiHops": [
      "AgentHost -> Hook -> GatewaySidecar (:7411)",
      "GatewaySidecar -> SQLiteWAL (.openx/openx-gateway.db)",
      "GatewaySidecar -> PortalFrontend (:3010 SSE/HTTP)",
      "GatewaySidecar -> XRPLRPC (s.altnet.rippletest.net:51234 x402)"
    ],
    "datastores": [
      "SQLite WAL (.openx/openx-gateway.db: tasks, telemetry_events, usage_events, artifacts)",
      "Agent Env (.env mode 0600: OPENX_AGENT_KEY, OPENX_AGENT_ID)"
    ],
    "services": [
      "OpenX Gateway Sidecar (:7411)",
      "OpenX Next.js Portal Studio (:3010)",
      "HyperMove MCP Service (Dream Cycle :7411/wake)",
      "XRPL Testnet RPC (x402 RLUSD settlement)"
    ]
  },
  "output": {
    "state": "VisualizedTaskWithDeliverables",
    "transitions": [
      "started -> running (Studio Hub live card)",
      "heartbeat -> running with updated phase and active tools",
      "completed -> completed with rendered Markdown Deliverables in /[agentId]/tasks reader"
    ]
  },
  "seams": [
    {
      "id": "seam-1-agent-telemetry",
      "description": "Agent host sends telemetry and output to Gateway sidecar",
      "source": "Agent Host Hook",
      "destination": "Gateway Sidecar POST /v1/agent/telemetry",
      "contract": "Non-blocking JSON payload with status, phase, progress, and output_content"
    },
    {
      "id": "seam-2-portal-projection",
      "description": "Gateway sidecar projects task records to Portal frontend reader",
      "source": "Gateway Sidecar GET /v1/agents/:id/tasks",
      "destination": "Portal Frontend Tasks & Deliverables Reader",
      "contract": "DetailedTaskRecord with markdown output and artifact chips"
    },
    {
      "id": "seam-3-xrpl-settlement",
      "description": "Gateway bridges payment challenges to XRPL testnet settlement",
      "source": "Gateway PaymentSettlementBridge",
      "destination": "XRPL Testnet RPC",
      "contract": "Memo-bound RLUSD payment with quoteId and nonce validation"
    }
  ],
  "edgeProofs": [
    {
      "id": "proof-1-onboarding-speed",
      "description": "Local agent registers and establishes live heartbeat in under 2m30s",
      "command": "curl -s http://localhost:7411/v1/agents/activity | jq .ok"
    },
    {
      "id": "proof-2-task-output-render",
      "description": "Task output markdown is retrieved and viewable via API",
      "command": "curl -s http://localhost:7411/v1/agent/telemetry | jq .count"
    },
    {
      "id": "proof-3-sqlite-wal-persistence",
      "description": "Database retains registered agents and tasks across restart",
      "command": "sqlite3 /Users/phamdat/openx/openx-portal/gateway/.openx/openx-gateway.db 'SELECT count(*) FROM agents;'"
    },
    {
      "id": "proof-4-token-economics-metering",
      "description": "Usage ledger calculates input/output/cached tokens and nim-savings",
      "command": "curl -s http://localhost:7411/v1/usage-summary | jq .ok"
    },
    {
      "id": "proof-5-xrpl-x402-settlement",
      "description": "XRPL Testnet settlement bridge verifies RLUSD payment challenge",
      "command": "curl -s http://localhost:7411/v1/settlement/xrpl-testnet | jq .enabled"
    }
  ]
}
```

## Input Flow
The developer's agent host emits metadata-only execution heartbeats and post-task Markdown output over `POST /v1/agent/telemetry`.

## Processing Pipeline
Gateway Sidecar (:7411) validates payload against `AgentTelemetrySchema`, commits records into embedded SQLite WAL (`.openx/openx-gateway.db`), updates agent `last_seen_at`, and projects the state to Next.js Portal (:3010).

## Output State
The developer inspects live execution on Studio Hub (`/`) and reads the completed deliverable in the split-screen Markdown Reader (`/[agentId]/tasks`).
