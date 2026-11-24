# Build with all products — XRPL — 2026-07-30

## Decision frame

The three-pillar convergence thesis is confirmed. Build priority: **capability-aware tooling (K1) → RLUSD distribution awareness (K2) → FSA v1.3 cross-ecosystem composition (NEW) → developer-content expansion (K5).** FSA v1.3 (Flare, Jul 28) adds a NEW cross-ecosystem build surface that composes XRPL settlement with Flare yield.

## K1 — Amendment-aware capability object (CARRY FORWARD, HIGHEST)

**Products:** HyperMove MCP + n-payment + xrpl-builder
**Build:** Normalize public `feature` RPC data into one `xrpl.protocol.status` object with `enabled`, `not_enabled`, `unknown`, ledger index, source URL, and timestamp. Add `credential_gated: boolean` for lending markets.

**Jul 30 update:** No change. fixCleanup3_2_0 still not enabled. Three-pillar convergence strengthens the thesis.

## K2 — RLUSD Mint-aware n-payment enrichment (CARRY FORWARD)

**Products:** n-payment + HyperMove + payment-skill
**Build:** Add Ripple Mint awareness to the RLUSD trustline/x402 surface.

**Jul 30 update:** Ripple Mint has been live for 7 days. Priority maintained.

## K3 — Freshness-labelled XRPL metrics panel (CARRY FORWARD)

**Products:** HyperMove + bd-team dashboard
**Build:** Retain the Jul 18 1M+/121-merchant/77%-concentration snapshot with capture-date badge.

## K4 — Two-stage XRPFi connector (CARRY FORWARD)

**Products:** n-payment + HyperMove + OpenX
**Build:** Design integrations in two states: current XRPL settlement/read capability and future FCC/PMW execution capability.

**Jul 30 update:** **FCC was ACCEPTED on Songbird (Jul 12)** + **FSA v1.3 launched (Jul 28)** — the XRPFi connector now has a live yield destination (FSA v1.3) and an approved cross-chain execution layer (FCC PMW). This changes the connector from "two-state theoretical" to "build the FSA v1.3 flow now; add FCC PMW when Songbird bootstrap begins."

## K5 — Vietnamese developer-content expansion (CARRY FORWARD, MEDIUM)

**Products:** bd-team content + xrpl-builder + payment-skill
**Build:** Expand from 3 Substack XRPL guides to 6+.

**Jul 30 update:** Lending Protocol article + Ripple Mint provide excellent content for 2 new Vietnamese Substack posts.

## K6 — NEW: FSA v1.3 cross-ecosystem composition (NEW, HIGH)

**Products:** n-payment + HyperMove + payment-skill + OpenX
**Build:** Compose XRPL settlement with Flare FSA v1.3 yield:
- n-payment sends XRP on XRPL → FSA v1.3 mints FXRP with one signature → deposits into Clearstar/Monarq vault
- HyperMove exposes the combined flow as a paid MCP tool
- OpenX lists the FSA-aware agent as a marketplace product

**Why now:** FSA v1.3 launched Jul 28. This is the single highest-ROI cross-ecosystem integration surface.

## Explicit non-actions

- Do **not** build lending/vault dApps until fixCleanup3_2_0 is enabled on mainnet
- Do **not** assume all lending markets are public — design for credential-gated access
- Do **not** claim Ripple Mint metrics without verified source capture date
- Do **not** conflate XRPL Lending Protocol with Flare lending (Morpho/Mystic) — distinct approaches
- Do **not** promise PMW signing capability until testable interface exists on Songbird

## Locked recommendation

*"The three-pillar convergence thesis is confirmed: ship the amendment-status gate (K1) with credential-gated lender awareness this week, add FSA v1.3 cross-ecosystem composition (K6) as the highest-ROI new surface following the Jul 28 launch, and continue RLUSD Mint awareness (K2) and Vietnamese content expansion (K5) as complementary tracks — the combined XRPL→Flare→FCC PMW composition thesis is now buildable: XRPL settles, FSA v1.3 yields with one signature, FCC PMW executes cross-chain, agents orchestrate via HyperMove/OpenX."*
