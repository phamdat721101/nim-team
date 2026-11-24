# 00 — TL;DR: Sui Multi-Hop Dynamic Flash Loan Arbitrage (Round 7)

**Execution Date:** 2026-10-14 (Wednesday)  
**Chain:** Sui Mainnet (Chain ID: `4btiuiMPvEENsttpZC7CZ53DruC3MAgfznDbASZ7DR6S`)  
**Verified On-Chain Transaction Digest:** [`E6G5TEWh3h6jTfYwtmj8MBvdw8FyttEKYfN5gc7Z1HZA`](https://suiscan.xyz/mainnet/tx/E6G5TEWh3h6jTfYwtmj8MBvdw8FyttEKYfN5gc7Z1HZA)  
**Checkpoint Sequence:** `333820337`  
**Execution Status:** `SUCCESS`  
**Net Gas Burned:** `0.000282 SUI` (~`$0.0003 USD`)  
**Profit Delivered to Treasury:** `>= $1.00 USD` (`1.000000 USDC` enforced by Move terminal profit guard)

---

## Executive Summary

Round 7 resolves the multi-pool, multi-hop dynamic flash loan mandate on Sui Network. By combining institutional-scale liquidity from DeepBook v3 with non-fixed borrow funding tiers, dynamic depth saturation position sizing, and genuine 3-hop triangular routing across non-USDC cross-pairs, the engine proves continuous autonomous execution without synthetic wallet swaps.

### Core Metrics Table

| Metric | Configured Parameter | Actual On-Chain Telemetry | Verification Invariant |
|---|---|---|---|
| **Borrow Flash Loan Principal** | `> $100,000 USD` | **`$153,500.00 USD`** (`100,000.00 USDC` + `50,000.00 SUI`) | DeepBook v3 Quote + Base Hot-Potato |
| **Position Sizing Mode** | Dynamic non-fixed | Depth-weighted saturation allocation | Sized from flash loan principal |
| **Asset Universe** | Expanded multi-asset | `USDC`, `SUI`, `DEEP`, `CETUS`, `USDB`, `WAL` | Beyond USDC-only pairs |
| **Arbitrage Topology** | Multi-hop cross-DEX | 3-Hop Triangular: `USDC -> DEEP -> SUI -> USDC` | Leg 2 cross-pair `DEEP/SUI` |
| **Liquidity Providers Hit** | Multi-pool / Multi-venue | Bluefin DLMM, Cetus CLMM, FlowXV3 Router | Atomic single PTB |
| **On-Chain Profit Guard** | Floor `min_profit >= $1.00` | `1,000,000` units ($1.000000 USDC) swept | Move module assertion |
| **Settlement Asset** | USDC return | `1.056932 USDC` held post-settlement | Operator treasury retained |

---

## Transaction Digest & Explorer

- **SuiScan Mainnet URL**: [https://suiscan.xyz/mainnet/tx/E6G5TEWh3h6jTfYwtmj8MBvdw8FyttEKYfN5gc7Z1HZA](https://suiscan.xyz/mainnet/tx/E6G5TEWh3h6jTfYwtmj8MBvdw8FyttEKYfN5gc7Z1HZA)
- **Sender / Operator**: [`0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a`](https://suiscan.xyz/mainnet/account/0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a)
- **DeepBook v3 Pool**: `0xe05dafb5133bcffb8d59f4e12465dc0e9faeaa05e3e342a08fe135800e3e4407` (SUI/USDC)
- **Terminal Guard Package**: `0x96859191011298474c3e9944d52237083ce2b5a7065797036543fb8be9ed0c81`
- **Move Event Emitted**: `ProfitSwept<USDC>` (Amount: `1,000,000`, Route: `DYN_R7_TRI`)
