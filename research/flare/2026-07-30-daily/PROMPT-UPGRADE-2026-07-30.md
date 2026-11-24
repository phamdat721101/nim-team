# Flare prompt upgrade — v4.10

**Date:** 2026-07-30
**Change type:** Minor upgrade — FSA v1.3 one-signature default confirmed + live metrics added
**Starting point:** v4.00 (25 rules)

## New surfaces

### Live Flare metrics (flaremetrics.io, Jul 30)
- FLR: $0.006759, 18.32B staked (67.6% capacity), 177 validators, 96 FTSO providers
- FAssets: 24h vol $65,481, 41 mints, 90 redeems, 87.2% success rate
- Staking APR: 12.9% top validators, 4.8% all

## Rule changes

### Rule #1 — REFINE: FSA as primary XRPFi surface (confirmed v4.00 changes)
FSA v1.3 one-signature is confirmed as default. No additional changes needed.

### Rule #15 — REFINE: FSA v1.3 one-signature flow
Add wallet details: D'CENT (720K+), Xaman, Joey Wallet (sub-3s onboarding), Ledger, WalletConnect. Add vault details: Monarq (multi-strategy FalconX), Clearstar (fully on-chain Avant+Euler, 33M+ FXRP).

### Rule #16 — NEW: Live Flare metrics tracking
Track key live metrics from flaremetrics.io: FLR price, network stake, validators, FAssets volume, FAssets success rate, staking APR.

## Source hierarchy update

| Claim class | Required proof | Jul 30 disposition |
|------------|---------------|-------------------|
| FSA v1.3 live | Official Flare product launch | Verified (Jul 28) |
| FCC Songbird | proposals.flare.network | Accepted Jul 12 |
| FSA wallet connections | Official Flare announcement | 5 wallets confirmed |
| FXRP DeFi growth | Official Flare metrics | 144M (+75%) |
| Live network metrics | flaremetrics.io | Verified (Jul 30) |

## Effect
v4.00 → v4.10 adds live metrics tracking (Rule #16, 26 rules total). FSA v1.3 as default confirmed. FCC status tracked with implementation phases.
