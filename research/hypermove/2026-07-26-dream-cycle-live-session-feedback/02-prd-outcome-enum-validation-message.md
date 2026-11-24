# PRD — `submit_episode_log`: make the `outcome` enum discoverable, not just enforceable

**Severity:** Low
**Effort estimate:** ~1-2h
**Risk:** Near-zero — this is a schema/docs clarification with an optional error-message
polish; no behavior change to what's currently accepted or rejected.

## Problem

`submit_episode_log`'s `episodes[].outcome` field only accepts `"success"`, `"failure"`,
or `"timeout"`. This is correct, deterministic, and always-reproducing — but the only way
to discover it today is to submit an invalid value (e.g. `"partial"`) and read the
resulting per-episode rejection reason:

```json
{ "episode_id": "...", "reason": "missing or invalid outcome (success|failure|timeout)" }
```

The valid values are never surfaced to a caller *before* a failed submission — not in any
docs page checked (`hypermove.xyz/docs/llm-service` documents the LLM Service, not the
Dream Cycle MCP tool schemas directly), and not in the MCP `tools/list` response's
`inputSchema` for this tool as observed in this session (no `enum` constraint was visible
on the `outcome` property from the client side — though this session did not have access
to inspect the raw JSON Schema payload directly; this should be verified server-side).

## Why this matters, even though it's low severity

An integrator building a real `episode_id` → `outcome` mapping (the obvious way to model
"this task partially succeeded" is to reach for a `partial` state) will get a rejection
on exactly the episodes most worth learning from — the ambiguous, partially-successful
ones — unless they already know to avoid it. The current fix (map `partial` → `success`
or `failure` based on judgment) works, but it's a workaround a caller has to discover by
trial and error rather than by reading a schema.

## Proposed fix (pick one, both are small)

**Option A (preferred) — declare the enum in the tool's JSON Schema.** If
`inputSchema.properties.episodes.items.properties.outcome` isn't already declared with
`"enum": ["success", "failure", "timeout"]`, add it. MCP clients that render tool schemas
(or that validate client-side before sending) will then surface the valid values without
a round-trip.

**Option B — document the enum on the docs page.** Add a one-line note to
[`hypermove.xyz/docs/llm-service`](https://www.hypermove.xyz/docs/llm-service) or the
equivalent Dream Cycle docs page (not fetched directly in this session — only the LLM
Service page was read) stating the 3 valid `outcome` values inline in the
`submit_episode_log` example payload.

Both are non-breaking, additive, and require no client-side migration.

## Acceptance criteria

- [ ] A caller can determine the 3 valid `outcome` values without submitting an invalid
  one first — either via the tool's declared schema (Option A) or via docs (Option B).
- [ ] Existing valid submissions (`success`/`failure`/`timeout`) continue to work
  unchanged.
- [ ] The existing rejection message for an invalid `outcome` is unchanged (it's already
  clear — this PRD is about *before*-the-fact discoverability, not the error message
  itself).
