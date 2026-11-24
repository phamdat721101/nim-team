# PRD — Dream Cycle: make pruning failures observable, or lower the bar for a fresh/sparse agent

**Severity:** High — this is the load-bearing finding of the session.
**Effort estimate:** unknown without server-side access to the actual pruning-stage code;
this PRD proposes two independent, additive tracks that can ship separately.
**Risk of NOT fixing:** every integrator following the documented happy path
(`submit_episode_log` → `start_dream` → `query_dream`) on a new or low-volume agent will
observe clean `"completed"` statuses on every run while `memories_count` silently stays
at `0` forever — with no error, no warning, and no client-visible signal that anything is
wrong. This is worse than a loud failure, because it looks like success.

## Problem, restated precisely

Across 6 consecutive `start_dream` runs on a fresh `hypermove-mcp` agent — varying preset
(`frugal`, `balanced`) and episode batch size (0, 1, 1, 1, 5 new episodes since the
previous run) — every run:

- completed all 5 documented pipeline stages with no error
- (for runs with new episode data) genuinely spent budget and tokens in the `extraction`
  stage, scaling proportionally with batch size — proving real content was processed, not
  silently skipped
- produced `memories_count: 0`
- left `query_dream` returning `{"memories": []}` even at `min_confidence: 0`

See `01-live-session-findings.md` for the full run-by-run table and every isolation step
taken to rule out payload shape, preset choice, and (as far as could be tested) volume as
the sole cause.

**This session could not determine whether this is (a) intended behavior for a sparse
agent that hasn't yet accumulated enough episodes/history to form a promotable cluster,
or (b) a live bug at the consolidation→pruning boundary.** Both are plausible from the
outside; distinguishing them requires either server-side log/threshold access this
session's tool surface didn't expose, or new client-facing introspection (proposed
below).

## Track 1 — expose *some* signal when extraction runs but nothing gets promoted

Currently `get_dream_stats` reports `memories_count: 0` alongside a `status: "completed"`
with zero indication of *why*. Even a minimal, non-revealing signal would let an
integrator distinguish "the pipeline correctly found nothing worth remembering" from
"something silently discarded real signal."

**Proposed minimal addition to `get_dream_stats`'s response** (additive, backward
compatible):

```json
{
  "last_run_at": "...",
  "status": "completed",
  "budget_used_usd": 0.000104,
  "stages_completed": [...],
  "memories_count": 0,
  "per_stage_tokens": { "extraction": 114 },
  "pruning_summary": {
    "candidates_extracted": 3,
    "candidates_promoted": 0,
    "top_rejection_reason": "below_confidence_threshold"
  }
}
```

Even without exposing the actual confidence scores or extracted content (which may be a
deliberate privacy/cost boundary), a count + a coarse reason category
(`below_confidence_threshold` / `insufficient_cluster_size` / `duplicate_of_existing` /
etc.) turns a silent, indistinguishable-from-broken result into something an integrator
can act on — e.g. "submit more episodes" vs. "this looks like a bug, file a report."

## Track 2 — investigate whether the promotion threshold is appropriately calibrated for a fresh/low-volume agent

> **STATUS: CLOSED/SUPERSEDED (2026-07-27)** — see
> `../2026-07-27-dream-cycle-practical-readiness-feedback/04-prd-fresh-agent-bootstrap-and-preset-guidance.md`
> and its implementation. Direct reads of `prune.ts`/`consolidate.ts` confirm there is no
> meaningful threshold to calibrate: `pruneMemories()`'s defaults are `min_confidence: 0`,
> `min_importance: 0`, `max_memories_per_agent: 500`; every new memory
> `consolidateInsights()` inserts starts at `confidence: 0.5, importance: 0.5` (already
> well above the `0` floor); `clusterEpisodes()` has no minimum cluster size. The entire
> 07-26 fresh-agent-never-promotes symptom is consistent with 100% of the observed cases
> being the cost-attribution/fail-safe-stub bug fixed in commit `f1202e4` (2026-07-27),
> not a threshold problem. Do not spend engineering time re-tuning a threshold that was
> never the actual bottleneck. What remained after this correction — documenting the
> minimum viable episode content for a first promoted memory, and pointing integrators at
> `stage_summaries` for self-diagnosis — shipped as docs-only changes to
> `/docs/dream-cycle` and a code comment in `consolidate.ts` (2026-07-27).

If Track 1's `pruning_summary` (once built) reveals the answer is "working as intended,
just needs more episodes than 6 across 4 batches" — that's a legitimate design choice, but
it's worth an explicit decision, since it means Dream Cycle is currently **unusable in
any demo, quickstart, or first-time-integrator context** without a large pre-seeded
episode corpus. If the documented quickstart flow (submit a few episodes, run
`start_dream`, see a memory) is meant to work for a first-time user, the threshold as
observed in this session does not support that flow.

**Suggested investigation, not a prescribed fix** (this session doesn't have visibility
into the actual threshold value or its rationale):

- What is the actual minimum episode count / cluster size / confidence score
  `pruning` requires before promoting a candidate?
- Was that threshold tuned against a different data profile (e.g. high-volume production
  agents with hundreds of episodes) than a fresh agent's first few dozen?
- Would a per-agent "bootstrap mode" (looser threshold for an agent's first N runs, or
  until it has accumulated M total episodes) resolve this without weakening the
  production-scale behavior?

## Acceptance criteria (Track 1 — the concrete, shippable half)

- [ ] `get_dream_stats` (or a new dedicated introspection tool, if the team prefers not to
  extend the existing shape) surfaces a non-zero-when-relevant signal distinguishing
  "extraction found nothing" from "extraction found candidates that didn't survive
  pruning."
- [ ] The signal does not need to leak the actual extracted content or exact confidence
  scores if that's a deliberate boundary — a coarse count + reason category is sufficient
  to unblock integrator debugging.
- [ ] Existing response fields (`memories_count`, `status`, `stages_completed`,
  `per_stage_tokens`) remain unchanged — this is additive only.
- [ ] Re-running this session's exact test sequence (submit N real, related episodes;
  call `start_dream`; call `get_dream_stats`) against the fix should show a nonzero
  `candidates_extracted` (matching what extraction's token spend already implies happened)
  even when `candidates_promoted` stays `0` — proving the new field reflects reality
  rather than just re-hiding the same gap under a new name.

## Non-goals for this PRD

- This PRD does **not** propose lowering the actual pruning threshold — that's Track 2,
  an investigation + decision, not a prescribed code change, since this session has no
  visibility into why the current threshold is where it is.
- This PRD does **not** propose exposing raw extracted memory content client-side if that
  conflicts with an intentional design boundary (e.g. cost control, or avoiding leaking
  low-confidence/unreviewed content) — the coarse signal in Track 1 is deliberately
  designed to avoid that tradeoff.
