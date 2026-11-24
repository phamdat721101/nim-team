# Flare prompt upgrade — v4.00 (MAJOR)

**Date:** 2026-07-29  
**Change type:** MAJOR REFRESH — FCC acceptance confirmation + FSA v1.3 one-signature launch  
**Starting point:** v3.28 (24 rules)

## Critical new surfaces

### 1. FSA v1.3 — "One Signature XRPFi for All" — Jul 28, 2026
Flare Smart Accounts v1.3 collapses XRP → yield into a single XRPL signature. Two yield vaults (Monarq + Clearstar), five wallet connections (D'CENT, Xaman, Joey Wallet, Ledger, WalletConnect). 144M FXRP in DeFi, 40M+ XRP earning yield, ~24K smart accounts.

**Status:** LIVE — official Flare product launch  
**Canonical surface:** `flare.network/news/` — "One Signature XRPFi for All"  
**Rule implication:** FSA is now the primary XRPFi onboarding surface. All Flare tooling should default to single-signature flow.

### 2. FCC STP.13 Accepted — Jul 12, 2026
STP.13 passed on Songbird — implementation targeted July 2026. PMW, FDC-V2, and compute-extension framework are approved for canary deployment.

**Status:** Accepted — implementation pending bootstrap period  
**Canonical surface:** `proposals.flare.network/STP/STP_13.html`  
**Rule implication:** FCC is no longer hypothetical. Track Songbird trial/bootstrap phases as gating factors for PMW tooling.

## Rule changes

### Rule #1 — MAJOR REFRESH: FSA as primary XRPFi surface
FSA v1.3 is now the primary Flare product surface for XRPFi. All tooling should default to single-signature FSA flow. Retire "two-signature" language from all tool descriptions.

### Rule #13 — MAJOR REFRESH: FCC acceptance
Change from "outcome unverified" to "accepted on Songbird (Jul 12)." Track implementation phases: trial, bootstrap, user-instructions-enabled.

### Rule #14 — REFINE: Institutional XRPFi distribution
Add Joey Wallet as institutional distribution channel. Add Clearstar vault as yield product.

### Rule #15 — NEW: FSA v1.3 one-signature flow
All Flare yield tooling must recognize and route through single-signature FSA v1.3 flow. Legacy two-signature flow is deprecated.

## Source hierarchy update

| Claim class | Required proof | Jul 29 disposition |
|---|---|---|
| FCC Songbird deployment | Official Flare outcome + deployment | **Accepted Jul 12** — proposal page confirmed |
| FSA v1.3 live | Official Flare product launch | Verified — "One Signature XRPFi for All" (Jul 28) |
| FSA wallet connections | Official Flare announcement | 5 wallets confirmed |
| FXRP DeFi growth | Official Flare metrics | 144M FXRP (+75% since Feb) |
| FCC implementation phase | Songbird test | Trial phase targeted Jul 2026 |

## Required next-run queries
- FSA v1.3 dev docs on dev.flare.network
- FCC Songbird trial phase status
- Clearstar vault TVL and yield performance
- Joey Wallet user metrics
- FXRP total supply and minting rate

## Effect
**v3.28 → v4.00** (major version bump). Two critical prior assumptions corrected. FSA v1.3 and FCC acceptance together transform Flare from "future potential" to "live product with approved upgrade path."
