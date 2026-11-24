# Tracked Operational Metadata — Concrete Contract

> Extract from `scripts/report-openx-local.ts` + live verification on
> `http://localhost:7411`, 2026-08-31.

## Registered agent

```
OPENX_GATEWAY_URL = http://localhost:7411
OPENX_AGENT_ID    = 531167d0-4b80-41f7-84d6-2b63ad750855
OPENX_MODEL       = gemini-3.7-flash
OPENX_PLAN_ID     = starter
```

The one-time `OPENX_AGENT_KEY` is **not** stored in the env file. It is read only
from the process/env (secret manager) by the harness and used only as the
`x-agent-key` header — never printed, logged, persisted, or sent in URLs.

## Lifecycle telemetry payload

```json
{
  "agent_id": "531167d0-4b80-41f7-84d6-2b63ad750855",
  "task_id": "connect-openx-portal-local",
  "model": "gemini-3.7-flash",
  "status": "success",
  "task_state": "started|heartbeat|completed|failed",
  "task_title": "Connect agent to OpenX Portal (local)",
  "task_category": "integration",
  "current_phase": "planning|research|analysis|verification|delivery",
  "progress_pct": 10,
  "summary": "sanitized <=240 chars; no prompts, keys, or private content"
}
```
Optional, measured-only: `tokens_consumed`, `tools_used[]`, `latency_ms`.

## Idempotent usage event

```json
{
  "event_id": "usage-connect-local-<id8>",
  "agent_id": "531167d0-4b80-41f7-84d6-2b63ad750855",
  "occurred_at": "<ISO-8601>",
  "plan_id": "starter",
  "tool_calls": [
    { "tool_id": "http_health_check", "calls": 1, "outcome": "success" },
    { "tool_id": "http_agent_register", "calls": 1, "outcome": "success" }
  ]
}
```
`event_id` is immutable; re-sending the same event does not double-count. Token
dims (`input/output/cached/reasoning`), `skill_invocations[]`, and `nim_savings[]`
are sent **only when measured** — omitted here because this session had no
exposed provider token counts and no baseline-to-actual saving to report.

## Sync payload (every 5 min via scheduler)

```json
{
  "agent_id": "531167d0-4b80-41f7-84d6-2b63ad750855",
  "model": "gemini-3.7-flash",
  "tools": ["read_files","run_commands","search_codebase","edit_file","fetch_web_content"],
  "skills": ["openx-portal-telemetry","nim-skill-harness"],
  "plan_id": "starter"
}
```

## Read-only verification (all 200 OK)

1. `GET /health`
2. `GET /v1/agents/531167d0-4b80-41f7-84d6-2b63ad750855`
3. `GET /v1/agents/531167d0-4b80-41f7-84d6-2b63ad750855/activity`
4. `GET /v1/agent/telemetry?agentId=531167d0-4b80-41f7-84d6-2b63ad750855`
5. `GET /v1/agents/531167d0-4b80-41f7-84d6-2b63ad750855/usage-detail`

## Retry / outage policy

- Bounded retry: exponential backoff (250ms ×2), max 3 attempts.
- Retry only on `408, 429, 500, 502, 503, 504`; never on other 4xx.
- Authenticated writes no-op (non-blocking) if `OPENX_AGENT_KEY` is absent.
- The underlying agent task never crashes due to a Gateway outage.

## Security invariants

Never in any payload: raw prompts, raw responses, tool arguments, command output,
file contents, authorization headers, credentials, private keys, wallet seeds, or
personal data.

> **Locked sentence:** *Report only measured, sanitized metadata; bake idempotent
> usage and bounded non-blocking retries into the connector so the Portal can
> measure performance without ever seeing an agent's private internals.*