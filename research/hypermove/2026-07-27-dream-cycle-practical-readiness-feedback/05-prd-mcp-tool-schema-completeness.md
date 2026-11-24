# PRD — MCP tool schema completeness (+ a correction: PRD 02 from 07-26 is already shipped)

**Severity:** Low-medium.
**Effort estimate:** ~2-3h for the `start_dream` schema fix; the `outputSchema` question
is a repo-wide design decision, not a quick fix (see below) — scoped separately.
**Risk:** Low. Additive schema declarations only.

## Correction: 07-26 PRD 02 (`outcome` enum discoverability) is already shipped

Direct read of `tools.ts`'s `submitEpisodeLogTool.inputSchema` confirms:

```ts
outcome: {
  type: 'string',
  enum: ['success', 'failure', 'timeout'],
  description: 'One of success | failure | timeout. There is no "partial" value — map ambiguous outcomes to the closest of these three.'
},
```

with a code comment explicitly citing "PRD 02 fix (2026-07-26 live-session feedback)."
**This is done — no further work needed here.** (The 07-26 session's own report noted it
had not been able to inspect the raw JSON Schema payload directly and flagged this as
"should be verified server-side" — this session did verify it, server-side, via source
read. Mark 07-26 PRD 02 closed.)

## What's actually still open

### 1. `start_dream`'s `config` parameter is schema-opaque

```ts
config: { type: 'object', description: '{budget_usd (required), preset?: frugal|balanced|thorough, trigger_criteria?}' },
```

The real shape (`budget_usd: number`, `preset: 'frugal'|'balanced'|'thorough'`,
`trigger_criteria?: {time_window_utc?, min_episodes?, min_raw_tokens?}`) exists only as a
free-text `description` string — not as nested JSON Schema `properties`. Any MCP client
that validates arguments against the declared schema before sending (or that renders a
form from the schema, the way some MCP hosts do) gets zero structure to work with beyond
"it's an object." A caller passing `preset: 'thorogh'` (typo) or `budget_usd: '0.1'`
(string instead of number) gets no client-side catch — it fails deep inside
`startDream()`'s own runtime validation instead (currently: silently falls back to
`'balanced'` for an unrecognized preset per `pipeline.ts`'s `DREAM_PRESETS[config.preset]
? config.preset : 'balanced'` — which is itself worth flagging: a typo'd preset is
*silently* treated as `balanced`, not rejected).

**Proposed fix** — declare the nested shape:

```ts
config: {
  type: 'object',
  properties: {
    budget_usd: { type: 'number', minimum: 0, description: 'Must not exceed the global per-cycle max (default $0.10, see DREAM_MAX_BUDGET_USD_PER_CYCLE).' },
    preset: { type: 'string', enum: ['frugal', 'balanced', 'thorough'], default: 'balanced' },
    trigger_criteria: {
      type: 'object',
      properties: {
        time_window_utc: { type: 'string' },
        min_episodes: { type: 'number' },
        min_raw_tokens: { type: 'number' },
      },
    },
  },
  required: ['budget_usd'],
},
```

**Bonus, while touching this code**: consider making an unrecognized `preset` string a
hard rejection instead of a silent fallback to `'balanced'` — a caller who typo'd
`'thorogh'` almost certainly wanted `thorough`'s higher budget ceiling, not a silent
downgrade to `balanced`. This is a behavior change, not just a schema one, so it should
be scoped/decided separately from the pure-schema fix above if there's any concern about
breaking an existing caller relying on the fallback.

### 2. No tool in this codebase declares a response/output schema at all

Confirmed via direct read: `ToolDef` (the shared interface every one of this file's ~15+
tools uses, not just Dream Cycle's 5) has no `outputSchema` field whatsoever —
`{name, description, tier, inputSchema, handler, unmetered?}` is the complete interface.
This means `get_dream_stats`'s new `stage_summaries` field (and every other tool's
response shape, across the whole gateway) is discoverable only by calling the tool and
reading the response, never via `tools/list` alone.

**This is explicitly scoped as a repo-wide observation, not a Dream-Cycle-specific ask**
— fixing it well would mean deciding on a convention (JSON Schema `outputSchema` per the
MCP spec's own optional support for it, vs. just documenting response shapes in
`description` strings more thoroughly) and applying it consistently across every tool in
`tools.ts`, not just the 5 Dream Cycle ones. Flagging here because it directly affects
Dream Cycle's discoverability, but the actual fix decision belongs at the gateway-wide
level, likely as its own PRD outside this package's scope.

## Acceptance criteria

- [ ] `start_dream`'s `config` parameter declares its real nested shape in `inputSchema`,
  matching what `startDream()`'s runtime code actually accepts.
- [ ] An MCP client that validates arguments client-side against the declared schema
  would catch a malformed `budget_usd` type or an invalid `preset` value before the call
  ever reaches the server.
- [ ] 07-26 PRD 02 is marked closed in whatever tracking HyperMove uses for it, citing
  this session's direct-source-read confirmation.
- [ ] The output-schema gap is filed as its own, separately-scoped repo-wide item (not
  attempted piecemeal inside this PRD) if the team decides it's worth pursuing.
