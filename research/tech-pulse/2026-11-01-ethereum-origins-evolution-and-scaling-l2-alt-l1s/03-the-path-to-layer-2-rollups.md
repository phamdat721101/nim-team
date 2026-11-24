# 03 — The Path to Layer-2 Rollups

**Session Date:** 2026-11-01  
**Topic:** [Tech Pulse](../README.md)  
**Scope:** The Scalability Trilemma, network congestion breaking points (CryptoKitties, DeFi Summer, NFT Mania), the failure modes of State Channels and Plasma, Vitalik's Rollup-Centric Roadmap, Optimistic vs. ZK-Rollup mechanics, and the EIP-4844 blob-space revolution.

---

## 1. The Scalability Trilemma & The Congestion Crises

In 2017, Vitalik Buterin formalized the fundamental constraint governing distributed ledger architecture: **The Blockchain Scalability Trilemma**.

```mermaid
flowchart TD
    T["The Scalability Trilemma"]
    D["1. Decentralization<br/>(Consumer hardware can run a node)"]
    S["2. Security<br/>(High cost to corrupt consensus)"]
    Sc["3. Scalability<br/>(High TPS & throughput)"]

    T --- D
    T --- S
    T --- Sc

    style D fill:#f9f,stroke:#333,stroke-width:2px
    style S fill:#bbf,stroke:#333,stroke-width:2px
    style Sc fill:#dfd,stroke:#333,stroke-width:2px
```

A blockchain can optimize for at most **two of the three** pillars:
* **Decentralization + Security (Ethereum L1, Bitcoin):** To allow ordinary individuals to validate the chain on modest consumer laptops, blocks must remain small, gas limits must be strictly capped, and cryptographic state bloat must be restricted. The cost: **Low throughput (`12 to 15 TPS`)**.
* **Scalability + Security (Centralized Alt-L1s, early DPoS):** Massive blocks and high TPS, but requiring industrial enterprise data centers to validate, destroying decentralization.

### The Historical Breaking Points on Ethereum L1:
1. **December 2017 (CryptoKitties):** A single viral NFT trading game consumed over 20% of all Ethereum network gas. The pending transaction queue swelled past 30,000 transactions, fees spiked 600%, and transfers stalled for days.
2. **Summer 2020 (DeFi Summer):** As automated market makers and yield farming exploded, Ethereum L1 gas prices routinely exceeded **`400 to 600 Gwei`**. A simple ERC-20 transfer cost $25, an AMM swap on Uniswap cost $80 to $150, and complex multi-pool vault deposits cost over **`$300 to $500 per transaction`**.
3. **2021 (NFT Gas Wars):** During hyped NFT drops (e.g., Bored Ape Yacht Club's Otherside land mint), competing buyers bid millions of dollars in Priority Gas Auctions (PGAs). A single 3-hour mint event burned **`$157M in transaction fees`**, completely freezing ordinary commerce on the network.

---

## 2. The Failed Paths: What Didn't Work and Why

Before arriving at modern rollups, the Ethereum research community spent years pursuing alternative scaling architectures that ultimately failed to deliver general-purpose smart contract execution.

```
+-----------------------------------------------------------------------------------+
|                        Historical Scaling Failures on Ethereum                    |
+-----------------------------------------------------------------------------------+
| 1. State Channels / Payment Channels (Raiden, 2015-2018):                         |
|    - How it worked: 2 parties lock funds in an L1 multi-sig, exchange signed      |
|      off-chain state updates, and settle the final balance on L1.                 |
|    - Why it failed: Required 100% online liveness (risk of fraud if offline);     |
|      capital was locked in static point-to-point channels; completely BROKE      |
|      shared composability (cannot pool capital to trade with a decentralized AMM).|
|                                                                                   |
| 2. Plasma (Vitalik Buterin & Joseph Poon, 2017):                                  |
|    - How it worked: Hierarchical child-chains anchored via Merkle roots on L1.    |
|    - Why it failed: The "Data Availability Problem." If a child-chain operator   |
|      withheld block data, users had to submit complex "mass exits" on L1.         |
|      An operator attack would congest L1, preventing legitimate user exits.       |
|                                                                                   |
| 3. Execution Sharding (Original "Eth2" 64-Shard Plan, 2018-2020):                |
|    - How it worked: Splitting the Ethereum state across 64 parallel EVM chains.   |
|    - Why it was abandoned: Cross-shard atomic transactions required asynchronous  |
|      2-phase commits, which DESTROYED "money legos" (synchronous composability).  |
|      Engineering complexity was so extreme it threatened to delay scaling for a   |
|      decade.                                                                      |
+-----------------------------------------------------------------------------------+
```

---

## 3. The Paradigm Shift: The Rollup-Centric Roadmap (October 2020)

In October 2020, Vitalik Buterin published his defining manifesto: **"A Rollup-Centric Ethereum Roadmap"**.

The breakthrough was a fundamental separation of duties: **Unbundling Blockchain Responsibilities**.

```mermaid
flowchart TD
    subgraph Monolithic_L1 ["Monolithic L1 (Pre-2020)"]
        direction TB
        M1["Execution (Compute Smart Contracts)"]
        M2["Settlement (Arbitrate Disputes & Finality)"]
        M3["Consensus (Order Transactions)"]
        M4["Data Availability (Publish Transaction Payloads)"]
        M1 --- M2 --- M3 --- M4
    end

    subgraph Modular_Rollup_Stack ["Modular Rollup Stack (Post-2020)"]
        direction TB
        L2["Layer-2 Rollups (Arbitrum, Base, Linea)<br/>Handles: EXECUTION (Thousands of TPS)"]
        L1["Ethereum Layer-1 Base Chain<br/>Handles: SETTLEMENT + CONSENSUS + DATA AVAILABILITY"]
        L2 -->|Posts Batch Data + Proofs| L1
    end
```

### The Core Law of Rollups:
* **Execution moves off-chain to Layer-2:** An off-chain sequencer executes transactions in milliseconds, updating an off-chain state root.
* **Data Availability remains on Layer-1:** The sequencer compresses transaction data and posts it back to an Ethereum L1 smart contract.
* **Security inherits Ethereum L1:** Anyone can reconstruct the exact Layer-2 state from the data published on Ethereum L1. If the sequencer goes rogue or disappears, users can unilaterally force withdrawals through the L1 bridge contract.

---

## 4. The Two Schools: Optimistic vs. Zero-Knowledge Rollups

The rollup ecosystem diverged into two distinct cryptographic architectures:

```mermaid
flowchart LR
    subgraph Optimistic_Flow ["Optimistic Rollup (Arbitrum One, Optimism, Base)"]
        O1["Sequencer processes TXs"] --> O2["Posts State Root + Calldata to L1"]
        O2 --> O3{"Fraud Challenge Window<br/>(7 Days)"}
        O3 -->|No Challenge| O4["State Finalized on L1"]
        O3 -->|Fraud Detected| O5["Interactive Dispute Game<br/>(One-Step Proof on L1)"]
        O5 -->|Challenger Wins| O6["State Reverted + Sequencer Slashed"]
    end

    subgraph ZK_Flow ["Zero-Knowledge Rollup (Linea, zkSync, Starknet)"]
        Z1["Sequencer processes TXs"] --> Z2["Prover generates cryptographic Validity Proof<br/>(SNARK / STARK)"]
        Z2 --> Z3["Posts Proof + State Delta to L1"]
        Z3 --> Z4["L1 Smart Contract verifies proof in O(1) time"]
        Z4 --> Z5["Instant Finality<br/>(Zero Challenge Period)"]
    end
```

### 4.1 Optimistic Rollups (Arbitrum One, Optimism, Base)
* **Philosophy:** "Assume honesty; prove fraud." Transactions are assumed valid unless a verifier submits a **Fraud Proof** within a **7-day challenge window**.
* **Arbitrum Nitro:** Uses multi-round interactive bisection games to narrow a dispute down to a single WebAssembly (WAVM) instruction executed directly on an L1 smart contract.
* **OP Stack (Base, Optimism):** Standardized, modular rollup framework with the Cannon fault prover; adopted by Coinbase to launch **Base** in 2023.
* **Trade-offs:** 100% EVM equivalence and simple tooling, but requires a 7-day withdrawal delay when bridging back to Ethereum L1 via native bridges.

### 4.2 Zero-Knowledge Rollups (Linea, Starknet, zkSync, Scroll)
* **Philosophy:** "Trust math, not time." For every transaction batch, an off-chain prover generates a cryptographic **Validity Proof** (zk-SNARK or zk-STARK) proving mathematical execution correctness.
* **Verification:** The L1 contract verifies the proof in $O(1)$ constant time ($<300,000\text{ gas}$), achieving instant mathematical finality without a 7-day dispute delay.
* **Trade-offs:** Massive prover compute requirements (GPU/FPGA clusters) and complex zkEVM circuit development.

---

## 5. The Blob Space Revolution: EIP-4844 Proto-Danksharding (March 2024)

For the first four years of rollups, sequencers were forced to publish transaction batches inside standard Ethereum L1 `calldata`. 
Because `calldata` competed directly with ordinary L1 user transactions (Uniswap swaps, NFT mints), rollup posting costs remained high: an L2 transaction still cost **`$0.15 to $0.80`** during periods of high L1 activity.

### The Dencun Hard Fork (March 13, 2024)
Ethereum shipped **EIP-4844 (Proto-Danksharding)**, introducing a dedicated cryptographic data type: **Blobs**.

```
+-----------------------------------------------------------------------------------+
|                         EIP-4844 Blob Space Architecture                          |
+-----------------------------------------------------------------------------------+
|                                                                                   |
|  [Standard Ethereum L1 Block]                                                     |
|  +-------------------------------------+  +------------------------------------+  |
|  | Standard Execution Gas Space        |  | Ephemeral Blob Data Space          |  |
|  | - Regular L1 transactions           |  | - Up to 6 Blobs per block (~768 KB)|  |
|  | - Normal EIP-1559 base fee market   |  | - Separate independent fee market  |  |
|  | - Stored permanently on full nodes   |  | - PRUNED after ~18 days            |  |
|  +-------------------------------------+  +------------------------------------+  |
|                                                           |                       |
|                                                           v                       |
|  [Layer-2 Rollups: Arbitrum, Base, Linea] ----------------+                       |
|  - Post batch data into cheap Blobs instead of permanent calldata                 |
|  - Result: L2 transaction fees collapse by 95% to 99% (<$0.001 per tx)            |
|                                                                                   |
+-----------------------------------------------------------------------------------+
```

#### The Realized Impact:
1. **Fees Collapsed by 99%:** Immediately following the activation of EIP-4844, transaction costs on **Base, Arbitrum, and Linea dropped from $0.35 to less than `$0.0005 USD`**.
2. **Decoupled Gas Markets:** High gas spikes on Ethereum L1 (e.g., during market volatility) no longer drive up transaction fees on Layer-2 rollups.
3. **The Layer-2 Dominance:** By late 2026, **over 92% of all daily smart contract transactions across the Ethereum ecosystem occur on Layer-2 rollups**, cementing Ethereum L1 as the premier institutional settlement and data availability anchor.
