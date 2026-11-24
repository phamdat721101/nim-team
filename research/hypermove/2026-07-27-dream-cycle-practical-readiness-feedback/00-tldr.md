# TL;DR — Dream Cycle practical-readiness feedback (2026-07-27)

**Question this answers:** "Is Dream Cycle helpful, and what's left to make it usable in
practice?" — asked immediately after the assistant built a `nim-skill`-harnessed daily
loop against the 5 Dream Cycle MCP tools and gave a mixed answer: good design, unproven
in practice, gated entirely on a bug reported the day before.

## The good news, verified via git (not assumed)

Commit `f1202e4` (2026-07-27 15:27:55, 15 minutes before this session) directly fixes the
root cause the 2026-07-26 live-session report couldn't isolate from the client side:
**extraction was charging real cost for a fail-safe empty stub as if it were genuine LLM
output.** That's why `budget_used_usd` scaled with batch size while `memories_count`
stayed at 0 on every one of 6 test runs. A second, independently-found bug in the same
commit — the preprocessing discard rule was silently eating short high-signal episodes —
compounds the same symptom. Both are named and explained in the fix's own code comments,
which cite the bug report's exact wording.

The `stage_summaries` observability field (07-26 PRD 03's concrete ask) also shipped in
the same commit — `get_dream_stats` now reports `discard_reasons`, `clusters_failed`, and
`candidates_promoted` vs. `candidates_extracted`.

## What this session could NOT verify

No MCP bearer credentials were available to re-run the 07-26 test suite live. The fix is
**committed and pushed** (`origin/main` matches HEAD) but **not confirmed running on the
live deployment** at `hypermove.duckdns.org` — there is no version/build-hash endpoint,
so an external integrator (or this session) has no way to confirm what's actually live
without asking someone with server access. This gap is itself PRD 02.

## 4 PRDs, ranked by what blocks "practical" hardest

| # | PRD | Why it matters for practical use |
|---|---|---|
| 02 | Live verification + version endpoint | Without this, "is it fixed" is unanswerable by anyone but the deploying engineer — every future bug report repeats this exact confusion |
| 03 | Server-side scheduler + idempotency | `trigger_criteria` is accepted and persisted but never enforced (documented Phase-1 gap) — "daily learning" today only exists because an external caller remembers to run it, which is fragile |
| 04 | Fresh-agent bootstrap correction | Reading `prune.ts`/`consolidate.ts` directly shows the promotion threshold the 07-26 session worried about (its open "Track 2") **doesn't functionally exist** — defaults are 0, new memories insert at 0.5. This closes as a docs gap, and 07-26 PRD 03's Track 2 should be marked superseded, not pursued |
| 05 | MCP tool schema completeness | Turns out 07-26 PRD 02 (outcome enum) is already fixed — confirmed by source read. Real remaining gap: `start_dream`'s config param has zero machine-readable structure |

## What this session deliberately does not claim

- Does not claim the pruning bug is confirmed fixed on the live server — only that a
  fix matching the exact reported mechanism is committed and pushed.
- Does not re-litigate 07-26 PRD 02 (outcome enum discoverability) as still-open work —
  confirmed already shipped via direct source read (see PRD 05's correction section);
  it should be marked closed in HyperMove's own tracking.
- Does not propose changing the pruning confidence threshold itself — reading `prune.ts`
  directly (defaults `min_confidence: 0`, `min_importance: 0`, new memories insert at
  `confidence: 0.5`) shows there is no meaningful threshold to tune in the first place.
  07-26 PRD 03's "Track 2" is superseded by this finding, not deferred to further
  investigation — see PRD 04.
