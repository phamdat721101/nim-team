# XRPL prompt upgrade — v4.27

**Date:** 2026-07-29  
**Change type:** Rule refinement — Lending Protocol credit-infrastructure framing  
**Starting point:** v4.26 (37 rules + Rule #31)

## New primary surfaces

### XRPL Lending Protocol article — Jun 29, 2026
Ripple published a comprehensive article framing XLS-65/XLS-66 as protocol-layer credit infrastructure rather than application-layer DeFi. Single-asset vaults, fixed-term loans, permissioned participation via credentials.

**Status:** Official Ripple content  
**Canonical surface:** `ripple.com/insights/` — "The XRPL Lending Protocol" (Jun 29)  
**Rule implication:** Lending is protocol infrastructure. Credit decisions stay off-chain. Our K1 capability gate must detect credential-gated lending markets.

## Rule changes

### Rule #28 — REFINE: Amendment-aware capability object
Add `credential_gated: boolean` to the capability object. Some lending markets will be permissioned — our tools must detect this and route accordingly, not assume all markets are public.

### Rule #12 — REFINE: Agentic commerce category
Add reference to the Lending Protocol article as complementary infrastructure — agentic payments (x402) + credit infrastructure (lending) form the two sides of institutional XRPL settlement.

## Source hierarchy update

| Claim class | Required proof | Jul 29 disposition |
|---|---|---|
| Amendment enabled | Same-day `feature` RPC | Verified (92 enabled; fixCleanup3_2_0 absent) |
| Lending Protocol architecture | Ripple official content | Verified (Jun 29 article) |
| RLUSD institutional product | Ripple official announcement | Ripple Mint ≡ LIVE (Jul 23) |
| Agentic payments category | Ripple official content | AI Starter Kit ≡ LIVE (Jun 9) |
| Developer education | Ripple official announcement | UDAX Brazil ≡ LIVE (Jul 13) |

## Required next-run queries
- Public `feature` RPC with ledger index (fixCleanup3_2_0 check)
- Ripple Mint usage metrics (when available)
- XRPL Lending Protocol devnet integration guides
- CLARITY Act status on Polymarket
- Fresh x402 facilitator metrics with capture date

## Effect
v4.27 retains 38 rules (no new rule — Rule #28 refined to add credential-gated awareness). The Lending Protocol article adds architectural depth without changing the amendment-enablement gate priority.
