# 05 -- Corn: Arbitrum Orbit Bitcoin-Gas Rollup & Dual-Secured BTCfi Architecture

> **Session:** [`2026-11-06-frontier-defi-wave-3-lvr-amms-btc-l2-move-evm`](./README.md)  
> **Topic:** [All DeFi Protocol](../README.md)  
> **Classification:** Bitcoin-Gas Layer 2s, Arbitrum Orbit Rollups & Dual Cryptoeconomic Security

---

## 1. Architectural Overview & The Bitcoin Gas Innovation

Historically, all Ethereum Layer-2 rollups (Arbitrum, Optimism, Base) require users and autonomous agents to pay gas fees in native **ETH**. For Bitcoin-native holders and institutions, this created an annoying operational friction: they had to purchase, bridge, and hold ETH balances solely to interact with DeFi smart contracts.

**Corn** breaks this pattern by deploying an **Ethereum Layer-2 rollup built on the Arbitrum Orbit / Nitro stack that uses tokenized Bitcoin as its native gas token**:
- **Native Gas Token (`BTCN`):** Network execution fees are denominated and paid directly in **BTCN**—a 1:1 Bitcoin-backed token backed by multi-custodian reserves (WBTC, cbBTC).
- **Dual Cryptoeconomic Security Model:** State transitions are secured by both **Ethereum L1 rollup dispute infrastructure** and **Babylon native Bitcoin staking**.
- **Yield Ecosystem (`popCORN`):** A veToken-inspired voting escrow architecture that directs network gas revenues and liquidity incentives across decentralized exchanges (Camelot) and lending protocols.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                              CORN NETWORK DUAL-SECURITY FLOW                           │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ 1. Native Bitcoin Gas Fee Payment:                                                     │
│    - User / Agent submits transaction with `gasPrice` paid in `BTCN`                   │
│    - Nitro Sequencer accepts BTCN directly, eliminating the need to hold ETH           │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ 2. Dual Cryptoeconomic Security Layer:                                                 │
│    - Ethereum L1: Rollup contracts post fraud-proof assertion trees (Nitro stack)      │
│    - Babylon Bitcoin L1: Babylon stakers commit PoS finality signatures on Bitcoin     │
│    - Reversing a Corn block requires corrupting BOTH Ethereum L1 AND Bitcoin L1 stakers │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ 3. popCORN Governance Alignment:                                                       │
│    - Locking BTCN/CORN grants popCORN voting power                                     │
│    - Directs network emissions to core liquidity pools on Camelot DEX                  │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Invariant Rules & Fee Conversion Mechanics

1. **Native Fee Token Conversion Invariant:** Because Ethereum L1 posts data blobs (`EIP-4844`) denominated in L1 ETH, the Corn sequencer continuously executes programmatic conversion between collected BTCN gas fees and L1 blob ETH fees. The sequencer maintains an on-chain reserve buffer to insulate users from sudden ETH/BTC volatility.
2. **Custodial Reserve Transparency Invariant:** BTCN represents a diversified basket of Bitcoin assets. Agents holding BTCN must verify that underlying reserves (cbBTC, WBTC) maintain 100% solvency ratios through real-time Chainlink Proof of Reserve (PoR) feeds before locking capital into multi-month farming vaults.

---

## 3. Autonomous Agent Integration Blueprint

### Touchpoint 1: Bitcoin-Only Agent Wallets in [`n-payment SDK`](file:///Users/phamdat/biz-team/bd-team/n-payment/README.md)
The `n-payment` SDK can instantiate **Pure-Bitcoin Autonomous Agents**:
- The agent’s master wallet holds only Bitcoin assets.
- Transacts on Corn natively using BTCN for gas, interacting with smart contracts, lending vaults, and AMMs without ever buying or managing an ETH balance.

### Touchpoint 2: Orbit Liquidity Routing in [`flashloan-agent`](file:///Users/phamdat/biz-team/bd-team/openx-flashloan/README.md)
Enables cross-chain arbitrage between Arbitrum One (ETH gas) and Corn (BTCN gas):
- Detects pricing dislocations between Camelot Arbitrum and Camelot Corn.
- Settles atomic arbitrage via cross-rollup messaging bridges with near-zero bridge slippage.
