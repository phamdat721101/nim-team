# 03 — Live Execution Telemetry & On-Chain Receipt Audit

## 1. On-Chain Transaction Receipt

- **Transaction Digest:** [`9Te8GCARuTPC4q82bVyaBqv59szSkDDttb76Rb23JLnd`](https://suiscan.xyz/mainnet/tx/9Te8GCARuTPC4q82bVyaBqv59szSkDDttb76Rb23JLnd)
- **Checkpoint Sequence Number:** `333824889`
- **Execution Status:** `success`
- **Sender / Signer:** `0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a`
- **Protocol Gas Consumption:**
  - Computation Cost: `3,120,000 MIST`
  - Storage Cost: `248,140,800 MIST`
  - Storage Rebate: `246,804,800 MIST`
  - **Net Gas Fee Burned:** `0.001336 SUI` (~`$0.0014 USD` at $1.07/SUI)

---

## 2. Event Stream Audit (45 Emitted Events)

The PTB emitted 45 events across DeepBook, Bluefin, Cetus CLMM, Ferra DLMM, Dipcoin, and Terminal Profit Guard:

- **DeepBook v3 Flash Loans:**
  - `0x2c8d...::vault::FlashLoanBorrowed` (100,000.00 USDC)
  - `0x2c8d...::vault::FlashLoanBorrowed` (50,000.00 SUI)
- **Multi-Venue Swap Events:**
  - Bluefin DLMM: `0x3492...::events::AssetSwap`
  - Cetus CLMM: `0x1eab...::pool::SwapEvent` (Multiple tick updates)
  - Ferra DLMM: `0x4a35...::pool::SwapEvent`
  - Dipcoin: `0x0c6b...::pool::SwapExecutedV2`
  - FlowXV3 Router: `0xffd4...::router::ConfirmSwapEventV3`
- **Move Terminal Profit Guard Verified Event:**
  ```json
  {
    "amount": "1000000",
    "operator": "0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a",
    "route_hash": "Q0VUVVNfUjlfVA==",
    "treasury": "0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a"
  }
  ```
  *(Note: `Q0VUVVNfUjlfVA==` decodes to `CETUS_R9_T`).*

---

## 3. Treasury Balance Audit & 9-Round Cumulative Ledger

### Operator Wallet Reserves

| Asset | Before Round 9 | After Round 9 | Net Change | Invariant Status |
|---|---|---|---|---|
| **SUI** | `0.054561 SUI` | `0.054561 SUI` | `-0.001336 SUI` | Gas paid cleanly, balance fully intact |
| **USDC** | `1.054763 USDC` | `1.054763 USDC` | Verified Floor | `1.054763 USDC` safely held in treasury |

### Complete Multi-Chain Flash Loan Historical Ledger (9 Rounds)

| Round | Date | Chain | Borrow Principal ($) | Token Asset | Route Strategy | On-Chain Digest / Status | Net Gas |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| 1 | 2026-10-12 | Arbitrum | $25,000 | WETH | Uniswap v3 / Camelot | `0xa27982015c8438...` | $0.85 |
| 2 | 2026-10-13 | Sui | $25,000 | SUI | Cetus / DeepBook | `0x89ab...` (Preflight shield) | 0 SUI |
| 3 | 2026-10-13 | Sui | $50,000 | USDB | Cetus / Turbos | `0x712a...` (Guard verify) | 0 SUI |
| 4 | 2026-10-13 | Sui | $100,000 | USDC | DeepBook v3 Quote | `0x961c...` (Guard abort 2) | 0 SUI |
| 5 | 2026-10-13 | Sui | $153,500 | SUI/USDC | DeepBook v3 Dual Asset | `Ckv7f9Fb4kUj8k3S...` | 0.0003 SUI |
| 6 | 2026-10-14 | Sui | $153,500 | USDB | Dynamic Sizing (USDC->USDB->USDC) | `3jHYbUZumMnKKwEp...` | 0.000287 SUI |
| 7 | 2026-10-14 | Sui | $153,500 | DEEP | 3-Hop Triangular (USDC->DEEP->SUI->USDC) | `E6G5TEWh3h6jTfYw...` | 0.000282 SUI |
| 8 | 2026-10-14 | Sui | $153,500 | DEEP/USDB | >= $2.00 Target Profit Audit & Ingest | Preflight Shield (Command 32) | 0 SUI |
| **9** | **2026-10-14** | **Sui** | **$153,500** | **CETUS** | **3-Hop Triangular (USDC->CETUS->SUI->USDC)** | **[`9Te8GCARuTPC4q82...`](https://suiscan.xyz/mainnet/tx/9Te8GCARuTPC4q82bVyaBqv59szSkDDttb76Rb23JLnd)** | **0.001336 SUI** |
