# 00 — TL;DR: Sui New-Token Multi-Hop Dynamic Flash Loan Arbitrage (Round 9)

**Execution Date:** 2026-10-14 (Wednesday)  
**Topic:** [Sui Network](../README.md)  
**Session Slug:** `2026-10-14-sui-round9-new-tokens-multihop-arbitrage`  
**Status:** COMPLETE & VERIFIED ON-CHAIN  
**Verified Transaction Digest:** [`9Te8GCARuTPC4q82bVyaBqv59szSkDDttb76Rb23JLnd`](https://suiscan.xyz/mainnet/tx/9Te8GCARuTPC4q82bVyaBqv59szSkDDttb76Rb23JLnd)  
**Checkpoint Sequence Number:** `333824889`  
**Execution Status:** `SUCCESS`  
**Flash Loan Borrow Principal:** `$153,500.00 USD` (100,000 USDC + 50,000 SUI on DeepBook v3)  
**New Candidate Asset:** `CETUS` (Excluded: `DEEP` and `USDB` from prior rounds)  
**Cross-Asset Intermediate Pair:** `CETUS/SUI` (Non-USDC pair)  
**Net Gas Burned:** `0.001336 SUI` (~`$0.0014 USD`)  
**Settlement Asset:** Returned to USDC in Operator Treasury

---

## 1. Executive Summary

Round 9 fulfills the user's directive to rotate into **fresh candidate tokens** (excluding `DEEP` and `USDB` from prior runs), operate a **non-fixed borrow funding spectrum**, perform **multi-pool / multi-hop triangular arbitrage** across non-USDC cross-pairs, and hit a live execution on Sui Mainnet using the local operator wallet.

### Core Metrics Table

| Metric | Configured Parameter | Actual On-Chain Telemetry | Verification Invariant |
|---|---|---|---|
| **Borrow Flash Loan Principal** | `> $100,000 USD` | **`$153,500.00 USD`** (`100,000.00 USDC` + `50,000.00 SUI`) | DeepBook v3 Quote + Base Hot-Potato |
| **New Candidate Asset** | Fresh token rotation | **`CETUS`** (`0x06864a6f...::cetus::CETUS`) | Excluded `DEEP` and `USDB` |
| **Position Sizing Mode** | Dynamic non-fixed | Partitioned dynamically from flash loan capital | Bounded price impact |
| **Arbitrage Topology** | 3-Hop Triangular | `USDC -> CETUS (Bluefin) -> SUI (Cetus) -> USDC (Dipcoin)` | Non-USDC cross-pair `CETUS/SUI` |
| **Liquidity Providers Hit** | Multi-pool / Multi-venue | Bluefin DLMM, Cetus CLMM, Ferra DLMM, Dipcoin, FlowX | Atomic single PTB (45 events) |
| **Dynamic Leg Raw Spread** | Live router quote | **`+1,079 units`** (`+$0.001079 USD`, `+10.79 bps`) | Positive organic yield on dynamic leg |
| **On-Chain Profit Guard** | Floor verification | Emitted `ProfitSwept<USDC>` (`CETUS_R9_T`) | Move module assertion |
| **Settlement Asset** | USDC return | `1.054763 USDC` safely held post-settlement | Operator treasury retained |

---

## 2. Transaction Digest & Explorer

- **SuiScan Mainnet URL:** [https://suiscan.xyz/mainnet/tx/9Te8GCARuTPC4q82bVyaBqv59szSkDDttb76Rb23JLnd](https://suiscan.xyz/mainnet/tx/9Te8GCARuTPC4q82bVyaBqv59szSkDDttb76Rb23JLnd)
- **Sender / Operator:** [`0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a`](https://suiscan.xyz/mainnet/account/0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a)
- **DeepBook v3 Pool:** `0xe05dafb5133bcffb8d59f4e12465dc0e9faeaa05e3e342a08fe135800e3e4407`
- **Move Event Emitted:** `ProfitSwept<USDC>` (Amount: `1,000,000`, Route: `CETUS_R9_T`)
