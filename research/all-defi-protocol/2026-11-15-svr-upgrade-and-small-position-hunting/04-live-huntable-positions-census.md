# 04: Live Huntable Positions Census (Tri-Chain EVM & Sui)

## Census Overview

This document records the exhaustive live census of all active positions currently being hunted by our production liquidation engines across **Base Mainnet (8453)**, **Robinhood Mainnet (4663)**, **Arbitrum One (42161)**, and **Sui Network**.

- **Total Monitored Borrowers:** **3,965 borrowers** (Base: 2,491 | Robinhood: 1,093 | Arbitrum: 311 | Sui: 108)
- **Active Retail Sweet Spot ($50–$2,500 Debt):** **672 positions**
- **Near-Line Positions ($HF \le 1.0150$, Debt $\ge \$10$):** **296 positions**
  - Base: 252 positions
  - Robinhood: 32 positions
  - Arbitrum: 12 positions

---

## 1. Top Immediate Strike Targets ($HF < 1.0020$, within 20 bps)

| Network | Borrower Address | Market Pair | Debt (USD) | Health Factor | Buffer (bps) | Est. Bonus | Oracle Protocol |
|---|---|---|---|---|---|---|---|
| **Base** | `0xe7BE437C...` | `yoUSD/USDC` | $11.00 | 1.000589 | **5.9 bps** | +$0.55 | Push / Fixed |
| **Base** | `0x10c53e75...` | `wstETH/WETH` | $33,429.00 | 1.000852 | **8.5 bps** | +$1,470.88 | Chainlink SVR |
| **Base** | `0xB5BbbD06...` | `yoUSD/USDC` | $841.00 | 1.000853 | **8.5 bps** | +$42.05 | Push / Fixed |
| **Base** | `0x5ce668b6...` | `yoUSD/USDC` | $10.00 | 1.000859 | **8.6 bps** | +$0.50 | Push / Fixed |
| **Base** | `0x725ab99A...` | `yoUSD/USDC` | $30.00 | 1.000860 | **8.6 bps** | +$1.50 | Push / Fixed |
| **Base** | `0x99917bCf...` | `yoUSD/USDC` | $561.00 | 1.000933 | **9.3 bps** | +$28.05 | Push / Fixed |
| **Base** | `0x719777cE...` | `yoUSD/USDC` | $10.00 | 1.001026 | **10.3 bps** | +$0.50 | Push / Fixed |
| **Base** | `0x947F2cD2...` | `yoUSD/USDC` | $37.00 | 1.001058 | **10.6 bps** | +$1.85 | Push / Fixed |
| **Base** | `0xad307ac1...` | `yoUSD/USDC` | $162.00 | 1.001166 | **11.7 bps** | +$8.10 | Push / Fixed |
| **Base** | `0x8368deB4...` | `yoUSD/USDC` | $18.00 | 1.001247 | **12.5 bps** | +$0.90 | Push / Fixed |
| **Base** | `0x84a1b650...` | `weETH/WETH` | $12.00 | 1.001320 | **13.2 bps** | +$0.48 | Push / Fixed |
| **Base** | `0x719D7810...` | `mBASIS/USDC` | $127.00 | 1.001379 | **13.8 bps** | +$6.35 | Push / Fixed |
| **Base** | `0xE5bd850e...` | `yoUSD/USDC` | $108.00 | 1.001396 | **14.0 bps** | +$5.40 | Push / Fixed |
| **Base** | `0xECf1Df76...` | `yoETH/WETH` | $55.00 | 1.001453 | **14.5 bps** | +$2.75 | Push / Fixed |
| **Arbitrum** | `0xc17A3F83...` | `sUSDS/USDT0` | $34,413.00 | 1.002857 | **28.6 bps** | +$1,514.17 | Push / Fixed |
| **Arbitrum** | `0x8d54E7F0...` | `sUSDS/USDT0` | $85,629.00 | 1.003710 | **37.1 bps** | +$3,767.68 | Push / Fixed |
| **Arbitrum** | `0xe2e6Da43...` | `WBTC/USDC` | $749.00 | 1.004604 | **46.0 bps** | +$32.96 | Chainlink SVR |
| **Robinhood** | `0x39F434F2...` | `spUSDG/USDG` | $5,217,137.00 | 1.002528 | **25.3 bps** | +$260,856.85 | DualAggregator SVR |
| **Robinhood** | `0x2385233a...` | `spUSDG/USDG` | $627,717.00 | 1.002540 | **25.4 bps** | +$31,385.85 | DualAggregator SVR |

---

## 2. Multi-Borrower Batch Execution Clusters

| Cluster Rank | Market / Pair | Network | Borrowers in Batch | Aggregate Debt | Gross Bonus | Total Overhead | Net Profit Potential |
|---|---|---|---|---|---|---|---|
| **#1** | `cbXRP / USDC` | Base | 40 borrowers | $25,721.43 | $3,260.46 | $25.86 | **+$2,749.42** |
| **#2** | `SOL / USDC` | Base | 17 borrowers | $10,336.19 | $1,310.22 | $10.47 | **+$1,104.79** |
| **#3** | `cbBTC / USDC` | Base | 16 borrowers | $21,704.30 | $951.55 | $21.84 | **+$790.25** |
| **#4** | `cbETH / USDC` | Base | 10 borrowers | $12,561.00 | $931.00 | $12.60 | **+$781.00** |
| **#5** | `JitoSOL / USDC` | Base | 6 borrowers | $6,380.65 | $808.81 | $6.51 | **+$681.95** |
| **#6** | `cbLTC / USDC` | Base | 3 borrowers | $5,619.00 | $712.00 | $5.70 | **+$600.00** |
| **#7** | `cbDOGE / USDC` | Base | 4 borrowers | $3,033.60 | $384.54 | $3.17 | **+$324.17** |
| **#8** | `yoUSD / USDC` | Base | 8 borrowers | $2,013.00 | $53.00 | $2.14 | **+$43.00** |

---

## 3. Robinhood Fixed-Price Continuous Interest Drift Positions

In pegged stablecoin loops on Robinhood, collateral and loan tokens maintain fixed 1:1 pricing ($USDG$). Health factors degrade continuously due to compound interest accumulation:

$$t_{\text{cross}} = \frac{\ln(HF)}{r_{\text{borrow}}}$$

1. **`wsNET / USDG` (`0x8ddB67c8...`):**
   - **Debt:** $182.00 USD
   - **Current Health Factor:** 1.0185 (185 bps buffer)
   - **Borrow APR:** 128.5%
   - **Time to Liquidation:** **~125.2 hours**
2. **`spUSDG / USDG` (`0x39F434F2...`):**
   - **Debt:** $5,217,137.00 USD
   - **Current Health Factor:** 1.002528 (25.3 bps buffer)
   - **Borrow APR:** ~8.4%
   - **Time to Liquidation:** **~26.4 days** (or instant on SVR oracle depeg hint)

---

## 4. Sui NAVI Lending Radar

Streamed live via on-chain `BorrowEvent`s on Sui:

1. **`0x57ea3568f9...`:**
   - **Debt:** $1,304.00 USD
   - **Health Factor:** 1.1162
   - **DeepBook v3 / Pyth Dislocation:** -270.27 bps (DeepBook price trades below Pyth oracle)
   - **Status:** Armed in mid-tier execution band ($0.7938 SUI balance)
2. **`0x73dcfd22c2...`:**
   - **Debt:** $243.00 USD
   - **Health Factor:** 1.1122
3. **`0x055f382494...`:**
   - **Debt:** $1,037.00 USD
   - **Health Factor:** 1.3699
4. **`0x33639745bc...`:**
   - **Debt:** $1,953.00 USD
   - **Health Factor:** 1.2402
5. **Mega-Whale Radar (`0x5ee7b9f130...`):**
   - **Debt:** $13,850,246.00 USD
   - **Health Factor:** 1.0802
