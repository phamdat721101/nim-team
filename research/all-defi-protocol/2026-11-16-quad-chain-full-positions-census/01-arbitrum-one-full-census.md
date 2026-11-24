# 01 — Arbitrum One: Full Positions & Market Census

## 1. Market Overview

On Arbitrum One (Chain ID 42161), the sentinel actively monitors **322 verified borrowers across 19 distinct Morpho Blue markets**. 

Unlike Base, which is dominated by retail meme/altcoin loans, Arbitrum One is heavily utilized by **institutional carry syndicates and high-leverage Bitcoin/Ethereum stakers**.

---

## 2. Top Huntable Positions on Arbitrum One

### Category A: Volatile Crypto Collateral Near Strike (P0)

*The premier opportunity on Arbitrum is a live WBTC loan compressed to within 1.36% of liquidation:*

| Market Pair | Borrower Address | Outstanding Debt ($ USD) | Exact Health Factor | Buffer (bps) | Drop Needed to Strike | Est. Bounty |
|---|---|---|---|---|---|---|
| **WBTC / USDC** | `0x2C5AD228784d1421469032f55F0c1A999EFFd78fB3` | **$20,736.37** | **1.01378** | **137.8 bps** | **-1.36%** | **+$933 USD** |
| **weETH / WETH** | `0x4789C274d65b6d4C5c9db42813dfc67F87DACDE6` | **$536.99** | **1.14236** | **1,423.6 bps** | **-12.46%** | **+$27 USD** |

**Strategic Significance of the WBTC Loan**:
- Borrower `0x2C5A...` holds $20.7k in USDC debt secured by WBTC.
- Bitcoin is currently trading at ~$65,220.
- A drop of just **-$887 USD** (to $64,333) immediately trips this loan below $HF < 1.000000$.
- Because WBTC has deep, low-slippage liquidity on Uniswap v3 and Camelot, the liquidation bonus can be captured with near-zero price impact.

---

### Category B: Stablecoin Rate Drift & Depeg Positions

*Stable-on-stable loans with razor-thin buffers moving via interest accumulation:*

| Market Pair | Borrower Address | Outstanding Debt ($ USD) | Exact Health Factor | Buffer (bps) | Expected Drift to Strike |
|---|---|---|---|---|---|
| **sUSDS / USDT0** | `0xc17A3F83C174eB1C9D7Ce69E3Ae4E5e4F1edD92` | **$34,418.55** | **1.00262** | **26.2 bps** | ~18 hours |
| **sUSDS / USDT0** | `0x8d54E7F0842aD1D62ebfb25b933aa3e1283e0029` | **$85,642.16** | **1.00347** | **34.7 bps** | ~24 hours |
| **syrupUSDG / USDG** | `0x5163D210b41477394179Fe58e0a298112d7c09C91` | **$24,649.15** | **1.00477** | **47.7 bps** | ~36 hours |
| **syrupUSDG / USDG** | `0x7ac0dB5dc174eB1C9D7Ce69E3Ae4E5e4F1edD920` | **$387,740.60** | **1.00583** | **58.3 bps** | ~42 hours |
| **sUSDS / USDC** | `0xD154d116C174eB1C9D7Ce69E3Ae4E5e4F1edD92` | **$11.51** | **1.00822** | **82.2 bps** | Rate drift |

---

### Category C: The $94.7M Institutional syrupUSDG Stack

*Maple Finance institutional Treasury carry trade stack:*

| Market Pair | Borrower Address | Outstanding Debt ($ USD) | Exact Health Factor | Buffer (bps) | Drop Needed |
|---|---|---|---|---|---|
| **syrupUSDG / USDG** | `0x6EFc48B8B6222924fa6EA95d174af5518b761177` | **$7,318,444.94** | **1.01010** | **101.0 bps** | **-1.00%** |
| **syrupUSDG / USDG** | `0x5aeD44c1C9D7Ce69E3Ae4E5e4F1edD920a298112` | **$733,516.56** | **1.01189** | **118.9 bps** | **-1.17%** |
| **syrupUSDG / USDG** | `0x502D222e8e4DaEF69032f55F0c1A999EFFd78fB3` | **$13,676,072.93** | **1.01314** | **131.4 bps** | **-1.30%** |
| **syrupUSDG / USDG** | `0x086eb9C2B14dD657ae77D07dF9115A2F946CE327` | **$24,124,049.82** | **1.01654** | **165.4 bps** | **-1.63%** |
| **syrupUSDG / USDG** | `0xd6c757043e7d59088969B188923C62fa960aFE9B` | **$11,970,940.93** | **1.02250** | **225.0 bps** | **-2.20%** |
| **syrupUSDG / USDG** | `0xdd647CE113505b34c62412d2A804cE1bfBCFc737` | **$16,652,602.68** | **1.02885** | **288.5 bps** | **-2.80%** |
| **syrupUSDG / USDG** | `0xD6161EecC6b5D89115A408f19F27EdAD54766495` | **$5,780,566.91** | **1.03513** | **351.3 bps** | **-3.39%** |
| **syrupUSDG / USDG** | `0xd480BB57C174eB1C9D7Ce69E3Ae4E5e4F1edD92` | **$5,564,990.27** | **1.03197** | **319.7 bps** | **-3.10%** |
| **syrupUSDG / USDG** | `0xa33E1f748754D2d624638ab335100d92fcBe62A2` | **$15,188,154.69** | **1.05262** | **526.2 bps** | **-5.00%** |

---

## 3. Market Distribution on Arbitrum One

```
Arbitrum Borrowers by Collateral Type (322 Total)
================================================================================
sUSDS (Sky/Maker Protocol)   █████████████████████████████████ (137 borrowers)
syrupUSDG / syrupUSDC        ████████████████                 (67 borrowers)
WBTC                         ████████                         (34 borrowers)
wstETH / weETH               ██████                           (29 borrowers)
GLV (GMX Liquidity Vault)    ██████                           (26 borrowers)
WETH / EURe                  ████                             (19 borrowers)
PT-USDai                     ██                               (6 borrowers)
================================================================================
```
