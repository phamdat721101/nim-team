# TL;DR — Dream Cycle + FCC confidential-mode live session feedback (2026-08-10)

**Question this answers:** "Use HyperMove MCP's Dream Cycle to learn from all connected
project tasks, and also try FCC (Flare Confidential Compute) mode" — asked directly
after the 2026-07-27 practical-readiness package. This session ran the real tools live
(not a design read) against two agent identities and produced 3 new, previously
unreported findings — one real bug, one UX/observability gap, one confirmed-correct
but confusing behavior.

## What was run, live, this session

1. Pre-flight checked `flare.confidential.status` on Songbird and `payments.status`
   for the `confidential` tier **before** attempting confidential mode — both
   confirmed FCC is genuinely not usable yet (not live on Songbird; no settled
   payment). This matches the README's own documented boundary.
2. `submit_episode_log` for `hypermove-app` was rejected — `agent_id` already claimed
   by a different session (the documented ownership-binding fired correctly). Retried
   under a fresh `agent_id` (`hypermove-app-project`) — 9/9 episodes ingested cleanly.
3. Ran `start_dream` 3 times for `hypermove-app-project` (frugal → balanced → balanced
   again) and once for `nim-skill` (thorough). Checked `get_dream_stats` after each.
4. Called `start_dream({confidential: true})` anyway, to see what actually happens
   rather than trusting the docs alone.

## The 3 findings

| # | Finding | Severity |
|---|---|---|
| A | `hypermove-app-project`'s dream cycle reported `episodes_in: 0` on **all 3 runs**, despite `submit_episode_log` confirming `ingested_count: 9, rejected: []` moments earlier on the same agent_id. `nim-skill` (submitted the same way, same session) worked correctly and showed `episodes_in` reflecting its batch. This is a real, reproducible discrepancy isolated to one agent_id's read path, not a client mistake. | **High** — silently makes ingested data invisible to the very feature that exists to consolidate it |
| B | `start_dream({confidential: true})` does not error, warn, or refuse — it silently executes as `confidential: false` and reports that back only if the caller thinks to re-read `get_dream_config` afterward. A caller who trusts the request parameters were honored (the overwhelmingly common case) would believe they got confidential extraction when they did not. | **High** — silent security-relevant downgrade, not a crash |
| C | `nim-skill`'s dream cycle correctly formed 3 clusters but all 3 failed extraction (`clusters_failed: 3, candidates_extracted: 0`, `$0` charged) — the cost-attribution fix from 07-27 is confirmed working correctly again. But `get_dream_stats` gives **no reason** for *why* each cluster failed extraction — same opaque-failure shape the 07-27 package already flagged for the pruning stage, now confirmed to also apply to the extraction stage itself. | **Medium** — correct behavior, but undebuggable from the client side |

## Doc map

| # | File | Covers |
|---|---|---|
| 00 | `00-tldr.md` | this file |
| 01 | `01-live-session-findings.md` | The full evidence trail for A/B/C above, tool calls and raw responses cited |
| 02 | `02-prd-episodes-in-zero-bug.md` | PRD — fix Finding A |
| 03 | `03-prd-confidential-mode-explicit-refusal.md` | PRD — fix Finding B |
| 04 | `04-prd-extraction-failure-reason-surfacing.md` | PRD — fix Finding C |
| 05 | `05-prd-agent-ownership-ux.md` | PRD — smaller UX fix for the ownership-rejection message (session hit this too, not a new bug, but the error message can be more actionable) |

## Locked sentence

*Dream Cycle's cost-attribution fix from 07-27 is holding up under a second, independent
live test — but this session surfaced a new, reproducible data-loss-looking bug
(episodes ingested successfully, then invisible to the run that's supposed to consolidate
them), and confirmed that confidential mode fails silently-downgraded rather than loudly
refused, which is the riskier of the two failure shapes for anything a caller might be
relying on for a genuine privacy guarantee.*
