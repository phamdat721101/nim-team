# PRD 002 — Connect Current Agent Session to OpenX Portal

**Date:** 2026-08-22 (later same day)
**Discipline:** nim-skill enforce mode + memory + compact mode + workrule + workspace + nim-log handler
**Target repo (where the actual spec lives):** `/Users/phamdat/openx/openx-deep-research-analyst`
**Companion session (same day, morning):** [`2026-08-22-agent-connection-feature-prd/`](../2026-08-22-agent-connection-feature-prd/)

## What this session did

User pointed at the live `http://localhost:3010/docs` page and asked to
learn/analyze it, then connect the current agent session to show in the
OpenX portal.

**Discovery**: PRD 001 (the morning session's deliverable) had already
shipped in full, faithfully — real gateway routes, real Python client, real
telemetry ingestion, real portal `/connect` page. Rather than trust the
docs page's summary, read the real source it describes. Found one precise,
verified gap: the running agent's default identity doesn't match any of
the portal's 3 seeded mock agents, so the portal's polling loop never asks
about it and a real, live agent session is invisible in the UI even though
its data is correctly stored server-side.

## The confirmed gap (traced through real code)

- `agent/main.py`'s default `AGENT_ID` = `3fa85f64-5717-4562-b3fc-2c963f66afa6`
- `portal/src/lib/mockData.ts`'s 3 `MOCK_AGENTS` UUIDs are all different values
- `portal/src/lib/portalContext.tsx`'s polling loop (`syncLiveTelemetry`) only
  ever iterates `for (const agent of MOCK_AGENTS)` — 3 fixed IDs, no
  dynamic-discovery path

Net effect: a real running agent process correctly submits real telemetry
and a real memory episode to the gateway (verified — `agentIngestionStore.ts`
stores it), but the portal never surfaces it, because it's polling the
wrong (fixed, mock-only) set of agent IDs.

## The fix (2 parts, in `docs/prd/002-connect-current-agent-session.md`)

- **Fix A** (zero code, immediate): set `.env`'s `OPENX_AGENT_ID` to one of
  the 3 real mock UUIDs.
- **Fix B** (small, durable): `portalContext.tsx`'s polling loop should
  discover live agent IDs from the gateway's existing all-agents
  `GET /v1/agent/telemetry` read-back, union them into what it polls, and
  render any dynamically-discovered agent as a distinguishable "Live
  Session" card — never silently presented as a fully-seeded mock agent
  with fake wallet/skills/credit-model data it doesn't actually have.

Verified the fix's proposed code against the real `IngestedTraceEvent`
interface (`agent_id` field confirmed to exist) before writing it into the
PRD, and confirmed `dynamicAgents` state doesn't already exist elsewhere
(genuinely new, not a duplicate).

## Locked sentence

*"PRD 001's agent-connection feature is not a design on paper anymore — it
shipped, faithfully, field-for-field, since this morning. The one real gap
found by tracing the code (not assumed from the docs page) is a UUID
mismatch: the agent script's default identity and the portal's 3 seeded
mock agents were authored independently and never happen to share an ID, so
the portal's polling loop — which only ever asks about those 3 fixed
UUIDs — has no way to notice a real running session using a 4th, different
ID. The fix is not new plumbing; it's making the portal ask the gateway
'which agent IDs have you actually heard from lately' instead of only
checking the 3 it was told about at build time."*

## Files (in the target repo)

| File | Purpose |
|---|---|
| [`docs/prd/002-connect-current-agent-session.md`](/Users/phamdat/openx/openx-deep-research-analyst/docs/prd/002-connect-current-agent-session.md) | Full analysis + the 2-part fix. |
| `docs/state/active_session.md` | Session 4 entry appended, following the file's existing timestamped-session convention (Sessions 2-3 were automated `nim-workspace` entries from the earlier implementation work today). |
| `.nim/agent-support-log.md` | Tracked memory: WR-02 (grepped real source instead of trusting docs-page summary) + WR-04 (verified real types before proposing fix code) + WR-06 entries. |
