# 08 -- Evidence Ledger, Architectural Taxonomies & Comparative Matrix (Wave 3)

> **Session:** [`2026-11-06-frontier-defi-wave-3-lvr-amms-btc-l2-move-evm`](./README.md)  
> **Topic:** [All DeFi Protocol](../README.md)  
> **Standard:** Multi-Protocol Empirical Verification & Architectural Taxonomies

---

## 1. Verified Evidence Ledger (Wave 3)

| # | Protocol / System | Architectural Class | Verified Milestone / Metric | Primary Source Reference | Verification Status |
|---|---|---|---|---|---|
| 1 | **CoW AMM** | Function-Maximizing AMM (FM-AMM) | Eliminates 5%–7% annualized LVR drag; live Balancer pool integration | CoW Protocol Research & Balancer Contracts | Verified Mainnet Contracts |
| 2 | **Ekubo Protocol** | Singleton Hyper-Efficient AMM | Deployed on Arbitrum One & Starknet; >60% gas reduction vs Uniswap v3 | Ekubo Protocol Docs & Arbitrum Explorer | Active Multi-Chain Deployment |
| 3 | **Movement Labs (M2)** | Move-EVM Layer-2 Rollup | Parallel Block-STM execution; Fractal Move interpreter; native linear assets | Movement Labs Technical Whitepaper & Devnet | Production Rollup Architecture |
| 4 | **Avantis** | Synthetic Multi-Asset Perps | V2 live on Base; 30% revenue buyback & burn; Crypto, FX (EUR/USD, JPY/USD), Commodities | Avantis Protocol Docs & Base Explorer | Live Base Deployment |
| 5 | **Corn** | Bitcoin-Gas Orbit L2 Rollup | Hybrid Bitcoin gas token (**BTCN**); dual security via Babylon + Ethereum L1 | Corn Documentation & Arbitrum Orbit Registry | Operational Orbit Rollup |
| 6 | **Karak Network** | Universal Restaking Layer | Karak V2 live on Arbitrum, Base, Optimism, Ethereum; supports USDC, cbBTC, LSTs | Karak Documentation & Restaking Smart Contracts | Live Multi-Asset Restaking |
| 7 | **Mitosis** | Modular Liquidity Matrix | **>$200M cumulative deposits** across multi-chain vaults; programmable `miAssets` | Mitosis Protocol Analytics & Contracts | Active Cross-Chain Ecosystem |

---

## 2. Cross-Architecture Comparative Matrix

```
┌────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                              WAVE 3 DEFI ARCHITECTURAL TAXONOMY                                        │
├───────────────────┬──────────────────────────┬──────────────────────────┬──────────────────────────────┤
│ Protocol Family   │ Collateral / Asset Base  │ Execution & State Model  │ Primary MEV / Security Focus │
├───────────────────┼──────────────────────────┼──────────────────────────┼──────────────────────────────┤
│ CoW AMM           │ Standard ERC-20 Tokens   │ Batch Auction Clearing   │ Eliminates LVR by settling   │
│                   │ (USDC, WETH, WBTC)       │ on uniform prices        │ at uniform discrete prices   │
├───────────────────┼──────────────────────────┼──────────────────────────┼──────────────────────────────┤
│ Ekubo Protocol    │ Multi-token pool registry│ Singleton storage packing│ Minimized gas via internal   │
│                   │ in single core contract  │ & transient delta-state  │ accounting & custom hooks    │
├───────────────────┼──────────────────────────┼──────────────────────────┼──────────────────────────────┤
│ Movement Labs M2  │ Move Linear Resources &  │ Parallel Block-STM       │ Formal verification prevents │
│                   │ EVM ERC-20 Bridged State │ MoveVM + Fractal on L2   │ re-entrancy & double-spends  │
├───────────────────┼──────────────────────────┼──────────────────────────┼──────────────────────────────┤
│ Avantis           │ Isolated USDC Liquidity  │ Synthetic Peer-to-Pool   │ Dynamic skew spreads and     │
│                   │ Vault (Loss/Profit pool) │ on Base (sub-cent gas)   │ multi-oracle validation      │
├───────────────────┼──────────────────────────┼──────────────────────────┼──────────────────────────────┤
│ Corn Orbit Rollup │ BTCN (1:1 Bitcoin gas)   │ Arbitrum Nitro Orbit L2  │ Dual security anchoring to   │
│                   │ + Babylon UTXO Staking   │ with Ethereum L1 DA      │ Babylon BTC & Ethereum L1    │
├───────────────────┼──────────────────────────┼──────────────────────────┼──────────────────────────────┤
│ Karak Network     │ Universal: Stablecoins,  │ Distributed Secure       │ Cross-asset slashing rules   │
│                   │ cbBTC, ETH LSTs/LRTs     │ Services (DSS) Contracts │ with sovereign risk gates    │
├───────────────────┼──────────────────────────┼──────────────────────────┼──────────────────────────────┤
│ Mitosis           │ Multi-rollup vault assets│ Programmable miAssets    │ Composable cross-rollup LP   │
│                   │ locked in L1/L2 gateways │ with inter-chain routing │ yield without fragmented pool│
└───────────────────┴──────────────────────────┴──────────────────────────┴──────────────────────────────┘
```

---

## 3. Security Retrospectives & Operational Invariants

### 1. Loss-Versus-Rebalancing (LVR) Elimination vs Solver Centralization (CoW AMM)
- **Mechanism:** In continuous-time AMMs, arbitrageurs exploit stale on-chain prices whenever off-chain centralized exchanges move. CoW AMM executes swaps in discrete batch auctions where all orders in a batch clear at the same uniform price.
- **Operational Invariant:** Solvers compete to find the best uniform clearing price. If solver collusion occurs, clearing prices could degrade. Solvers must be cryptoeconomically bonded with verifiable performance slashing to guarantee truthful auction clearing.

### 2. Singleton Storage Packing & Reentrancy Isolation (Ekubo)
- **Mechanism:** Traditional AMMs transfer ERC-20 tokens between separate pair contracts, consuming tens of thousands of gas in storage writes. Ekubo stores all pool balances in a single contract with packed bitwise data structures and transient balance deltas.
- **Operational Invariant:** While storage costs drop by >60%, singletons concentrate reentrancy risk into one core address. Ekubo enforces strict flash-accounting lock-and-release invariants: no external token transfers may occur until all pool state transitions net to zero at the end of the transaction.

### 3. Move-EVM Linear Resource Proofs vs VM Boundary Vulnerabilities (Movement Labs)
- **Mechanism:** The Move bytecode verifier mathematically proves that assets (resources) cannot be duplicated, dropped, or re-entered across call boundaries.
- **Operational Invariant:** Movement's M2 bridges Move bytecode execution with EVM compatibility via the Fractal interpreter. Boundary interfaces between Move resources and ERC-20 token contracts must be hermetically sandboxed to prevent EVM-side reentrancy from interfering with Move resource states.

### 4. Synthetic Multi-Asset Perps & Skew Risk Management (Avantis)
- **Mechanism:** Avantis offers synthetic leverage across crypto, FX, and commodities using a single USDC liquidity pool.
- **Operational Invariant:** If open interest is heavily skewed in one direction during extreme market volatility (e.g. sudden geopolitical shock in foreign exchange), the liquidity vault faces tail risk. Avantis enforces dynamic hourly funding rates and asymmetrical open/close fees based on directional skew to incentivize arbitrageurs to rebalance the pool.

### 5. Multi-Asset Restaking Correlated Liquidation Cascade Risk (Karak)
- **Mechanism:** Karak permits non-ETH assets (including stablecoins and tokenized BTC) to be restaked to secure Distributed Secure Services (DSS).
- **Operational Invariant:** Allowing heterogeneous collateral creates cross-asset contamination risks. If an underlying stablecoin depegs or a tokenized Bitcoin bridge halts, the DSS validator set could experience sudden security loss. Karak must maintain isolated risk tiers and caps on asset exposure per DSS.

---

## 4. Locked Sentence
> Frontier DeFi Wave 3 establishes verifiable empirical benchmarks across LVR-eliminating batch auctions, singleton storage architectures, Move-EVM resource safety, and multi-asset restaking security.
