# Live-session findings — full evidence trail

All calls below were made against the live `hypermove-mcp` server (Dream Cycle tools) in
a single continuous session on 2026-07-26. Timestamps are as observed in tool responses.

## Finding 1 — `outcome` enum silently rejects non-enum values

**Call:**
```json
submit_episode_log({
  "agent_id": "hypermove-mcp",
  "episodes": [{ "...": "...", "outcome": "partial", "...": "..." }]
})
```

**Response:**
```json
{
  "ingested_count": 4,
  "rejected": [
    { "episode_id": "hm-mcp-2026-07-26-07", "reason": "missing or invalid outcome (success|failure|timeout)" }
  ]
}
```

The other 4 episodes in the same batch call ingested fine — this is a clean, per-episode,
deterministic rejection, not a batch-level failure. Resubmitting the same episode with
`outcome: "success"` ingested immediately (`ingested_count: 1, rejected: []`).

**Assessment:** this is *correct* behavior for a strict enum — the issue is purely
discoverability. Nothing in the tool's exposed schema (as surfaced to an MCP client)
states the valid enum values up front; the only way to learn them is to submit an invalid
value and read the resulting error string. See PRD 02.

## Finding 2 — one transient `-32602 "expected array"` rejection, not reproduced on retry

**First occurrence:**
```json
submit_episode_log({
  "agent_id": "hypermove-mcp",
  "episodes": [{
    "episode_id": "hm-mcp-2026-07-26-01",
    "agent_id": "hypermove-mcp",
    "timestamp": "2026-07-26T16:04:47Z",
    "task_type": "tool_diagnosis_and_fix",
    "steps": [ /* 7 strings, longest ~180 chars */ ],
    "outcome": "success",
    "tags": [ /* 7 strings */ ]
  }]
})
```

**Response:**
```
MCP error -32602: Input validation error: Invalid arguments for tool submit_episode_log: [
  { "expected": "array", "code": "invalid_type", "path": ["episodes"], "message": "Invalid input" }
]
```

This is a schema-level rejection reported *before* the handler's own
`{ingested_count, rejected}` response shape — i.e. it failed validation one layer earlier
than the per-episode enum check in Finding 1.

**Isolation attempts** (each as a separate, minimal `submit_episode_log` call):

| Test | Payload variation | Result |
|---|---|---|
| A | 1 minimal episode, no `steps` field at all | Reached handler; rejected there for missing `steps` (proves the *array* itself was accepted this time) |
| B | Full original payload again, dropping only `task_type` | Same `-32602` |
| C | `steps`: 2 short items + `tags`: 2 short items, no `task_type` | **Succeeded** |
| D | `steps`: 7 short items (`"s1"`...`"s7"`), no `tags`, no `task_type` | **Succeeded** |
| E | `steps`: 2 items, one ~200 chars long, no `tags`/`task_type` | **Succeeded** |
| F | The exact original 7 long `steps` strings, no `tags`, no `task_type` | **Succeeded** |
| G | Test F's payload + `tags` added back | **Succeeded** |
| H | Test G's payload + `task_type` added back (i.e. the *original failing payload*, byte-for-byte) | **Succeeded** |

Test H is functionally identical to the two calls that originally failed with `-32602` —
same `agent_id`, same 7-item `steps` content, same `outcome`, same `tags`, same
`task_type`. It succeeded on retry with no changes.

**Assessment:** inconclusive. This does not match the shape of a deterministic schema
bug (which would fail the same way every time on the same input, the way Finding 1
does). It's more consistent with a transient client-side JSON-encoding issue on this
specific tool-call parameter block, or a flaky/racy validation step server-side. **Not
filed as a PRD** — there's nothing actionable to fix without a reproduction, and forcing
a fix for something unreproduced risks wasted engineering time on a phantom. Flagged here
for the record in case other integrators report the same `-32602` shape and a pattern
emerges across multiple sessions.

## Finding 3 — Dream Cycle never promotes a memory past pruning (6/6 runs)

**Run-by-run table** (agent: `hypermove-mcp` throughout):

| Run | Preset | New episodes since last run | `budget_used_usd` | `per_stage_tokens.extraction` | `stages_completed` | `memories_count` |
|---|---|---|---|---|---|---|
| 1 | frugal | 0 (fresh agent) | `0` | *(absent — empty object)* | all 5 | `0` |
| 2 | frugal | 1 real | `0.000072` | `88` | all 5 | `0` |
| 3 | frugal | 1 real | `0.000033` | `32` | all 5 | `0` |
| 4 | balanced | 0 (ran immediately after run 3) | `0` | *(absent — empty object)* | all 5 | `0` |
| 5 | balanced | 1 real (submitted immediately before) | `0.000033` | `32` | all 5 | `0` |
| 6 | frugal | 5 real (batch) | `0.000104` | `114` | all 5 | `0` |

All 6 runs report `status: "completed"` and list all 5 pipeline stages
(`preprocessing`, `clustering`, `extraction`, `consolidation`, `pruning`) as completed —
no error, no partial-failure status, nothing that would flag this as broken from the
response shape alone.

**Corroborating evidence extraction is doing real work:** runs with 0 new episodes
(1 and 4) show `$0` spent and an empty `per_stage_tokens` object — i.e. the pipeline
correctly no-ops when there's nothing new. Runs with real episode data (2, 3, 5, 6) show
nonzero, cost- and token-count-proportional spend that scales with batch size (32 tokens
for a small episode, up to 114 tokens for a 5-episode batch). This strongly suggests the
pipeline is processing episodes incrementally — each `start_dream` call appears to act on
episodes submitted since the previous run, not the full accumulated history — and that
extraction is genuinely reading and processing real content each time, not silently
skipping.

**`query_dream` confirms nothing survived, every time:**
```json
query_dream({ "agent_id": "hypermove-mcp", "query": "...", "min_confidence": 0, "top_k": 10..15 })
→ { "memories": [] }
```
Run repeatedly, with varying query text, after every single `start_dream` call — always
empty, even at `min_confidence: 0`, which should surface *anything* extracted, however
weak.

**What the client-side tool surface cannot show:**
- `get_dream_config` only echoes back the run's own input (`budget_usd`, `preset`) — no
  visibility into internal thresholds.
- No tool exposes what `extraction` actually produced (the raw candidate memories) before
  `pruning` discarded them.
- No tool exposes the confidence/promotion threshold `pruning` enforces, and no config
  parameter (beyond `budget_usd`/`preset`) lets a caller adjust it.

**Session data was genuinely varied, not just repeated boilerplate** — the 6 real
episodes submitted spanned distinct `task_type`s (`tool_diagnosis_and_fix`,
`tool_diagnosis`, `tool_verification` ×2, `scope_investigation`) describing a real
progression across the session (initial `web_fetch` failure → ad-hoc `curl` workaround →
generalized `hm-fetch` tool → verification → a separate `submit_episode_log` debugging
episode). This is exactly the kind of related-but-evolving narrative Dream Cycle's
consolidation stage should have material to work with, per the product's own stated
purpose (turning episode traces into `rules`/`preferences`/`error_patterns`/`facts`).

## Open follow-up not covered by this session

- **`thorough` preset was never tested.** Two presets (`frugal`, `balanced`) were tried;
  the third documented preset tier was not, for lack of remaining budget headroom in a
  single session (the tool enforces a hard `$0.10` global max per run). Worth testing if
  HyperMove maintainers want a third client-observable data point before investigating
  server-side.
- **Whether this reproduces on a different agent_id or with a much larger episode count
  (10-50+) was not tested.** Six runs across four distinct data points (1, 1, 2, 5
  cumulative-since-fresh episodes) is a real trend, not a single anecdote, but it is not
  exhaustive.
