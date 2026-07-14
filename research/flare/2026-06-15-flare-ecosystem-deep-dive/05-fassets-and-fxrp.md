# 05 — FAssets + FXRP State (June 15, 2026)

## FAssets — the protocol overview

FAssets is Flare's trust-minimized bridge for non-smart-contract assets:
- **FXRP** — 1:1 representation of XRP on Flare (live since Sept 2025)
- **FBTC** — 1:1 representation of BTC (in development)
- **FDOGE** — 1:1 representation of DOGE (in development)

**Architecture** (per dev.flare.network/fxrp/overview):
- **Trustless** — over-collateralized bridge infrastructure
- **Permissionless** — anyone can mint/redeem
- **EVM-compatible** — full DeFi composability on Flare
- **XRPL-anchored** — settlement always returns to XRPL native asset

## FAssets v1.3 — the direct-minting upgrade (Songbird live)

Per **flare.network/news/fassets-v13-is-live-direct-fxrp-minting-fits-the-rails-xrp-already-uses** (Apr 2026):

> *"With FAssets v1.3, users no longer need to pick or coordinate with an individual agent. They send an XRP transaction on XRPL, and the FAssets system routes the resulting FXRP based on a destination tag, a memo, or a Flare Smart Account."*

**Three minting paths**:
1. **Destination tag** — XRPL transaction with destination tag → routes to specific Flare account
2. **Memo** — XRPL transaction with memo → encodes Flare destination
3. **Flare Smart Account** — XRPL transaction to FSA address → automatic actions on Flare

**This is exactly what `n-payment/src/flare/direct-minting.ts` implements** — `encodeDirectMintingMemo32()` + `getDirectMintingPaymentAddress()` + `computeDirectMintingQuote()` + `computeRedemptionQuote()`.

## FXRP metrics (current state)

| Metric | Value |
|---|---|
| FXRP minted to date | **155M+** (May 2026) |
| XRP locked | 97M XRP |
| Staked on Firelight | $40M |
| Total XRP TVL | $200M |
| Total ecosystem TVL | $440M (largest XRPFi) |
| FXRP DeFi transactions | 3.4M+ |
| FXRP unique users | ~16.5K |
| Direct-minting fees (BIPS) | Variable per `getDirectMintingFeeBIPS()` |
| Lot size | Variable per `getLotSize()` |

## The FAssets Incentive Program (closes July 2026)

| | |
|---|---|
| **Allocated** | 2.2 billion FLR (~20% of total supply) |
| **Window** | July 2025 → July 2026 |
| **Eligible** | Cross-chain integrations supporting FXRP, FBTC, FDOGE adoption |
| **Distribution** | rFLR rewards to pools supporting FXRP supply, FXRP/USD₮0 pairs, future modular DeFi (CDP, yield markets) |
| **Status as of Jun 15, 2026** | **Final month — submission window closing** |

**Strategic implication**: this is the most critical funding window. n-payment's 84K LOC Flare integration is precisely what the program rewards. **Submission deadline is binding.**

## Distribution layer maturing

### D'CENT wallet integration

Per **flare.network/news/flare-and-dcent-bring-one-flow-institutional-yield-to-xrp-holders-worldwide** (May 2026):

> *"Flare Smart Accounts (FSA) now turn XRPL signatures from a wallet like D'CENT into FXRP minted on Flare and deposited into an institutional-grade vault, in one flow."*

D'CENT user base:
- 330,000+ hardware wallet users
- 720,000+ app users
- Markets: USA, Korea, UK, Canada, Japan
- Billions of XRP held across user base

**This is the institutional retail bridge.** XRP holders globally can earn yield via Flare without leaving their hardware wallet.

### Hex Trust institutional partnership

- Institutional custody for FXRP
- Used in modular DeFi stack (CDP, yield markets)

### Hyperliquid FXRP/USDC

- First XRP spot pair on Hyperliquid (Dec 2025)
- Powered by Flare's FXRP
- Additional stablecoin pairs expected to follow

## FXRP cross-chain expansion (LayerZero DVN exploration)

Per **kucoin.com/news/flash/flare-explores-layerzero-dvn** (Jun 12, 2026):

> *"Flare co-founder Hugo Philion has confirmed that the team is exploring a LayerZero Decentralized Verifier Network."*

**Status**: discussion phase. No launch date, no formal partnership announced.

**Cardano integration**: discussed in community proposal, but **Hugo Philion did NOT confirm**. Remains speculative.

**Strategic implication**: if LayerZero DVN ships, FXRP becomes natively bridgeable to all LayerZero chains. n-payment's Wormhole NTT integration (RLUSD on 6 chains) becomes a parallel pattern; both LayerZero + Wormhole get supported.

## FAssets dApp ecosystem (consumers of FXRP)

| dApp | TVL | FXRP role |
|---|---|---|
| SparkDEX | $27.3M | FXRP/USDT0, FXRP/USDC trading pairs |
| Kinetic (lending) | $49.4M | FXRP collateral + borrow markets (note: this Kinetic is unrelated to our prediction-card Kinetic) |
| Sceptre | – | sFLR liquid-staking (not FXRP-native but Flare-native) |
| Enosys | – | Concentrated liquidity pairs |
| XDFI | – | Compliant futures with FXRP |
| BlazeSwap | – | Volume pairs |

## What's coming

| Date | Event |
|---|---|
| Q2-Q3 2026 | FBTC mainnet (planned) |
| Q3 2026 | Confidential Compute mainnet |
| Q3 2026 | FXRP cross-chain via LayerZero DVN (if approved) |
| Jul 2026 | FAssets Incentive Program closes |
| TBD | FDOGE mainnet |

## Our v0.22.1 → v0.27 path

| Version | What ships | Sprint window |
|---|---|---|
| v0.22.1 (current) | Bridge mint + redeem; gasless; x402; direct-minting memo encoding | Already shipped |
| v0.23-v0.26 | Other rails (iUSD, Stellar, Celo, MPT) | In progress |
| **v0.27** | **FCC adapter + LayerZero DVN extension + FXRP-as-x402-asset** | **Sep 1-7, 2026** |

v0.27 is the locked Flare upgrade window — designed to ship the week FCC mainnet activates.

## The locked sentence

> *"FAssets gave XRP an EVM-compatible representation. 155M+ FXRP minted, $200M XRP TVL. The FAssets Incentive Program (2.2B FLR) closes July 2026 — final month. Flare Smart Accounts make XRPL → Flare a one-signature flow. n-payment's 8-file ~84K LOC Flare integration in production today is the only third-party agentic SDK shipping this depth on Flare. v0.27 (Sep 2026) ships FCC + LayerZero DVN + FXRP-as-x402-asset, completing our institutional-grade XRPFi agentic stack."*
