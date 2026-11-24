# 02 — Comprehensive Catalog of Tokenized US Stocks & RWAs

**Session:** `2026-11-19-us-stock-flashloan-universe-and-execution-matrix`  
**Evidence Sources:**  
- Robinhood Chain Stock Factory (`0x4783c67b...`) & Implementation (`0xb35490d6...`)  
- [`scripts/lib/rh-stock-v4-pools.json`](../../../scripts/lib/rh-stock-v4-pools.json)  
- [`scripts/logs/borrower-registry.json`](../../../scripts/logs/borrower-registry.json)  
- [`scripts/arbitrum-tokenized-stocks-flashloan-arbitrage.ts`](../../../scripts/arbitrum-tokenized-stocks-flashloan-arbitrage.ts)  

---

## 1. Robinhood Chain Tokenized Equities Infrastructure

Robinhood Chain hosts **212 tokenized equity contracts**, of which **202 have active circulating supply**:

| Contract Role | On-Chain Address | Specification / Bytecode |
|---|---|---|
| **Stock Token Factory** | `0x4783c67b63de2b358ac5951a7d41f47a38f3c046` | Deploys upgradeable ERC-20 equity proxies via `topic0 0xd9b0c6a1...` |
| **Beacon Controller** | `0xe10b6f6b275de231345c20d14ab812db62151b00` | Points to immutable implementation bytecode across all 212 proxies |
| **Implementation** | `0xb35490d6f9163DE4F80d88dc75c3516eb64C5aE2` | 11,614 bytes bytecode containing `uiMultiplier()`, `isBlocked()`, `mint()`, `burn()` |
| **USDG Stablecoin** | `0x5fc5360d0400a0fd4f2af552add042d716f1d168` | Primary quote and borrow currency on Robinhood Chain |
| **Morpho Blue Lending** | `0x9D53d5E3bd5E8d4Cbfa6DB1ca238AEA02E651010` | $47.8M+ resting USDG supply for 0% fee flash loans |
| **Uniswap v4 PoolManager**| `0x8366a39cc670b4001a1121b8f6a443a643e40951` | Centralized singleton pool manager hosting all v4 stock pairs |

---

## 2. Tokenized Equity Universe by Market Tier

### Tier 1: Mega-Cap Tech & Semis (Deepest v4 Liquidity)

| Ticker | Token Name | Token Address | Live Price | Outstanding Token Supply | Primary v4 Fee Tiers |
|---|---|---|---|---|---|
| **NVDA** | Nvidia Corp • Robinhood Token | `0xd0601ce157db5bdc3162bbac2a2c8af5320d9eec` | $157.30 | 121,000 NVDA | 0.05%, 0.30%, 0.01% |
| **TSLA** | Tesla Inc • Robinhood Token | `0x322f0929c4625ed5bad873c95208d54e1c003b2d` | $389.90 | 11,800 TSLA | 0.30%, 0.05% |
| **AAPL** | Apple Inc • Robinhood Token | `0xaf3d76f1834a1d425780943c99ea8a608f8a93f9` | $349.76 | ~15,000 AAPL | 0.05%, 0.30% |
| **GOOGL** | Alphabet Inc • Robinhood Token | `0x2e0847e8910a9732eb3fb1bb4b70a580adad4fe3` | $290.31 | ~14,000 GOOGL | 0.30%, 0.05% |
| **MSFT** | Microsoft Corp • Robinhood Token | `0xc1121d5a7d5bb64c3c3984cb3a7027d7e7e6012e` | ~$425.00 | ~8,500 MSFT | 0.30% |
| **AMZN** | Amazon.com Inc • Robinhood Token | `0xd16d3381a8c3d0bbf73ef131804c715b741030e4` | ~$205.00 | ~9,200 AMZN | 0.30% |
| **META** | Meta Platforms • Robinhood Token | `0xMETA...` | ~$580.00 | ~6,100 META | 0.30% |

### Tier 2: Benchmark Indices & ETFs (Quote Hubs)

| Ticker | Description | Token Address | Live Price | Quote Hub Volume | Notes |
|---|---|---|---|---|---|
| **SPY** | SPDR S&P 500 ETF Trust | `0x117cc2133c37b721f49de2a7a74833232b3b4c0c` | $739.41 | **$4.98M across 11 venues** | Primary quote currency for other equities |
| **QQQ** | Invesco QQQ (Nasdaq 100) | `0xQQQ...` | ~$505.00 | $1.73M pool vs SPY | Direct stock-to-SPY route |
| **SGOV** | iShares 0-3M Treasury Bond | `0xSGOV...` | ~$100.50 | Medium TVL | Emits dividend `uiMultiplier` |
| **USO** | United States Oil Fund | `0xUSO...` | ~$75.00 | Moderate TVL | Commodity ETF proxy |
| **BIGTECH**| Big Tech Basket Index | `0xBIGTECH...` | Index-pegged | Synthetic index | Multi-asset collateral |
| **SPCX** | Space Exploration ETF | `0x5181b7Dd...` | ~$32.00 | Pre-IPO/Space ETF | High volatility |

### Tier 3: High-Beta, Crypto-Adjacent & Meme Equities

| Ticker | Company Name | Token Address | Live Price | Outstanding Supply | Volatility Profile |
|---|---|---|---|---|---|
| **COIN** | Coinbase Global Inc | `0x6330d8c3178a418788df01a47479c0ce7ccf450b` | $114.04 | ~45,000 COIN | Extremely high beta to BTC |
| **MSTR / bMSTR**| MicroStrategy Inc | `0xMSTR...` | ~$380.00 | 64,000 MSTR | BTC treasury proxy |
| **PLTR / bPLTR**| Palantir Technologies | `0xPLTR...` | ~$62.00 | ~70,000 PLTR | Retail favorite, high options gamma |
| **CRCL** | Circle Internet Financial | `0x861A85a7...` | Pre-IPO | 157,000 CRCL | Private company tokenized proxy |
| **HIMS** | Hims & Hers Health | `0xHIMS...` | ~$20.20 | 94,000 HIMS | Retail volume cluster |
| **DJT** | Trump Media & Technology | `0xDJT...` | ~$28.00 | 181,000 DJT | Event-driven political meme stock |
| **GME** | GameStop Corp | `0xGME...` | ~$26.50 | 99,000 GME | Classic meme equity |
| **AMC** | AMC Entertainment | `0xAMC...` | ~$4.20 | 501,000 AMC | Highest raw token count |

---

## 3. Tokenized Equities on Arbitrum One (Chain ID 42161)

Beyond Robinhood Chain, Arbitrum One hosts multiple SEC-compliant and RWA equity protocols:

### A. Reality Tokenized Stocks
- `rAAPL` (`0xaBa5e0C80e9f58E391214689fB342049C0d31892`): Apple Inc.
- `rSPCX` (`0x5181b7Dd097B42d7787ee78Efab86f43D4E12f44`): SpaceX Pre-IPO
- `rCRCL` (`0x861A85a78C371bc0A02675bbe00a4cbC0826b421`): Circle Pre-IPO
- `rHOOD` (`0x485cb1ED5662a911EbA7f8547EB9E253cF43b8aE`): Robinhood Markets Inc.
- Verified Flash Executor: `ArbitrumMultiSplitFlashExecutor` (`0xb1aac2079c52fd31e038ec348505a0f55859d60f`).

### B. Dinari dShares (SEC Transfer Agent Regulated)
- 1:1 backed by real DTCC shares held in custody by regulated US broker-dealers.
- `dNVDA`, `dSPY`, `dQQQ`, `dAAPL`, `dAMZN`, `dMSFT`, `dGOOGL`, `dCOIN`.

### C. Backed Finance (bTokens)
- Swiss DLT-compliant tracker certificates for US equities and ETFs:
  * `bCSPX` (`0x2e8251e6...`): S&P 500 UCITS ETF
  * `bIB01` (`0xca336495...`): iShares $ Treasury Bond 0-1yr UCITS ETF

---

## 4. Special Token Mechanics: `uiMultiplier`

Unlike standard ERC-20s, Robinhood stock tokens implement `uiMultiplier()`:
$$\text{Fair On-Chain Value} = \text{Raw Token Spot Price} \times \text{uiMultiplier}$$

- **Stock Splits:**  
  * `CRWD`: Multiplier = **4.0** (4:1 split)
  * `SOXX`: Multiplier = **3.0014** (3:1 split)
  * `WEEK`: Multiplier = **2.0062** (2:1 split)
- **Dividend Accrual:**  
  * `CCL`: 1.0251  
  * `PFE`: 1.0101  
  * `SGOV`: 1.0095  
  * `IBM`: 1.0047  

*Flashloan Trading Impact:* Uniswap v4 and v3 AMMs trade raw token balances without reading `uiMultiplier()`. Any arbitrage router benchmarking off-chain raw prices without scaling by `uiMultiplier` will miscalculate fair value by up to 300%. Our radar uses pure invariant on-chain balances.
