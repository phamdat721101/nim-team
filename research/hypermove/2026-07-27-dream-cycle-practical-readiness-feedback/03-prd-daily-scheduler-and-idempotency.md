# PRD — enforce `trigger_criteria` server-side (make "daily" a server guarantee, not a caller convention)

**Severity:** Medium-high — not a bug, but a gap between what the tool's own input
schema implies (`trigger_criteria` is a per-agent config an integrator sets once) and
what actually happens (nothing, unless the integrator also builds and maintains external
scheduling).
**Effort estimate:** ~1-2 days for a first pass (Vercel Cron + one route handler +
per-agent due-check logic), assuming the app already deploys on Vercel (confirmed:
`vercel.json` exists, `framework: nextjs`).
**Risk:** Medium — introduces the first genuinely autonomous, unattended write path
against every registered agent's data. Needs its own rate/cost ceiling independent of any
one agent's `budget_usd`, so a bug can't silently drain budget across the whole agent
population.

## Problem

`dream/pipeline.ts`'s own code comment states the gap plainly:

> *"Phase 1 scope: `trigger_criteria` is accepted and persisted but NOT enforced (no
> scheduler exists in this repo) — documented gap, see docs/prd/dream-cycle-v1.md
> 'Backlog — Phase 2-4'."*

`get_dream_config`/`start_dream` accept a `trigger_criteria` object
(`time_window_utc`/`min_episodes`/`min_raw_tokens`) and store it in `dream_configs`, but
nothing server-side ever reads it back to decide whether to fire a cycle. The only way
"daily learning" happens today is if the integrator builds and runs their own scheduled
caller — exactly what this session's own daily-loop script does (`.nim/dream-loop-last-
run.json` marker file + a cron entry the operator has to remember to set up).

## Why this matters for "practical"

An integrator reading the tool's own schema reasonably concludes `trigger_criteria` is a
**server-side guarantee** — "set this once, the agent learns automatically." What they
actually get is a config value that's silently ignored unless they separately build the
exact thing this session built today. This is the single biggest gap between "Dream
Cycle as documented" and "Dream Cycle as it actually behaves," and it's not something an
external integrator can discover without reading the source (which most won't have
access to, or will read the schema and reasonably assume the field does what it says).

## Proposed fix

**Vercel Cron** (`vercel.json`'s `crons` field — not currently used, confirmed via direct
read) hitting a new route, once per hour, that:

1. Queries `dream_configs` for every agent whose `trigger_criteria` conditions are met
   right now (e.g. `time_window_utc` matches the current hour, AND unconsumed-episode
   count/token estimate meets `min_episodes`/`min_raw_tokens` — both already queryable via
   the existing `dream_episode_logs WHERE consumed_by_run IS NULL` pattern used in
   `runPipeline()`).
2. Calls `startDream()` (the existing internal function, not a new HTTP round-trip) for
   each due agent, respecting each agent's own `budget_usd` exactly as `start_dream`
   already does.
3. Enforces a **global** ceiling independent of any per-agent budget — e.g. "at most N
   agents processed per cron tick" and/or "at most $X total spent across all agents per
   hour" — so a config error or a burst of newly-registered agents can't fan out into an
   unbounded cost event. `globalMaxBudgetUsd()` already exists as a per-cycle ceiling;
   this needs a sibling per-tick, cross-agent ceiling.
4. Records a lightweight audit trail (which agents were considered, which fired, which
   were skipped and why — due-check false, budget ceiling hit, etc.) so a maintainer can
   debug a "why didn't my agent learn today" report without re-deriving the due-check
   logic from scratch.

```json
// vercel.json addition
"crons": [
  { "path": "/api/dream/cron-tick", "schedule": "0 * * * *" }
]
```

## Explicitly out of scope for this PRD

- Does **not** propose removing the manual `start_dream` tool call — both paths should
  coexist (manual for on-demand/testing, scheduled for the documented autonomous case).
- Does **not** propose per-agent custom cron expressions beyond what `trigger_criteria`'s
  existing 3 fields already express — that's a larger feature; this PRD is about
  enforcing what's already accepted as input, not expanding the schema.
- Does **not** change anything about `budget_usd`'s existing per-cycle enforcement — the
  new global ceiling is additive, on top of it.

## Acceptance criteria

- [ ] An agent with a `trigger_criteria` set via `start_dream`/`get_dream_config` and
  zero manual `start_dream` calls afterward genuinely accumulates memories over time,
  driven entirely server-side.
- [ ] The global cross-agent ceiling is real and testable — a burst of due agents beyond
  the ceiling results in some being deferred to the next tick, not all firing and blowing
  past a shared cost budget.
- [ ] `get_dream_stats` (or a new field on it) can distinguish a cycle that fired via the
  scheduler from one triggered manually, so the audit trail from item 4 above is
  queryable per-agent, not just in server logs.
- [ ] Existing manual `start_dream` behavior is completely unchanged for any caller who
  never sets `trigger_criteria` (byte-identical rollback if this feature is disabled).
