# PRD — make the agent-ownership rejection message actionable

**Severity:** Low — this is a UX polish fix, not a bug. The ownership guard itself
(documented in `hypermove-app`'s lessons-learned as `claimOrCheckOwnership()`) is working
exactly as designed and should not change its actual behavior.

**Effort estimate:** Trivial — ~30min. Message-copy change only.

**Risk:** None. No logic change.

## Problem

This session's first `submit_episode_log` attempt for `agent_id: "hypermove-app"`
returned:

```json
{"ingested_count":0,"rejected":[{"episode_id":"hma-s1-scaffold-2026-06-24","reason":"agent_id \"hypermove-app\" is already claimed by a different session","reason":"..."}]}
```

(9 identical rejections, one per episode in the batch — every single episode in the
batch was rejected with the same message, which is itself worth confirming is
intentional: a whole-batch rejection on ownership conflict, rather than an early-exit
before attempting per-episode writes, is the right behavior, but it does mean a caller
submitting a large batch gets N copies of the same message instead of one summary line.)

This session correctly resolved it by picking a different `agent_id`
(`hypermove-app-project`). That resolution path is not obvious from the message alone —
"already claimed by a different session" states the problem but not the fix. Compare
to this project's own documented discipline elsewhere (the `outcome` enum validation
message from the 2026-07-26 PRD 02, which states the valid enum inline) — this message
should follow the same "state the fix, not just the problem" convention.

## Proposed fix

```json
{"reason":"agent_id \"hypermove-app\" is already claimed by a different session. Choose a different agent_id, or if you own this agent_id, verify you're using the same authenticated session/credentials that first claimed it."}
```

Additionally, consider batching the rejection reason once per unique reason rather than
repeating it per episode, when every episode in a batch fails for the identical reason —
e.g.:

```json
{"ingested_count":0,"rejected_count":9,"rejected_reason_summary":{"agent_id_already_claimed":9},"rejected":[...per-episode detail still available...]}
```

This is a minor ergonomics improvement, not required for correctness — flagging it as a
nice-to-have alongside the message-copy fix since both touch the same response.

## Acceptance criteria

- [ ] The rejection message for an ownership conflict states the two resolution paths
  (pick a different agent_id / confirm same-session credentials) inline, not just the
  fact of the conflict.
- [ ] No change to the actual ownership-claim logic — this PRD is message-copy only.
- [ ] (Optional, nice-to-have) a `rejected_reason_summary` field when a batch's
  rejections share a common reason, to avoid N duplicate messages for one root cause.
