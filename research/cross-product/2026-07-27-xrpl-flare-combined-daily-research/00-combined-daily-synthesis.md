# XRPL + Flare combined daily synthesis — 2026-07-27

## Context

The workspace’s current product state puts `n-payment` at v0.30.1 with a T54 facilitator export and HyperMove’s last recorded update on Jul 26. The two-primitive strategy remains unchanged: OpenX is the marketplace and HyperMove the agent-callable platform; `n-payment` is the rail beneath both.

## Signals

1. **XRPL live read:** public `feature` RPC at ledger 105877913 reports 92 enabled amendments, but not `fixCleanup3_2_0` or an enabled lending/vault-named amendment.
2. **Flare official source:** FCC’s published Songbird design is staged and vote-gated; no official Jul 27 outcome/deployment evidence was found.
3. **XRPFi roadmap:** a CEO-attributed secondary report signals a near-term update period and six-month rollout horizon, but supplies no live interface proof.

## Impact

The shared mistake to avoid is treating **planned protocol capability as currently callable product capability**. Both ecosystems need explicit status surfaces:

- XRPL amendment-sensitive tools must use a live enabled-amendment check.
- Flare confidential tools must distinguish proposal, outcome, deployment, and builder availability.

This is more valuable than a speculative execution demo because agent products make automated decisions: a confident but unavailable action is worse than an explicit refusal.

## Build-with-products

| Priority | Composition | Outcome |
|---|---|---|
| K1 | HyperMove capability preflight + public XRPL `feature` data + Flare status matrix | One machine-readable `can_execute` gate across both rails |
| K2 | n-payment v0.30.1 rail abstractions + amendment/FCC state | Keep settlement/read paths live while guarding protocol-dependent actions |
| K3 | OpenX agent metadata + capability status | Agents can advertise `current`, `preview`, or `unavailable` truthfully |
| K4 | bd-team dashboard + evidence timestamps | Readers see source date, tier, and stale-data status rather than recycled metrics |

## Recommendation

Prioritize a shared `CapabilityStatus` contract over a new bridge, lending, or confidential-execution feature. Its core contract should be immutable and source-labelled:

```ts
{
  state: 'available' | 'unavailable' | 'unknown',
  checkedAt: 'ISO-8601',
  sourceUrl: 'https://…',
  sourceTier: 'live-rpc' | 'official' | 'secondary',
  reason: 'amendment_not_enabled' | 'deployment_not_verified'
}
```

## Locked sentence

*"The Jul 27 synthesis is an availability correction: XRPL’s live ledger makes amendment readiness testable, while Flare’s official FCC material establishes architecture but not a current Songbird deployment; the strategic win for OpenX, HyperMove, and n-payment is a shared capability-status gate that lets agents safely use what is live today and plainly refuse what is still roadmap."*
