# Flare briefing — 2026-07-29

## Context

**BREAKING — TWO CRITICAL CORRECTIONS to prior research:**

1. **STP.13 (FCC on Songbird) was ACCEPTED on Jul 12, 2026** — the prior Jul 28 research incorrectly reported the FCC outcome as "still unverified." The proposal page confirms: Document Status: Final, Voting Outcome: Accepted on 12-Jul-2026.

2. **Flare Smart Accounts v1.3 launched Jul 28 — "One Signature XRPFi for All"** — published SAME DAY as prior research but not captured.

These two corrections fundamentally change the Flare build thesis.

## Signals

### 🔴 BREAKING: Flare Smart Accounts v1.3 — "One Signature XRPFi for All" (15/15 CONFIRMED)

Flare launched FSA v1.3 on Jul 28 — the most important Flare product upgrade since FAssets went live.

**What changed:**
- **One signature** (was two) — pick a vault, sign once from XRPL wallet, FSA handles FXRP minting + vault deposit
- **Two yield vaults:** Monarq XRP Yield Vault + **Clearstar Flare XRP Yield Vault (NEW)** (fully on-chain, held 33M+ FXRP)
- **Five wallet connections:** D'CENT, Xaman (NEW), Joey Wallet (NEW) (in-wallet FSA dApp), Ledger (NEW), WalletConnect (NEW)
- **Growth:** 144M FXRP in DeFi (+75% since Feb), 40M+ XRP earning yield, ~24K smart accounts

**Interpretation:** The Flare thesis is now product. XRP holders earn yield from XRPL wallet with one signature. No EVM wallet, no gas token, no bridging.


### 🔴 BREAKING: FCC was ACCEPTED on Songbird (15/15 CONFIRMED)

STP.13 vote result: **Accepted on 12-Jul-2026**. Rejection conditions not met (3.68% quorum vs 75% needed, 12.43% majority vs 50%).

**What FCC enables:**
- **Protocol Managed Wallets (PMW)** — Flare protocols hold/operate XRPL accounts
- **Flare Data Connector v2** — faster attestations
- **Compute-extension framework** — confidential compute via TEEs
- **Implementation:** Trial → Bootstrap phases, targeted July 2026

**Interpretation:** FCC on Songbird is APPROVED. PMW enables XRPL→Flare execution contracts. The confidential compute thesis is now buildable.

### 3-6. Institutional XRPFi + DeFi products (carried forward, all verified)

D'CENT, Hex Trust, Hyperliquid, MXRPY, Morpho+Mystic, Xaman vault, FAssets v1.3, FLR value-accrual — all live and confirmed.

## Impact — Product thesis rewrite

| Dimension | Before Jul 28-29 | After Jul 28-29 |
|---|---|---|
| FSA | Two signatures, 2 vaults, 2 wallets | One signature, 3+ vaults, 5 wallets |
| FCC | "Outcome still unverified" | **Accepted Jul 12, implementation targeted July 2026** |
| Yield assets | 82M FXRP in DeFi (Feb) | **144M FXRP (+75%), 40M+ XRP earning yield** |
| Wallet reach | D'CENT only | Xaman, Joey Wallet, Ledger, WalletConnect |
| Build posture | Wait for FCC/FSA v1.3 | **Build now — surfaces are live** |

### n-payment Flare tools impact

Our 8 files / ~84K LOC Flare integration is positioned ahead of this wave:
- **FSA v1.3 one-signature** — compose gasless + x402 adapters with single-signature flow
- **Clearstar vault** — add `xrpfi_clearstar_deposit` tool support
- **Joey Wallet** — detection and integration surface
- **FCC PMW** — target our bridge code for PMW integration when Songbird bootstrap begins

## Actions

1. Read FSA v1.3 dev docs for one-signature flow integration
2. Monitor FCC Songbird bootstrap phase for PMW testability
3. Evaluate Clearstar vault for n-payment tool addition
4. Check Joey Wallet for BD-team integration
5. Update Substack draft to include FSA v1.3 one-signature thesis

## Locked sentence

*"The Jul 29 Flare sweep corrects two critical prior assumptions — FCC was Accepted on Songbird (Jul 12) and FSA v1.3 launched with one-signature XRPFi (Jul 28) — transforming the Flare build thesis from 'wait for upgrades' to 'build now: FSA v1.3 gives 144M FXRP + 5 wallet surfaces + 3 yield vaults with one XRPL signature, FCC on Songbird unlocks PMW cross-chain execution, and n-payment's 84K LOC Flare integration is positioned to capture both waves."*
