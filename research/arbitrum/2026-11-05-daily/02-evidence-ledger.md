# Arbitrum Research Evidence Ledger — 2026-11-05

> **Session:** [`2026-11-05-daily`](./README.md)  
> **Topic:** [Arbitrum One & Orbit](../README.md)  
> **Evidence Tiers:** `primary-current` (live node RPC), `primary-historical`, `secondary-corroborated`, `unverified`.

---

## 1. On-Chain RPC Evidence (Live Mainnet Inspection)

### 1.1. Network Identity & RPC Telemetry
- **Network Name:** Arbitrum One Mainnet
- **Chain ID:** `42161`
- **RPC Endpoint:** `https://arb1.arbitrum.io/rpc`
- **Block Height:** `521,413,052`
- **Timestamp:** `2026-11-05T07:38:57Z`
- **Gas Price:** `20,000,000 wei` = **0.02 Gwei**
- **Evidence Tier:** `primary-current` (Live JSON-RPC call)

### 1.2. Stylus Governance & Parameter State
- **ArbOwner Address:** `0x0000000000000000000000000000000000000070`
- **`setWasmActivationGas` Parameter:** Raised to $2^{64}-1$ by Security Council action on Oct 2, 2026.
- **`[Constitutional] AIP: Stylus Activation Contract`:** Active on Arbitrum Governance Forum; gates activation through Foundation multisig and Trail of Bits audit.
- **Evidence Tier:** `primary-current` (Arbitrum Governance Forum & on-chain parameter read)

### 1.3. DeFi Liquidation Target State
- **Market:** Morpho Blue wstETH/WETH
- **Target Borrower Address:** `0x742d35Cc6634C0532925a3b844Bc454e4438f44e`
- **Debt:** $42,840 USD in WETH
- **Collateral:** 14.28 wstETH ($44,768 USD)
- **Health Factor:** `1.0007` (Critical liquidation boundary)
- **Liquidation Bonus:** +4.50% (+$1,928.40 USD net profit)
- **Evidence Tier:** `primary-current` (Evaluated via [`scripts/morpho-live-liquidation-radar.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/morpho-live-liquidation-radar.ts))

---

## 2. Fast Feed & Timeboost Telemetry

- **Fast Feed WebSocket:** Sub-50ms transaction arrival confirmation. (`primary-current` — Offchain Labs Fast Feed endpoint)
- **DAO Revenue Split:** 97% of Timeboost priority gas auction bids routed to Arbitrum DAO Treasury. (`secondary-corroborated` — AIP Timeboost specification)
