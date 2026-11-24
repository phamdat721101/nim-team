# Dream Cycle — detailed status

Source: `src/lib/mcp/dream/{pipeline,extract,cluster,preprocess,consolidate,prune,index,cost,ownership,ingest,scheduler}.ts`, read in full this session (2026-08-11).

## The pipeline, stage by stage

`startDream(agentId, userId, config, triggeredBy)` in `pipeline.ts` is the entry point. It:

1. **Validates budget** — `config.budget_usd` must be positive and under the global cap
   (`DREAM_MAX_BUDGET_USD_PER_CYCLE`, default $0.10 per cycle).
2. **Resolves the confidential flag** — if `config.confidential` is omitted, it inherits the
   agent's stored `confidential_default` from a prior call (a genuinely convenient design:
   an agent doesn't have to re-specify its preference every run).
3. **Checks payment** (confidential path only) — if confidential mode is both requested *and*
   the feature flag is on, it calls the exact same session-based paywall mechanism
   (`findActiveSession`/`consumeSession`) every other metered MCP tool uses — not a new
   payment path. If unpaid, it returns a structured `payment_challenge` matching the
   gateway's own x402-style challenge shape.
4. **Claims/checks ownership** via `claimOrCheckOwnership()` — an `agent_id` string is bound
   to whichever `userId` first calls with it (`ON CONFLICT DO NOTHING` race-safe), preventing
   one session from writing into another's agent namespace.
5. **Persists config + creates a run row**, then calls `runPipeline()` synchronously.

`runPipeline()` runs 5 real stages:

- **Preprocessing** (`preprocess.ts`) — fetches all of the agent's unconsumed episode logs and
  discards genuinely empty ones (0-step episodes), tracking `discard_reasons` and an
  `unaccounted` safety-net counter that should always be 0 (see below).
- **Clustering** (`cluster.ts`) — groups episodes into up to `preset.max_clusters` clusters.
- **Extraction** (`extract.ts`) — for each cluster, calls out to a separate LLM service
  (`services/llm`'s `/dream/extract` route) to produce `{rules, preferences, error_patterns,
  facts}`. This is the stage with the most engineering attention (see "The cost-attribution
  fix" below).
- **Consolidation** (`consolidate.ts`) — dedupes and merges extracted insights into
  `dream_consolidated_memories`, starting new memories at `confidence: 0.5`.
- **Pruning** (`prune.ts`) — removes memories below a confidence/importance threshold (both
  default to `0`, i.e. nothing gets pruned by threshold in practice today) or beyond a max
  count (default 500).

Every run's terminal state (`completed`/`partial`/`failed`), per-stage token spend, and the
new `stage_summaries` observability object are persisted regardless of outcome — a failed run
never leaves a dangling row.

## Presets

```
frugal:   max_clusters=30,  max_extraction_output_tokens_per_cluster=120, skip_conflict_resolution=true
balanced: max_clusters=60,  max_extraction_output_tokens_per_cluster=100, skip_conflict_resolution=false
thorough: max_clusters=120, max_extraction_output_tokens_per_cluster=150, skip_conflict_resolution=false
```

Worth noting directly from the source comment: `frugal`'s output-token cap was **50 until
2026-08-10**, and was raised to 120 after a live A/B probe against the deployed
`/dream/extract` proved 50 tokens truncated the LLM response before it could close a valid
JSON object — silently producing all-empty insights on every `frugal` run. This is a genuinely
subtle, now-fixed bug: it would have looked exactly like "frugal preset produces fewer
memories" (expected) rather than "frugal preset produces zero memories, always" (a bug),
unless someone actually measured it live.

## The cost-attribution fix (2026-07-27, confirmed still in place)

The single most consequential Dream Cycle bug in the corpus: extraction used to call
`cost.record()` for every attempted cluster, whether or not the LLM call produced anything
usable. This meant a run could report real dollar spend and zero memories with no way to tell
whether that meant "nothing worth remembering happened" or "the extraction backend was down
the whole time." The fix (verified in source this session): every extraction attempt is now
tagged `genuine: true/false`, and `cost.record()` is called **only** for genuine attempts.
Non-genuine attempts land in `clusters_failed_extraction` with a bucketed `failure_reasons`
count (`upstream_error` for network/non-2xx, `parse_error` for a 2xx whose body still failed
to parse) instead of silently blending into the extracted count.

## The observability additions (2026-08-10, PRD 04, confirmed shipped)

`get_dream_stats` now returns a `stage_summaries` object with:
- `preprocessing.discard_reasons` + a new `unaccounted` safety-net field
- `extraction.failure_reasons` (the bucketed counts above) + `last_upstream_error_detail` —
  the actual server-side error string (e.g. `"BEDROCK_API_KEY not set"`) instead of a bare
  bucket count. This closes a real information-loss bug: `services/llm`'s own `/dream/extract`
  handler already computed a specific, useful error on failure, and the client was throwing
  it away entirely before this fix.
- `pruning_summary` (candidates extracted vs. promoted vs. removed, plus a coarse rejection
  reason)

This is a genuinely good design decision: it exposes *why* a run produced few memories without
leaking raw memory content, which was the exact information gap that made the 2026-07-26
original bug report ambiguous for a full day.

## Confidential mode (Task 2-9, Flare FCC — see `02-fcc-flare-status.md` for the FCC side)

- `start_dream({confidential: true})` now returns explicit `confidential_requested` /
  `confidential_actual` / `confidential_fallback_reason` fields **whenever the caller's
  request actually touched confidentiality** — this is the Finding B fix from 2026-08-10:
  previously, a confidential request that couldn't be satisfied (flag off, or on but unpaid)
  silently ran in plaintext with a response indistinguishable from a normal call. Confirmed:
  a plain non-confidential call's response stays byte-identical (no new fields at all) —
  the fix is genuinely additive, not a breaking response-shape change.
- A **sticky per-agent default** (`confidential_default`) can be set once and inherited by
  every future call that omits the field — a real convenience, not just a workaround.

## The unsolved bug: `episodes_in: 0`

Documented directly in the source (`DREAM_DEBUG_PREPROCESSING` env-gated log line in
`pipeline.ts`, with an explicit comment: *"this bug was NOT root-caused by static code
reading... this instrumentation exists to capture what a live repro actually sees at this
exact point, not to fix the bug"*). The prior investigation (2026-07-26) ruled out payload
shape, preset, and episode volume as causes across 5 consecutive live runs, and this
session's source read confirms there is genuinely no code fix for it — only a debug flag
that, if enabled during a live repro, would log the raw row count the unconsumed-episodes
query returns for a given `agent_id`. This is honest and correctly scoped: the fix requires
either server-side log access or a live repro session, neither of which this session had.

## What this means for hypermove.dev users today

If you call `submit_episode_log` then `start_dream`, the pipeline genuinely runs all 5 stages
and will produce real memories for episodes that survive preprocessing, clustering, and
extraction — assuming the extraction backend (`services/llm`) is actually configured with a
working LLM API key. **If `BEDROCK_API_KEY` (or equivalent) is unset on the deployed
extraction service, every run will show real cluster formation and zero cost with zero
memories** — this is the pipeline's fail-safe behavior working exactly as designed, not a
crash, but it looks identical to "nothing to learn" from the outside unless you read
`stage_summaries.extraction.last_upstream_error_detail`.
