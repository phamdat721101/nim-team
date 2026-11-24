# 02 — Tech Pulse: Arbitrum Nitro, Stylus WASM, PGA & BoLD Deep Dive

> **Technical Synthesis:** Deep architectural deconstruction of Arbitrum's September 2026 technical milestones: the transition from Timeboost to Priority Gas Auctions (PGA), the 4x expansion of Stylus smart contract bytecode (96 KB), the game theory of BoLD (Bounded Liquidity Delay) permissionless fraud proofs, and the economics of Arbitrum Orbit under the Arbitrum Expansion Program (AEP).

---

## 1. Nitro Architecture & Stylus WASM Co-Processing

Arbitrum Nitro represents the state-of-the-art in Layer 2 rollup architecture by decoupling transaction execution from dispute resolution:
- **Core Execution (geth-core in WASM):** Nitro runs a modified version of `go-ethereum` compiled to WebAssembly (WASM), providing true EVM equivalence with minimal custom state machine overhead.
- **ArbOS Kernel:** Acts as the operating system for the rollup, managing L2 block production, gas metering, cross-chain messaging (Inbox/Outbox), and protocol accounting.

```
       ┌────────────────────────────────────────────────────────┐
       │                 Arbitrum One Nitro Node                │
       │                                                        │
       │   ┌──────────────────────────┬─────────────────────┐   │
       │   │    EVM Execution Engine  │   Stylus WASM Host  │   │
       │   │      (Solidity / Yul)    │    (Rust / C / C++) │   │
       │   └─────────────┬────────────┴──────────┬──────────┘   │
       │                 │                       │              │
       │                 ▼                       ▼              │
       │          ┌─────────────────────────────────────┐       │
       │          │      Shared State Trie (Storage)    │       │
       │          └──────────────────┬──────────────────┘       │
       │                             ▼                          │
       │          ┌─────────────────────────────────────┐       │
       │          │            ArbOS Kernel             │       │
       │          └──────────────────┬──────────────────┘       │
       └─────────────────────────────┼──────────────────────────┘
                                     ▼
                      [Sequencer / PGA Priority Queue]
                                     ▼
                   [L1 Data Availability / Blob Ingestion]
```

### The Stylus 96 KB Bytecode Expansion
Before September 2026, Stylus enforced a conservative contract code limit of 24 KB (mirroring the Spurious Dragon EVM limit). While suitable for simple logic, 24 KB forced developers building advanced cryptographic verifiers, zero-knowledge pairing algorithms, and multi-sig session authenticators to break contracts into fragmented multi-contract delegatecall cascades.

The **expansion to 96 KB** (a 4x increase) unlocks monolithic, highly optimized compilation:
1. **Zero-Knowledge Verifiers:** Rust implementations of BN254 / Groth16 pairing engines can now be deployed in a single binary alongside business logic.
2. **Fixed-Point High-Precision Math:** Multi-asset yield calculations, amortization tables, and Black-Scholes volatility calculations can embed precomputed lookup tables directly in static data sections.
3. **Gas Efficiency Comparison:**
   - **Compute Gas:** Stylus compiles Rust to optimized WASM, which Nitro's JIT compiler executes at near-native CPU speeds. Typical arithmetic and loop operations consume **10–100x less gas** than the EVM.
   - **Memory Gas:** WebAssembly's linear memory model allows efficient buffer allocations without the quadratic gas expansion penalty of EVM memory expansion.
   - **Storage Interoperability:** Stylus contracts read and write to the same storage slots as Solidity contracts via host functions (`read_storage`, `write_storage`), enabling hybrid architectures where an existing Solidity ERC-20 vault delegates complex math to a Stylus Rust module.

---

## 2. Priority Gas Auctions (PGA) vs Timeboost

On September 24, 2026, Arbitrum One decommissioned its experimental "Timeboost" module and officially transitioned to **Priority Gas Auctions (PGA)**.

### Why Timeboost Was Retired
Timeboost was designed as an "express lane" where the right to sequence transactions with a millisecond advance was auctioned in discrete time slots. In practice, this created several operational friction points:
1. **Auction Latency & Lockup:** Bidders had to lock collateral and predict volatility minutes in advance.
2. **Capital Inefficiency:** Flash-loan arbitrageurs and liquidation sentinels could not react adaptively to sudden off-chain market shocks.
3. **Mempool Fragmentation:** Bidders had to route transactions through proprietary private RPC gateways, fragmenting validator monitoring.

### The Mechanics of Arbitrum's PGA
Arbitrum's new PGA model restores continuous, dynamic priority bidding natively within the standard EIP-1559 gas envelope:
- **Priority Queue Ordering:** Transactions arriving at the sequencer within the same micro-batch are strictly ordered by `maxPriorityFeePerGas`.
- **97% / 3% Fee Split:**
  - **97% → ArbitrumDAO Treasury:** Instead of private MEV builders (like Flashbots builders on Ethereum L1) capturing the surplus, the value extracted from latency competitions flows directly to the DAO treasury.
  - **3% → Developer Guild:** A dedicated stream funding open-source protocol research and client maintenance.
- **Fast Feed Subscription:**
  - Complementing PGA, Arbitrum deployed "Fast Feed"—an enterprise-grade, low-latency websocket stream providing sub-block transaction confirmation events (<50ms).
  - Subscribers receive the sequencer's ordered execution receipts before they are batched to Ethereum L1 or indexed by public JSON-RPC nodes.

| Attribute | Legacy Timeboost | Priority Gas Auctions (PGA) |
|---|---|---|
| **Mechanism** | Discrete slot express-lane auction | Continuous dynamic `maxPriorityFeePerGas` bidding |
| **Clearing Frequency** | Per auction slot (multi-minute) | Per sequencer micro-batch (<250ms) |
| **Fee Destination** | Mixed DAO / Sequencer fund | **97% ArbitrumDAO Treasury, 3% Dev Guild** |
| **Latency Feedback** | Standard RPC polling | **Fast Feed Sub-block Websocket** |
| **Agent Usability** | Complex bidding protocol | Standard `viem` / `ethers` transaction headers |

---

## 3. BoLD: Bounded Liquidity Delay Dispute Protocol

A primary impediment preventing optimistic rollups from achieving **Stage 2 decentralization** on L2BEAT has been vulnerability to "delay attacks" in interactive fraud proving.

### The Delay Attack Problem
In classic interactive fraud proofs (bisection protocol):
1. A sequencer asserts a state update.
2. An attacker posts a fraudulent challenge. The honest validator must post a matching bond to defend the assertion.
3. If an attacker has massive capital, they can spin up $N$ concurrent fraudulent disputes across different blocks.
4. The honest party must post $N \times \text{Bond}$ in collateral. If the honest party runs out of liquid capital, the attacker wins by default. Even if the honest party wins every dispute, finality can be delayed by weeks or months.

### How BoLD Solves It
BoLD (**Bounded Liquidity Delay**) restructures the dispute game into an all-vs-one collaborative verification tree:
- **Fixed Delay Bound:** BoLD guarantees that an honest validator with a single fixed bond can resolve *any* number of malicious challenges within a guaranteed upper bound of **~7 days**.
- **Shared Bond Pooling:** Honest parties can collaboratively fund the defense bond without having to duplicate bonds for each sub-challenge.
- **Permissionless Validation:** Because the risk of an unbounded delay attack is eliminated, the validator set can be opened completely to the public. Any node runner can dispute an invalid state root without needing a special Security Council whitelist.

---

## 4. Arbitrum Orbit & Expansion Program (AEP) Economics

The **Arbitrum Expansion Program (AEP)** enables developers to deploy custom rollups (Layer 2 or Layer 3) using the Nitro stack, while establishing a symbiotic financial feedback loop with ArbitrumDAO.

### Economic Structure
- **10% Net Protocol Revenue Share:** Chains launched under AEP agree to route 10% of their net sequencer profits back to the ArbitrumDAO treasury.
- **AnyTrust vs Rollup Mode:** Orbit chains can choose full Ethereum L1 data availability (Rollup) or high-throughput AnyTrust data availability committees (DAC), reducing data availability costs by >95%.

### Case Study: Robinhood Chain
- Launched mainnet on July 1, 2026 as a premier institutional Orbit L2.
- Dedicated to tokenized equity dividends, synthetic stock pools, and institutional retail onboarding.
- **Revenue Impact:** In July 2026, licensing and revenue share from Robinhood Chain accounted for **35% of all ArbitrumDAO income**, establishing that the Orbit thesis creates massive sustainable cash flows for the native L2 ecosystem.
- **DeFi Spillover:** Retail balances on Robinhood Chain settle back through Arbitrum One's deep liquidity pools (Aave v3, Camelot, Pendle, GMX), driving sustained fee demand for Arbitrum One blockspace.
