# 00 — TL;DR: Real-Time On-Chain Liquidation Risk Radar

**Topic:** [`n-payment`](../README.md)  
**Date:** 2026-09-23  
**Target Networks:** Arbitrum One (`chain_id: 42161`)  
**Target Protocols:** Aave v3 (`0x794a61358D6845594F94dc1DB02A252b5b4814aD`), Dolomite Margin (`0x6Bd780E7fDf01D77e4d475c821f1e7AE05409072`), Pendle Finance  
**Scanned Block Range:** Pinned block `508,163,016` (Lookback: 100,000 blocks)  

---

## Executive Summary

A real-time on-chain scan of 100,000 blocks on Arbitrum One identified **96 active borrow positions with Health Factor ($HF$) below $2.00$**, with **15 positions in urgent / upcoming liquidation territory** ($HF \le 1.15$).

The scan revealed three distinct liquidation time drivers:
1. **Critical Price-Shock Immediacy ($HF \le 1.05$):** Positions where a collateral price dip of less than **$5\%$** triggers instant on-chain liquidation.
2. **Fixed Duration Expiry ($TTM \le 21.4\text{ days}$):** Fixed-term Pendle PT positions (e.g. `PT-sUSDai-15OCT2026`) requiring rollover before maturity collapse.
3. **Compound Interest Accrual Drift ($TTL_{\text{drift}} \le 30-60\text{ days}$):** Leveraged stablecoin-debt positions where debt expands at 5–8% borrow APY until $HF \to 1.00$.

---

## Top High-Risk Borrow Positions Ranked by Liquidation Proximity

| # | Borrower Address | Protocol | Collateral (USD) | Debt (USD) | Health Factor | Distance to Liq. ($\Delta P_{\text{liq}}$) | Estimated Time to Liquidation ($TTL$) | Risk Tier |
|:---:|:---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **1** | [`0x9f25248e8465a4a5106948615c6Db2ed1E1b9052`](https://arbiscan.io/address/0x9f25248e8465a4a5106948615c6Db2ed1E1b9052) | Aave v3 | **$47,271.09** | **$36,912.76** | **`1.0337`** | **`-3.26%`** | **Imminent (Hours to Days)** | `CRITICAL` |
| **2** | [`0xee99AdCe943ebc1F0fB06835c61138317Bb8f538`](https://arbiscan.io/address/0xee99AdCe943ebc1F0fB06835c61138317Bb8f538) | Aave v3 | **$1,060.30** | **$787.04** | **`1.0508`** | **`-4.84%`** | **Imminent (Hours to Days)** | `CRITICAL` |
| **3** | [`0xC358F7803a0a28afe56B5BBCE157664Fe5e1624d`](https://arbiscan.io/address/0xC358F7803a0a28afe56B5BBCE157664Fe5e1624d) | Aave v3 | **$95,199.52** | **$75,622.07** | **`1.0566`** | **`-5.36%`** | **< 48 Hours on Volatility** | `CRITICAL` |
| **4** | [`0x0516e384278e4a4b3496f7aF24B9C9100D16C566`](https://arbiscan.io/address/0x0516e384278e4a4b3496f7aF24B9C9100D16C566) | Aave v3 | **$1,219.88** | **$966.13** | **`1.0606`** | **`-5.72%`** | **< 3 Days on Volatility** | `HIGH` |
| **5** | [`0x11573e51f776160d5FdbF6B2CE2249a754c55062`](https://arbiscan.io/address/0x11573e51f776160d5FdbF6B2CE2249a754c55062) | Aave v3 | **$5,301.04** | **$4,319.22** | **`1.1038`** | **`-9.40%`** | **< 7 Days on Market Swing** | `HIGH` |
| **6** | [`0xf534563e8734989464506377f97D3B36f6F9E7E1`](https://arbiscan.io/address/0xf534563e8734989464506377f97D3B36f6F9E7E1) | Aave v3 | **$67,034.94** | **$50,193.77** | **`1.1117`** | **`-10.05%`** | **< 10 Days** | `HIGH` |
| **7** | [`0x76E4772D17437B3fFa7b241eD56644844C2576AA`](https://arbiscan.io/address/0x76E4772D17437B3fFa7b241eD56644844C2576AA) | Dolomite / Pendle | **$99,330.70** | **$75,000.00** | **`1.1257`** | **`-0.51%`** | **21.4 Days (Oct 15 Expiry)** | `EXPIRY_RISK` |
| **8** | [`0xF4F25FbFaFf48AB0B9bc9D024b039a8676A85031`](https://arbiscan.io/address/0xF4F25FbFaFf48AB0B9bc9D024b039a8676A85031) | Aave v3 | **$1,597.61** | **$1,104.01** | **`1.1287`** | **`-11.41%`** | **< 14 Days** | `ELEVATED` |
| **9** | [`0x408dCf31e16b438a86fe01e258cD357651Aa7B3F`](https://arbiscan.io/address/0x408dCf31e16b438a86fe01e258cD357651Aa7B3F) | Aave v3 | **$3,705.04** | **$2,757.01** | **`1.1288`** | **`-11.41%`** | **< 14 Days** | `ELEVATED` |
| **10** | [`0x34251cF9e42e49AEeCc4291E38214764fFc3bB30`](https://arbiscan.io/address/0x34251cF9e42e49AEeCc4291E38214764fFc3bB30) | Aave v3 | **$29,605.41** | **$20,500.63** | **`1.1298`** | **`-11.49%`** | **< 14 Days** | `ELEVATED` |
| **11** | [`0x2E4634304d58856D003545BADbfef5ec1A442c1D`](https://arbiscan.io/address/0x2E4634304d58856D003545BADbfef5ec1A442c1D) | Aave v3 (Whale) | **$810,083.76** | **$589,485.85** | **`1.1335`** | **`-11.78%`** | **< 14 Days ($589k at risk)** | `WHALE_RISK` |
| **12** | [`0xf85Db10Cc20c1CF497228A51aA6796F1cfEad695`](https://arbiscan.io/address/0xf85Db10Cc20c1CF497228A51aA6796F1cfEad695) | Aave v3 | **$1,632.89** | **$1,118.47** | **`1.1387`** | **`-12.18%`** | **< 21 Days** | `ELEVATED` |
| **13** | [`0x1904816D82E35486835a8FfF1C79B111f1C128Df`](https://arbiscan.io/address/0x1904816D82E35486835a8FfF1C79B111f1C128Df) | Aave v3 | **$9,818.37** | **$7,193.30** | **`1.1465`** | **`-12.78%`** | **< 21 Days** | `ELEVATED` |
| **14** | [`0x662063A6e8196edDBbB561BF9b1464c34B15A615`](https://arbiscan.io/address/0x662063A6e8196edDBbB561BF9b1464c34B15A615) | Aave v3 | **$10,014.89** | **$6,805.90** | **`1.1478`** | **`-12.87%`** | **< 21 Days** | `ELEVATED` |
| **15** | [`0x4C2707eC572416256c939Ca9cc653ACbB1473145`](https://arbiscan.io/address/0x4C2707eC572416256c939Ca9cc653ACbB1473145) | Aave v3 | **$36,828.32** | **$26,916.65** | **`1.1493`** | **`-12.99%`** | **< 21 Days** | `ELEVATED` |

---

## Key Risk Takeaways

1. **Top Critical Position (`0x9f25248e...`):** Holds 7.99 WETH + 0.252 WBTC + 4,502 USDT against 5.80 WETH + 2.27 wstETH + 9,468 GHO debt. Health factor is **`1.0337`**. A drop of only **3.26%** in ETH price triggers liquidation of **$36,912.76** in debt.
2. **Whale Account at Risk (`0x2E463430...`):** Holds **$810,083.76 USD** in collateral (226 WETH + 204k USDC) against **$589,485.85 USD** in debt (178k USDC + 153.5 WETH). With $HF = 1.1335$, an 11.78% downward move in ETH creates over **half a million dollars** in liquidatable debt.
3. **Maturity Rollover Sentinel (`0x76E4772D...`):** Leveraged PT-sUSDai carry on Dolomite with **$75,000 USD** debt has an upcoming hard deadline on **October 15, 2026 (21.4 days)** where PT discount collapses to zero, requiring an automated Balancer flash rollover.
