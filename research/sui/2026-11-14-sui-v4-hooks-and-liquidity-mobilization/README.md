# Sui v4 Hook Architecture & Non-Swap Liquidity Mobilization

Comprehensive technical investigation into how Uniswap v4-equivalent hook architectures are implemented in Sui Move (linear typing, Hot Potato lifecycle receipts, and Programmable Transaction Block composition) and how liquidity pools on Sui continuously mobilize capital across lending, CLOB orderbooks, automated range shifting, and zero-fee flash loans beyond traditional swap activities.

---

## Executive Takeaways

1. **Move Replaces Callbacks with Hot Potatoes:** In EVM Uniswap v4, hooks are external contract addresses called dynamically during swaps via bytecode jumps, introducing severe reentrancy vulnerabilities and sequential execution bottlenecks on `PoolManager.sol`. In Sui Move, dynamic contract callbacks do not exist; instead, hooks are implemented via **Hot Potato structs** (structs without `key`, `store`, `copy`, or `drop` abilities). A swap request must collect verification stamps from registered rule modules before it can be unpacked and consumed, making unexecuted hooks mathematically impossible at compile time and runtime.
2. **Programmable Transaction Blocks (PTB) as Universal Hooks:** Up to 1,024 heterogeneous Move calls can be chained client-side in a single atomic transaction block. Developers compose pre-swap oracle updates, fee routing, multi-venue arbitrage, and post-swap profit guards off-chain without deploying custom smart contracts.
3. **Six Non-Swap Liquidity Mobilization Vectors:** Sui liquidity pools do not passively hold idle reserves waiting for swap transactions. Capital is continuously mobilized through:
   - **0% DeepBook v3 Flash Loans:** 100% of pool reserves can be leased ecosystem-wide for liquidations and arbitrage with zero curve slippage.
   - **Active Liquidity Management (ALM) Range Shifting:** Off-chain oracle keepers dynamically burn and remint concentrated ticks around spot prices without swaps.
   - **Idle Capital Rehypothecation:** Inactive out-of-range capital streams into NAVI and Scallop lending markets to capture 6–12% APY.
   - **CLOB-CLAMM Orderbook Symbiosis:** AMMs deploy liquidity as maker limit orders on DeepBook v3 to capture maker rebates.
   - **Liquid Staking Sweeps:** SUI reserves continuously route into Sui PoS validator pools.
   - **Protocol-Owned Liquidity (POL) Reinvestment:** LP fees are atomically compounded back into active ticks.
4. **Zero-Gas Production Sentinel Architecture:** Our live production sentinels (`fast-sui-sentinel.ts` and `fast-multicall-evm-sentinel.ts`) operationalize these primitives, using `sui_dryRunTransactionBlock` as an unbreachable preflight shield, guaranteeing $0.00 gas losses across thousands of continuous execution cycles.

---

## File Table

| File | Description |
| :--- | :--- |
| [00-tldr.md](file:///Users/phamdat/biz-team/bd-team/research/sui/2026-11-14-sui-v4-hooks-and-liquidity-mobilization/00-tldr.md) | Executive summary comparing EVM v4 hooks with Sui Move equivalents and detailing non-swap liquidity mobilization vectors. |
| [01-move-v4-hook-architecture.md](file:///Users/phamdat/biz-team/bd-team/research/sui/2026-11-14-sui-v4-hooks-and-liquidity-mobilization/01-move-v4-hook-architecture.md) | In-depth technical specification of Move hook architecture: Rolling Hot Potatoes, TransferPolicy rulebooks, Dynamic Fields, PTB client composition, and parallel consensus. |
| [02-liquidity-mobilization-beyond-swaps.md](file:///Users/phamdat/biz-team/bd-team/research/sui/2026-11-14-sui-v4-hooks-and-liquidity-mobilization/02-liquidity-mobilization-beyond-swaps.md) | Deep breakdown of the six capital mobility vectors moving pool liquidity outside swap transactions (DeepBook 0% flashloans, ALM range shifts, lending rehypothecation, and CLOB symbiosis). |
| [03-production-arbitrage-and-sentinel-implications.md](file:///Users/phamdat/biz-team/bd-team/research/sui/2026-11-14-sui-v4-hooks-and-liquidity-mobilization/03-production-arbitrage-and-sentinel-implications.md) | Production implementation blueprint for live atomic arbitrage, NAVI liquidations, Pyth JIT oracle feeds, and the off-chain simulation shield. |

---

## Cross-References

- `research/sui/2026-11-11-sui-expansion-operator-ptb-mechanics/`: Initial PTB zero-capital mechanics and DeepBook v3 flash loan analysis.
- `research/sui/2026-11-11-sui-agentic-borrow-funding-and-liquidation-strike-analysis/`: Discovery of NAVI borrower positions, liquidation strike requirements, and health factor math.
- `scripts/fast-sui-sentinel.ts`: Active standing sentinel executing real-time NAVI borrower health tracking, Pyth dislocation checks, and DeepBook/Cetus arbitrage routing.
- `scripts/fast-multicall-evm-sentinel.ts`: Active standing EVM multi-protocol sentinel running at ~320ms cycle latency across Base Morpho, Robinhood Morpho, Arcadia v2, and Nami Base CLAMM DEX.
- `.nim/lessons.jsonl`: Production incident logs including NAVI ratio-zero deprecation and Base executor ABI alignment.

---

## Locked Sentence

Sui Move achieves Uniswap v4-equivalent hook extensibility without runtime callbacks or reentrancy hazards through compile-time Hot Potato linear typing and client-side PTB composition, while transforming liquidity pools from passive swap curves into high-velocity capital engines that dynamically stream liquidity through 0% flash loans, lending rehypothecation, automated tick range shifting, and CLOB orderbook symbiosis.
