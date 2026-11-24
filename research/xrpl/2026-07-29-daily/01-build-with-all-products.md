# Build with all products — XRPL — 2026-07-29

## Decision frame

The XRPL Lending Protocol article adds **architectural clarity** but does not change the build priority: capability-aware tooling first, RLUSD distribution awareness second, developer-content expansion third. The protocol-layer credit framing reinforces K1's importance — lending/vault tools must be amendment-gated AND permissioned-lender-aware.

## K1 — Amendment-aware capability object (carried forward, highest priority)

**Products:** HyperMove MCP + n-payment + xrpl-builder  
**Build:** Normalize public `feature` RPC data into one `xrpl.protocol.status` object with `enabled`, `not_enabled`, `unknown`, ledger index, source URL, and timestamp. Lending/vault tools consume this before composing transactions.

**Jul 29 update:** The Lending Protocol article confirms lending is protocol-layer, not application-layer. Our K1 gate must also detect permissioned-lender status — some lending markets will be credential-gated, not publicly accessible. Add `credential_gated: boolean` to the capability object.

## K2 — RLUSD Mint-aware n-payment enrichment (carried forward)

**Products:** n-payment + HyperMove + payment-skill  
**Build:** Add Ripple Mint awareness to the RLUSD trustline/x402 surface.

**Jul 29 update:** Ripple Mint has been live for 6 days with no reported issues. Priority maintained.

## K3 — Freshness-labelled XRPL metrics panel (carried forward)

**Products:** HyperMove + bd-team dashboard  
**Build:** Retain the Jul 18 1M+/121-merchant/77%-concentration snapshot with capture-date badge.

## K4 — Two-stage XRPFi connector (carried forward)

**Products:** n-payment + HyperMove + OpenX  
**Build:** Design integrations in two states: current XRPL settlement/read capability and future FCC/PMW execution capability.

**Jul 29 update:** **CRITICAL — FCC was ACCEPTED on Songbird (Jul 12)** — see Flare daily for full analysis. This changes the XRPFi connector timeline — PMW on Songbird means XRPL→Flare execution is now testable.

## K5 — Vietnamese developer-content expansion (carried forward, medium priority)

**Products:** bd-team content + xrpl-builder + payment-skill  
**Build:** Expand from 3 Substack XRPL guides to 6+ leveraging UDAX Brazil, AI Starter Kit, and Ripple Mint.

**Jul 29 update:** The Lending Protocol article (Jun 29) provides excellent Substack #4 content — "XRPL Credit Infrastructure" framing in Vietnamese.

## Explicit non-actions

- Do **not** build lending/vault dApps until fixCleanup3_2_0 is enabled on mainnet
- Do **not** assume all lending markets are public — design for credential-gated access
- Do **not** claim Ripple Mint metrics without verified source capture date
- Do **not** conflate XRPL Lending Protocol with Flare lending (Morpho/Mystic) — distinct architectural approaches

## Locked recommendation

*"Ship the amendment-status gate (K1) with credential-gated lender awareness this week — the Lending Protocol article confirms protocol-layer credit is coming, and our tooling must be ready to route around un-enabled amendments and permissioned-only markets; RLUSD Mint awareness (K2) and Vietnamese content expansion (K5) follow as complementary tracks that capture RLUSD institutional infrastructure and developer-content distribution respectively."*
