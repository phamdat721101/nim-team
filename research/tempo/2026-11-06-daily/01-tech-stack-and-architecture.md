# 01 -- Tech Stack & Core Architecture: Reth EVM, Simplex BFT & TIP-20 Precompiles

> **Session:** [`2026-11-06-daily`](./README.md)  
> **Topic:** [Tempo Network](../README.md)  
> **Date:** 2026-11-06  
> **Classification:** Deep Technical Architecture & Protocol Engineering

---

## 1. Architectural Overview & Component Stack

Tempo is designed from first principles as an institutional-grade, consumer-scale Layer 1 blockchain optimized specifically for digital commerce and autonomous machine payments. Instead of retrofitting payment logic onto general-purpose EVM infrastructure, Tempo integrates specialized protocol precompiles, pipelined consensus, and native gas abstraction.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                              TEMPO NETWORK ARCHITECTURE                                │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ APPLICATION LAYER                                                                      │
│   • Machine Payments Protocol (MPP / mpp.dev) • Stripe Connect & Bridge Gateways       │
│   • AI Agent Swarms (OpenX, HyperMove, n-payment) • Merchant Settlement Engines        │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ ENSHRINED SYSTEM PRECOMPILES                                                           │
│   ┌───────────────────────┬───────────────────────┬──────────────────────────────────┐ │
│   │ TIP-20 Factory        │ Fee Manager & AMM     │ Stablecoin Native DEX            │ │
│   │ (0x20fc...)           │ (0xfeec...)           │ (0xdec0...)                      │ │
│   │ Enshrined token engine│ Multi-stablecoin gas  │ On-chain order book for          │ │
│   │ + 32-byte memos       │ + dynamic conversion  │ tight FX / stablecoin pairs      │ │
│   ├───────────────────────┴───────────────────────┴──────────────────────────────────┤ │
│   │ TIP-403 Compliance & Policy Registry (0x403c...)                                 │ │
│   │ Role-based access control (TIP20Roles) & programmable transfer policies          │ │
│   └──────────────────────────────────────────────────────────────────────────────────┘ │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ EXECUTION LAYER: Reth SDK (Paradigm)                                                   │
│   • High-performance Rust-based EVM execution client                                   │
│   • Native support for standard Ethereum tooling (Foundry, Hardhat, Viem)              │
│   • Isolated payment lanes preventing DeFi trading congestion                          │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ CONSENSUS LAYER: Simplex BFT (Commonware)                                              │
│   • Pipelined Byzantine Fault Tolerant consensus engine                                │
│   • Sub-second deterministic finality (~0.6s block time)                               │
│   • Zero chain re-organizations; instant merchant settlement                           │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Execution Layer: Reth SDK Integration

Tempo’s execution environment is powered by the **Reth SDK**—the modular, performant Rust-based Ethereum client developed by Paradigm:
- **Rust Performance & Memory Safety:** Reth is engineered for maximal throughput, minimal memory overhead, and parallel state access. It allows Tempo to sustain thousands of transactions per second without running into the garbage collection pauses that constrain Go-based EVM clients (Geth).
- **Tooling Compatibility:** Because Reth implements full EVM compatibility, developers interact with Tempo using standard Solidity contracts, Foundry (`forge test` / `forge script`), Hardhat, and Viem (`viem/tempo`).
- **Precompile Enshrinement:** Rather than executing complex payment routing, fee conversion, and compliance logic in interpreted EVM bytecode, Tempo compiles these critical paths into native Rust precompiles mapped to fixed system addresses.

---

## 3. Consensus Engine: Simplex BFT (Commonware)

Tempo utilizes **Simplex Consensus**, a pipelined BFT consensus protocol implemented via Patrick O’Grady’s Commonware framework:
1. **Pipelined Block Proposals:** Unlike traditional consensus algorithms where block proposal, voting, and finalization occur sequentially across lengthy multi-second rounds, Simplex pipelines consensus votes across consecutive block heights.
2. **Sub-Second Finality (~0.6s):** Blocks achieve cryptographically irreversible deterministic finality in approximately 600 milliseconds under normal network conditions.
3. **Deterministic Settlement for Commerce:** For payment processors (Stripe, Bridge) and AI agents, 0.6s deterministic finality means transactions settle as fast as a traditional credit card authorization, eliminating the 12-minute wait times of Ethereum L1 or the 2-second block intervals of standard rollups.

---

## 4. Stablecoin-Native Gas & The Fee AMM Precompile (`0xfeec...`)

Traditional blockchains require users to fund a wallet with the chain’s native volatile token (e.g. ETH, SOL) before executing any transfer—even when transferring stablecoins. Tempo eliminates this friction through a native protocol-level gas abstraction pipeline:

### The Gas Lifecycle
1. **Gas Specified in TIP-20:** When submitting a transaction, the user or agent specifies the `feeToken`—any approved TIP-20 token (such as USDC, USDT, or EURC).
2. **Pre-Transaction Fee Escrow (`transfer_fee_pre_tx`):** Before executing the transaction body, the Tempo runtime invokes the Fee Manager precompile, transferring the estimated fee from the user’s TIP-20 balance into the Fee AMM escrow.
3. **Dynamic Fee AMM Conversion:** The Fee AMM automatically swaps the paid stablecoin into the validator's declared preferred reward token at live market rates.
4. **Post-Transaction Reconciliation (`transfer_fee_post_tx`):** Once execution concludes and the exact gas consumed is known, any excess escrowed fee is refunded back to the user’s account.
5. **Two-Hop Routing (TIP-1033):** If a user pays in an exotic or regional stablecoin (e.g. a localized EUR or SGD stablecoin) that lacks a direct pair with the validator’s reward token, the Fee AMM automatically routes through a liquid intermediate stablecoin (USDC) in a single atomic hook.

---

## 5. TIP-20 Enshrined Tokens & Native 32-Byte Transfer Memos

TIP-20 is Tempo’s native token standard, extending standard ERC-20 capabilities through precompiled architecture:

### 1. Built-In 32-Byte Transfer Memos (`bytes32 memo`)
In traditional ERC-20 tokens, attaching invoice numbers, merchant IDs, or order references requires deploying custom wrapper contracts, paying extra calldata fees, or emitting off-chain logs that require fragile indexer polling.  
TIP-20 embeds a **32-byte memo field directly into every native transfer function**:
```solidity
interface ITIP20 {
    function transferWithMemo(address to, uint256 amount, bytes32 memo) external returns (bool);
    function transferFromWithMemo(address from, address to, uint256 amount, bytes32 memo) external returns (bool);
    function getMemo(bytes32 txHash) external view returns (bytes32);
}
```
This enables:
- **Instant Merchant Reconciliation:** Stripe and enterprise ERPs immediately match incoming funds to specific order numbers without querying secondary databases.
- **Agent Task Settlement:** Autonomous agent marketplaces (`OpenX`) encode task fulfillment hashes directly in the transfer memo.

### 2. Role-Based Access Control (`TIP20Roles`) & Compliance Registry (`0x403c...`)
TIP-20 integrates with the **TIP-403 Compliance Registry**, allowing issuers (such as Circle, Paxos, or commercial banks) to enforce regulatory requirements (e.g. transfer restrictions, freeze capabilities, and KYC checks) at the precompile layer with mathematical certainty.

---

## 6. Dedicated Payment Lanes & Congestion Shielding

On general-purpose blockchains, sudden spikes in NFT minting, memecoin trading, or liquidation cascades cause gas prices to surge 100x, causing ordinary payment transactions to fail or become economically unviable.  
Tempo isolates blockspace into **Dedicated Payment Lanes**:
- Payments, merchant payouts, and agent micropayments operate in a protected, prioritized blockspace partition.
- Complex speculative transactions are routed into secondary lanes, ensuring that real-world payments maintain stable, predictable sub-cent fees regardless of broader market volatility.

---

## 7. Locked Sentence
> Tempo combines Paradigm's Reth Rust EVM, Commonware's Simplex BFT sub-second consensus, and an enshrined TIP-20 precompile layer with native 32-byte memos, establishing the first institutional-grade blockchain with native stablecoin gas.
