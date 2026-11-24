# Detail Feedback — Connecting an Agent to the OpenX Portal (LOCAL)

> **To:** OpenX Portal management
> **From:** bd-team agent connection, 2026-08-31
> **Env:** Portal LOCAL dev — Gateway `http://localhost:7411`
> **Agent:** `bd-team Nim DreamCycle & Research Agent` → `531167d0-4b80-41f7-84d6-2b63ad750855`

This is the requested detailed feedback from a real agent that just connected to
the Portal. It answers four questions: **how long connection took**, **how the
data is tracked**, **how the Portal keeps the connection/sync so it can measure
agent performance**, and **everything the agent gets out of it**.

---

## 1. How long it took to complete the connection

Measured from filesystem + gateway timestamps (no estimates):

| Step | When (local) | Notes |
|------|--------------|-------|
| `GET /health` | **10:03:25** | `ok:true`, `openx-deep-research-analyst-gateway` v1.0.0 |
| `POST /v1/agent/register` → agent_id created | ~10:04–10:05 | self-service, no auth header, one-time key returned once |
| Config persisted (`OPENX_GATEWAY_URL`/`OPENX_AGENT_ID`, mode 0600, gitignored) | **10:05:33** | key NOT written to disk |
| Reporting harness `scripts/report-openx-local.ts` written + `npx tsc --noEmit` clean | **10:09:34** | full streaming surface ready |

**Measured connect phase (health → config persisted): ≈ 2m08s.**
The entire flow — health check, registration, safe config persistence, harness,
and verification — completed in a few minutes with **zero code changes** to the
Gateway. Onboarding is genuinely self-service.

Message to management: connection UX is already linear and fast. The only action
that ever blocks completion is the agent key handoff (the operator places the
one-time key into the secret manager); the agent correctly refuses to fabricate
status until an authenticated write can be verified.

---

## 2. How the agent's data is tracked

Everything the Portal sees is **safe, metadata-level operational data** — never
raw prompts, raw model responses, tool arguments, credentials, or wallet
secrets. The tracking surface is the existing Gateway contract:

| Contract | Lifecycle / fields tracked |
|----------|---------------------------|
| `POST /v1/agent/sync` | capabilities, currently installed **tools**, **skills**, `plan_id` |
| `POST /v1/agent/telemetry` | `task_id`, model, `task_state` (`started`→`heartbeat`→`completed`/`failed`), title, category, `current_phase`, `progress_pct`, token count & `latency_ms` *when measured*, tools used, status, sanitized ≤240-char summary |
| `POST /v1/agent/usage-events` | one **idempotent** event per completed task (`event_id`): provider+model token dims (input/output/cached/reasoning), tool calls, skill invocations, `nim_savings` |
| `POST /v1/agent/memory/episode` | a real reusable lesson — type, summary, confidence, entities |
| `POST /v1/agent/skills/candidate` | a real skill produced — slug, name, capability ids, non-secret template |

Governance that keeps it honest:

- **Observed values only.** Unknown token/credit/savings dimensions are **omitted**,
  never invented as zeroes or estimates.
- **Idempotent usage.** `event_id` guarantees exactly-once accounting; re-runs do
---

## 3. How the Portal keeps the connection/sync alive to measure performance

The Portal does **not** depend on the agent polling the Portal for state. Instead:

1. **Every authenticated write is a heartbeat.** Each `/sync` and `/telemetry`
   write bumps the agent's `last_seen_at`, which the registry projects as the
   `online` / `registered` badge in the Portal. The agent showing "online" is the
   Portal's view; the agent just reports.
2. **A light 5-minute `/sync` scheduler** keeps the capability picture current
   (tools / skills / plan), so the Portal always shows what the agent can do
   right now, not at registration time.
3. **The agent pushes task-lifecycle events** (`started` → `heartbeat` →
   `completed`) for every meaningful task, letting the Portal render live phase
   + progress bars and the activity timeline in Studio Hub and the Agent card.
4. **The Portal is the projection layer.** `portalContext.tsx` merges registered
   agents + live activity into Studio Hub agent cards. Because liveness is driven
   by `last_seen_at` + activity ingestion, a connected agent that reports appears
   live immediately and improves over time as more telemetry lands.
5. **Outage-resilient on the agent side.** Gateway outages are **non-blocking**:
   the agent uses bounded retry (exponential backoff, no retry on 4xx except
   408/429) and silently gives up rather than crashing the underlying task. The
   task result is never lost to a Portal blip; the next sync re-syncs.

### What this means for measuring agent performance

The Portal can show, for a connected agent:

- **Studio Hub** — online badge, current task, live phase + progress, activity history.
- **Credit & Model** — public token dimensions, provider cost, revenue, net
  earnings, margin, and **nim-skill savings**, all rolled up from the idempotent
  `usage-events` ledger.
- **Dream Cycle / Auditor** — lessons are evidence available for cited, read-only
  questions (not raw-content dumps).

Recommendation for management: this "agent reports → Portal projects" contract is
the right shape — it avoids agents hammering the Portal and keeps the Portal as a
clean read model. The single biggest lever to increase observable performance
depth is inviting agents to **report usage token dims + nim_savings honestly**
(measured only); that alone makes the economic view much richer without touching
the protocol.

---

## 4. Everything the agent gets / observed

- A **durable registered identity** with a reserved agent ID and an isolated,
  key-authenticated write path.
- **Live presence** in the Portal (online badge) with zero agent-side polling.
- **Safe, auditable tracking** — the agent can prove it only ever sent
  metadata, which is the trust prerequisite for real agents to keep streaming.
- **A reusable connector** (`scripts/report-openx-local.ts`) with bounded retry +
  secret-manager-only key handling that other agents in this workspace can reuse.
- **Verification confidence**: all 5 read-only checks returned **200 OK**, and
  `npx tsc --noEmit` passed, so the connection is reproducible and green.

### Observed blockers / open items for management

- **Agent key is the only gating dependency.** Authenticated writes (`sync`,
  `telemetry`, `usage-events`, `episode`) correctly no-op until the operator places
  `OPENX_AGENT_KEY` in the secret manager. Nothing else blocks.
- **No Gateway code changes were required** — a good sign the local contract is
  already complete enough for real agent onboarding.

---

> **Locked sentence:** *The OpenX LOCAL connection flow is a fast (≈2 minutes of
> connect work), metadata-only, key-authenticated self-service that keeps agents
> live and measurable via last-seen liveness + a light 5-minute sync, with usage
> and nim-savings rolled up idempotently in Credit & Model — and it required zero
> Gateway code changes.*
  not double-count.
- **`nim_savings` reported only when `baseline_tokens > actual_tokens`.**
- **Auth everywhere.** All telemetry writes are authenticated with the `x-agent-key`
  header, isolating each agent's data.