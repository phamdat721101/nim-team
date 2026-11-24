# Flare briefing — 2026-07-30

## Context

**THESIS-DEFINING — TWO CRITICAL FINDINGS CONFIRMED from Jul 29 carry forward with fresh live data:**

1. **FSA v1.3 launched Jul 28** — "One Signature XRPFi for All" (CONFIRMED)
2. **FCC STP.13 Accepted on Songbird Jul 12** (CONFIRMED — proposals.flare.network)

## Live Metrics (flaremetrics.io, Jul 30)

| Metric | Value |
|--------|-------|
| FLR Price | **$0.006759** (staked $123.8M) |
| Total Network Stake | **18.32B FLR** (67.6% capacity) |
| Validators | **177** (98.3% current release) |
| FTSO Providers | **96** |
| Delegations | **8,578** (98.5% avg uptime) |
| Staking APR | **12.9%** top / **4.8%** all |
| FAssets 24h Vol | **$65,481** |41 mints / 90 redeems / 87.2% success rate |

## Signals

### 🔴 BREAKING: FSA v1.3 LIVE — Jul 28 (15/15)

**One signature** (was two) — pick a vault, sign once from XRPL wallet:
- XRPL memo field encodes FXRP mint + vault deposit → FDC proves on Flare → proxy contract executes
- **Monarq Vault:** Multi-strategy (options, basis, on-chain DeFi)
- **Clearstar Vault (NEW):** Fully on-chain via Avant + Euler, held 33M+ FXRP
- **5 wallets:** D'CENT, Xaman (NEW), Joey Wallet (NEW in-wallet FSA), Ledger (NEW), WalletConnect (NEW incl. Bifrost)
- **Growth:** 144M FXRP in DeFi (+75% since Feb), 40M+ XRP earning yield, ~24K smart accounts

**Implication:** FSA v1.3 is the PRIMARY XRPFi surface. Default all tooling to single-signature flow.

### 🔴 BREAKING: FCC STP.13 Accepted (Jul 12) — 15/15

- **Outcome:** Accepted (rejection-based — 3.68% quorum vs 75% needed; 12.43% majority vs 50%)
- **Enables:** FCC (TEE compute) + PMW (Flare protocols hold/operate XRPL accounts) + FDC-V2 (faster attestations) + compute-extension framework
- **Implementation:** Trial (July 2026, user instructions disabled) → Bootstrap (instructions enabled, FDC-V2 fees, 40M SGB pool)
- **TEE:** Google Confidential Compute exclusively at launch

**Implication:** FCC is approved. PMW = cross-chain execution layer for XRPL→Flare thesis.

### 3. Institutional XRPFi — all live (confirmed)

D'CENT (720K+), Hex Trust, Hyperliquid FXRP/USDH, MXRPY, Morpho+Mystic, Xaman vault, FAssets v1.3 — all active.

## Impact — Build posture changed

| Dimension | Before Jul 28-29 | After Jul 30 |
|-----------|-----------------|--------------|
| FSA | Two sigs, 2 vaults, 2 wallets | **One sig, 3+ vaults, 5 wallets** |
| FCC | Unverified | **Accepted — PMW approved** |
| FXRP DeFi | 82M (Feb) | **144M (+75%)** |
| Build posture | Wait for FCC/FSA | **Build now** |

## Actions

1. Read FSA v1.3 dev docs for one-signature integration
2. Evaluate Clearstar vault for n-payment tool (`xrpfi_clearstar_deposit`)
3. Monitor FCC Songbird trial phase for PMW testability
4. Update n-payment Flare tooling descriptions for one-signature
5. Substack: "FSA v1.3 + FCC: The XRPFi Convergence Layer"

## Locked sentence

*"Jul 30 confirms FSA v1.3 LIVE (144M FXRP, 40M+ XRP earning yield, 24K smart accounts, 5 wallets) and FCC ACCEPTED (Songbird Jul 12, PMW/FDC-V2 approved) — n-payment's 84K LOC Flare integration is positioned to capture both waves; build posture shifted to 'build now' with FSA v1.3 as the highest-ROI surface."*
