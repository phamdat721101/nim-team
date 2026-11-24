# PRD — confidential mode must refuse loudly, not downgrade silently

**Severity:** High — this is a trust/security-shaped gap, not a crash. Silent downgrades
on a privacy-relevant flag are strictly worse than a loud rejection, because the caller
has no signal to even know to check.

**Effort estimate:** Small — ~2-4h. This is a response-shape change to an existing gate,
not new gating logic (the gate itself — flag + payment check — already exists and
already works correctly per this session's pre-flight checks).

**Risk:** Low. Purely additive to the response; the underlying non-confidential fallback
behavior does not change, only what the caller is told about it.

## Problem

`start_dream({agent_id: "hypermove-app-project", config: {budget_usd: 0.05, confidential: true, preset: "frugal"}})`
returned:

```json
{"run_id":"015174fe-ab3a-4732-9f9c-7821066dd66b","status":"started"}
```

Indistinguishable from any other successful `start_dream` call. The only way this
session discovered the `confidential: true` request had been overridden was by
separately calling `get_dream_config` afterward and noticing `confidential: false` in
the stored config. Nothing in `start_dream`'s own response, and nothing in the
subsequent `get_dream_stats` response (`"confidential":false,"attestation_ref":null` —
present, but easy to not think to check on a field you didn't ask about), actively
tells the caller their request was not honored as specified.

This is a strictly worse failure shape than an explicit rejection. Per this project's own
`README.md` section on Dream Cycle FCC, HyperMove is already disciplined about this
exact class of problem elsewhere — `flareConfidentialStatus`, `xrplAmendments`'s
`amendment_not_active` gate, and `FlareProvider`'s `CORPUS_ONLY` set all return a
structured "can't do this yet, here's why" shape instead of silently substituting a
different behavior. `start_dream`'s handling of `confidential: true` when the gate isn't
satisfied is the one place in this surface that doesn't follow that pattern yet.

## Proposed fix

When `config.confidential === true` is requested but the gate (feature flag OFF, or no
settled `confidential`-tier payment) is not satisfied, `start_dream` should return a
structured refusal instead of silently starting a non-confidential run:

```json
{
  "ok": false,
  "error": {
    "kind": "confidential_gate_not_satisfied",
    "reason": "no_settled_payment",  // or "feature_disabled" / "fcc_not_live_on_network"
    "hint": "call payments.settle({tier: 'confidential', chain: 'xrpl-mainnet'}) first, or omit confidential:true to run in plaintext mode",
    "network_status": { "songbird": "fcc_not_live" }
  }
}
```

If product intent is genuinely "fall back to plaintext rather than block the whole run"
(a defensible choice — the current behavior clearly implements this intent already),
then the fallback should still be reported, not silent:

```json
{
  "run_id": "...",
  "status": "started",
  "confidential_requested": true,
  "confidential_actual": false,
  "confidential_fallback_reason": "no_settled_payment"
}
```

Either shape is acceptable; the current shape (say nothing, let the caller discover the
downgrade only by separately re-querying config) is not.

## Acceptance criteria

- [ ] `start_dream({confidential: true})` against an unsatisfied gate either (a) returns
  a structured error and does not start a run, or (b) starts a plaintext run but the
  `start_dream` response itself — not a separate `get_dream_config` call — states that
  the confidential request was downgraded and why.
- [ ] `start_dream({confidential: true})` against a satisfied gate (flag on + settled
  payment) actually runs confidential and reports `confidential_actual: true` — this
  session could not test the success path at all, only the current-always-unsatisfied
  path, so this criterion should be verified separately once FCC is live on a real
  network.
- [ ] Document the exact response shape for both outcomes on the Dream Cycle docs page,
  next to the existing confidential-mode section.
