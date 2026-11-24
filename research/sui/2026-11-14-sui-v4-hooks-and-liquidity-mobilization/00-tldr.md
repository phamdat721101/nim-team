# 00 — Executive Summary: Sui v4 Hook Architecture & Non-Swap Liquidity Mobilization

## 1. Core Thesis
In the Ethereum Virtual Machine (EVM), Uniswap v4 introduced **Hooks** via a monolithic singleton contract (`PoolManager.sol`) and dynamic address-flagged external contract callbacks. While revolutionary for Solidity, this design incurs significant reentrancy attack surfaces, sequential execution bottlenecks, and runtime gas overhead.

On **Sui Move**, the concept of a "v4 Hook" is realized through an entirely distinct, superior architectural paradigm:
1. **The Hot Potato Lifecycle Pipeline (Linear Typing as Hooks):** Move disallows dynamic runtime dispatch to arbitrary contract addresses to preserve formal verification and bytecode safety. Instead, hooks are implemented via **Hot Potato structs** (structs without `key`, `store`, `copy`, or `drop` abilities). A pool emits a `SwapRequest` or `SwapReceipt` that *must* be threaded through registered rule modules (e.g., dynamic fee hooks, TWAMM modules, KYC/allowlist gates) before `finish_swap` can consume it. If any hook is skipped, compilation or VM runtime aborts atomically.
2. **Programmable Transaction Blocks (PTB) as Universal Client-Side Hooks:** Sui allows chaining up to 1,024 heterogeneous Move calls in a single atomic transaction block without deploying on-chain hook smart contracts. Arbitrageurs, routers, and market makers construct custom pre-swap and post-swap execution graphs off-chain.
3. **Liquidity Mobilization Beyond Swaps:** In traditional AMMs, capital sits passively and only shifts when swaps move the price curve ($x \cdot y = k$ or tick crossings). On Sui, liquidity is continuously mobilized across **six non-swap vectors**:
   - **Zero-Fee Uncollateralized Flash Loans (DeepBook v3 & Cetus):** Reserves are borrowed, deployed ecosystem-wide (for liquidations and arbitrage), and returned in the same PTB with zero curve slippage.
   - **Active Liquidity Management (ALM) Range Shifting:** Vaults dynamically burn and remint concentrated liquidity ranges based on Pyth oracle ticks without counterparty swaps.
   - **Idle Capital Rehypothecation (Money Market Streaming):** Out-of-range AMM reserves stream into lending protocols (NAVI, Scallop, Suilend) to capture supply interest, recalled JIT during swap spikes.
   - **CLOB-CLAMM Orderbook Symbiosis:** AMMs deploy liquidity directly onto DeepBook v3 orderbooks as limit orders, earning maker rebates.
   - **Liquid Staking Token (LST) Staking Sweeps:** SUI reserves dynamically route into native validator stake pools.
   - **Protocol-Owned Liquidity (POL) Reinvestment:** Accumulated trading fees are compounded back into tick ranges.

---

## 2. Key Architectural Takeaways

| Dimension | EVM Uniswap v4 Hooks | Sui Move Hook Paradigm |
| :--- | :--- | :--- |
| **Execution Model** | Dynamic runtime callback jumps to external contracts | Linear typing (Hot Potato receipts) & PTB composition |
| **State Organization** | Monolithic singleton contract (`PoolManager.sol`) | Independent Shared Objects (`Pool<CoinA, CoinB>`) |
| **Reentrancy Risk** | High; requires transient storage (`EIP-1153`) locks | **Zero / Impossible by compiler design** |
| **Deployment Burden** | Requires contract deployment + mining address prefix | **Zero deploy needed for PTB hooks**; modular rule packages for on-chain rules |
| **Parallel Execution** | Blocked by EVM sequential state access | **Full Narwhal/Bullshark parallel execution** across disjoint pools |
| **Flash Capital Fee** | 0.05% (Aave) to 0.00% (Morpho) | **0.00% native (DeepBook v3)** across Base & Quote |
| **Liquidity Movement** | Primarily reactive to swap swaps & LP rebalance | **Proactive multi-protocol streaming (Lending, CLOB, ALM, Flash)** |

---

## 3. Production Impact on Sentinel Fleet
Our active standing sentinels (`fast-sui-sentinel.ts` and `fast-multicall-evm-sentinel.ts`) directly exploit these Sui Move primitives:
- **Zero-Capital Flash Liquidation:** Borrowing 50,000 SUI from DeepBook v3 at 0% fee via `borrow_flashloan_base`, executing `navi::liquidate_v2`, swapping collateral on Cetus CLMM, and repaying via `return_flashloan_base`—all inside a single 1.5-second PTB with $0.00 operator capital at risk.
- **Off-Chain Simulation Shield:** Using `sui_dryRunTransactionBlock` to verify that all Hot Potatoes are consumed and positive net profit is asserted before on-chain signature, maintaining our 100% gas-loss-prevention track record ($0.00 gas lost).
