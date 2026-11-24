# 03 — Robinhood Chain & Arbitrum One Huntable Positions

## 1. Robinhood Chain (Chain ID 4663): First-Come Stock & Tokenized RWA Liquidations

Robinhood Chain operates on Arbitrum Orbit Nitro architecture with standard FIFO transaction sequencing. There are no flashbots private builder auctions; the **first transaction to hit the sequencer wins the full 12.7% liquidation incentive (LIF)**.

### Live Monitored Positions on Robinhood:

| Market Pair | Borrower Address | Total Debt ($ USD) | Health Factor | Buffer (bps) | Required Drop | Estimated Bonus (12.7%) |
|---|---|---|---|---|---|---|
| **ORBIT / SPCX** | `0xAE85EE075839B5C8B7fB561F23Da9B4Cb814e4Be` | **$2,424.74** | **1.06705** | **670.5 bps** | **-6.28%** | **+$307.94** |
| **ORBIT / SPCX** | `0xFd444718943A006e4D3362c595c2953D50b24d2E` | **$5,011.08** | **1.11378** | **1,137.8 bps** | **-10.22%** | **+$636.41** |
| **ORBIT / SPCX** | `0xEE639BaDf9469E52303BC38401a7c50547Dd1b18` | **$1,710.15** | **1.23020** | **2,302.0 bps** | **-18.71%** | **+$217.19** |
| **wsNET / USDG** | `0x83B7...11f4` | **$182.00** | **1.01750** | **175.0 bps** | Time decay | **+$23.11** |
| **mGLO / USDG** | Cluster ($16M debt) | **$16,005,000** | **1.01400** | **140.0 bps** | **-1.38%** (NAV mark) | **+$2,032,635** |

### Key Opportunities on Robinhood:
1. **`ORBIT / SPCX` Stock Tokens**:
   - `SPCX` (S&P 500 Crypto Index) and `ORBIT` trade with dynamic retail liquidity.
   - Borrower `0xAE85...` ($2,424 debt) is only a -6.28% move away from liquidation.
   - At a 12.7% liquidation bonus, this single transaction pays **+$307 USD net profit** for an estimated gas expenditure of **$0.0044 USD**.
2. **`wsNET / USDG` High-APR Decay**:
   - Borrow APR is **128.5%**, causing health factor to drop by ~0.0035 per day. It will naturally cross into insolvency within ~118 hours without any collateral price movement.

---

## 2. Arbitrum One (Chain ID 42161): The $94.6M Institutional USDG Cluster

On Arbitrum One, Morpho Blue hosts massive institutional carry trade positions in `syrupUSDG / USDG` (Maple Finance high-yield Treasury vault token):

| Market Pair | Borrower Address | Total Debt ($ USD) | Health Factor | Buffer (bps) | Drop to Strike |
|---|---|---|---|---|---|
| **syrupUSDG / USDG** | `0x6EFc48B8B6222924fa6EA95d174af5518b761177` | **$7,318,482** | **1.01010** | **101.0 bps** | **-1.00%** |
| **syrupUSDG / USDG** | `0x502D222e8e4DaEF69032f55F0c1A999EFFd78fB3` | **$13,676,142** | **1.01314** | **131.4 bps** | **-1.30%** |
| **syrupUSDG / USDG** | `0x086eb9C2B14dD657ae77D07dF9115A2F946CE327` | **$24,124,172** | **1.01654** | **165.4 bps** | **-1.63%** |
| **syrupUSDG / USDG** | `0xd6c757043e7d59088969B188923C62fa960aFE9B` | **$11,971,002** | **1.02250** | **225.0 bps** | **-2.20%** |
| **syrupUSDG / USDG** | `0xdd647CE113505b34c62412d2A804cE1bfBCFc737` | **$16,652,687** | **1.02885** | **288.5 bps** | **-2.80%** |
| **syrupUSDG / USDG** | `0xD6161EecC6b5D89115A408f19F27EdAD54766495` | **$5,780,596** | **1.03513** | **351.3 bps** | **-3.39%** |
| **syrupUSDG / USDG** | `0xa33E1f748754D2d624638ab335100d92fcBe62A2` | **$15,188,232** | **1.05262** | **526.2 bps** | **-5.00%** |
| **weETH / WETH** | `0x4789C274d65b6d4C5c9db42813dfc67F87DACDE6` | **$537** | **1.14236** | **1,423.6 bps** | **-12.46%** |

### Analysis of the $94.6M Cluster:
- The top 7 borrowers represent **$94,711,313 USD** of open debt.
- All 7 borrowers sit within a **1.00% to 5.00% buffer**.
- `syrupUSDG` oracle updates are powered by Chainlink DualAggregator. If secondary market liquidity for USDG or syrupUSDG encounters redemptions or a peg deviation of $\ge 1.0\%$, this entire $94M stack enters liquidation.
