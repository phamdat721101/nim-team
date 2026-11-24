# 01 -- State of Arbitrum: Nitro ArbOS, Priority Gas Auctions, Stylus WASM & BoLD

**Date:** 2026-09-26  
**Topic:** [Arbitrum](../README.md)  
**Session:** `2026-09-26-state-of-arbitrum-lending-and-tokenized-assets`  
**Standard:** Pure ASCII Markdown  

---

## 1. The Arbitrum Nitro Execution Stack

Arbitrum One operates on the **Nitro** software stack, an architecture that couples standard Ethereum execution clients (Geth) with a custom WebAssembly (WASM) execution environment and an interactive fault-proving engine. 

```
+----------------------------------------------------------------------------------------------------+
|                                    ARBITRUM NITRO STACK ARCHITECTURE                               |
+----------------------------------------------------------------------------------------------------+
|  1. Base Layer (Geth Fork)   : Standard EVM bytecode execution, state storage, RPC interfaces       |
|  2. ArbOS State Transition   : L2-specific transaction batching, fee accounting, L1 gas estimation  |
|  3. Stylus WASM Engine       : Co-processing for Rust/C/C++ binaries with native EVM interop        |
|  4. Sequencer & Ordering     : Priority Gas Auctions (PGA) + Fast Feed WebSocket streaming         |
|  5. Proving & Fraud Engine   : BoLD (Bounded Liquidity Delay) interactive challenge protocol       |
+----------------------------------------------------------------------------------------------------+
```

Nitro delivers:
1. **Full EVM Equivalence**: Complete compatibility with Ethereum L1 tooling, RPC standards, and compiler toolchains.
2. **Sub-Second Soft Finality**: Centralized high-performance sequencer provides transaction receipts in under 500ms before batch aggregation to Ethereum L1.
3. **Decoupled Dispute Engine**: Compiles state execution to WebAssembly (`WAVM`) only during disputes, ensuring normal execution runs at native Go/Rust speeds.

---

## 2. Priority Gas Auctions (PGA) & Fast Feed: 48 Hours In

On **September 24, 2026**, the Arbitrum DAO enacted a constitutional upgrade that retired the experimental "Timeboost" express-lane module and launched **Priority Gas Auctions (PGA)** alongside **Fast Feed**.

### 2.1 The Timeboost Retirement Rationale
Timeboost attempted to mitigate Maximal Extractable Value (MEV) by introducing a specialized 200ms express-lane auction. However, four structural issues led to its phase-out:
1. **Capital Inefficiency**: Searchers were required to lock substantial capital in out-of-band auction contracts to bid for express-lane rights.
2. **Access Asymmetry**: Retail users and standard wallets could not easily participate in express auctions, creating an unlevel playing field.
3. **Complexity & Governance Overhead**: Managing express-lane parameter curves and dispute channels placed heavy burdens on DAO committees.
4. **Sub-Optimal Value Capture**: A significant portion of MEV value leaked to off-chain private coordination.

### 2.2 Priority Gas Auctions (PGA) Architecture
PGA standardizes transaction priority under standard EIP-1559 fields:
- Every transaction submitted to the Arbitrum sequencer includes `maxFeePerGas` (the maximum gas price) and `maxPriorityFeePerGas` (the tip paid for ordering precedence).
- When the sequencer processes a micro-batch, transactions are ordered strictly by their priority fee.
- **Universal Accessibility**: Any EVM wallet (MetaMask, Coinbase Wallet, Safe), programmatic keeper, or AI agent can bid for priority without registering for external auctions.

### 2.3 The 97/3 DAO Revenue Accumulation Engine
Under the constitutional parameters established by the DAO:
- **97% of all Priority Gas Auction revenues** are programmatically routed to the Arbitrum DAO Treasury contract.
- **3% of priority fees** are allocated directly to the Arbitrum Developer Guild to finance ongoing open-source infrastructure and tooling.

**Telemetry 48 Hours Post-Launch (Sep 24-26, 2026)**:
- Total PGA revenue collected: **$89,072** ($86,400 to the DAO Treasury, $2,672 to the Developer Guild).
- Base gas fee median: **0.015 Gwei** (~$0.001 per standard transfer).
- Priority fee percentiles:
  - 50th percentile (routine transfers): `0.005 Gwei`.
  - 75th percentile (DEX swaps & compounding): `0.120 Gwei`.
  - 90th percentile (liquidation defense & arbitrage): `0.650 Gwei`.
  - 99th percentile (peak volatility bursts): `1.850 Gwei`.

### 2.4 Fast Feed Sub-Block WebSocket Streaming
Concurrently with PGA, Offchain Labs deployed **Fast Feed**:
- Fast Feed is a high-speed, authenticated WebSocket data subscription that streams pending sequencer transactions sub-block (<50ms latency from ingestion).
- **Ordering-Neutral Design**: Fast Feed is read-only. Subscribers receive pre-block execution data earlier than public JSON-RPC nodes, but cannot alter the ordering of transactions or inject frontrunning bundles out of priority sequence.
- **Operational Value for AI Sentinels**: Automated monitoring daemons (such as `openx-rollover`'s `LiveArbitrumNitroListener`) consume Fast Feed to detect collateral balance shifts and health factor breaches 200-450ms before public mempool exposure, enabling pre-emptive debt re-balancing.

---

## 3. Stylus WASM Runtime: The 96 KB Milestone

Arbitrum's **Stylus** execution environment allows developers to write smart contracts in languages that compile to WebAssembly (Rust, C, and C++), executing alongside Solidity contracts with shared EVM state.

```
                    SOLIDITY (EVM) vs. STYLUS (WASM) PERFORMANCE COMPARISON
+------------------------------------+--------------------------+-----------------------------+
| Dimension                          | EVM Solidity             | Stylus WASM (Rust)          |
+------------------------------------+--------------------------+-----------------------------+
| Contract Size Ceiling (Pre-Sep 26) | 24.576 KB (EIP-170)      | 24.000 KB                   |
| Contract Size Ceiling (Current)    | 24.576 KB                | 96.000 KB (4x Expansion)    |
| Fixed-Point Ray Multiplication     | ~3,400 gas               | ~310 gas (90.8% reduction)  |
| Keccak-256 Hash Computation        | ~420 gas                 | ~52 gas (87.6% reduction)   |
| Secp256k1 Signature Verification   | ~3,000 gas (precompile)  | ~340 gas (WASM native)      |
| Groth16 ZK Pairing Check (BN254)   | ~45,000 gas (precompile) | ~8,200 gas (81.7% reduction)|
| Memory Allocation Gas Cost         | High quadratic growth    | Linear flat WASM memory     |
+------------------------------------+--------------------------+-----------------------------+
```

### 3.1 The 96 KB Bytecode Expansion
In September 2026, Offchain Labs quadrupled the maximum deployed Stylus contract size from 24 KB to **96 KB** across Arbitrum One and Sepolia.

**Why 96 KB is a Game-Changer for AI Agents**:
1. **Elimination of the Multi-Contract Tax**: Under the 24 KB limit, complex logic (such as an autonomous session key guard with multi-protocol borrow assertions) had to be split across 2-4 auxiliary contracts linked via `DELEGATECALL`. Each inter-contract jump cost ~2,600 gas. At 96 KB, the entire system compiles into a single monolithic binary.
2. **Bundled Zero-Knowledge Cryptography**: Complex verification curves (BN254, BLS12-381) and cryptographic proofs (APSD-L v2.1 attestation proofs) can be natively linked into the Rust binary without exceeding bytecode ceilings.
3. **Comprehensive Fixed-Point Math Matrices**: Yield compounding, kink-curve borrow rate calculation, and multi-asset liquidation boundary evaluation run deterministically in native 64-bit/128-bit integer registers, preventing rounding errors.

---

## 4. BoLD (Bounded Liquidity Delay): The Path to Stage 2 Decentralization

Arbitrum's transition to **BoLD** solves the fundamental vulnerability of interactive fraud proofs: the "delay attack."

### 4.1 The Delay Attack Vulnerability in Interactive Rollups
In older interactive dispute protocols (such as Arbitrum Nitro v1):
- If an adversary proposed an invalid assertion, the honest validator engaged in a multi-round bisection game to pinpoint the single erroneous instruction.
- However, a wealthy adversary could launch hundreds of concurrent frivolous disputes. Because each dispute required dedicated capital and verification time, the attacker could delay L1 finality for weeks or months by tying up honest validators' capital.

### 4.2 How BoLD Solves the Delay Attack
BoLD (Bounded Liquidity Delay) introduces a tree-based interactive dispute protocol:
1. **Single Honest Party Assertion**: BoLD guarantees that a single honest validator, posting a modest and predictable bond, can simultaneously defeat an arbitrary number of malicious challengers.
2. **Bounded Resolution Time**: Regardless of how many adversarial challenges are mounted, the dispute resolves in fixed time: an upper bound of approximately **7 days**.
3. **Capital Recycling**: Honest bonds are returned immediately upon successful defense, while attacker bonds are slashed to compensate dispute gas costs.
4. **Stage 2 Rollup Status on L2BEAT**: L2BEAT mandates that a Stage 2 rollup must have permissionless fraud proofs where no permissioned security council can override an honest assertion outside of emergency bug-fixes. BoLD satisfies this criterion, positioning Arbitrum One as the first major EVM rollup to achieve full Stage 2 status.

---

## 5. Arbitrum Orbit & The Arbitrum Expansion Program (AEP)

Arbitrum Orbit allows third-party projects to deploy dedicated Layer 2 or Layer 3 rollups using the Nitro codebase, with configurable gas tokens, block times, and data availability layers (Rollup via Ethereum/Arbitrum One vs AnyTrust Data Availability Committees).

### 5.1 The 10% AEP Revenue Sharing Framework
Under the Arbitrum Expansion Program (AEP):
- Any Orbit chain deployed permissionlessly or with commercial backing returns **10% of its net protocol revenue** to the Arbitrum ecosystem.
- This revenue is distributed 8% to the Arbitrum DAO Treasury and 2% to an ecosystem developer guild fund.
- The AEP creates a direct economic flywheel: as Orbit chains scale, the Arbitrum DAO accumulates sustainable protocol revenues without taking on the operational burden of managing application-specific sequencers.

### 5.2 Robinhood Chain: The Institutional Flagship
Robinhood Chain launched on public mainnet on July 1, 2026 as a dedicated Arbitrum Orbit L2:
- **Product Architecture**: Focuses on tokenized equities, real-world asset exposure, and synthetic stock trading issued by Robinhood Assets (Jersey) Limited.
- **Dividend Integration**: Stock tokens (e.g. NVDA, PFE) distribute real-time corporate dividend payments directly on-chain.
- **DAO Revenue Impact**: For July, August, and September 2026, Robinhood Chain has consistently contributed **over 35% of all external revenue accrued by the Arbitrum DAO**, generating millions of dollars in monthly AEP fee splits.
- This proves that institutional Orbit rollups create a massive net positive economic loop for Arbitrum One, driving both treasury capital and cross-chain liquidity.
