# PRD — surface a reason code when extraction fails per-cluster

**Severity:** Medium — the pipeline behaves correctly (zero cost charged for failed
attempts, per the 07-27 fix), but is undebuggable from the client side when it fails.

**Effort estimate:** Small-medium — ~half a day. The underlying `genuine: false` tagging
already exists per the 07-27 fix (`extractOneCluster()`); this PRD asks only that the
already-computed failure reason travel one hop further, into `get_dream_stats`'s
response.

**Risk:** Low. Additive field, no behavior change.

## Problem

This session's `nim-skill` dream cycle run:

```json
{"status":"partial", "stage_summaries":{"extraction":{"clusters_total":3,"clusters_failed":3,"clusters_skipped":0,"candidates_extracted":0}}, "budget_used_usd":0}
```

All 3 clusters failed extraction. Correctly, `budget_used_usd` stayed `0` — confirming
the 07-27 cost-attribution fix is holding. But there is no field anywhere in this
response (or in `query_dream`, which correctly returned `{"memories":[]}`) explaining
*why* the 3 clusters failed. Per the 07-27 investigation, the known failure paths inside
`extractOneCluster()` are: network error calling `/dream/extract`, non-2xx response, or
an LLM response that failed to parse as valid JSON. That same investigation also found a
live, real cause in production at the time (`BEDROCK_API_KEY not set`) — i.e., this
exact class of failure has already happened for a documented, fixable infra reason, and
was only discoverable by an engineer manually curling the extraction endpoint directly.

A caller without server access — which is the normal case for anyone building against
this MCP surface as a product, not as HyperMove's own engineering team — has no
equivalent path. `clusters_failed: 3` alone doesn't distinguish:

- transient infra outage (retry later, no action needed)
- misconfigured deployment (a HyperMove-side fix is needed, no point retrying)
- genuinely unextractable content (correct terminal result, nothing to fix)

These three cases warrant three different caller actions, and right now they're
indistinguishable.

## Proposed fix

Extend `stage_summaries.extraction` with a `failure_reasons` breakdown, mirroring the
shape `preprocessing.discard_reasons` already uses (the 07-27 fix's own established
pattern — reuse it rather than inventing a new shape):

```json
{
  "extraction": {
    "clusters_total": 3,
    "clusters_failed": 3,
    "clusters_skipped": 0,
    "candidates_extracted": 0,
    "failure_reasons": {
      "upstream_error": 3,
      "parse_error": 0,
      "timeout": 0
    }
  }
}
```

Where `upstream_error` should itself be inspectable at low granularity — a caller
troubleshooting a persistent `upstream_error: N` needs to know if this is retry-worthy.
At minimum, log (server-side, not necessarily returned to the MCP caller for security
reasons) the actual upstream status code / error message per failed cluster, so a
HyperMove engineer investigating a bug report doesn't have to re-derive it via a manual
`curl` the way the 07-27 session did.

## Acceptance criteria

- [ ] `get_dream_stats`'s `stage_summaries.extraction` includes a `failure_reasons`
  breakdown whenever `clusters_failed > 0`.
- [ ] The breakdown distinguishes at minimum: upstream/network error, non-2xx response,
  and malformed-JSON-response — the three paths already named in the 07-27 fix's own
  code comments.
- [ ] Re-run this session's exact `nim-skill` reproduction (3 failed clusters) against
  the fixed build and confirm the response names a reason instead of just a count.
- [ ] No cost/billing behavior changes — this is observability-only, additive to the
  existing correct-but-opaque cost accounting.
