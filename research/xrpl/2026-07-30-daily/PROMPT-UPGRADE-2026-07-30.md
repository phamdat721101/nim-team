# XRPL prompt upgrade — v4.28

**Date:** 2026-07-30
**Change type:** Cross-ecosystem composition addition — FSA v1.3 integration
**Starting point:** v4.27 (38 rules)

## New surface

### FSA v1.3 — Flare Smart Accounts one-signature XRPFi (Jul 28, 2026)
Flare Smart Accounts v1.3 launched with one-signature XRPFi: single XRPL signature → FXRP mint + vault deposit. 144M FXRP in DeFi, 40M+ XRP earning yield, 24K accounts, 5 wallets, 2+ vaults.

**Cross-ecosystem implication:** XRPL settlement + Flare FSA v1.3 yield + FCC PMW execution compose into a single agent-callable flow.

## Rule changes

### Rule #34 — NEW: Cross-ecosystem FSA v1.3 composition
Add Flare FSA v1.3 status to combined ecosystem tracking. When XRPL tooling routes settlement→yield, default to FSA v1.3 single-signature flow.

### Rule #28 — REFINE: Amendment-aware capability object
Add `fesa_compatible: boolean` to capability object — tracks whether FSA v1.3 one-signature flow is available for cross-ecosystem routing.

## Source hierarchy update

| Claim class | Required proof | Jul 30 disposition |
|------------|---------------|-------------------|
| Ripple Mint | Ripple official | Verified (Jul 23) |
| AI Starter Kit | Ripple official | Verified (Jun 9) |
| Lending Protocol | Ripple official | Verified (Jun 29) |
| fixCleanup3_2_0 | feature RPC | Still not enabled |
| FSA v1.3 (cross-ecosystem) | Flare official | Verified (Jul 28) |

## Effect
v4.27 → v4.28 adds cross-ecosystem composition rules (39 rules total). The three-pillar convergence thesis is confirmed — Ripple Mint, AI Starter Kit, Lending Protocol — with FSA v1.3 as the cross-ecosystem yield composition surface.
