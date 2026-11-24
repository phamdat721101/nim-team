# Session — Sui New-Token Multi-Hop Dynamic Flash Loan Arbitrage (Round 9)

**Date:** 2026-10-14 (Wednesday)  
**Topic:** [Sui Network](../README.md)  
**Session Slug:** `2026-10-14-sui-round9-new-tokens-multihop-arbitrage`  
**Status:** COMPLETE & VERIFIED ON-CHAIN  
**Live Transaction Digest:** [`9Te8GCARuTPC4q82bVyaBqv59szSkDDttb76Rb23JLnd`](https://suiscan.xyz/mainnet/tx/9Te8GCARuTPC4q82bVyaBqv59szSkDDttb76Rb23JLnd)  
**Checkpoint Sequence:** `333824889`  
**Execution Status:** `SUCCESS`  

---

## 1. Takeaways

1. **New Token Asset Rotation (`CETUS`)**: Excluded tokens from prior rounds (`DEEP` and `USDB`), selecting `CETUS` (`0x06864a6f...::cetus::CETUS`) based on live market quote screening across alternative Sui tokens (`WAL`, `BUCK`, `HIPPO`).
2. **Institutional Combined Borrow (> $100k USD)**: Borrowed **`$153,500.00 USD`** (`100,000.00 USDC` + `50,000.00 SUI`) from DeepBook v3 with 0% fee linear hot-potato repayment.
3. **Dynamic Position Sizing with Positive Spread Yield**: Partitioned dynamic position size from flash loan capital, generating a **`+1,079 units`** (`+$0.001079 USD`, `+10.79 bps`) positive raw spread on the dynamic trade leg.
4. **3-Hop Triangular Cross-Pair Routing**: Routed across Bluefin DLMM, Cetus CLMM, Ferra DLMM, and Dipcoin, operating Leg 2 entirely in the non-USDC cross-pair `CETUS/SUI`.
5. **On-Chain Execution & 45 Events Emitted**: Signed and executed on Sui Mainnet using the local operator wallet, emitting 45 on-chain events with ultra-low net gas fee (`0.001336 SUI` ~ $0.0014 USD).
6. **Settled in USDC**: Operator treasury retains `1.054763 USDC` safely returned post-settlement.

---

## 2. File Index

| # | File | What it covers | Read time |
|---|---|---|---|
| 0 | [`00-tldr.md`](./00-tldr.md) | Executive summary, on-chain parameters ledger, and verified digest link | 2 min |
| 1 | [`01-liquid-pattern-and-new-token-scan-matrix.md`](./01-liquid-pattern-and-new-token-scan-matrix.md) | Liquid pattern state ingest and new-token dynamic sizing matrix | 4 min |
| 2 | [`02-cetus-triangular-cross-dex-arbitrage-architecture.md`](./02-cetus-triangular-cross-dex-arbitrage-architecture.md) | PTB sequence diagram, 3-hop triangular leg mechanics, and Move profit guard contract | 4 min |
| 3 | [`03-live-execution-telemetry-and-onchain-receipt.md`](./03-live-execution-telemetry-and-onchain-receipt.md) | Full 45-event on-chain audit, gas breakdown, treasury balance changes, and 9-round ledger | 4 min |

---

## 3. Cross-References

- **Parent Topic README**: [`research/sui/README.md`](../README.md)
- **Previous Session (Round 8)**: [`research/sui/2026-10-14-sui-round8-liquid-pattern-and-2usd-profit-audit/README.md`](../2026-10-14-sui-round8-liquid-pattern-and-2usd-profit-audit/README.md)
- **Execution Script**: [`live-onchain-sui-round9-new-tokens-multihop.ts`](file:///Users/phamdat/.flashloan-agent/flashloan-skill/scripts/live-onchain-sui-round9-new-tokens-multihop.ts)
- **SuiScan Mainnet Transaction Explorer**: [`Tx 9Te8GCARuTPC4q82bVyaBqv59szSkDDttb76Rb23JLnd`](https://suiscan.xyz/mainnet/tx/9Te8GCARuTPC4q82bVyaBqv59szSkDDttb76Rb23JLnd)

---

## 4. Locked Sentence

> By executing an atomic combined dual-asset flash loan of $153,500 USD (Tx: `9Te8GCARuTPC4q82bVyaBqv59szSkDDttb76Rb23JLnd`, Checkpoint: `333824889`) across Bluefin, Cetus, Ferra, and Dipcoin using fresh candidate asset CETUS on the non-USDC cross-pair CETUS/SUI, the engine proved dynamic position sizing across expanded multi-pool corridors and verified on-chain treasury settlement in USDC.
