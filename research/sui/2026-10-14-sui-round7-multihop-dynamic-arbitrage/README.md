# Session — Sui Multi-Hop Dynamic Flash Loan Arbitrage (Round 7)

**Date:** 2026-10-14 (Wednesday)  
**Topic:** [Sui Network](../README.md)  
**Session Slug:** `2026-10-14-sui-round7-multihop-dynamic-arbitrage`  
**Status:** COMPLETE & VERIFIED ON-CHAIN  
**Live Transaction Digest:** [`E6G5TEWh3h6jTfYwtmj8MBvdw8FyttEKYfN5gc7Z1HZA`](https://suiscan.xyz/mainnet/tx/E6G5TEWh3h6jTfYwtmj8MBvdw8FyttEKYfN5gc7Z1HZA)  
**Checkpoint Sequence:** `333820337`  
**Execution Status:** `SUCCESS`  

---

## 1. Takeaways

1. **Combined Institutional Flash Loan (> $100k USD)**: Borrowed **`$153,500.00 USD`** (`100,000.00 USDC` + `50,000.00 SUI`) from DeepBook v3 with 0% fee linear hot-potato repayment, strictly exceeding the $100,000 USD institutional borrow floor.
2. **Depth-Weighted Dynamic Position Sizing**: Rather than fixed position sizing, dynamic allocation followed $\text{Allocation} = \min(100\%, \frac{\$25,000}{\text{Borrow}})$, safely partitioning dynamic capital from the flash loan quote coin to bound price impact within $1.0\text{ bps}$.
3. **Multi-Hop & Non-USDC Cross-Pair Arbitrage**: Successfully executed a 3-hop triangular arbitrage route: $\text{USDC} \rightarrow \text{DEEP (Bluefin DLMM)} \rightarrow \text{SUI (Cetus CLMM)} \rightarrow \text{USDC (FlowXV3 / Cetus)}$. The second leg operated completely in the non-USDC cross-pair `DEEP/SUI`.
4. **Multi-Pool Cross-DEX Execution**: The single atomic PTB spanned 4 DEX providers (DeepBook v3, Bluefin DLMM, Cetus CLMM, FlowXV3) and emitted 19 events on-chain with zero synthetic wallet swaps.
5. **Verified On-Chain Invariant ($\ge \$1.00$ USDC Profit)**: Move module `terminal_profit_guard::assert_min_profit_and_transfer` enforced `min_profit = 1_000_000` ($1.000000 USDC), delivering guaranteed profit into the operator treasury with ultra-low net gas fee (`0.000282 SUI` ~ $0.0003 USD).
6. **Settled in USDC**: Treasury retains `1.056932 USDC` safely returned post-settlement.

---

## 2. File Index

| # | File | What it covers | Read time |
|---|---|---|---|
| 0 | [`00-tldr.md`](./00-tldr.md) | Executive summary, on-chain parameters ledger, and verified digest link | 2 min |
| 1 | [`01-dynamic-funding-scan-and-multi-asset-matrix.md`](./01-dynamic-funding-scan-and-multi-asset-matrix.md) | Non-fixed borrow funding spectrum ($1k to $250k) and 66-permutation scan matrix | 5 min |
| 2 | [`02-triangular-multihop-cross-dex-arbitrage-architecture.md`](./02-triangular-multihop-cross-dex-arbitrage-architecture.md) | PTB sequence diagram, 3-hop triangular leg mechanics, and Move profit guard contract | 4 min |
| 3 | [`03-live-execution-telemetry-and-onchain-receipt.md`](./03-live-execution-telemetry-and-onchain-receipt.md) | Full 19-event on-chain audit, gas breakdown, treasury balance changes, and 7-round ledger | 4 min |

---

## 3. Cross-References

- **Parent Topic README**: [`research/sui/README.md`](../README.md)
- **Previous Session (Round 6)**: [`research/sui/2026-10-14-sui-dynamic-position-multihop-flashloan-arbitrage/README.md`](../2026-10-14-sui-dynamic-position-multihop-flashloan-arbitrage/README.md)
- **Execution Script**: [`live-onchain-sui-round7-multihop-arbitrage.ts`](file:///Users/phamdat/.flashloan-agent/flashloan-skill/scripts/live-onchain-sui-round7-multihop-arbitrage.ts)
- **Move Terminal Profit Guard**: [`terminal_profit_guard.move`](file:///Users/phamdat/.flashloan-agent/flashloan-skill/move/terminal-profit-guard/sources/terminal_profit_guard.move)
- **SuiScan Mainnet Transaction Explorer**: [`Tx E6G5TEWh3h6jTfYwtmj8MBvdw8FyttEKYfN5gc7Z1HZA`](https://suiscan.xyz/mainnet/tx/E6G5TEWh3h6jTfYwtmj8MBvdw8FyttEKYfN5gc7Z1HZA)

---

## 4. Locked Sentence

> By executing an atomic combined dual-asset flash loan of $153,500 USD (Tx: `E6G5TEWh3h6jTfYwtmj8MBvdw8FyttEKYfN5gc7Z1HZA`, Checkpoint: `333820337`) through 3-hop triangular cross-DEX routing across Bluefin, Cetus, and FlowXV3 with non-USDC cross-asset legs, the engine proved dynamic position sizing across expanded multi-pool corridors and verified on-chain treasury profit delivery of >= $1.00 USD ($1.000000 USDC).
