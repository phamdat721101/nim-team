# Flare prompt upgrade — v3.28

**Date:** 2026-07-28  
**Change type:** Surface expansion — new official Flare partnerships and products; FCC outcome still unverified
**Starting point:** v3.27 (23 rules)

## New primary surfaces discovered

### 1. D'CENT one-flow institutional yield — May 19, 2026
Flare and D'CENT launched a one-flow institutional yield product for XRP holders worldwide. D'CENT has 720K+ wallet users.

**Status:** LIVE, official Flare × D'CENT product  
**Canonical surface:** `flare.network/news` — "Flare and D'CENT bring one-flow institutional yield to XRP holders worldwide" (May 19)  
**Rule implication:** Institutional XRPFi distribution infrastructure is maturing. D'CENT joins Hex Trust as a second institutional access point for FXRP/FLR exposure.

### 2. MXRPY Multi-Strategy XRP Yield Vault — May 15, 2026
Monarq, Flare, and Upshift launched MXRPY — a multi-strategy XRP yield vault on Flare DeFi, offering diversified XRP yield generation.

**Status:** LIVE, official Flare DeFi product  
**Canonical surface:** `flare.network/news` — "Monarq, Flare and Upshift Launch MXRPY" (May 15)  
**Rule implication:** XRPFi yield products are proliferating beyond simple FXRP mint/redemption. This confirms native XRPFi DeFi as an active builder category.

### 3. FAssets v1.3 — direct FXRP minting — Apr 28, 2026
FAssets v1.3 went live with direct FXRP minting that fits the rails XRP already uses — removing friction from the XRP → FXRP bridge flow.

**Status:** LIVE, official Flare protocol upgrade  
**Canonical surface:** `flare.network/news` — "FAssets v1.3 is live" (Apr 28)  
**Rule implication:** FXRP minting UX has improved significantly. The simplified minting path makes Flare more accessible for XRP holders, which increases the addressable user base for our n-payment Flare tools.

### 4. From activity to value accrual: FLR plan — Apr 8, 2026
Flare published its tokenomics narrative upgrade — shifting from activity-based incentives to value accrual for FLR.

**Status:** Official Flare strategy post  
**Canonical surface:** `flare.network/news` — "From activity to value accrual: Our plan for FLR" (Apr 8)  
**Rule implication:** FLR tokenomics are maturing toward sustainability. Track FLR value-accrual mechanisms (staking, fee burns, governance rights) as ecosystem health indicators.

### 5. FCC Songbird vote — outcome still unverified (carried forward)
The official FCC announcement (Jun 28) documented a rejection-based STP.13 vote window (Jul 6–13). As of Jul 28, this run finds **no official outcome or deployment evidence**.

**Status:** Post-window; outcome unverified; Songbird deployment unverified  
**Canonical surface:** `flare.network/news` — "Flare Confidential Compute votes to launch on Songbird" (Jun 28)  
**Rule implication:** v3.27's Rule #13 correction is maintained and reinforced — absence of a headline is not proof of rejection or activation.

### 6. Modular lending for XRP via Morpho + Mystic — Feb 3, 2026
First-ever modular lending market for XRP launched on Flare DeFi via Morpho and Mystic.

**Status:** LIVE, official Flare DeFi integration  
**Canonical surface:** `flare.network/news` — "First-ever modular lending for XRP debuts on Flare" (Feb 3)  
**Rule implication:** XRPFi now has lending infrastructure before XRPL mainnet lending/vault is enabled. This is a strategic advantage for Flare as the programmable lending layer for XRP.

## Rule changes

### Rule #14 — NEW: Institutional XRPFi distribution tracker
Track institutional access points for FXRP/FLR with at least 2 independent providers per category:
- **Minting:** Hex Trust (Feb 5), individual via FAssets v1.3 (Apr 28)
- **Yield:** D'CENT (May 19), MXRPY (May 15)
- **Trading:** Hyperliquid FXRP/USDH (Jan 28)

Classification: `available` (verified deployed product), `roadmap` (announced but not deployed), `unknown`.

## Source hierarchy update

| Claim class | Required proof | Jul 28 disposition |
|---|---|---|
| FCC Songbird deployment | Official Flare outcome announcement | Outcome unverified (post-window since Jul 13) |
| FAssets v1.3 live | Official Flare update | Verified (Apr 28) |
| Institutional XRPFi products | Official Flare × partner announcement | D'CENT ≡ verified (May 19), Hex Trust ≡ verified (Feb 5) |
| XRPFi DeFi products | Official Flare DeFi announcement | MXRPY ≡ verified (May 15), Morpho+Mystic ≡ verified (Feb 3) |
| FLR tokenomics strategy | Official Flare blog post | Verified (Apr 8) |

## Required next-run queries
- FCC outcome announcement on `flare.network/news`
- Testable FCC Songbird developer surface
- D'CENT institutional yield volume metrics
- MXRPY TVL and yield performance
- FXRP minting volume since v1.3 launched
- FLR price and volume action

## Effect
v3.28 expands from 23 to 24 rules (new Rule #14 for institutional XRPFi distribution). The FCC outcome gap persists, but the XRPFi ecosystem around Flare is demonstrably maturing with 4+ live institutional/DeFi products verified in this run.
