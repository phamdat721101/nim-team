# Live session findings — raw evidence trail (2026-08-10)

All tool calls below ran against the live HyperMove MCP gateway in this session (via the
`notionApi`-adjacent MCP tool surface exposed as `flareconfidentialstatus`,
`paymentsstatus`, `submit_episode_log`, `start_dream`, `get_dream_stats`,
`get_dream_config`, `query_dream`). Every quoted JSON below is a real tool response from
this session, not a paraphrase.

## Setup: two agent identities

- `nim-skill` — the local agent-harness meta-skill project (`~/.kiro/skills/nim-skill`),
  4 episodes submitted (architecture, nim-enforcer design, nim-workrule design, dogfood
  lessons).
- `hypermove-app` → rejected → `hypermove-app-project` — the hypermove-app Next.js
  project itself, 9 episodes submitted (S1–S2.2 sprint deliveries + 5 real production
  bugfixes pulled from `tracking/task-log.json` and the project's own lessons-learned
  file).

## Pre-flight: confidential mode's real current state (confirmed, not assumed)

```json
// flareconfidentialstatus(chain: songbird)
{"ok":false,"error":{"service":"router","message":"flareConfidentialStatus requires Flare Confidential Compute, not yet live on songbird","kind":"soft-empty","hint":"all providers failed for flareConfidentialStatus on songbird; retry after backoff"}}

// paymentsstatus(tier: confidential)
{"active":false,"tier":"confidential","hint":"no active paid session — call payments.settle"}
```

Both confirm, independently, that a genuine confidential Dream Cycle run cannot succeed
right now. This matches the hypermove-app README's own documented boundary (`SIMULATED_TEE=true`,
no real Google Confidential Space attestation JWT). Nothing new here — cited as the
baseline this session's Finding B builds on.

## Finding A — `episodes_in: 0` despite confirmed successful ingestion

Ingestion (`submit_episode_log`) for `hypermove-app-project`, immediately before the
first `start_dream` call:

```json
{"ingested_count":9,"rejected":[]}
```

First `start_dream` (frugal, non-confidential) → `get_dream_stats` right after:

```json
{"status":"completed","budget_used_usd":0,"stages_completed":["preprocessing","clustering","extraction","consolidation","pruning"],"memories_count":0,"stage_summaries":{"extraction":{"clusters_total":0,"clusters_failed":0,"clusters_skipped":0,"candidates_extracted":0},"preprocessing":{"episodes_in":0,"discard_reasons":{},"episodes_discarded":0},"pruning_summary":{"candidates_removed":0,"candidates_promoted":0,"candidates_extracted":0,"top_rejection_reason":null}}}
```

`episodes_in: 0` — the pipeline ran but saw nothing to process, even though 9 episodes
were confirmed ingested under the exact same `agent_id` seconds earlier.

Ran `start_dream` a **second** time (balanced preset, in case of an incremental-watermark
timing issue where the first run's watermark hadn't caught up to the ingest write yet):

```json
{"status":"completed", ..., "preprocessing":{"episodes_in":0, ...}}
```

Same result. Ran a **third** time (confidential:true, which silently downgraded — see
Finding B) — again `episodes_in: 0`.

### Control: the same session's `nim-skill` agent worked correctly

```json
// submit_episode_log(agent_id: nim-skill) → {"ingested_count":4,"rejected":[]}
// start_dream(agent_id: nim-skill, preset: thorough) → get_dream_stats:
{"status":"partial","budget_used_usd":0,"stages_completed":[...],"memories_count":0,
 "stage_summaries":{"extraction":{"clusters_total":3,"clusters_failed":3,"clusters_skipped":0,"candidates_extracted":0},
 "preprocessing":{"episodes_in":4,"discard_reasons":{},"episodes_discarded":0}, ...}}
```

`nim-skill` correctly shows `episodes_in: 4`, `clusters_total: 3` — the pipeline clearly
*can* see freshly-ingested episodes when it works. This rules out "the feature is
globally broken" and points at something specific to the `hypermove-app-project` agent_id
or to a race/edge-case not hit by the smaller 4-episode batch.

### What was ruled out from the client side

- Not an ingestion problem — `rejected: []` both times, `ingested_count` matched the
  submitted batch size exactly (9 and 4 respectively).
- Not simply "confidential mode broke it" — the *first* `start_dream` call for
  `hypermove-app-project` was plain `{budget_usd: 0.1, preset: "thorough"}`, no
  confidential flag at all, and still showed `episodes_in: 0`.
- Not a preset issue — frugal and balanced both produced the identical result.
- Possibly (unconfirmed from this side) a batch-size or content-shape sensitivity: 9
  episodes with longer `steps` arrays (4-6 steps each, richer tags/task_type variety)
  vs. `nim-skill`'s 4 shorter episodes. Cannot rule this in or out without a server-side
  log of what the preprocessing stage actually received for `hypermove-app-project`.

## Finding B — confidential mode silently downgrades instead of refusing

```json
// start_dream(agent_id: hypermove-app-project, config: {budget_usd:0.05, confidential:true, preset:"frugal"})
{"run_id":"015174fe-ab3a-4732-9f9c-7821066dd66b","status":"started"}
```

No error, no warning field, nothing in the response distinguishing this call from a
normal one. Only by separately calling `get_dream_config` afterward was the actual
disposition visible:

```json
{"agent_id":"hypermove-app-project","config":{"budget_usd":0.05,"preset":"frugal","confidential":false,"confidential_default":false}, ...}
```

`confidential: false` — the request's `confidential: true` was silently overridden.
This is consistent with the documented gate (`FEATURE_MCP_DREAM_CONFIDENTIAL` +
settled XRPL/RLUSD payment required), but the *mechanism* of enforcing that gate is a
silent parameter override rather than a rejection. A caller who assumes their request
parameters are authoritative unless told otherwise — the standard assumption for almost
every other API — would never know their data was processed in plaintext instead of
via the confidential path they explicitly asked for.

## Finding C — extraction failures give no reason

From the `nim-skill` run above: `clusters_failed: 3` out of `clusters_total: 3`. Zero
memories produced, correctly zero cost charged (confirming the 07-27 cost-attribution fix
holds). But nothing in `get_dream_stats`'s response — not `stage_summaries`, not any
other field — says *why* the 3 clusters failed extraction. Per the 07-27 package's own
finding, this exact failure mode is `services/llm`'s `/dream/extract` returning an
error (network, non-2xx, malformed LLM JSON) — the `genuine: false` tagging exists
server-side but its actual reason string is not surfaced to the MCP caller.

This matters practically: without a reason code, a caller cannot distinguish "your LLM
extraction backend is down" from "your content genuinely had nothing extractable" from
"you're rate-limited" — three very different actions (wait and retry / accept the
result / back off), all currently indistinguishable.
