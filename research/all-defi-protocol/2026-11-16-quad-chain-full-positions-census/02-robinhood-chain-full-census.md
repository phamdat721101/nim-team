# 02 — Robinhood Chain: Full Positions & Market Census

## 1. Market Overview

Robinhood Chain (Chain ID 4663) is an Arbitrum Orbit Nitro rollup dedicated to the Global Dollar Network (`USDG`) and tokenized real-world assets. The sentinel actively monitors **1,099 registered borrowers across 48 distinct Morpho Blue markets**.

### The Nitro FIFO Edge
Unlike Ethereum L1, Base, or Arbitrum One, **Robinhood Chain does not run MEV builder auctions (Flashbots / Atlas)**. Transactions are processed in strict First-In, First-Out (FIFO) arrival order by the Nitro sequencer. 

A liquidation transaction sent with standard gas beats all competitors simply by being dispatched first. Combined with **12.7% Liquidation Incentives (LIF)** on retail and stock-collateral markets, Robinhood represents the highest net-margin lane for an independent operator.

---

## 2. Top Huntable Positions on Robinhood Chain

### Category A: The Retail Stock & Crypto Index Hotlist (12.7% Bounty)

*Tokenized equities and crypto baskets with volatile retail price action:*

| Market Pair | Borrower Address | Outstanding Debt ($ USDG) | Exact Health Factor | Buffer (bps) | Required Drop | Net Bounty (12.7%) |
|---|---|---|---|---|---|---|
| **ORBIT / SPCX** | `0xAE85EE075839B5C8B7fB561F23Da9B4Cb814e4Be` | **$2,424.74** | **1.06705** | **670.5 bps** | **-6.28%** | **+$307.94 USD** |
| **ORBIT / SPCX** | `0xFd444718943A006e4D3362c595c2953D50b24d2E` | **$5,011.08** | **1.11378** | **1,137.8 bps** | **-10.22%** | **+$636.41 USD** |
| **ORBIT / SPCX** | `0xEE639BaDf9469E52303BC38401a7c50547Dd1b18` | **$1,710.15** | **1.23020** | **2,302.0 bps** | **-18.71%** | **+$217.19 USD** |
| **NVDA / USDG** | Cluster (31 borrowers) | $48,200.00 | 1.15000–1.350 | >1,500 bps | Stock dip | +$6,121 USD |
| **SPY / USDG** | Cluster (25 borrowers) | $36,400.00 | 1.18000–1.400 | >1,800 bps | Equity dip | +$4,622 USD |

---

### Category B: High-APR Time-Decay Drift Positions

*Borrowers holding high-interest loans whose health factor continuously degrades without price changes:*

| Market Pair | Borrower Address | Outstanding Debt ($ USDG) | Current HF | Borrow APR | Time to Strike ($HF \le 1.000$) |
|---|---|---|---|---|---|
| **wsNET / USDG** | `0x83B7...11f4` | **$182.00** | **1.01750** | **128.5%** | **~118.4 hours** |
| **wsNET / USDG** | `0x1928...4cc8` | **$450.00** | **1.03400** | **128.5%** | **~230.0 hours** |
| **wsNET / USDG** | Cluster (174 borrowers) | $18,900.00 | 1.050–1.500 | 128.5% | Continuous drift |

---

### Category C: Mega-Stablecoin Whale Stacks ($210M+ Under Watch)

*Institutional yield-looping positions with sub-150 bps buffers:*

| Market Pair | Borrower Address | Outstanding Debt ($ USDG) | Exact Health Factor | Buffer (bps) | Drop to Strike |
|---|---|---|---|---|---|
| **spUSDG / USDG** | `0x39F434F200aB88B473b1f5aFd9ef808440eed33B` | **$5,217,308.95** | **1.00254** | **25.4 bps** | **-0.25%** |
| **spUSDG / USDG** | `0x2385233a582126d395c796332b51e534e04c7d01` | **$627,737.92** | **1.00255** | **25.5 bps** | **-0.25%** |
| **syrupUSDG / USDG** | `0xbcDAEeC4f8889251BBB13B3080AAAFE52192414a` | **$15,315.32** | **1.00590** | **59.0 bps** | **-0.59%** |
| **USDe / USDG** | `0x8986F9390aB88B473b1f5aFd9ef808440eed33Bf` | **$26,511,102.99** | **1.00664** | **66.4 bps** | **-0.66%** |
| **USDe / USDG** | `0x9c07627d0aB88B473b1f5aFd9ef808440eed33Bf` | **$1,125,485.56** | **1.01073** | **107.3 bps** | **-1.06%** |
| **USDe / USDG** | `0xB4fb31E70aB88B473b1f5aFd9ef808440eed33Bf` | **$31,433,265.90** | **1.01194** | **119.4 bps** | **-1.18%** |
| **syrupUSDG / USDG** | `0x502D222e8e4DaEF69032f55F0c1A999EFFd78fB3` | **$21,658,728.72** | **1.01338** | **133.8 bps** | **-1.32%** |
| **USDe / USDG** | `0x502D222e8e4DaEF69032f55F0c1A999EFFd78fB3` | **$60,501,224.78** | **1.01374** | **137.4 bps** | **-1.36%** |
| **mGLO / USDG** | `0x086eb9C2B14dD657ae77D07dF9115A2F946CE327` | **$16,004,680.19** | **1.01389** | **138.9 bps** | **-1.37%** |
| **mGLO / USDG** | `0x882C8254B4fb31E70aB88B473b1f5aFd9ef80844` | **$20,500,655.29** | **1.03256** | **325.6 bps** | **-3.15%** |
| **USDe / USDG** | `0x7bee8D370aB88B473b1f5aFd9ef808440eed33Bf` | **$78,312,677.92** | **1.03088** | **308.8 bps** | **-2.99%** |

---

## 3. Market Distribution on Robinhood Chain

```
Robinhood Borrowers by Market (1,099 Total)
================================================================================
USDe / USDG                  ██████████████████████████████████████ (604 borrowers)
wsNET / USDG                 ███████████                            (174 borrowers)
syrupUSDG / USDG             ███                                    (41 borrowers)
NVDA / USDG                  ██                                     (31 borrowers)
WETH / USDG                  ██                                     (26 borrowers)
SPY / USDG                   ██                                     (25 borrowers)
PONS / USDG                  ██                                     (25 borrowers)
CASHCAT / USDG               █                                      (21 borrowers)
spUSDG / USDG                █                                      (20 borrowers)
GOOGL / SPCX / ORBIT / AAPL  ███                                    (57 borrowers)
================================================================================
```
