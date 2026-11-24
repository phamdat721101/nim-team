# HyperMove Dream Cycle — practical-readiness feedback + 4 PRDs (2026-07-27)

**Trigger:** Follow-up to [`../2026-07-26-dream-cycle-live-session-feedback/`](../2026-07-26-dream-cycle-live-session-feedback/)
(the pruning-never-promotes finding) and today's own harness-verification work building a
`nim-skill`-enforced daily loop against the 5 Dream Cycle MCP tools (see
`~/biz-team/bd-team/scripts/dream-cycle-daily-loop.ts` + its README). This session does
**not** re-run the live 07-26 test suite (no MCP bearer credentials available in this
session) — it is a source-grounded review of what shipped since, plus the gaps that
remain between "the reported bug has a plausible fix" and "an external integrator can
trust Dream Cycle in a real product."

## What actually changed since 07-26 (verified via git, not inferred)

Commit `f1202e4` ("resolve the llm server"), **2026-07-27 15:27:55 +0700** — 15 minutes
before today's session started — touches exactly the 3 files the 07-26 PRD 03
(pruning observability) named, and its own commit-message-adjacent code comments cite the
07-26 bug report's exact symptom by name:

1. `extract.ts` — the root cause. `extractOneCluster()` now tags every attempt
   `genuine: true/false`. `services/llm`'s `/dream/extract` endpoint has a fail-safe path
   that returns an empty-but-well-formed stub on failure/timeout — previously,
   `cost.record()` charged real extraction cost for that stub as if it were genuine LLM
   output. This is a byte-for-byte match to the 07-26 finding: *"budget_used_usd and
   per_stage_tokens.extraction scale with batch size, but memories_count stays 0."*
2. `preprocess.ts` — a second, independently-found bug: the old discard rule dropped
   *any* success-outcome episode with ≤2 steps, silently eating exactly the short,
   high-signal episodes (`"ran X, it failed instantly"`) most useful for
   `error_pattern`/`fact` extraction. Loosened to discard only genuinely empty (0-step)
   episodes.
3. `pipeline.ts` — ships `stage_summaries` end-to-end (07-26 PRD 03 Track 1's ask,
   verbatim): `preprocessing.discard_reasons`, `extraction.clusters_failed`, and
   `pruning_summary.{candidates_extracted, candidates_promoted, top_rejection_reason}` are
   now all present in `get_dream_stats`'s response.

Verified: `git log origin/main -1` matches HEAD exactly — the fix is pushed, not just
local. **Not verified: whether the live deployment at `hypermove.duckdns.org` is running
this exact commit.** No tool in the exposed surface reports a build hash / version, so
this cannot be confirmed from the client side — this gap is itself PRD 02 below.

## Doc map

| # | File | Covers |
|---|---|---|
| 00 | [`00-tldr.md`](./00-tldr.md) | 2-minute summary |
| 01 | [`01-feedback-what-shipped-and-what-remains.md`](./01-feedback-what-shipped-and-what-remains.md) | The honest before/after — what the fix actually addresses, what it doesn't, and what's still unverifiable without live re-testing |
| 02 | [`02-prd-live-verification-and-version-endpoint.md`](./02-prd-live-verification-and-version-endpoint.md) | PRD — a `/health`-adjacent version endpoint + a documented way for an external integrator to confirm what commit is actually running |
| 03 | [`03-prd-daily-scheduler-and-idempotency.md`](./03-prd-daily-scheduler-and-idempotency.md) | PRD — server-side enforcement of `trigger_criteria` (currently accepted-but-ignored per the code's own Phase-1 scope note), so "daily learning" doesn't depend on an external cron existing at all |
| 04 | [`04-prd-fresh-agent-bootstrap-and-preset-guidance.md`](./04-prd-fresh-agent-bootstrap-and-preset-guidance.md) | PRD — **and a correction**: reading `prune.ts`/`consolidate.ts` directly shows there is no meaningful promotion threshold (`min_confidence`/`min_importance` default to 0; new memories insert at 0.5). 07-26 PRD 03's "Track 2" (is the threshold too strict for fresh agents?) is superseded — closes as a docs gap, not a code gap |
| 05 | [`05-prd-mcp-tool-schema-completeness.md`](./05-prd-mcp-tool-schema-completeness.md) | PRD — **and a correction**: 07-26 PRD 02 (`outcome` enum discoverability) is confirmed already shipped by direct source read. What's actually still open: `start_dream`'s `config` param has no nested schema (free-text description only), and no tool in the whole gateway declares an output schema |

## Locked sentence

*The 07-26 finding wasn't a mystery bug — it was a cost-attribution bug: extraction was
charging genuine LLM cost for a fail-safe empty stub, which is why cost scaled with batch
size while memories_count stayed at zero. The fix that shipped 15 minutes before this
session started names that exact mechanism. What's still missing for "practical" isn't
another bug fix — it's the four things that let anyone other than the person who wrote
the fix trust it: a way to confirm what's actually running live, a server-side daily
cadence instead of an externally-imposed one, guidance for the fresh-agent/demo case the
07-26 session couldn't get working, and schemas that declare what the code already does.*
