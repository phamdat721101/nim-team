# TLDR — OpenX LOCAL Agent Connection Feedback

**2026-08-31** · Portal LOCAL Gateway `http://localhost:7411` · Agent
`531167d0-4b80-41f7-84d6-2b63ad750855`

## Headline

Connecting a local agent to the OpenX Portal is **fast, self-service,
metadata-only, and key-authenticated** — measured ≈2m08s from health check to
config persistence, with **zero Gateway code changes**, and it makes the agent's
live task + usage performance visible in Studio Hub, Credit & Model, and Dream
Cycle the moment it reports.

## Takeaway table

| Question | Answer |
|----------|--------|
| **How long did connection take?** | **≈2m08s measured** (health 10:03:25 → config 10:05:33); full harness + `tsc` clean by 10:09:34. |
| **How is data tracked?** | Metadata-only `sync`/`telemetry`/`usage-events`/`memory/episode`/`skills/candidate` over the existing Gateway contract; observed values only, idempotent `event_id`, `x-agent-key` auth on every write. |
| **How does the Portal keep the connection to measure performance?** | Every authenticated write is a `last_seen_at` heartbeat → `online` badge; a light 5-minute `/sync` scheduler keeps capability state current; task-lifecycle events drive live phase/progress + activity. Portal is the projection layer; agent never polls it. Outages are non-blocking (bounded retry). |
| **What does the agent get?** | Durable identity, live presence, safe auditable tracking, a reusable connector, and reproducible verification (all 5 checks 200 OK, types pass). |
| **Only blocker?** | `OPENX_AGENT_KEY` placement in the secret manager for authenticated writes — that's it. |

## Cross-references

- Protocol followed: [`2026-08-27-agent-connection-db-persistence-and-tracking-prd/05-copy-paste-agent-connection-prompt-local-vps.md`](../2026-08-27-agent-connection-db-persistence-and-tracking-prd/05-copy-paste-agent-connection-prompt-local-vps.md)
- Gap analysis: [`2026-08-27-agent-connection-tracking-gap-feedback/01-gap-matrix.md`](../2026-08-27-agent-connection-tracking-gap-feedback/01-gap-matrix.md)
- Portal UI architecture: [`2026-08-26-openx-portal-ui-component-architecture/01-openx-portal-complete-ui-component-breakdown.md`](../2026-08-26-openx-portal-ui-component-architecture/01-openx-portal-complete-ui-component-breakdown.md)
- Agent handoff: [`docs/state/active_session.md`](../../../docs/state/active_session.md)

> **Locked sentence:** *The OpenX LOCAL connection flow is fast, metadata-only,
> key-authenticated, and live-measurable out of the box — the only gating
> dependency is the agent key placed in the secret manager.*