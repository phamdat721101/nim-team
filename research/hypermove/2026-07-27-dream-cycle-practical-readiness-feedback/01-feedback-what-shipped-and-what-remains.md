# Feedback — what shipped, what it fixes, what remains unverified

## 1. The 07-26 bug, restated with today's new information

The [07-26 session](../2026-07-26-dream-cycle-live-session-feedback/01-live-session-findings.md)
ran 6 consecutive `start_dream` cycles on a fresh `hypermove-mcp` agent. Every run:
completed all 5 stages with `status: "completed"`, spent real, batch-size-proportional
cost and tokens in `extraction` (32 → 88 → 114 tokens as batch size grew), and produced
`memories_count: 0` with `query_dream` returning `[]` even at `min_confidence: 0`.

The session could not root-cause this from the client side — the exposed 5-tool MCP
surface had no way to see what `extraction` produced before `pruning` discarded it, or
what threshold `pruning` enforced.

## 2. What the fix commit actually does (read directly from the diff, not inferred)

**`extract.ts`** — `extractOneCluster()` used to always return a real-looking
`ExtractedInsights` object, whether the underlying `/dream/extract` HTTP call to
`services/llm` succeeded or hit its documented fail-safe path (network error, non-2xx, or
— newly — a response tagged `extraction_failure_reason` when the LLM's output failed to
parse as valid JSON within budget). `extractInsights()` called `cost.record(...)`
unconditionally for every attempted cluster.

The fix adds a `genuine: boolean` tag to every extraction attempt and gates
`cost.record()` on it. A non-genuine attempt (fail-safe stub, thrown error, or a tagged
parse failure) now contributes **zero cost** and is reported in a new
`clusters_failed_extraction` list instead of silently blending into `extracted`.

**This is precisely the mechanism the 07-26 finding described without being able to name
it**: cost was being charged for calls that produced nothing usable, which is exactly why
`budget_used_usd` scaled with batch size while `memories_count` never moved. If every one
of the 07-26 session's real extraction attempts was hitting this fail-safe path (plausible
— narrow, single-session, tool-diagnosis-flavored episode content is a corner case for
whatever LLM/prompt `services/llm`'s extraction endpoint uses), this fix alone could
explain the entire observed pattern.

**`preprocess.ts`** — a second, genuinely independent finding baked into the same
commit: the discard rule dropped *any* `outcome: 'success'` episode with `steps.length <=
2`. This is exactly the shape of episode a tool-diagnosis-and-fix session produces most
often ("ran X, it worked" — 1-2 steps, success outcome) — silently discarded before
`extraction` ever saw it, with zero visibility into how much was being thrown away.
Loosened to discard only genuinely empty (0-step) episodes, with a `discard_reasons`
summary now returned.

**`pipeline.ts`** — assembles both fixes' new fields, plus a `pruning_summary`
(`candidates_extracted`, `candidates_promoted`, `candidates_removed`,
`top_rejection_reason`), into a `stage_summaries` object persisted on the run row and
returned verbatim by `get_dream_stats`. This is 07-26 PRD 03 Track 1's concrete ask,
shipped as specified — including the explicit design choice (documented in the code's own
comments) to keep it coarse (category counts, not raw extracted content or exact
confidence scores) rather than leak potentially-sensitive intermediate LLM output.

## 3. What is verified vs. not, and why the distinction matters

| Claim | Verified how | Confidence |
|---|---|---|
| The fix commit exists and touches the right files | `git show f1202e4 -- src/lib/mcp/dream/` | Certain |
| It's on `origin/main`, not just a local uncommitted change | `git log origin/main -1` matches HEAD `f1202e4` | Certain |
| The fix's stated mechanism matches the 07-26 symptom | Direct read of the diff + code comments citing the bug report | Certain — this is a documentation/reasoning claim, not a runtime one |
| The fix resolves the actual bug on a real re-run | **Not tested** — no MCP bearer credentials available this session | **Unverified** |
| The live server at `hypermove.duckdns.org` is running commit `f1202e4` | **Not checked** — no version endpoint exists to check | **Unverified, and unverifiable without server access** |

The last row is the load-bearing gap. This project's own harness discipline (see the
daily-loop script built earlier today, `~/biz-team/bd-team/scripts/dream-cycle-daily-loop.ts`)
was built specifically to never assume a fix is confirmed without re-checking
`stage_summaries` live — but that discipline is useless if there's no way to even confirm
which server-side code is running behind the endpoint being called. A confident-sounding
"it's fixed" from anyone without direct server access — including this session — would be
exactly the kind of claim the assistant's own working discipline exists to refuse.

## 4. What "practical" still requires beyond this one bug fix

Even assuming the fix is live and correct, three gaps remain between "the reported bug
is fixed" and "an external team can build a real product on Dream Cycle":

1. **No way to confirm what's running.** PRD 02.
2. **"Daily" is a fiction unless someone remembers to schedule it.** The code's own
   comment in `pipeline.ts` says it plainly: *"Phase 1 scope: `trigger_criteria` is
   accepted and persisted but NOT enforced (no scheduler exists in this repo)."* Any
   integrator who doesn't build their own cron (as this session did) gets zero automatic
   learning, silently. PRD 03.
3. **No guidance for the exact scenario the 07-26 session hit — a fresh agent with a
   handful of episodes.** Even with the cost-attribution bug fixed, nothing in the docs
   states how many episodes, what shape, or which preset a first-time integrator should
   expect to need before seeing a first promoted memory. If the answer is "more than 6
   across 4 batches," a demo/quickstart flow built around this tool will still look
   broken to a new user, for reasons unrelated to today's fix. PRD 04.
