# Evidence Ledger and Cross-Network Technical Specifications

This document catalogs verified on-chain contract addresses, program IDs, official API endpoints, mathematical fee specifications, and primary legal source citations across all alternative prediction market venues.

---

## 1. Verified Smart Contract Addresses & Program IDs

### 1.1 Base Layer 2 (Chain ID `8453` / `0x2105`)

| Contract Name | Address / Identifier | Function / Role |
|---|---|---|
| **Limitless Core Router** | [`0x8b394145EeeEaBE9d3755490Ec8FecF274c10A2B`](https://basescan.org/address/0x8b394145EeeEaBE9d3755490Ec8FecF274c10A2B) | Primary trade router and market factory on Base L2 |
| **Native USDC (Circle)** | [`0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`](https://basescan.org/address/0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913) | Standard settlement collateral for Limitless |

### 1.2 Arbitrum One (Chain ID `42161` / `0xa4b1`)

| Contract Name | Address / Identifier | Function / Role |
|---|---|---|
| **Azuro Pooled Core (`Core.sol`)** | [`0x4f39c43d88A232a9B3f2c5e5330325d7b57F3229`](https://arbiscan.io/address/0x4f39c43d88A232a9B3f2c5e5330325d7b57F3229) | Primary liquidity reserve and bet underwriting engine |
| **Azuro LP Vault (`LP.sol`)** | [`0x7ca6143924Bf516E4c25B6F1C25089f257176E36`](https://arbiscan.io/address/0x7ca6143924Bf516E4c25B6F1C25089f257176E36) | ERC-4626 stablecoin liquidity vault issuing `AzuroLP` |
| **Native USDC (Circle)** | [`0xaf88d065e77c8cC2239327C5EDb3A432268e5831`](https://arbiscan.io/address/0xaf88d065e77c8cC2239327C5EDb3A432268e5831) | Primary collateral backing Azuro pools on Arbitrum |

### 1.3 Solana SVM (Mainnet-Beta)

| Program / Service | Solana Program ID | Function / Role |
|---|---|---|
| **Drift Protocol v2 Program** | `dRiftyHA39MWEi3m9aunc5MzRF1JYuBsbn6VPcn33UH` | Core margin, perpetuals, and BET prediction program |
| **Pyth Network Oracle Program** | `FsJ3A3u2vn5cTVofAjvy6y5kwABJAqYWpe4975bi2epH` | Sub-second price feeds and confidence intervals |

---

## 2. Official Network & API Endpoints

### 2.1 Kalshi Endpoints
- **REST Base URL:** `https://api.elections.kalshi.com/trade-api/v2`
- **WebSocket Feed:** `wss://api.elections.kalshi.com/trade-api/v2/ws`
- **Market Search:** `GET /markets`
- **Order Placement:** `POST /portfolio/orders`
- **Fee Information:** `GET /portfolio/fee_tiers`

### 2.2 Limitless Exchange Endpoints
- **REST Base URL:** `https://api.limitless.exchange`
- **Market Discovery:** `https://api.limitless.exchange/markets`
- **WebSocket Feed:** `wss://api.limitless.exchange/ws`
- **SDK & CLI:** `npm i -g limitless-cli` / Python `@limitless/sdk`

### 2.3 Drift BET Endpoints
- **DLOB REST API:** `https://dlob.drift.trade`
- **WebSocket Orderbook:** `wss://dlob.drift.trade/ws`
- **Drift Python/TS SDK:** `@drift-labs/sdk`

### 2.4 Azuro Subgraphs
- **Arbitrum One API Subgraph:** `https://thegraph.azuro.org/subgraphs/name/azuro-protocol/azuro-api-arbitrum-one-v3`
- **Base Subgraph:** `https://thegraph.azuro.org/subgraphs/name/azuro-protocol/azuro-api-base-v3`

---

## 3. Mathematical Fee Specifications

### 3.1 Kalshi Parabolic Fee Formula
$$\text{Fee}_{\text{taker}} = \left\lceil M \times 0.07 \times C \times P(1 - P) \right\rceil$$
$$\text{Fee}_{\text{maker}} = \left\lceil M \times 0.0175 \times C \times P(1 - P) \right\rceil$$
Where:
- $P \in (0.00, 1.00)$ is the contract price.
- $C$ is the number of contracts.
- $M = 1$ is the contract multiplier.

### 3.2 PredictIt Fee Formula
$$\text{Fee}_{\text{profit}} = 0.10 \times \max(0, \text{Gross Settlement} - \text{Cost Basis})$$
$$\text{Fee}_{\text{withdrawal}} = 0.05 \times \text{Withdrawal Amount}$$

### 3.3 Cross-Venue Arbitrage Net Spread
$$\text{Net Spread} = 1.00 - \left( P_A(\text{YES}) + P_B(\text{NO}) + \text{Fee}_A + \text{Fee}_B \right)$$

---

## 4. Evidence Citations and Primary References

1. **CFTC Regulatory Filings:**
   - *KalshiEX LLC v. Commodity Futures Trading Commission*, No. 23-cv-3283 (D.D.C. Sept. 12, 2024; D.C. Cir. Oct. 2, 2024).
   - Commodity Exchange Act (CEA) Section 5c(c)(5)(C), 7 U.S.C. § 7a-2(c)(5)(C).
2. **Limitless Technical Documentation:**
   - Limitless Protocol Specification v2 on Base L2 (`https://docs.limitless.exchange`).
   - Base L2 Sequencer Blob Gas Telemetry.
3. **Drift Protocol Technical Whitepaper v2:**
   - Dynamic AMM and Hybrid Decentralized Limit Order Book Architecture on Solana (`https://docs.drift.trade`).
   - Pyth Network Confidence Interval Specification for Cross-Margin Health Checks.
4. **Azuro Protocol Core Architecture:**
   - Azuro Peer-to-Pool Protocol Design (`https://gem.azuro.org/concepts/overview`).
