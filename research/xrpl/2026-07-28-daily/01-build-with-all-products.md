# Build with all products — XRPL — 2026-07-28

## Decision frame

The four new signals (Ripple Mint, UDAX Brazil, v3.2.0, AI Starter Kit) all point toward **infrastructure maturation**, not protocol-level breakthrough. The build priority remains capability-aware tooling (K1 from Jul 27), now supplemented by RLUSD-distribution-surface work and developer-content distribution.

## K1 — Amendment-aware capability object (carried forward, still highest priority)

**Products:** HyperMove MCP + n-payment + xrpl-builder  
**Build:** Normalize public `feature` RPC data into one `xrpl.protocol.status` object with `enabled`, `not_enabled`, `unknown`, ledger index, source URL, and timestamp. Lending/vault tools consume this before composing transactions.

**Jul 28 update:** v3.2.0 software release with un-enabled amendment reinforces this priority. No change to spec.

## K2 — RLUSD Mint-aware n-payment enrichment (NEW)

**Products:** n-payment + HyperMove + payment-skill  
**Build:** Add Ripple Mint awareness to the RLUSD trustline/x402 surface:
- Detect whether an institution uses Ripple Mint vs. direct on-chain RLUSD flows
- Route institutional RLUSD redemption requests through the appropriate corridor
- Document the Mint as an additional RLUSD liquidity source in payment-skill tool descriptions

**Why now:** Ripple Mint (Jul 23) creates a new institutional RLUSD distribution surface. Our n-payment v0.29.0 RLUSD trustline code should acknowledge this surface.

**Acceptance:** payment-skill `rlUSD_balance` and `rlUSD_transfer` tools reference Ripple Mint as an institutional onboarding pathway.

## K3 — Freshness-labelled XRPL metrics panel (carried forward)

**Products:** HyperMove + bd-team dashboard  
**Build:** Retain the Jul 18 1M+/121-merchant/77%-concentration snapshot with capture-date badge. Add refresh path.

**Jul 28 update:** AI Starter Kit (Jun 9) provides official category validation as additional context for the agentic-commerce panel.

## K4 — Two-stage XRPFi connector (carried forward)

**Products:** n-payment + HyperMove + OpenX  
**Build:** Design integrations in two states: current XRPL settlement/read capability and future FCC/PMW execution capability.

**Jul 28 update:** No change. FCC status remains unverified.

## K5 — Vietnamese developer-content expansion (NEW, medium priority)

**Products:** bd-team content + xrpl-builder + payment-skill  
**Build:** Expand from 3 Substack XRPL guides to 6+ by leveraging:
- **UDAX Brazil** template as evidence of Ripple's university-program investment
- **XRPL AI Starter Kit** as official category validation
- **Tequ-style utility cluster** (RLUSD calc, AMM v2 simulator, paid-MCP browser)

**Why now:** UDAX Brazil (Jul 13) + APAC UBRI $5M (2025-26) = 2 regions where Ripple is actively seeding developers. Vietnamese content fills a gap both programmes are unlikely to address directly.

## Explicit non-actions

- Do **not** claim fixCleanup3_2_0 is mainnet-enabled
- Do **not** quote Ripple Mint metrics without verified source capture date
- Do **not** build lending/vault dApps until amendment is enabled
- Do **not** claim the AI Starter Kit replaces n-payment's x402 surface (complementary, not competitive)

## Locked recommendation

*"Ship the amendment-status gate (K1) and RLUSD Mint awareness (K2) as the two highest-velocity XRPL builds this week: K1 keeps lending/vault tooling safe while the amendment is still pending, and K2 captures the RLUSD institutional infrastructure upgrade Ripple just shipped; the developer-content expansion (K5) is the medium-velocity follow-up that converts UDAX Brazil + AI Starter Kit signals into durable Vietnamese builder mindshare."*
