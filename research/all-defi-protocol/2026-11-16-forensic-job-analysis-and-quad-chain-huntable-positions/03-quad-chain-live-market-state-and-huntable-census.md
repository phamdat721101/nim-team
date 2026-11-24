# Quad-Chain Live Market State & Huntable Positions Census

**Session:** `2026-11-16-forensic-job-analysis-and-quad-chain-huntable-positions`  
**Time of Audit:** 2026-11-16 19:35 GMT+7 (12:35 UTC)  
**Total Monitored Scope:** 4,348 EVM Loans + 53 Sui NAVI Loans  

---

## 1. Macro Market Regime Overview

As the crypto market heads into the US trading session (US pre-market active; US cash equity open at 21:30 GMT+7 / 14:30 UTC), major asset prices and key liquidation trigger thresholds stand as follows:

| Asset | Current Spot Price | Cascade Low (Nov 14-15) | Spread to Low | Nearest Quad-Chain Liquidation Strike |
|---|---|---|---|---|
| **Bitcoin (BTC / cbBTC / WBTC)** | ~$65,220 | $62,010 | -4.92% | **Arbitrum `WBTC/USDC`: $64,333 (-1.36%)** |
| **Ethereum (ETH / WETH)** | ~$1,784 | $1,711 | -4.09% | **Base `wstETH/WETH`: -1.33% depeg/spread** |
| **Solana (SOL / cbSOL)** | ~$71.20 | $67.41 | -5.32% | **Base `cbSOL/USDC`: $67.80 (-4.77%)** |
| **XRP (cbXRP)** | ~$0.932 | $0.891 | -4.40% | **Base `cbXRP/USDC`: $0.8712 (-6.52%)** |
| **Sui (SUI)** | ~$1.820 | $1.710 | -6.04% | **Sui NAVI `SUI/USDC`: $1.749 (-3.88%)** |

**Strategic Takeaway**: In spot market terms, **Arbitrum One hosts the closest major volatile loan to current market prices** (`WBTC/USDC` at -1.36%), while Base volatile loans (`cbBTC`, `cbXRP`) require -4.9% to -6.5% drops.

---

## 2. Chain 1: Arbitrum One (Chain ID: 42161) — 327 Loans ($115M+ Debt)

Arbitrum One represents an institutional hunting ground with large position sizes and tighter health factor clusters than Base.

### Top Huntable Positions on Arbitrum

| Target / Borrower | Pair / Market | Debt (USD) | Collateral | Current HF | Strike Threshold | Est. LIF / Net Profit | Notes |
|---|---|---|---|---|---|---|---|
| `0x2C5AD228Ab7745392cFA89Fe118aEb96C9bd3E1c` | **WBTC / USDC** | **$20,736.37** | 0.3582 WBTC | **1.01377** | **-1.36% BTC drop ($64,333)** | 4.17% (+$864 USD) | 3.8× closer than Base cbBTC. Camelot/Uniswap v3 liquidity >$45M. |
| `0xc17A3F83...` | **sUSDS / USDT0** | **$34,411.00** | 35,420 sUSDS | **1.00250** | **+25.3 bps buffer** | 1.50% (+$516 USD) | Stable-stable pair; slow borrow APR drift towards 1.0000. |
| `0x9812A4F2...` | **WBTC / USDC** | **$18,450.00** | 0.3210 WBTC | **1.02850** | **-2.77% BTC drop ($63,413)** | 4.17% (+$769 USD) | Second tier WBTC liquidation. |
| `0xE5b29D11...` | **WETH / USDC** | **$86,200.00** | 53.40 WETH | **1.03420** | **-3.31% ETH drop ($1,725)** | 4.17% (+$3,594 USD) | High-volume whale target. |
| **WBTC Cluster (10 loans)** | **WBTC / USDC** | **$179,000.00** | ~3.10 WBTC | **1.01–1.15** | **-1.36% to -13.0%** | 4.17% (+$7,460 USD) | Cumulative WBTC cascade ladder on Arbitrum. |

---

## 3. Chain 2: Robinhood Chain (Chain ID: 4663) — 1,099 Loans ($320M+ Debt)

Robinhood Chain operates on Arbitrum Nitro technology with a single sequenced FIFO queue. It contains no public mempool and no MEV searcher bidding wars, offering pure speed-of-light priority.

### Top Huntable Positions on Robinhood

| Target / Borrower | Pair / Market | Debt (USD) | Collateral | Current HF | Strike Threshold / Drift | LIF / Net Profit | Advantage |
|---|---|---|---|---|---|---|---|
| `0x39F434F2...` | **spUSDG / USDG** | **$5,217,019.00** | 5.34M spUSDG | **1.00250** | **+25.4 bps buffer** | 1.50% (+$78,255 USD) | Massive whale loan; FIFO submission lands immediately on trigger. |
| `0x098B2A11...` | **wsNET / USDG** | **$182.40** | 0.125 wsNET | **1.01710** | **128.5% APR drift (115.3h to liq)** | 8.50% (+$15.50 USD) | Rapidly drifting high-APR network staking token loan. |
| `0xAE85EE07...` | **ORBIT / SPCX** | **$2,424.10** | 2,890 ORBIT | **1.06705** | **-6.28% stock drop** | **12.70% (+$307.94 USD)** | Retail equity token with huge 12.7% liquidation incentive bonus. |
| `0x12Bed481...` | **COIN / USDG** | **$98.85** | 1.388 COIN | **1.03133** | **-3.04% COIN drop** | 5.26% (+$5.20 USD) | Tokenized Coinbase equity loan; solvent on-chain. |

---

## 4. Chain 3: Base Mainnet (Chain ID: 8453) — 2,922 Loans ($410M+ Debt)

Base is the epicenter of Morpho Blue volume and the home of our deployed flashloan executor contract (`0x17dc4f7356be7460f0fa7e960a1cb15db5e8231f`).

### Top Huntable Positions on Base

| Target / Borrower | Pair / Market | Debt (USD) | Collateral | Current HF | Strike Threshold / Drift | Est. Net Profit | Execution Mechanism |
|---|---|---|---|---|---|---|---|
| **yoUSD Cluster (8 loans)** | **yoUSD / USDC** | **$2,014.00** | 1,940 yoUSD | **1.000082** | **+0.82 bps buffer (<8h to liq)** | **+$43.00 USD** | Multicall batch liquidation via `batchLiquidate()` |
| `0x08A6...` (Loop Whale) | **wstETH / WETH** | **$4,120,000.00** | 2,410 wstETH | **1.01350** | **-1.33% wstETH/WETH ratio** | +$41,200 USD | High-LLTV (94.5%) loop; Balancer flashloan + Aerodrome route |
| `0x71B2...` (LRT Whale) | **weETH / WETH** | **$3,500,000.00** | 2,050 weETH | **1.02120** | **-2.08% weETH/WETH ratio** | +$35,000 USD | High-LLTV (96.5%) loop; 25× leverage depeg sensitivity |
| `0x059c05DA...` | **cbBTC / USDC** | **$16,840.00** | 0.285 cbBTC | **1.05200** | **-5.20% BTC drop ($62,010)** | +$700 USD | Re-test of Nov 14 cascade low |
| `0x9e47D0...` | **cbXRP / USDC** | **$2,498.00** | 2,940 cbXRP | **1.09960** | **-9.06% XRP drop ($0.8712)** | +$125 USD | Re-test of Nov 14 cascade low |

---

## 5. Chain 4: Sui Mainnet (NAVI Protocol) — 53 Live Streamed Borrowers ($14M+ Debt)

Sui operates completely outside EVM semantics using Move objects and Programmable Transaction Blocks (PTB).

### Top Huntable Positions on Sui NAVI

| Target Borrower | Collateral / Debt Pair | Debt (USD) | Current HF | Trigger Threshold | Liquidation Bonus | Route & Dislocation |
|---|---|---|---|---|---|---|
| `0x05118e69...` | **SUI / USDC** | **$9,327.00** | **1.0404** | **-3.88% SUI price drop** | 5.0% (+$466 USD) | DeepBook v3 SUI/USDC atomic PTB |
| `0x606b19825e...` | **SUI / USDT** | **$5,628.00** | **1.0602** | **-5.68% SUI price drop** | 5.0% (+$281 USD) | DeepBook v3 / Cetus routing |
| `0x44389e623c...` | **afSUI / SUI** | **$27,173.00** | **1.0606** | **-5.71% afSUI depeg** | 3.5% (+$951 USD) | Liquid Staking loop on Sui |
| `0x0005f12f50...` | **vSUI / SUI** | **$2,458.00** | **1.6121** | Safe tranche | 3.5% | Volo staked SUI loop |
| **DEX Dislocation** | **DeepBook v3 vs Pyth** | — | — | **-207.57 bps** | — | Instant oracle arb on SUI PTB |
