# Agent Connection Feature PRD — `openx-deep-research-analyst`

**Date:** 2026-08-22
**Discipline:** nim-skill enforce mode + memory + compact mode + workrule + workspace + nim-log handler
**Target repo (where the actual spec lives):** `/Users/phamdat/openx/openx-deep-research-analyst`

## What this session did

Designed, Gstack-reviewed, and filed a full PRD for a new **Agent Connection
feature**: an AI agent connects to OpenX and reads its own info, live
status, configured model/package, token-credit remaining/consumed, and a
cognitive-memory overview — in one composed, read-only endpoint.

This is a companion session to the same-day
[`2026-08-22-openx-deep-research-analyst-tracking/`](../2026-08-22-openx-deep-research-analyst-tracking/)
audit, which first established that `openx-deep-research-analyst` and the
real OpenX product (`fhe-ai-context`) are separate repos with a
"sibling, unrelated" relationship at the codebase level — but this PRD's
feature necessarily makes them **related at the runtime level**, since the
gateway sidecar must call OpenX's real HTTP API. That cross-service
dependency is named explicitly in the PRD, not hidden.

## Why the real deliverable lives in the target repo, not here

Per this workspace's own convention (and the target repo's `CONSTITUTION.md`,
which mandates `docs/prd/` + `docs/state/active_session.md` + tracked memory
in `.nim/agent-support-log.md` for every feature), the actual spec is a
first-class artifact of `openx-deep-research-analyst` itself — it needs to
live where that repo's own agents (and future contributors) will look for
it, not buried in a separate research workspace. This bd-team folder is the
**pointer + synthesis**, matching how this workspace already treats
research that produces PRDs inside a target codebase rather than purely as
markdown notes.

## Files (in the target repo)

| File | Purpose |
|---|---|
| [`../../../../openx/openx-deep-research-analyst/docs/prd/001-agent-connection-feature.md`](/Users/phamdat/openx/openx-deep-research-analyst/docs/prd/001-agent-connection-feature.md) | The full PRD: problem, response contract, composition table (which real OpenX call each field maps to), named cross-service auth blocker, acceptance criteria, 2 open questions. |
| `docs/state/active_session.md` | Handoff per the repo's own Constitution — what was read, the confirmed gap, and the mid-session correction when pre-existing `docs/features/*.md` files were discovered. |
| `.nim/agent-support-log.md` | Tracked memory: a caught would-be-repeated mistake (a stale knowledge-base hit about an "agent bearer token" primitive that a live grep proved was never actually shipped) + reuse-over-invention decisions. |

## The confirmed gap (grounding, not assumption)

Direct reads of the real OpenX backend (`/Users/phamdat/openx/fhe-ai-context`)
confirmed three separate, incomplete primitives — none of which answers
"can an agent see its own status":

1. `agentKya` middleware (ERC-8004) — resolves identity only, never gates, never returns status.
2. `introspectAgent()` — public marketplace-listing view (what a *buyer* sees), not self-status, and doesn't even return `persona.model`.
3. `studioService` — rich self-status, but **owner-wallet-authenticated only**; an autonomous agent with no human present cannot call it.

A direct grep for `agent_token|register-ai|ASST|bearer` across the entire
`fhe-ai-context/packages` tree returned **zero hits** — no agent-bearer-
identity mechanism exists today, despite a stale knowledge-base search hit
(from an unrelated prior PRD lineage in a different codebase) suggesting one
might. This grep-verification is logged in `.nim/agent-support-log.md` as an
explicit caught mistake-in-waiting.

## Locked design

One endpoint — `GET /v1/agent/status` on the `openx-deep-research-analyst`
gateway sidecar — composing 3 real OpenX HTTP calls plus one genuinely-new
gateway-local health ping. Every response section is either populated from
a real call or returns a well-formed `null + reason` on failure — never a
fabricated number, matching the target repo's own honesty-discipline
Constitution rule and its existing honest-stub pattern
(`gateway_client.py`'s `NotImplementedError`, `server.ts`'s `501`).

The `credits.*` section's real blocker — it needs owner-wallet auth OpenX
doesn't expose to autonomous agents — is named explicitly as an open
question for review, not silently worked around.

## Locked sentence

*"OpenX today has three separate, incomplete answers to 'can an agent see
its own status' — an ERC-8004 identity resolver that never returns status,
a public marketplace-listing introspection endpoint that returns what a
buyer sees not what the agent sees, and a rich owner-authenticated studio
dashboard an autonomous agent has no wallet-signing UI to reach. This PRD
composes the first two (plus a real memory-snapshot call and a genuinely
new gateway-local health ping) into one `GET /v1/agent/status` endpoint on
the openx-deep-research-analyst gateway sidecar, deliberately leaves the
third's auth gap named rather than fudged, and files as the next slice of
the same PRD's own Phase-2 gateway-wiring scope — sitting correctly
alongside, not replacing, the nim-workspace feature briefs that already
anticipated this exact composition earlier the same day."*
