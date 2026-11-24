# PRD — fix `episodes_in: 0` after confirmed successful ingestion

**Severity:** High — this is a silent-data-loss-shaped bug. A caller who trusts
`get_dream_stats`'s `status: "completed"` has no signal that anything went wrong; the run
reports success while consuming zero of the data it was supposed to consolidate.

**Effort estimate:** Unknown without server-side log access — likely a half-day
investigation, small fix once root-caused (see hypotheses below).

**Risk of the fix itself:** Low, once root-caused — this is very likely a query/filter
bug in the preprocessing stage's episode-fetch, not an architectural issue.

## Problem

`submit_episode_log(agent_id: "hypermove-app-project", episodes: [...9 items])` returned
`{"ingested_count":9,"rejected":[]}` — confirmed successful write. Three subsequent
`start_dream` calls for the same `agent_id` (across 2 different presets, with and without
`confidential: true`) all reported `preprocessing: {"episodes_in": 0, ...}` and
`status: "completed"` or similar, never surfacing any error.

In the same session, the same sequence (`submit_episode_log` → `start_dream` →
`get_dream_stats`) for a different `agent_id` (`nim-skill`, 4 episodes) correctly showed
`episodes_in: 4`. This rules out a total outage and points at something specific to
either (a) this particular agent_id's read path, (b) a batch-size/content-shape edge
case the smaller batch didn't hit, or (c) a timing/watermark issue that 2 retries did not
resolve (arguing against pure timing, since the second and third attempts were made
{'>'}60 seconds after ingestion).

## Hypotheses to investigate (ranked by how cheaply each can be ruled in/out)

1. **Incremental watermark keyed on something other than ingestion time** — e.g., if the
   watermark is keyed on `agent_id` creation time or a stale cached "last processed"
   cursor from `hypermove-app`'s prior claim of a similarly-named agent_id, a
   fresh-agent_id run could be reading a watermark that's ahead of the actual data.
   Cheapest to check: log the raw SQL/query the preprocessing stage issues and diff it
   against the exact row timestamps `submit_episode_log` just wrote.
2. **Content-shape sensitivity in the preprocessing filter** — this session's 9 episodes
   had richer `steps` arrays (4-6 entries, more `tags` diversity) than `nim-skill`'s 4
   shorter episodes. If preprocessing's discard/dedup logic has an unhandled edge case
   for longer step arrays (e.g., a token-count pre-filter silently zeroing out longer
   episodes without incrementing `discard_reasons`), this would explain the exact split
   observed. Cheap to check: log `discard_reasons` state pre- and post-filter, not just
   post (currently `discard_reasons: {}` gives no signal either way — it's empty, not
   populated with a reason that sums to 9).
3. **A second, distinct code path for the freshly-claimed-agent_id case** — if
   `claimOrCheckOwnership()`'s first-write-claims-it logic (documented in
   `hypermove-app`'s own lessons-learned) writes the claim in a way that briefly makes
   the agent's episodes invisible to a same-request preprocessing read (e.g., a
   read-after-write consistency gap on a first-ever claim), this would explain why a
   *never-before-used* agent_id specifically triggers it, while `nim-skill` (also new,
   but claimed via `nim-skill`'s prior dream-cycle session per this project's own
   lessons-learned) might have a warmer claim state.

## Proposed fix (shape, pending root cause)

- Add a debug/trace log line (or a new optional `_debug` field in dev/mock mode) at the
  exact point preprocessing fetches episodes for a run, showing the raw count and query
  bounds used — this closes the exact blind spot that made all 3 hypotheses above
  unconfirmable from the client side in this session (same "verify one layer deeper"
  gap recorded repeatedly in this project's own lessons-learned file).
- Once root-caused, the actual fix is likely one of: correct the watermark source, fix
  the discard-reason accounting so `episodes_in` and `discard_reasons` always sum to the
  ingested count (so a silent drop becomes a loud, attributed one), or add a
  read-after-write guard on first-claim.

## Acceptance criteria

- [ ] Reproduce this exact scenario (submit 9 episodes to a fresh agent_id, immediately
  run `start_dream`) against a debug-instrumented build and identify which hypothesis
  (or a 4th) is the real cause.
- [ ] `episodes_in` + sum of `discard_reasons` values always equals the count of
  not-yet-processed rows for that agent_id — i.e., every episode is either processed or
  accounted for by a named discard reason, never silently absent.
- [ ] Re-run this session's exact reproduction (9-episode `hypermove-app-project` batch)
  post-fix and confirm `episodes_in: 9`.
- [ ] Add a regression test: ingest N episodes for a brand-new agent_id, immediately
  call `start_dream`, assert `episodes_in === N`.
