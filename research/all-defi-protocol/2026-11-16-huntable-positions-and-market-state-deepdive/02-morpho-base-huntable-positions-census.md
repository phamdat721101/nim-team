# 02 — Morpho Base Huntable Positions Census

## 1. The High-Leverage LST/LRT Looping Hotlist

The highest-probability, immediate-strike opportunities on Base Mainnet are **correlated Liquid Staking (LST) and Liquid Restaking (LRT) recursive looping markets**. 

Because both collateral and loan assets are pegged to ETH, Morpho Blue curators set extremely high Liquidation Loan-to-Value (LLTV) parameters (94.5% to 96.5%). Consequently, borrowers lever up 10× to 25×, leaving razor-thin health factor buffers.

### Live Monitored Positions (Ranked by Strike Proximity):

| Market Pair | Borrower Address | Total Debt ($ USD) | Exact Health Factor | Buffer to Liq (bps) | Required Rate Drop | Addressable Bounty ($ USD) |
|---|---|---|---|---|---|---|
| **wstETH / WETH** | `0xc8DF827157AdAf693FCb0c6f305610C28De739FD` | **$368,141** | **1.01355** | **135.5 bps** | **-1.33%** | **+$16,566** |
| **weETH / WETH** | `0x13B3080AAAFE52192414aaE37cfE4f8889251BBB` | **$442,007** | **1.01405** | **140.5 bps** | **-1.38%** | **+$19,890** |
| **cbETH / WETH** | `0x0e2852b070fbF866acecb93DeC04b91F02804cFE` | **$264,147** | **1.01909** | **190.9 bps** | **-1.87%** | **+$11,887** |
| **weETH / WETH** | `0x793204156A55373487da09f69e771542fd117177` | **$331,450** | **1.02128** | **212.8 bps** | **-2.08%** | **+$14,915** |
| **cbETH / WETH** | `0xC42eaDE6AB740763c5942932Dd7c09C913644C45` | **$695,730** | **1.03362** | **336.2 bps** | **-3.25%** | **+$31,308** |
| **wstETH / WETH** | `0xCa14fd171214dd09Da5cc1Da5966C375380e8faF` | **$268,733** | **1.03409** | **340.9 bps** | **-3.30%** | **+$12,093** |
| **wstETH / WETH** | `0x5f5691805947a45DC0E4FB851C262b1f595AA48B` | **$346,572** | **1.03670** | **367.0 bps** | **-3.54%** | **+$15,596** |
| **wstETH / WETH** | `0xC955793F9a7572ED31D62ebfb25b933aa3e1283e` | **$848,446** | **1.03854** | **385.4 bps** | **-3.71%** | **+$38,180** |
| **cbETH / WETH** | `0x69aba798b92Ec4C06e9d89eb3a133A49cEA16DA5` | **$405,413** | **1.04445** | **444.5 bps** | **-4.26%** | **+$18,244** |
| **cbETH / WETH** | `0xe883426B4fc84A7f5cc86415CAbBef43E73a4CC8` | **$402,054** | **1.05912** | **591.2 bps** | **-5.58%** | **+$18,092** |
| **wstETH / WETH** | `0xD29c5660fEF9ACf356Bbb96AdbB988372C6A7650` | **$879,332** | **1.07143** | **714.3 bps** | **-6.67%** | **+$39,570** |
| **cbETH / WETH** | `0x3e212F136244465d8E524Fb658E6Daa1fb0593bF` | **$2,368,025** | **1.12926** | **1,292.6 bps** | **-11.45%** | **+$106,561** |

**Total Monitored LST/LRT Debt**: **$7,620,050 USD**  
**Total Addressable Liquidation Bounties**: **+$342,902 USD**

### Execution Mechanics for LST/LRT Liquidations:
1. **0-Fee Flashloan**: Borrow WETH from Morpho Blue or Balancer at 0% fee.
2. **Repay Debt**: Call `morpho.liquidate()` specifying `repaidShares`.
3. **Seize & Swap Collateral**: Seize `wstETH` / `weETH` / `cbETH` bonus collateral; swap directly to WETH via Aerodrome Slipstream CLAMM (`0x247545...`) or 1inch/Uniswap v3 (1–5 bps pool fee).
4. **Profit Extraction**: Repay the WETH flashloan; keep the remaining WETH in the `EIP7702BatchFlashExecutor` contract.

---

## 2. Fixed-Yield Pendle Principal Token (PT) Loans

Pendle Principal Tokens represent fixed-yield zero-coupon claims that mature on a specific date. As expiration approaches, their market price converges toward 1.0.

| Market Pair | Borrower Address | Total Debt ($ USD) | Exact Health Factor | Buffer (bps) | Drop to Strike | Bounty ($ USD) |
|---|---|---|---|---|---|---|
| **PT-sjEUR / jEUR** | `0x00F3f3303E94b0c0412Cf10b41477394179Fe58e` | **$10,761** | **1.01576** | **157.6 bps** | **-1.55%** | **+$484** |
| **PT-sjEUR / jEUR** | `0x6D5eDBb516a329c19E6E9E39D49C212D2F5C6Aa0` | **$542** | **1.02318** | **231.8 bps** | **-2.26%** | **+$24** |
| **PT-sjEUR / jEUR** | `0xe06526A9AaB93f76b68d0D73164f94b3DEB3D2f1` | **$4,582** | **1.06699** | **670.0 bps** | **-6.28%** | **+$206** |
| **PT-sjEUR / jEUR** | `0xacCeDC5B7682Bb9613D1C3dc32EbDF727Da559D5` | **$3,862** | **1.08265** | **826.5 bps** | **-7.63%** | **+$174** |

---

## 3. Volatile Collateral Markets (`cbBTC`, `cbXRP`, `cbETH`)

For volatile crypto assets on Base, surviving borrowers sit behind the post-cascade air pocket. However, as spot prices approach session lows, the liquidation ladder triggers automatically:

| Market Pair | Borrower Address | Debt ($ USD) | Current HF | Strike Price | Required Spot Drop |
|---|---|---|---|---|---|
| **cbBTC / eUSD** | `0x2cBBF4DE26fBae69990AeFAC46f59Ff6C918AB76` | **$1,585** | **1.08258** | **$60,250** | **-7.63%** |
| **cbBTC / VCHF** | `0x87aCAc58a3d3966be2B8238BD000576C8b3CAE0C` | **$17,347** | **1.16701** | **$55,870** | **-14.31%** |
| **cbXRP / USDC** | `0x9e47D06cfc2c10b41477394179Fe58e0a298112` | **$2,498** | **1.09960** | **$0.8712** | **-9.06%** |
| **cbBTC / USDC** | Cluster (2,064 positions) | **$60,500,000** | **1.0548–1.125** | **$62,010** | **-5.20% to -11.1%** |
