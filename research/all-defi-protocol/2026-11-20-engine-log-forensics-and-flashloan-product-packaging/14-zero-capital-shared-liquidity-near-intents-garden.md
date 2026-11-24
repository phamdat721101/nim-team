# 14 — Zero-Capital Shared Liquidity Expansion: NEAR Intents, Garden Finance, and Chain-Abstracted Solver Networks

**Author/Session:** 2026-11-21 Engine Log Forensics & Flashloan Packaging  
**Directs:** User directive to expand the scope of memory and architecture beyond repetitive EVM mempool patterns, discovering new zero-capital shared liquidity resources—specifically analyzing **NEAR Intents (Defuse Protocol)** and **Garden Finance (Native Bitcoin HTLC Atomic Swaps)**.  
**Builds on:**
- [`04-relayer-fill-lane-why-zero-flashloan-fills.md`](04-relayer-fill-lane-why-zero-flashloan-fills.md) (The structural limits of single-chain bridge relaying)
- [`05-prd-relayer-flashloan-fill-upgrade.md`](05-prd-relayer-flashloan-fill-upgrade.md) (UniswapX RF-1 and RF-2 specifications)
- [`12-deep-analysis-shared-jit-liquidity-vault-activation.md`](12-deep-analysis-shared-jit-liquidity-vault-activation.md) (Shared JIT Vault mechanics)
- [`13-zero-capital-relayer-and-mev-architecture.md`](13-zero-capital-relayer-and-mev-architecture.md) (The Zero-Capital Invariant)

---

## 1. Executive Summary & The Paradigm Shift

### Why Expanding Beyond Current EVM Patterns is Essential
Our forensic analyses of Across v3 and EVM lending liquidations revealed two persistent bottlenecks:
1. **The Across Capital Wall:** Single-chain bridge relaying requires $\$100\text{k}\text{--}\$1\text{M}+$ in standing float, while the 21-hour fee pool on Base $\leftrightarrow$ Arbitrum was only **$\$0.77$**.
2. **The EVM Priority Gas Auction (PGA) Squeeze:** On EVM lending liquidations (Aave, Morpho), 98.5% of profits are captured by SVR/Atlas auction bundles at transaction index 2, eroding margins for public searchers.

To unlock sustainable, high-margin revenue with **strictly $0.00 operator capital**, we must expand our operational horizon into **Chain-Abstracted Intent Networks** and **Native Cross-Chain Atomic Swaps**:
- **NEAR Intents / Defuse Protocol:** A cross-chain intent network ($>\$2\text{M}\text{--}\$4\text{M}$ daily volume) utilizing **Chain Signatures (MPC)** and off-chain RFQ Message Buses, where solvers capture spreads without maintaining static inventory across 10 blockchains.
- **Garden Finance:** A decentralized intent protocol connecting **Native Bitcoin (L1 BTC) to EVM (Arbitrum, Base, Ethereum) and Solana** using **Hashed Time-Locked Contracts (HTLCs)** and automated solver market makers, bypassing wrapped tokens and bridge honeypots entirely.

---

## 2. NEAR Intents & Defuse Protocol: Zero-Capital Solver Architecture

```mermaid
sequenceDiagram
    autonumber
    participant User as Trader / Application (1-Click API)
    participant Bus as Defuse Message Bus (WebSocket Relay)
    participant Solver as Our Solver Daemon (Alpha Engine)
    participant Verifier as NEAR Verifier Smart Contract
    participant MPC as NEAR Chain Signatures (TSS MPC)
    participant DestChain as Target Chain (e.g. Base / Solana / BTC)

    User->>Bus: Broadcast Trade Intent (e.g. Swap SOL -> Base USDC)
    Bus->>Solver: Stream Quote Request (tokenIn, tokenOut, amount, minOutput)
    Note over Solver: Queries local DEX/CEX routers (Zero Capital Used)
    Solver->>Bus: Return Cryptographically Signed Quote
    Note over Bus: Selects winning quote (Best Price + Execution Speed)
    User->>Verifier: Lock Input Tokens in Verifier Contract Escrow
    Solver->>DestChain: Execute Fill via JIT Flashloan / Local DEX Route
    DestChain-->>Solver: Proof of Delivery (Tx Receipt / Event)
    Solver->>Verifier: Submit Cryptographic Proof of Fulfillment
    Verifier->>MPC: Verify Proof & Release Escrowed Funds to Solver
    Note over Solver: Net Spread Pocketed with $0.00 Standing Cross-Chain Float!
```

### 2.1 Protocol Architecture & Core Mechanics
1. **Defuse Protocol & The Message Bus:**
   - Defuse operates a high-speed WebSocket relay (`wss://solver-relay-v2.chaindefuser.com/ws`).
   - Rather than scanning on-chain blocks after the fact, solvers receive **real-time JSON RPC quote requests** directly over WebSocket.
   - Solvers compute quotes off-chain against DEX aggregators, liquidity pools, or CEX APIs, returning signed EIP-712 / Ed25519 quotes within $< 300\text{ ms}$.
2. **NEAR Chain Signatures (Threshold Signature Scheme):**
   - NEAR validators collectively manage a threshold MPC key capable of signing transactions for **Bitcoin, Ethereum, Solana, Cosmos, and Dogecoin**.
   - A single smart contract on NEAR controls accounts across all these chains.
   - This eliminates the need for solvers to hold pre-funded wallets and gas reserves on a dozen different networks.
3. **The Non-Custodial Verifier Contract:**
   - The user’s input funds are locked in the `Verifier` contract on NEAR.
   - The contract enforces **all-or-nothing settlement**: the solver receives the user's funds if and only if proof of delivery is verified on the target chain.

### 2.2 How to Operate with $0.00 Capital on NEAR Intents:
- **The Taker-Solver Arbitrage Path:**
  - When a quote request arrives on the Message Bus (e.g., User wants to swap $10,000$ USDC on Base for Solana SOL):
  - Our solver queries DEX routes on Base and Solana in real time.
  - If a spread exists (e.g., User accepts $9,970$ SOL, market offers $9,985$ SOL $\rightarrow$ $+15\text{ bps}$ spread / $+\$15.00$ profit):
  - The solver triggers an atomic fill. On the destination chain, if the target is an EVM network (Base/Arbitrum), the fill can be funded using an **intra-tx Morpho Blue 0-bps flashloan**.
  - Once the fill receipt is submitted to the NEAR Verifier, the locked $10,000$ USDC is released to our solver address.
  - The solver holds **zero permanent cross-chain float**.

---

## 3. Garden Finance: Native Bitcoin Atomic Swap Solver Network

```mermaid
flowchart TD
    subgraph Bitcoin_L1["Bitcoin L1 (Native BTC)"]
        U_BTC["User locks Native BTC in HTLC<br/>(Hashlock: H = SHA256(Preimage))"]
        S_BTC["Solver claims Native BTC<br/>(Revealing Secret Preimage S)"]
    end

    subgraph Garden_Protocol["Garden Intent Layer"]
        RFQ["Solver RFQ Orderbook<br/>(Garden Protocol API)"]
        Preimage["Preimage Manager<br/>(Non-Custodial Trustless Relay)"]
    end

    subgraph EVM_L2["EVM Destination (Arbitrum / Base)"]
        S_EVM["Solver locks USDC/WBTC in HTLC<br/>(Same Hashlock H)"]
        U_EVM["User claims USDC/WBTC<br/>(Revealing Secret Preimage S)"]
    end

    U_BTC --> RFQ
    RFQ --> S_EVM
    U_EVM -->|Reveals Preimage S| Preimage
    Preimage --> S_BTC
```

### 3.1 Protocol Architecture & Core Mechanics
1. **Decoupled From Wrapped Tokens:**
   - Garden replaces centralized bridges (WBTC, tBTC, lock-and-mint bridges) with **pure cryptographic atomic swaps** using Hashed Time-Locked Contracts (HTLCs).
   - Swaps occur between **Native Bitcoin on L1** and **native assets on Arbitrum, Base, Ethereum, and Solana**.
2. **The HTLC Cryptographic Invariant:**
   - Both legs of the swap share the exact same hashlock: $H = \text{SHA256}(S)$, where $S$ is a secret random preimage.
   - User locks BTC on Bitcoin L1 with $H$.
   - Solver locks USDC on Arbitrum with the same $H$.
   - When the user claims the USDC on Arbitrum, their transaction **must publish the secret preimage $S$ to the blockchain**.
   - As soon as $S$ is public on Arbitrum, the solver uses $S$ to immediately sweep the native BTC on Bitcoin L1.
   - If either party fails to act before the timelock expires, funds safely refund to the original owner.
3. **Preimage Manager Architecture:**
   - Garden introduces an automated **Preimage Manager** so users don't have to stay online for hours waiting for Bitcoin block confirmations.
   - The Preimage Manager securely facilitates the final redemption without possessing custody of user funds.

### 3.2 How to Operate with $0.00 Capital on Garden Finance:
1. **Reverse Atomic Swaps (EVM $\to$ Native Bitcoin):**
   - When users bridge from EVM to Bitcoin, **the user locks EVM funds first**.
   - On the EVM chain, our solver can borrow the required assets via an **atomic flashloan** to initialize the HTLC contract, verifying the user's locked collateral before any capital is at risk.
2. **Shared Solver Liquidity Pools ($SEED Staking):**
   - Garden utilizes professional market makers backed by **community LP pools** and protocol-staked liquidity ($SEED).
   - Rather than deploying our own balance sheet, our engine acts as an **algorithmic execution node**:
     - LPs deposit assets into Garden’s shared liquidity contracts.
     - Our solver node executes the orderbook matching, HTLC deployment, and DEX rebalancing.
     - The solver earns a cut of the swap spread ($10\text{–}30\text{ bps}$) without personal capital risk.

---

## 4. Cross-Ecosystem Shared Liquidity Comparison Matrix

| Protocol / Network | Settlement Mechanism | Settlement Latency | Primary Asset Pairs | How Solvers Operate at $0.00 Capital |
|---|---|---|---|---|
| **UniswapX Dutch V3** | Single-Chain Reactor (Permit2) | **1 Block ($\sim 1\text{ s}$)** | EVM Tokens (WETH, USDC, cbBTC) | **Morpho Blue 0-bps Flashloan:** Output borrowed, delivered, Permit2 input swapped, flash repaid in 1 tx. |
| **NEAR Intents (Defuse)** | Chain Signatures MPC + Verifier | **$< 3\text{ s}$ (Cross-Chain)** | BTC, SOL, ETH, NEAR, DOGE, Stablecoins | **Message Bus Quoting:** Verifier escrows user funds; solver routes JIT fills and sweeps escrow upon proof of delivery. |
| **Garden Finance** | HTLC Atomic Swaps + Preimage Relay | **$10\text{--}30\text{ min}$ (BTC block time)** | Native BTC $\leftrightarrow$ EVM USDC/WBTC | **Shared LP Solver Pools:** Solvers use Garden's pooled liquidity to execute atomic swaps, earning spread without balance sheet. |
| **Everclear (Arbitrum Orbit)** | CoW Netting Clearinghouse | **$15\text{--}45\text{ min}$ (Batched)** | Multi-chain USDC, USDT, ETH | **Invoice Clearing:** Offsetting solver obligations cancel out; solvers only settle net residual deltas. |
| **Across v3 Bridge** | UMA Optimistic Oracle Root Bundle | **$60\text{--}90\text{ min}$** | Base, Arb, OP, ETH USDC/WETH | **Non-Custodial JIT Vault (PRD 12):** External LPs supply float to earn 7.5% Morpho yield; operator earns 20% performance fee. |

---

## 5. Engineering Action Plan: Upgrading the Solver Architecture

To transition our repository into an active, multi-protocol zero-capital solver:

```
scripts/
├── unified-alpha-engine.ts              <-- Core concurrent runner
├── lib/
│   ├── uniswapx-filler-service.ts       <-- Lane 6: Same-chain 0-capital solver (Morpho flashloan)
│   ├── near-intents-solver-service.ts   <-- NEW: WebSocket client to Defuse Message Bus (RFQ quoter)
│   ├── garden-atomic-swap-service.ts    <-- NEW: HTLC monitor & orderbook solver for Native BTC
│   └── dex-arbitrage-scanner.ts         <-- Shared price feed & routing engine
```

### Immediate Implementation Steps:
1. **Implement `NearIntentsSolverService` (`scripts/lib/near-intents-solver-service.ts`):**
   - Connect to `wss://solver-relay-v2.chaindefuser.com/ws`.
   - Subscribe to quote requests across Base, Arbitrum, and Solana pairs.
   - Use our existing DEX routing quoters to compute exact-output bids.
   - Return signed quotes; execute fills upon selection with zero standing inventory.
2. **Implement `GardenAtomicSwapService` (`scripts/lib/garden-atomic-swap-service.ts`):**
   - Subscribe to Garden's orderbook API for Native BTC $\leftrightarrow$ Arbitrum/Base USDC orders.
   - Monitor the Bitcoin mempool and EVM HTLC contracts for hashlock events.
   - Auto-claim native assets upon preimage disclosure.
3. **Retire Unbacked Standalone Across Relayer Polling:**
   - Stop checking personal EOA balances (`$1.06`) in `stepAcrossRelayerLane`.
   - Gate Across fills strictly behind non-custodial external LP vaults (`SharedJITVault.sol`) or uncollateralized credit lines.
