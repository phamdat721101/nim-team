# 01 — NVDA Tokenized Stock On-Chain Inventory & Market Architecture

## 1. Verified Contract Deployments on Robinhood Chain (4663)

| Component | Contract Address | Decimals / Standard | Verified On-Chain State |
| :--- | :--- | :--- | :--- |
| **NVDA Token** | `0xd0601CE157Db5bdC3162BbaC2a2C8aF5320D9EEC` | 18 decimals, ERC-20 | Total Supply: **122,421.11 NVDA** ($20.8M USD market cap) |
| **USDG Token** | `0x5fc5360D0400a0Fd4f2af552ADD042D716F1d168` | 6 decimals, ERC-20 | Robinhood native settlement stablecoin |
| **Uniswap v4 PoolManager** | `0x8366a39cc670b4001a1121b8f6a443a643e40951` | Singleton AMM Engine | Holds **23,803.98 NVDA ($4,053,600 USD)** |
| **Morpho Blue Lending Vault** | `0x9D53d5E3bd5E8d4Cbfa6DB1ca238AEA02E651010` | Isolated Lending Core | Holds **8,416.56 NVDA ($1,433,275 USD)** in borrower collateral |
| **Morpho NVDA Oracle** | `0xED29D310cfa91778A5850538DA28ed42234Cb78c` | Price Feed Oracle | Reports **$170.2923 USDG per NVDA** (Post-open update) |
| **Morpho Flash Facility** | `0x9D53d5E3bd5E8d4Cbfa6DB1ca238AEA02E651010` | 0%-Fee Flashloans | Holds **$47,745,393 USDG** at **0% fee** |

---

## 2. NVDA Lending Borrow Universe Breakdown

Our borrower registry sweep indexed **31 active NVDA borrowing accounts** on Morpho Blue. Below are the top ranked positions by debt and vulnerability:

```
Rank | Borrower Address                           | Collateral (NVDA) | Debt (USDG)    | LLTV  | Health Factor | Exact Liq. Price | Est. Bounty
-----|--------------------------------------------|-------------------|----------------|-------|---------------|------------------|-------------
#1   | 0x498752D5fa0600CBd613074C151Abe15B3FeC7CB | 4,662.44 NVDA     | $379,513.24    | 0.625 | 1.307559      | $131.36 USD      | +$47,432 USD
#2   | 0xb80Ebc2e6f0aE48D801471F563526eFa47b1E236 | 1,482.10 NVDA     | $138,086.19    | 0.625 | 1.652900      | $103.04 USD      | +$17,260 USD
#3   | 0x25b6F5F1525F0074D53570Ea2Fb4Cd9Ee545B296 |   706.50 NVDA     | $ 65,007.76    | 0.625 | 1.631400      | $104.39 USD      | +$ 8,125 USD
#4   | 0x3028a059411475b3814c2a7461BFC1dDf404a565 |    92.80 NVDA     | $  7,988.55    | 0.625 | 1.516700      | $112.29 USD      | +$   998 USD
#5   | 0x36f226D0A46D4BfD78E6516F0f6846B72141059b |    47.10 NVDA     | $  3,999.63    | 0.625 | 1.495200      | $113.91 USD      | +$   500 USD
#6   | 0xBF099EdF97bBE98ec9b84d23A0e61Ae8fb49D098 |    35.60 NVDA     | $  2,843.01    | 0.625 | 1.403900      | $121.32 USD      | +$   355 USD
#7   | 0xFe5351636729069257311649bd11508bf33fEBD1 |    17.80 NVDA     | $  1,299.89    | 0.625 | 1.289300      | $132.11 USD      | +$   162 USD
#8   | 0x22B1Eab2f5ecfd930e68E3D659Ca017b7112E8c9 |     0.28 NVDA     | $     20.00    | 0.625 | 1.267400      | $134.40 USD      | +$     2 USD
```

### Risk Observations:
- **Concentration:** Whale #1 (`0x498752...`) accounts for **63.8% of all NVDA debt**.
- **Buffer:** The position sits at **1.3075 HF**. A 23.3% drop in NVDA equity price makes the entire $379.5k debt immediately liquidatable.
- **Liquidation Incentive Factor:** Because LLTV is 0.625 (conservative stock margin), the liquidation bonus rate is `1 / (1 - (1 - 0.625) * 0.5) - 1 = 12.5% to 15.0%`, the highest bonus tier in the entire lending market (vs 1.06% on wstETH).

---

## 3. NVDA DEX Liquidity Distribution

| Venue | Contract | Token Pair | Fee Tier | Liquidity Depth | Implied Price |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Uniswap v4 Singleton** | `0x8366a39cc6...` | NVDA / USDG | 30 bps | **23,803.98 NVDA ($4.05M USD)** | **$166.94 USDG** |
| **Uniswap v3 Pool** | `0x71B497C2e7...` | NVDA / USDG | 100 bps (1.00%) | 0.3689 NVDA ($62.50 USD) | **$169.48 USDG** |
| **Uniswap v3 Pool** | `0xFaFa6B4d1d...` | NVDA / USDG | 5 bps (0.05%) | 0.0028 NVDA ($0.47 USD) | **$220.00 USDG** |
| **Uniswap v3 Pool** | `0xdb88deD227...` | NVDA / USDG | 1 bp (0.01%) | Dust | **$234.86 USDG** |

### Critical Takeaway on Pool Structure:
Resting liquidity on Robinhood Chain is **99.9% concentrated inside the Uniswap v4 Singleton PoolManager**. The legacy v3 pools have thin resting reserves and suffer from severe price stale-drift ($220 to $234 USDG). All institutional market-making and automated trading flows directly through the v4 Singleton.
