# Build with all products — XRPL — 2026-07-27

## Decision frame

The mainnet read changes sequencing, not the long-term thesis. `n-payment` v0.30.1 already exposes a T54-facing XRPL x402 surface; the next useful work is making capability state visible and enforceable, not assuming a lending/vault launch date.

## K1 — Amendment-aware capability object (highest priority)

**Products:** HyperMove MCP + `n-payment` + xrpl-builder  
**Build:** normalize public `feature` data into one `xrpl.protocol.status` object with `enabled`, `not_enabled`, `unknown`, ledger index, source URL, and timestamp. Require lending/vault tools to consume this object before composing a transaction.

**Why now:** Jul 27 live data proves date-based readiness claims are insufficient.

**Acceptance:** a caller sees `not_enabled` rather than an attempted lending/vault action when the required amendment is not enabled.

## K2 — Freshness-labelled XRPL AI Hub panel

**Products:** HyperMove + bd-team dashboard  
**Build:** retain the Jul 18 1M+/121-merchant/77%-concentration snapshot only with a capture-date badge. Add a refresh path; show “no fresh source retrieved” rather than silently reusing it as live data.

**Why now:** reliable agentic-commerce positioning does not require overstating an old metric.

## K3 — Two-stage XRPFi connector

**Products:** `n-payment` + HyperMove + OpenX  
**Build:** design integrations in two states: current XRPL settlement/read capability and future FCC/PMW execution capability. The latter must fail closed until an official deployment and compatible interface are verified.

**Why now:** the CEO-attributed six-month roadmap is directional evidence, not an API contract.

## K4 — Vietnamese “what is live?” explainer

**Products:** bd-team content + payment-skill  
**Build:** publish a concise Vietnamese-first guide separating enabled XRPL amendments, roadmap claims, and capability-gated flows. Include the public-RPC verification method.

**Why now:** evidence literacy is a durable DevRel differentiator and directly supports the Tequ-style contribution thesis.

## Explicit non-actions

- Do **not** claim the lending/vault stack is mainnet-ready.
- Do **not** quote the U.Today FXRP issuance or rollout timeline as official deployment confirmation.
- Do **not** pay to bypass the blocked market-intelligence tier.

## Locked recommendation

*"Ship a reusable amendment-status gate before any new XRPL lending or vault integration: it turns a live ledger fact into safe product behavior, keeps HyperMove and n-payment honest when a capability is unavailable, and preserves the XRPFi roadmap as a future optionality rather than a misleading present-tense promise."*
