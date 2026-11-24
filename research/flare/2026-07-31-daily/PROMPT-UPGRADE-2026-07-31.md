# Flare prompt upgrade — v4.11

**Date:** 2026-07-31
**Change type:** Sustained-state maintenance — live metrics refresh, execution-focused
**Starting point:** v4.10 (26 rules)

## New surfaces

**None.** No new Flare news published since Jul 28 (FSA v1.3 launch). FSA v1.3 is confirmed and unchanged. FCC STP.13 acceptance is confirmed and unchanged.

## Live metrics refresh (flaremetrics.io, Jul 31)

- Total Network Stake: 18.36B FLR (68.4% capacity, +0.8% vs Jul 30)
- Validators: 174 (-3 vs Jul 30)
- FTSO Providers: 98 (+2 vs Jul 30)
- Delegations: 8,644 (+66 vs Jul 30)
- FAssets 24h Vol: $14,562 (-78% vs Jul 30 — notable drop, likely weekend-effect)
- Mints: 46 (+5), Redeems: 69 (-21), Success Rate: 83.6% (-3.6pp)

## Rule changes

### Rule #16 — REFINE: Live Flare metrics tracking
Add FAssets 24h volume trend tracking. Note the -78% drop from Jul 30 ($65K→$14.6K) as a monitor point, not a signal of degradation.

### Rule #17 — NEW: Sustained-day discipline
When no new canonical signals are available across all monitored sources, the prompt must produce an honest "no new signals" report — no motion-faking, no fabricated headlines, no invented catalysts. The correct output is execution of the existing priority matrix.

## Source hierarchy update

| Claim class | Required proof | Jul 31 disposition |
|------------|---------------|-------------------|
| FSA v1.3 live | Official Flare product launch | Verified (Jul 28) — 3 days live |
| FCC Songbird | proposals.flare.network | Accepted Jul 12 — trial phase |
| FSA wallet connections | Official Flare announcement | 5 wallets confirmed |
| FXRP DeFi growth | Official Flare metrics | 144M (+75%) — sustained |
| Live network metrics | flaremetrics.io | Verified (Jul 31) — metrics refresh |

## Effect

v4.10 → v4.11 adds sustained-day discipline rule (Rule #17, 27 rules total). Live metrics refreshed with FAssets 24h volume trend tracking. No new canonical surfaces. FSA v1.3 and FCC STP.13 confirmed and unchanged. Primary focus shifts to execution of K1 (FSA v1.3 one-signature) implementation.