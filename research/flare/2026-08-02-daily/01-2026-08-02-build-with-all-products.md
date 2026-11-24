# Build with all products — Flare — 2026-08-02

## Decision frame

**Sustained weekly-execution day.** FSA v1.3 (Jul 28) and FCC ACCEPTED (Jul 12) are confirmed and unchanged. No new data. Build priority: **continue the FSA v1.3 one-signature execution (Steps 1-3)** as the highest-ROI surface, carrying forward the FCC capability gate (K3) and XRPFi composition (K6).

## K1 — FSA v1.3 one-signature flow (ACTIVE — EXECUTION)

**Products:** n-payment + HyperMove + payment-skill
**Build:** Implement the one-signature XRPL→Flare FXRP mint→vault-deposit flow.
- n-payment: update Flare tooling to single-signature default; expose Clearstar/Monarq vault tools
- HyperMove: add FSA v1.3 awareness to MCP surface
- payment-skill: document the one-signature XRPFi flow for agent builders

**Aug 2 update:** Steps 1-2 (read dev docs, map `xrpfi_clearstar_*` tool signatures) in progress; Step 3 (single-signature default) is in the Aug 1-3 window. Sunday catch-up = confirm no FSA tool-signature drift before encoding.

## K2 — Clearstar vault integration (ACTIVE)

**Products:** n-payment + payment-skill
**Build:** Map and implement Clearstar vault `xrpfi_clearstar_*` tool signatures (33M+ FXRP, on-chain via Avant + Euler).
**Aug 2 update:** First-mover — no other 3rd-party SDK has this wired. Priority maintained.

## K3 — FCC capability gate (CARRY FORWARD, weekly)

**Products:** HyperMove + n-payment
**Build:** Monitor FCC Songbird trial phase; add PMW execution capability when bootstrap begins.
**Aug 2 update:** Trial phase ongoing — no testable PMW interface yet. Weekly check (this Sunday) confirms still gated.

## K4 — Cross-ecosystem preflight (CARRY FORWARD, after K1+K2)

**Products:** HyperMove + n-payment
**Build:** One paid MCP call: XRPL settle → FSA mint → vault yield → settle back.
**Aug 2 update:** After K1+K2 (target Aug 3-5).

## K5 — RLUSD Mint-aware x402 (CARRY FORWARD, after K1)

**Products:** n-payment
**Build:** Ripple Mint awareness on RLUSD trustline/x402 surface.
**Aug 2 update:** Sustained. After FSA v1.3 flow.

## K6 — XRPFi DeFi composition (CARRY FORWARD, after K4)

**Products:** OpenX + HyperMove
**Build:** List FSA-aware agent as OpenX marketplace product; have HyperMove orchestrate the composed floor.
**Aug 2 update:** After K4 (target Aug 7-14).

## Explicit non-actions

- Do **not** build on PMW until a testable Songbird interface exists (bootstrap not started)
- Do **not** claim FCC "deployed" — it is in trial phase
- Do **not** conflate Flare lending (Morpho/Mystic) with XRPL Lending Protocol — distinct
- Do **not** fabricate FSA v1.3 adoption metrics — none published since Jul 28

## Locked recommendation

*"Aug 2 is a sustained weekly-execution day for Flare: continue K1 (FSA v1.3 one-signature — read dev docs, map `xrpfi_clearstar_*` tool signatures, update n-payment Flare tooling to single-signature default within the Aug 1-3 window); K2 (Clearstar vault, first-mover edge) and K3 (FCC capability gate, weekly check) carry forward; no new data warrants reprioritization — the correct action is execution of the mapped FSA v1.3 flow, not motion-faking.*"
