# 01 Traction Metrics & Network Analysis Deep Dive

This document details the verified quantitative data, developer adoption metrics, and network integration narratives codified in the `overguild_page` upgrade PRDs.

---

## 1. Verified Telemetry & Adoption Metrics

### 1.1 `n-payment SDK` (`@phamnim/n-payment`)
- **Weekly npm Downloads**: **765+ downloads/week** (and growing).
- **Published Versions**: **36+ versions** released from initial `v0.6.0` through current production `v0.30.1`.
- **Chain Coverage**: **27 blockchains** supported via a single universal `fetchWithPayment(url)` interface:
  - EVM L1/L2s: Base, Arbitrum, Optimism, Flare, Celo, Somnia, Linea, Polygon, BSC, Rootstock.
  - Non-EVM / Alt-Chains: XRP Ledger, Bitcoin (GOAT L2), Stellar (SEP-31/38), Sui, Initia, Cosmos-SDK.
- **Protocol & Settlement Matrix**:
  - **14 Payment Protocols**: HTTP 402, EIP-3009 (`transferWithAuthorization`), Coinbase CDP Server Wallets, MPP, Open Wallet Standard (OWS), Wormhole NTT, LayerZero OFT.
  - **5 Stablecoin Rails**: RLUSD, USDC, USDT, MGUSD, iUSD.
- **T54 x402 Facilitator Client**: Production export of `XrplFacilitatorClient` adhering to Ripple-backed T54 wire formats.

### 1.2 `HyperMove MCP` (`hypermove-app`)
- **Active Developer Base**: **10+ active production builders in Vietnam** (anchored around OverGuild HCMC, sqrDAO, and Dev x cohort: Hoang Lam, Alvin Nguyen, Hulk).
- **Regional APAC Expansion**: Scaling builder activations across **4 key APAC tech hubs**: Singapore, Bali, Bangkok, and Tokyo.
- **WebMCP Standard**: Provides `.well-known/webmcp.json` specifications enabling any web3 dApp to register as an agent-callable tool.
- **Dream Cycle Autonomous Loop**: Groundbreaking multi-layer episodic memory and cognitive reflection engine settling paid extraction runs via on-chain RLUSD micro-transactions.

### 1.3 `OpenX` & `Kinetic`
- **OpenX**: Per-task confidential AI computation combining Arbitrum smart contracts, Fhenix Fully Homomorphic Encryption (FHE), and Phala TEE attestation.
- **Kinetic**: Live prediction card marquee dApp actively hosted and operated under `signal.overguild.com`.

---

## 2. Deep Network Use Cases

### 2.1 GOAT Network — Bitcoin L2 Agentic Infrastructure
- **Milestone**: Funded under the **GOAT Network 2nd AI Builder Grant**.
- **Use Case**: Agents utilizing `HyperMove` and `n-payment` to execute sub-cent Bitcoin micropayments and yield routing on Bitcoin L2 without requiring manual custodial signatures.
- **Artifacts**: `test-payment` reference implementation and testnet/mainnet verification.

### 2.2 XRP Ledger (XRPL) — Institutional Settlement & Key Delegation
- **Milestone**: Full integration with the RLUSD institutional stablecoin ecosystem ($2.0B+ market cap).
- **Use Case**:
  - **XLS-65 (Single-Asset Vaults)** & **XLS-66 (Native Lending Protocol)**: Automated agent treasury yield harvesting.
  - **XLS-75 (`PermissionDelegationV1_1`)**: Role-based delegated key management in `xrpld 3.3.0` allowing subagents to authorize payments while keeping master keys isolated.
  - **XLS-x402 Specification**: Canonical standard defining paid MCP envelopes on XRPL.

### 2.3 t54 Labs (t54.ai) — High-Throughput x402 Facilitator
- **Milestone**: Strategic partnership with Ripple-backed x402 Facilitator leader.
- **Use Case**: Facilitates instantaneous quote generation, cross-token swap routing, and verification for over **1,000,000+ agentic transactions** across 121+ verified merchants on the XRPL AI Hub.
- **Code Wiring**: `n-payment` exports native T54 envelope codecs in `src/xrpl/x402.ts`.
