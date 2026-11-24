# Build with all products — XRPL — 2026-07-31

## Decision frame

**Sustained day.** The three-pillar convergence thesis is confirmed and unchanged. No new data warrants priority reshuffling. Build priority: **execute the cross-ecosystem composition (K6) as the highest-ROI new surface, while carrying forward amendment-aware tooling (K1), RLUSD Mint awareness (K2), and Vietnamese content expansion (K5).** This is an execution-focused session.

## K1 — Amendment-aware capability object (CARRY FORWARD, HIGHEST)

**Products:** HyperMove MCP + n-payment + xrpl-builder
**Build:** Normalize public `feature` RPC data into one `xrpl.protocol.status` object with `enabled`, `not_enabled`, `unknown`, ledger index, source URL, and timestamp. Add `credential_gated: boolean` for lending markets.

**Jul 31 update:** No change. fixCleanup3_2_0 still not enabled. Weekly RPC verification cadence sustained.

## K2 — RLUSD Mint-aware n-payment enrichment (CARRY FORWARD)

**Products:** n-payment + HyperMove + payment-skill
**Build:** Add Ripple Mint awareness to the RLUSD trustline/x402 surface.

**Jul 31 update:** Ripple Mint has been live for 8 days. No new integration docs published. Priority maintained.

## K3 — Freshness-labelled XRPL metrics panel (CARRY FORWARD)

**Products:** HyperMove + bd-team dashboard
**Build:** Retain the Jul 18 1M+/121-merchant/77%-concentration snapshot with capture-date badge.

**Jul 31 update:** No new metrics. Badge remains at Jul 18.

## K4 — Two-stage XRPFi connector (CARRY FORWARD)

**Products:** n-payment + HyperMove + OpenX
**Build:** Design integrations in two states: current XRPL settlement/read capability and future FCC/PMW execution capability.

**Jul 31 update:** FSA v1.3 (Jul 28) + FCC Accepted (Jul 12) — connector moves from "two-state theoretical" to "build FSA v1.3 flow now; add FCC PMW when Songbird bootstrap begins."

## K5 — Vietnamese developer-content expansion (CARRY FORWARD, MEDIUM)

**Products:** bd-team content + xrpl-builder + payment-skill
**Build:** Expand from 3 Substack XRPL guides to 6+.

**Jul 31 update:** Lending Protocol article + Ripple Mint provide excellent content for 2 new Vietnamese Substack posts. No new content published this week.

## K6 — Cross-ecosystem FSA v1.3 composition (CARRY FORWARD, HIGH — EXECUTION PHASE)

**Products:** n-payment + HyperMove + payment-skill + OpenX
**Build:** Compose XRPL settlement with Flare FSA v1.3 yield:
- n-payment sends XRP on XRPL → FSA v1.3 mints FXRP with one signature → deposits into Clearstar/Monarq vault
- HyperMove exposes the combined flow as a paid MCP tool
- OpenX lists the FSA-aware agent as a marketplace product

**Jul 31 update:** **TRANSITIONING FROM RESEARCH TO EXECUTION.** FSA v1.3 has been live for 3 days (Jul 28). Today's focus: read FSA v1.3 dev docs, map one-signature integration into n-payment tooling, and begin implementation planning.

## K6 implementation steps (NEW)

| Step | Action | Owner | Timeline |
|------|--------|-------|----------|
| 1 | Read FSA v1.3 dev docs — one-signature flow | Research | Jul 31 |
| 2 | Map Clearstar vault `xrpfi_clearstar_*` tool signatures | n-payment | Aug 1 |
| 3 | Update n-payment Flare tooling for single-signature default | n-payment | Aug 1-3 |
| 4 | Add FSA v1.3 awareness to HyperMove MCP | HyperMove | Aug 3-5 |
| 5 | List FSA-aware agent on OpenX marketplace | OpenX | Aug 5-7 |

## Explicit non-actions

- Do **not** build lending/vault dApps until fixCleanup3_2_0 is enabled on mainnet
- Do **not** assume all lending markets are public — design for credential-gated access
- Do **not** claim Ripple Mint metrics without verified source capture date
- Do **not** conflate XRPL Lending Protocol with Flare lending (Morpho/Mystic) — distinct approaches
- Do **not** promise PMW signing capability until testable interface exists on Songbird
- Do **not** fabricate new signals on a sustained day — no motion-faking

## Locked recommendation

*"Jul 31 is an execution-focused sustained day: K6 (cross-ecosystem FSA v1.3 composition) transitions from research to implementation planning — read dev docs, map tool signatures, and begin integration; K1 (amendment-aware capability object), K2 (RLUSD Mint awareness), and K5 (Vietnamese content) carry forward at maintained priority; the three-pillar convergence thesis is confirmed and requires no new data today — the honest signal is 'no new signals' and the correct action is execution, not motion-faking."*