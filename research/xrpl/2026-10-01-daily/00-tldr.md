# 00 — XRPL daily briefing: verify first, demo second

> **Date:** 2026-10-01 · **Topic:** [XRPL](../README.md) · **Prompt:** v4.59
> **Source rule:** Every time-sensitive statement below is tagged with its primary source or explicitly quarantined.

## Executive summary

The actionable XRPL update is a security and launch-discipline story. On September 25, the XRPL Foundation published `xrpld` 3.4.1 as an emergency release. It fixes Batch inner-transaction wrapper validation, adds `fixBatchV1_2`, and warns operators to upgrade because nodes without the amendment will be blocked if it enables. The Foundation's current estimate is October 9, subject to retained validator support. [Release notes](https://xrpl.org/blog/2026/xrpld-3.4.1)

The companion lesson for agent payments is that sponsored fees are a future capability, not an available settlement primitive. The September 21 disclosure says the XLS-68 Sponsor amendment is not activated on Mainnet; its reserve-exit flaw was fixed in `xrpld` 3.4.0 with a conditional sponsor lock-in. No funds were at risk, but a product cannot honestly market Mainnet gasless account sponsorship from this proposal. [Disclosure](https://xrpl.org/blog/2026/vulnerabilitydisclosurereport-bug-aug2026)

RLUSD is sufficiently material for a demo, but not for unsupported lending or native-supply claims: Ripple reports $2.409B circulating RLUSD backed by $2.5315B reserve funds as of September 24. [Reserve reports](https://ripple.com/products/stablecoin/transparency/)

## Signal register

| State | Signal | Evidence | Decision |
|---|---|---|---|
| NEW / verified | `xrpld` 3.4.1 + `fixBatchV1_2`; expected Oct 9 activation if support holds. | [XRPL Foundation](https://xrpl.org/blog/2026/xrpld-3.4.1) | Keep Batch broadcast disabled until live amendment evidence passes. |
| NEW / verified | Swell combines Swell, Apex, and UBRI Connect, with an XRPL hackathon beforehand. | [Ripple](https://ripple.com/insights/the-swell-2026-lineup-is-here/) | Use the event as an internal demo deadline; no outreach or attendance claim is made. |
| SHARPENED / verified | Sponsor flaw remediated, but Sponsor remains inactive on Mainnet. | [XRPL Foundation](https://xrpl.org/blog/2026/vulnerabilitydisclosurereport-bug-aug2026) | Build a simulator and capability check, not a sponsor broadcaster. |
| SUSTAINED / verified | RLUSD transparency page reports $2.409B circulation and $2.5315B reserves, dated Sep 24. | [Ripple](https://ripple.com/products/stablecoin/transparency/) | Treat this as total supply only; do not infer a chain split. |
| SUSTAINED / observed | Live explorer showed 35/35 UNL, ~3.88s average ledger interval, and ~0.0002504 XRP average transaction fee at collection time. | [XRPL Live Network](https://livenet.xrpl.org/) | Use as a transient health observation, not an SLA. |

## Context → signals → impact → build

**Context.** The refreshed 13-product snapshot shows that `n-payment` 0.31.0 already exports XRPL/T54 facilitator surfaces and `payment-skill` 2.1.0 has read-only XRPL vault tooling. HyperMove has a WebMCP/x402 integration layer. See [product state](../../_brain/product-state.md).

**Signals.** The official sources above establish an imminent Batch compatibility change, a non-live Sponsor feature, institutional-scale RLUSD reserves, and a dated ecosystem distribution window.

**Impact.** The prior session's unverified activation timing, native-RLUSD allocation, ETF-flow, and corporate-treasury details must not decide product behavior. Those facts now remain quarantined pending a primary source or live RPC result.

**Build.** Make one demonstrable capability registry: it reads live amendment status, reports `Batch` and `Sponsor` availability separately, and only enables a transaction path when the evidence is current. Pair that registry with a simulated RLUSD agent-payment flow for the October event window.

## Top actions

1. Add `getXrplCapabilityStatus()` to the design backlog: current evidence, retrieval time, amendment status, and an explicit `canBroadcast` boolean.
2. Make all future Batch or Sponsor examples dry-run by default; require a fresh live check at send time.
3. Prepare a small WebMCP demo story: agent requests an RLUSD payment, receives a transparent “simulation until capability live” result, then links to the evidence source.

## F2 quality gate

**Effective unlocks: 4/5, grade A-.** Security-ready Batch support, explicit sponsorship safety, liquid regulated settlement collateral, and a shared institutional/builder/academic event window converge. The score is not a revenue forecast.

## Deferred catalysts

- `fixBatchV1_2` activation: re-check live voting and the amendment-enabled ledger before any send path changes.
- Sponsor Mainnet activation: no date inferred; re-check only through official amendment status and release notes.
- XRPN, ETF, and chain-level RLUSD allocation claims from the prior session: not repeated without contemporaneous primary evidence.
