# 08 -- Evidence Ledger, Architectural Taxonomies & Comparative Matrix (Wave 2)

> **Session:** [`2026-11-06-emerging-defi-wave-2-bitcoin-fixed-rate-parallel-evm`](./README.md)  
> **Topic:** [All DeFi Protocol](../README.md)  
> **Standard:** Multi-Protocol Empirical Verification & Architectural Taxonomies

---

## 1. Verified Evidence Ledger (Wave 2)

| # | Protocol / System | Architectural Class | Verified Milestone / Metric | Primary Source Reference | Verification Status |
|---|---|---|---|---|---|
| 1 | **Morpho Midnight** | Fixed-Rate Order Book | Deployed on Base (`cbBTC/USDC`) & Ethereum; Morpho USDC >**$4.1B** | Morpho Protocol Docs & Base Explorer | Live Mainnet Deployment |
| 2 | **Babylon Chain** | Native Bitcoin Staking | **40,000+ BTC staked** ($2.8B+); Aave v4 native collateral proposal | Babylon Labs Explorer & Aave Governance Forum | Active Bitcoin UTXO Staking |
| 3 | **Ethena UStb** | BlackRock BUIDL RWA | Live margin asset on Bybit/Bitget; 100% BlackRock BUIDL backing | Ethena Protocol Disclosures & Securitize Docs | Operational Shock Absorber |
| 4 | **Monad** | Parallel EVM Layer 1 | **10,000 TPS, 1s finality**; Core v0.16.5; ~$1B TVL; Pump.fun support | Monad Core Dev Repo & Technical Documentation | Live Testnet / Mainnet Rollout |
| 5 | **Meteora DLMM Pro** | Dynamic AMM & Launch Engine | DLMM Pro launched Oct 2026; decaying volatility fees; $MET surge | Meteora Protocol Docs & Solana Program ID | Active Solana Mainnet AMM |
| 6 | **Curvance** | Yield-Bearing Asset Money Market | **$130M+ TVL**; multi-chain deployments; RedStone multi-path oracles | Curvance Protocol Analytics & Contracts | Live Multi-Chain Deployment |
| 7 | **Silo Finance v3** | Modular Isolated Silos | Dual-liquidation engine for tokenized RWAs; Arbitrum/Sonic/Optimism | Silo Finance Governance & Codebases | Operational Silos |
| 8 | **Initia** | Interwoven Multi-VM Stack | MoveVM Day-0 patch live without chain rollback; $2.7M isolated | Initia Network Status & Audit Reports | Production Multi-Rollup Stack |

---

## 2. Cross-Architecture Comparative Matrix

```
┌────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                              WAVE 2 DEFI ARCHITECTURAL TAXONOMY                                        │
├───────────────────┬──────────────────────────┬──────────────────────────┬──────────────────────────────┤
│ Protocol Family   │ Collateral Paradigm      │ Execution Substrate      │ Primary Liquidation / Risk   │
├───────────────────┼──────────────────────────┼──────────────────────────┼──────────────────────────────┤
│ Morpho Midnight   │ Bilateral Escrowed Notes │ Base / EVM L2            │ Fixed-Term Maturity Default  │
│ Babylon Chain     │ Native Bitcoin UTXO Lock │ Bitcoin L1 (OP_CSV)      │ EOTS Schnorr Double-Sign Burn│
│ Ethena UStb       │ BlackRock BUIDL T-Bills  │ EVM ERC-20 / Securitize  │ Regulated Bankruptcy Custody │
│ Monad (Kuru)      │ Unified Parallel State   │ MonadBFT Parallel EVM    │ Asynchronous Precompile CLOB │
│ Meteora DLMM Pro  │ Discrete Bin Liquidity   │ Solana Sealevel (SVM)    │ Volatility-Decaying Bin Shift│
│ Curvance          │ LSTs, LRTs & DEX LP      │ Cross-Chain Modular EVM  │ RedStone Multi-Oracle Auction│
│ Silo Finance v3   │ Isolated 2-Asset Silos   │ EVM (Sonic / Arbitrum)   │ Dutch Auction + RWA Delay    │
│ Initia            │ MoveVM / Wasm / EVM      │ Interwoven Rollup Stack  │ Script-Cache Bytecode Guard  │
└───────────────────┴──────────────────────────┴──────────────────────────┴──────────────────────────────┘
```

---

## 3. Security Retrospectives & Resilience Invariants

1. **MoveVM Script-Cache Isolation (Initia Case):** The Day-0 vulnerability on Initia demonstrated that script caches in alternative VMs can allow balance fabrication if bytecode verification fails to account for cached state reentrancy. Future agentic payment skills using Move must mandate full instruction-level bytecode audits before trusting cached contract states.
2. **Oracle Multi-Pathing (Silo v2 vs v3):** The $350k oracle exploit on Silo v2 demonstrated that relying on a single spot pool price feed allows flashloan manipulation. Silo v3's dual liquidation and Curvance's RedStone multi-path fallback eliminate single-block price manipulation.
3. **Private Key Enclave Isolation (Resolv USR Case):** The $80M unbacked mint on Resolv caused by a compromised AWS KMS key emphasizes our **Prepare-Don't-Sign** rule: agent keys must reside in hardware enclaves or MPC vaults with strictly bounded daily spending allowances.
