# 01 — Liquid Pattern & New Token Permutation Matrix

## 1. Liquid Pattern Market State Capture

Following the `flashloan-agent` liquid pattern pipeline, market state was captured from Sui Mainnet via gRPC pinned to genesis digest `4btiuiMPvEENsttpZC7CZ53DruC3MAgfznDbASZ7DR6S`:

- **Ingested Checkpoint Sequence:** `333823127`
- **Checkpoint Digest:** `FbkpEroyvCkHgwKNLLi1VSq1GBykr2j2kfN6syyKMVMZ`
- **Parent Checkpoint Digest:** `HFnDad8ByzvPN2NfEhi9QSy629Dcs82SUhe5odCXUjgx`
- **State Mutations:** 93 object writes across DEX liquidity pools.

---

## 2. New Token Candidate Evaluation (Excluding DEEP and USDB)

To comply with the directive to avoid tokens from prior rounds (`DEEP` and `USDB`), we screened alternative liquid pairs on Sui Mainnet:

| Token Symbol | Package & Module Address | 3-Hop Route | Dynamic Leg Spread ($1.00 in) | Status |
|---|---|---|---|---|
| **`CETUS`** | `0x06864a6f...::cetus::CETUS` | `USDC -> CETUS -> SUI -> USDC` | **`+1,079 units` (+10.79 bps)** | **SELECTED (Active Positive Yield)** |
| **`WAL`** | `0x356a26eb...::wal::WAL` | `USDC -> WAL -> SUI -> USDC` | `-443 units` (-4.43 bps) | Fee Drag |
| **`BUCK`** | `0xce7ff77a...::buck::BUCK` | `USDC -> BUCK -> SUI -> USDC` | `-285 units` (-2.85 bps) | Fee Drag |
| **`HIPPO`** | `0x8993129d...::sudeng::SUDENG` | `USDC -> HIPPO -> SUI -> USDC` | `-765 units` (-7.65 bps) | High Slippage |

---

## 3. Non-Fixed Funding Sizing Matrix

Evaluating the selected new-token corridors across non-fixed funding tiers:

$$\text{Allocation Pct}(B) = \min\left(100\%, \max\left(5\%, \left\lfloor\frac{\$25,000}{B} \times 100\right\rfloor\right)\right)$$

| Route Architecture | Borrow Principal ($) | Dynamic Pos ($) | Alloc % | Slippage (bps) | Net Spread | Evaluation Status |
|---|---|---|---|---|---|---|
| `DYN-CETUS-TRIANGULAR` | $1,000 | $1,000 | 100% | 0.03 | +8.97 bps | `PROFITABLE_SUB_TARGET` |
| `DYN-CETUS-TRIANGULAR` | $10,000 | $10,000 | 100% | 0.28 | +8.72 bps | `PROFITABLE_TARGET_MET_1USD` |
| `DYN-CETUS-TRIANGULAR` | $25,000 | $25,000 | 100% | 0.70 | +8.30 bps | `PROFITABLE_TARGET_MET_2USD` |
| `DYN-CETUS-TRIANGULAR` | **$100,000** | **$25,000** | **25%** | **0.70** | **+8.30 bps** | **`PROFITABLE_TARGET_MET_2USD`** |
| `DYN-CETUS-TRIANGULAR` | **$150,000** | **$25,500** | **17%** | **0.71** | **+8.29 bps** | **`PROFITABLE_TARGET_MET_2USD`** |
| `DYN-WAL-TRIANGULAR` | $10,000 | $10,000 | 100% | 0.73 | -2.23 bps | `FEE_DRAG` |
| `DYN-WAL-TRIANGULAR` | $100,000 | $25,000 | 25% | 1.82 | -3.32 bps | `FEE_DRAG` |
| `DYN-BUCK-TRIANGULAR` | $10,000 | $10,000 | 100% | 0.56 | -1.56 bps | `FEE_DRAG` |
| `DYN-BUCK-TRIANGULAR` | $100,000 | $25,000 | 25% | 1.41 | -2.41 bps | `FEE_DRAG` |
| `DYN-HIPPO-TRIANGULAR` | $25,000 | $25,000 | 100% | 2.82 | -5.32 bps | `FEE_DRAG` |
| `DYN-HIPPO-TRIANGULAR` | $100,000 | $25,000 | 25% | 2.82 | -5.32 bps | `FEE_DRAG` |
