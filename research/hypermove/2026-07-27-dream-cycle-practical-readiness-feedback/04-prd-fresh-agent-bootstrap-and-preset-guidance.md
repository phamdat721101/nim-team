# PRD — fresh-agent bootstrap guidance (+ a correction to the 07-26 session's open question)

**Severity:** Medium — mostly a documentation gap now, not a code gap (see correction
below).
**Effort estimate:** ~2-4h — docs + one small defensive fix in `consolidate.ts`.
**Risk:** Low.

## Correction to 07-26 PRD 03's "Track 2" (important — read this before Track 2)

The 07-26 session's pruning-observability PRD left an open question as "Track 2": *is
Dream Cycle's promotion threshold appropriately calibrated for a fresh/low-volume agent,
or too strict?* That question assumed a meaningful confidence/importance threshold
exists that a fresh agent's few episodes might not clear.

**Having now read `prune.ts` and `consolidate.ts` directly, this assumption does not
hold:**

- `pruneMemories()`'s defaults are `min_confidence: 0`, `min_importance: 0`,
  `max_memories_per_agent: 500` (`prune.ts:29-31`). A fresh agent's memory count could
  never plausibly hit any of these.
- Every new memory `consolidateInsights()` inserts starts at `confidence: 0.5,
  importance: 0.5` (`consolidate.ts:106`) — already well above the `0` threshold.
- `clusterEpisodes()` has **no minimum cluster size** — a cluster of size 1 (a single
  unmatched episode) is valid and reaches `extraction` regardless.

**There is no calibration-tuning fix to make here.** If `extractInsights()` genuinely
produces at least one `rules`/`preferences`/`error_patterns`/`facts` entry for at least
one cluster, `consolidateInsights()` will insert it, and `pruneMemories()`'s defaults
will let it survive. The entire fresh-agent-never-promotes symptom from 07-26 is
consistent with **100% of the observed cases being the cost-attribution/fail-safe-stub
bug** (fixed in `f1202e4`, see the sibling feedback doc in this package) — not a
threshold problem. **07-26 PRD 03's Track 2 should be considered closed/superseded by
this finding, not pursued as separate work**, unless a live re-test after the fix still
shows zero promotion with a confirmed-genuine extraction (`clusters_failed_extraction:
[]`, `candidates_extracted > 0`) — which would indicate a *different*, not-yet-understood
bug, not a threshold-calibration issue.

## What's actually left for "fresh agent works in a demo"

Given the above, the remaining gap is **documentation, not code** — plus one small
defensive improvement:

### 1. Docs: state explicitly what a fresh agent needs

Nothing in the docs (as far as this session's read access extends — only
`hypermove.xyz/docs/llm-service` was directly checked in the 07-26 session) states:
- The minimum viable episode count for a first promoted memory (likely **1**, now that
  the threshold misunderstanding is corrected — but this should be stated, not left
  implicit).
- That `extraction` genuinely needs *content* in `steps` to produce anything — an
  episode with `steps: []` is now discarded entirely by the fixed `preprocess.ts`
  (`episodes_discarded` will show this), and an episode whose `steps` don't cluster into
  anything `extraction`'s LLM call finds "rule/preference/error_pattern/fact"-shaped in
  will legitimately produce zero insights for that cluster — a correct outcome, not a
  bug, but one a first-time integrator has no way to distinguish from a bug without the
  now-shipped `stage_summaries`.
- That `get_dream_stats`'s new `stage_summaries` field (shipped in `f1202e4`) is exactly
  how to self-diagnose a "why didn't anything promote" question going forward — this
  should be the first thing any quickstart/troubleshooting doc points to.

### 2. Small defensive fix: `consolidate.ts`'s embed-per-insight loop has no batching/dedup-across-calls awareness for a fresh agent's first insights

Not a correctness bug, but worth a one-line efficiency note: on a fresh agent's very
first `start_dream` call, every one of that batch's insights loops through
`memories.length === 0` on its first iteration (nothing to compare against), so
`consolidateInsights()`'s per-insight embed call has zero merge candidates to compare
against for the entire first batch until items start accumulating in the local `memories`
array mid-loop. This is already handled correctly by the code (self-merge within the same
batch works, confirmed by reading the loop) — flagging only as a low-priority thing worth
a code comment for the next person reading this function fresh, since it took a careful
read to confirm it's not a bug.

## Acceptance criteria

- [ ] Docs (wherever `hypermove.xyz/docs/llm-service` or its Dream Cycle equivalent lives)
  state the minimum viable episode/step content for a first promoted memory, and point to
  `stage_summaries` as the self-diagnosis tool.
- [ ] 07-26 PRD 03's Track 2 is marked closed/superseded in that PRD's own tracking (or
  wherever HyperMove tracks PRD status), citing this correction, so nobody spends
  engineering time re-tuning a threshold that was never the actual bottleneck.
- [ ] If a live re-test post-fix (see the version-endpoint PRD in this same package) still
  shows zero promotion with `clusters_failed_extraction: []` and `candidates_extracted >
  0`, that is a *new*, distinct bug report — not evidence against this PRD's correction.
