# 07 -- Evidence Ledger, Architectural Taxonomies & Comparative Matrix

> **Session:** [`2026-11-06-frontier-defi-architectures-and-emerging-protocols`](./README.md)  
> **Topic:** [All DeFi Protocol](../README.md)  
> **Standard:** Empirical Verification & Architectural Classification

---

## 1. Verified Evidence Ledger

| # | Protocol | Architectural Class | Verified Milestone / Metric | Primary Source Reference | Verification Status |
|---|---|---|---|---|---|
| 1 | **Euler v2** | Modular Vault Connector | 256 sub-accounts per address; EVC + EVK framework | Euler v2 Whitepaper & GitHub (`euler-xyz/euler-vault-kit`) | Verified in production codebases |
| 2 | **Hyperliquid** | Custom Finance L1 | ~0.2s finality; HyperCore CLOB + HyperEVM precompiles | Hyperliquid Documentation & L1 Explorer | Live mainnet with tens of thousands orders/sec |
| 3 | **Kamino Lend v2** | Two-Tier Modular Money Market | Appreciating share-price NAV Earn Vaults (`kvUSDC`) | Kamino Finance Docs & Solana Program ID | Active Solana mainnet execution |
| 4 | **Royco Dawn** | Algorithmic Risk Tranching | Senior buffer vs Junior first-loss (`Y100` dynamic ramp) | Royco Protocol Docs & Whitepaper | Operational RAMP contracts |
| 5 | **Symbiotic** | Universal Restaking | Multi-asset ERC-20 collateral + Delegator Stop-Loss Hooks | Symbiotic Core Contracts (`symbioticfi/core`) | Mainnet deployments across major LSTs |
| 6 | **Berachain** | Proof of Liquidity (PoL) | Tri-token model (BERA, BGT, HONEY); Boyco $2B+ commitments | Berachain Docs & BeaconKit Repo | Live testnet / mainnet rollout |
| 7 | **Usual Money** | Decentralized Sovereign RWA | USD0 (1:1 RWA) + USD0++ (100% Treasury yield distribution) | Usual Protocol Docs & Smart Contracts | Live on Ethereum Mainnet |
| 8 | **Sui Move** | Linear Type-Safe Flashloans | Hot Potato receipt pattern in PTBs (0 re-entrancy) | Sui Move Framework Docs & DeepBook v3 Repo | Native Move VM bytecode verified |

---

## 2. Architectural Comparison: Execution, Collateral & Risk Profiles

```
┌────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                              FRONTIER DEFI ARCHITECTURAL TAXONOMY                                      │
├───────────────────┬──────────────────────────┬──────────────────────────┬──────────────────────────────┤
│ Protocol Family   │ Collateral Scope         │ Execution Substrate      │ Re-entrancy / Solvency Guard │
├───────────────────┼──────────────────────────┼──────────────────────────┼──────────────────────────────┤
│ Euler v2 (EVC)    │ Cross-Vault Linked (EVK) │ EVM (Multicall Batches)  │ EVC Controller Locks (Static)│
│ Hyperliquid L1    │ Unified Cross-Margin     │ HyperBFT + HyperCore     │ Protocol-Level CLOB Clearing │
│ Kamino Lend v2    │ Curated Isolated Pools   │ Solana Sealevel (SVM)    │ Atomic Program Invariants    │
│ Royco Dawn (RAMP) │ Tranche-Separated (RWA)  │ EVM Structured Pools     │ Observation Period Buffering │
│ Symbiotic         │ Arbitrary ERC-20 Restake │ EVM + Delegator Hooks    │ Slashing Circuit Breakers    │
│ Berachain (PoL)   │ Tri-Token Reward Vaults  │ BeaconKit (CometBFT)     │ Consensus-Aligned Liquidity  │
│ Usual Money       │ Tokenized US T-Bills     │ EVM ERC-20 + Bond Pools  │ Regulated Bankruptcy Custody │
│ Sui Move (PTB)    │ Object-Centric Move      │ Move VM Linear Bytecode  │ Hot Potato Type Verification │
└───────────────────┴──────────────────────────┴──────────────────────────┴──────────────────────────────┘
```

---

## 3. Risk Disentanglement & Security Observations

1. **Euler v2 EVC vs Traditional Mutexes:** Traditional lending markets guard against re-entrancy by setting a transient storage slot (`reentrancyLock = 1`). Euler's EVC formalizes this as an external controller interface: an account cannot exit or modify balances if any designated controller vault flags an unresolved debt status. This prevents cross-vault collateral double-dipping while preserving composable multicalls.
2. **Move Hot Potato vs Solidity Flashloan Interfaces:** In Solidity (ERC-3156), flashloans require dynamic callback resolution (`receiver.onFlashLoan(...)`), leaving the lender vulnerable if the receiver delegates calls to untrusted code. In Sui Move, the `FlashReceipt` struct exists entirely in register memory without storage capabilities. If the caller fails to pass it into `flash_repay`, execution aborts before any state is written to the ledger.
3. **HyperEVM Read Precompiles vs Oracle Networks:** Oracles introduce latency (1–60 seconds) and economic rent ($0.05–$2 per update). By querying HyperCore matching engine state directly in EVM precompiles, Hyperliquid collapses oracle latency to exactly zero, eliminating sandwich attacks against oracle update transactions.
