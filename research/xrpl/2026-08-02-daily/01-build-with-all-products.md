# Build with all products — XRPL — 2026-08-02

## Decision frame

**Sustained weekly-execution day.** The three-pillar convergence thesis (Ripple Mint + AI Starter Kit + Lending Protocol) is confirmed and unchanged, now honestly aged 10/55/34 days. No new data warrants priority reshuffling. Build priority: **continue K6 (cross-ecosystem FSA v1.3 composition) implementation** as the highest-ROI new surface, while carrying forward amendment-aware tooling (K1), RLUSD Mint awareness (K2), freshness-labelled metrics (K3), and Vietnamese content expansion (K5).

## K1 — Amendment-aware capability object (CARRY FORWARD, HIGHEST)

**Products:** HyperMove MCP + n-payment + xrpl-builder
**Build:** Normalize public `feature` RPC data into one `xrpl.protocol.status` object with `enabled`, `not_enabled`, `unknown`, ledger index, source URL, and timestamp. Add `credential_gated: boolean` for lending markets.

**Aug 2 update:** No change. fixCleanup3_2_0 still not enabled (Jul 27 RPC check). Next weekly RPC run ~Aug 3. Cadence sustained.

## K2 — RLUSD Mint-aware n-payment enrichment (CARRY FORWARD)

**Products:** n-payment + HyperMove + payment-skill
**Build:** Add Ripple Mint awareness to the RLUSD trustline/x402 surface.

**Aug 2 update:** Ripple Mint has been live for 10 days. No new integration docs published. Priority maintained.

## K3 — Freshness-labelled XRPL metrics panel (CARRY FORWARD)

**Products:** HyperMove + bd-team dashboard
**Build:** Retain the Jul 18 1M+/121-merchant/77%-concentration snapshot with capture-date badge.

**Aug 2 update:** No new metrics. Badge remains at Jul 18.

## K4 — Two-stage XRPFi connector (CARRY FORWARD, after K6 FSA flow)

**Products:** n-payment + HyperMove + OpenX
**Build:** Design integrations in two states: current XRPL settlement/read capability and future FCC/PMW execution capability.

**Aug 2 update:** FSA v1.3 (Jul 28) + FCC Accepted (Jul 12) — connector stays "build FSA v1.3 flow now; add FCC PMW when Songbird bootstrap begins."

## K5 — Vietnamese developer-content expansion (CARRY FORWARD, MEDIUM)

**Products:** bd-team content + xrpl-builder + payment-skill
**Build:** Expand from 3 Substack XRPL guides to 6+.

**Aug 2 update:** Lending Protocol article + Ripple Mint remain excellent content for 2 new Vietnamese Substack posts; none published this week. Weekly catch-up is the right slot to draft outline.

## K6 — Cross-ecosystem FSA v1.3 composition (EXECUTION — ACTIVE)

**Products:** n-payment + HyperMove + payment-skill + OpenX
**Build:** Compose XRPL settlement with Flare FSA v1.3 yield:
- n-payment sends XRP on XRPL → FSA v1.3 mints FXRP with one signature → deposits into Clearstar/Monarq vault
- HyperMove exposes the combined flow as a paid MCP tool
- OpenX lists the FSA-aware agent as a marketplace product

**Aug 2 update:** **EXECUTION CONTINUES.** FSA v1.3 has been live for 5 days (Jul 28). Step 1 (read FSA v1.3 dev docs) and Step 2 (map Clearstar tool signatures) carry forward into the Aug 2-3 window. Sunday catch-up = the weekly checkpoint to verify no FSA tool-signature drift before encoding into n-payment.

## K6 implementation steps (carried forward)

| Step | Action | Owner | Timeline |
|------|--------|-------|----------|
| 1 | Read FSA v1.3 dev docs — one-signature flow | Research | Jul 31 |
| 2 | Map Clearstar vault `xrpfi_clearstar_*` tool signatures | n-payment | Aug 1-3 |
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

*"Aug 2 is a sustained weekly-execution day for XRPL: K6 (cross-ecosystem FSA v1.3 composition) continues — map Clearstar `xrpfi_clearstar_*` tool signatures (Step 2) and confirm no FSA tool-signature drift before updating n-payment Flare tooling to the one-signature default (Step 3, Aug 1-3 window); K1 (amendment-aware capability object), K2 (RLUSD Mint awareness), K3 (freshness-labelled metrics), and K5 (Vietnamese content) carry forward at maintained priority; the three-pillar convergence thesis is confirmed and now honestly aged 10/55/34 days — the correct action is execution, not motion-faking.*"
