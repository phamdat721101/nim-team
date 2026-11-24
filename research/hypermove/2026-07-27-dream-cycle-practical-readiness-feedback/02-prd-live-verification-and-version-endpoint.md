# PRD — live-version confirmation endpoint

**Severity:** High — this is the gap that makes every other fix/PRD in this package
unverifiable by anyone without direct server access, forever.
**Effort estimate:** ~1h. One additive field on an existing endpoint.
**Risk:** Near-zero. Read-only, additive, no behavior change to anything.

## Problem

Today's session confirmed (via `git log origin/main -1`) that commit `f1202e4` — the fix
for the 07-26 pruning bug — is pushed to `origin/main`. It has **no way to confirm** the
live process at `hypermove.duckdns.org` (or any other deployment) is actually running
that commit, rather than an older build. `services/llm/server.ts`'s existing `/health`
handler (confirmed by direct read, `server.ts:473-476`) returns only:

```json
{ "ok": true, "provider": "bedrock" }
```

There is no build hash, commit SHA, deploy timestamp, or version string anywhere in the
exposed surface — checked via `grep` across `src/` for `COMMIT_SHA`/`GIT_SHA`/`BUILD_ID`/
`VERCEL_GIT`/version-string patterns; zero matches.

## Why this is the highest-leverage single fix in this package

Every bug report from here forward will hit the exact same wall this session hit: a
maintainer says "should be fixed, check commit X" and the reporter has no way to confirm
whether that's what's actually running. This isn't hypothetical — it happened in this
session, about this exact fix, less than an hour after the fix was pushed. Without this,
"is it fixed" degrades into "trust the person with server access," which doesn't scale
past one maintainer and doesn't compose with any external contributor's own verification
discipline (this session's own daily-loop script explicitly refuses to assume a fix is
live without checking `stage_summaries` — but that check is meaningless if the code
behind the endpoint is unknown).

## Proposed fix

Extend `/health` additively (same file, same handler, one more field):

```json
{
  "ok": true,
  "provider": "bedrock",
  "commit": "f1202e412e3ba4555914d9e34a9b40da2ab33aef",
  "deployed_at": "2026-07-27T09:02:00Z"
}
```

Populate `commit` from whatever the deploy pipeline already has available —
`VERCEL_GIT_COMMIT_SHA` if deployed via Vercel (a `vercel.json` exists in the repo root,
confirmed via `ls`), or a `git rev-parse HEAD` baked into the Docker image at build time
(a `Dockerfile` also exists, confirmed via `ls`) if self-hosted. Either path is a
build-time constant with zero runtime cost — this does not need a live `git` call inside
the request handler.

If the same process also serves the MCP gateway (this session did not confirm whether
`services/llm` and the MCP tool-call routing in `src/lib/mcp/` run in the same process or
separate ones — worth confirming as part of implementation), the MCP side should expose
the equivalent, e.g. as a new zero-cost `get_dream_health` tool or a field on the existing
gateway's own health surface, whichever the actual process topology makes trivial.

## Acceptance criteria

- [ ] `GET /health` (or its MCP-side equivalent) returns a `commit` field that changes
  when a new commit is deployed — verifiable by deploying twice and checking the field
  changes.
- [ ] The field reflects the actual running build, not a value hardcoded at some earlier
  point and never updated — the CI/deploy pipeline, not a manually-maintained constant,
  must be the source of truth.
- [ ] No existing consumer of `/health`'s response shape breaks (additive-only; `ok` and
  `provider` unchanged).
- [ ] Documented on whatever page already documents `/health`
  ([`hypermove.xyz/docs/llm-service`](https://www.hypermove.xyz/docs/llm-service) per the
  07-26 session) so an external integrator knows to check it before filing a "is this
  fixed" report.
