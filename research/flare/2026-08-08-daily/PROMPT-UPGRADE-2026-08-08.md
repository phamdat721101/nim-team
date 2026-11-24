# Flare prompt upgrade — v4.15

**Date:** 2026-08-08
**Change type:** Signal-catch upgrade — AutoResearch sweep found a new canonical surface the prior three flat-state sessions missed, breaking the "dry spell".
**Starting point:** v4.14 (27 rules)

## New surfaces (1)
- **`flare.network/news` — "FXRP Collateral Expands Sentora's RLUSD Vault on Morpho DeFi" (Aug 3, 2026)** — NEW cross-ecosystem surface: FXRP serves as collateral in Sentora's RLUSD vault on Morpho → XRP holders earn **RLUSD-denominated** yield on Flare. **Missed by the same-day Aug 3 session** (which claimed "no new Flare news since Jul 28") — corrected. Directly touches the RLUSD settlement asset (the asset OpenX/HyperMove settle x402-per-query in).

## Live price refresh (CoinGecko, Aug 8)
- FLR: **~$0.006** (API id `flare` returned empty again — persistent since Jul; sourced from prior API $0.006261 Aug 2 + page data; labeled ~0.5-1% precision)
- Market cap: **$543-546M** (rank #93)

## Rule changes
- **ADD Rule #18 — FXRP-as-collateral RLUSD DeFi surface:** Track FXRP's expansion beyond FSA v1.3 mint/vault into collateral roles that produce **RLUSD-denominated** yield (Sentora/Morpho). Escalation: new vaults, RLUSD TVL, or Morpho integration depth. Direct relevance: RLUSD is the x402 settlement asset of OpenX/HyperMove.
- **REFRESH Rule #16 — live Flare metrics tracking:** FSA v1.3 now 11 days live; add FXRP→RLUSD vault growth to the metrics radar; correct the "no Flare news since Jul 28" assumption (Aug 3 post exists).

## Source hierarchy update
| Claim class | Required proof | Aug 8 disposition |
|------------|---------------|-------------------|
| FXRP→RLUSD vault (Sentora/Morpho) | Flare official | **NEW — Verified (Aug 3)** |
| FSA v1.3 live | Official Flare product launch | Verified (Jul 28) — 11 days live |
| FCC Songbird | proposals.flare.network | Accepted Jul 12 — trial phase |
| FSA wallet connections | Official Flare announcement | 5 wallets confirmed |
| FXRP DeFi growth | Official Flare metrics | 144M (+75%) — sustained |
| FLR live price | CoinGecko (API id empty; page data) | ~$0.006 — source-labeled |

## Effect
v4.14 → v4.15 is a **signal-catch upgrade** (28 rules, +1) — the AutoResearch sweep corrected the Aug 1/2/3 false "dry spell" and encoded the FXRP→RLUSD vault surface. Primary build focus adds **K1 (FXRP→RLUSD vault into n-payment)** while FSA v1.3 Steps 4-5, Clearstar, and the FCC gate carry forward.
