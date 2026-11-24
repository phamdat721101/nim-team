# XRPL + Flare combined daily synthesis — 2026-07-29

## Context

**This is a thesis-defining session for Flare.** Two critical corrections to prior research fundamentally change the cross-ecosystem build posture:

1. **FCC was Accepted on Songbird (Jul 12)** — STP.13 passed, PMW + FDC-V2 + compute framework approved for canary deployment
2. **FSA v1.3 launched (Jul 28)** — one-signature XRPFi with 144M FXRP, 5 wallet surfaces, 3 yield vaults

The workspace product state is unchanged — n-payment v0.30.1, HyperMove v0.1.0, OpenX on main. But the **build surface** has expanded significantly.

## The cross-ecosystem thesis rewrite

### Before Jul 28-29

| Ecosystem | Thesis | Build posture |
|---|---|---|
| XRPL | Institutional settlement layer with 92 amendments, Ripple Mint, AI Starter Kit | Waiting for fixCleanup3_2_0 for lending/vault |
| Flare | XRPFi with 3 institutional providers, DeFi vaults, FAssets v1.3 | Waiting for FCC + FSA v1.3 |
| Combined | XRPL settles, Flare yields, but major upgrades pending | **Build around the gaps** |

### After Jul 28-29

| Ecosystem | Thesis | Build posture |
|---|---|---|
| XRPL | Institutional settlement + credit infrastructure (Lending Protocol) | fixCleanup3_2_0 still pending, but 92 amendments + RLUSD infrastructure + AI Starter Kit are production-grade |
| Flare | XRPFi is **live with single-signature FSA** + FCC is **approved** | **Build now** — FSA v1.3 gives one-signature yield, FCC adds PMW cross-chain execution |
| Combined | XRPL settles + Flare yields + FCC enables PMW for XRPL→Flare execution | **Build the composition today** — all critical surfaces are live or approved |

### The composition insight — upgraded

Previously: "XRPL settles, Flare yields, agents orchestrate via HyperMove/OpenX/n-payment"

Now: **FSA v1.3 makes the composition seamless** — XRP holders can earn yield on Flare with one XRPL signature from their existing wallet. FCC PMW (approved, pending Songbird bootstrap) turns this into a two-way execution layer where Flare protocols hold XRPL accounts.

| Layer | Technology | Status |
|---|---|---|
| Settlement | XRPL native DEX, AMM, RLUSD, MPTokens | Live (92 amendments) |
| Yield | FSA v1.3 — one-signature vault deposit | **Live (Jul 28)** |
| Cross-chain execution | FCC PMW — Flare protocols hold XRPL accounts | **Approved (Jul 12)** |
| Agent orchestration | HyperMove + OpenX + n-payment | Live |

## Build-with-products — upgraded matrix

| Priority | Composition | Products | Outcome |
|---|---|---|---|
| K1 | **FSA v1.3 one-signature awareness** | n-payment + HyperMove + payment-skill | Default to single-signature XRPFi flow |
| K2 | **Clearstar vault integration** | n-payment + payment-skill | New yield destination tool |
| K3 | **FCC-aware capability gate** | HyperMove + n-payment + xrpl-builder | PMW availability tracking |
| K4 | **Capability preflight gate** (cross-ecosystem) | HyperMove + n-payment + xrpl-builder | One `can_execute` gate: XRPL amendments + Flare FCC/FSA status |
| K5 | **RLUSD Mint-aware x402** | n-payment + payment-skill | Route institutional RLUSD flows |
| K6 | **XRPFi DeFi composition layer** | OpenX + HyperMove | Agents discover/interact with yield vaults |

## The combined recommendation

**Build the FSA v1.3 integration this week.** It's the single highest-ROI surface across both ecosystems:
- Live today (Jul 28 launch)
- 144M FXRP in DeFi, growing 75% since Feb
- 5 wallet surfaces reaching 24K+ smart accounts
- One-signature flow simplifies our n-payment integration
- Clearstar vault is a new yield surface no third-party SDK has integrated yet

FCC PMW is the medium-term play — approved but pending Songbird bootstrap. Monitor weekly. When PMW user instructions go live on Songbird, we integrate our XRPL bridge code with FCC PMW.

## Locked sentence

*"The Jul 29 cross-ecosystem synthesis is a thesis-defining session for Flare: FCC was Accepted on Songbird (Jul 12) and FSA v1.3 launched with one-signature XRPFi (Jul 28) — transforming the combined build posture from 'work around pending upgrades' to 'build the XRPL-settles/Flare-yields/FCC-PMW-cross-chain-executes stack today,' with FSA v1.3 as the single highest-ROI integration surface across both ecosystems."*
