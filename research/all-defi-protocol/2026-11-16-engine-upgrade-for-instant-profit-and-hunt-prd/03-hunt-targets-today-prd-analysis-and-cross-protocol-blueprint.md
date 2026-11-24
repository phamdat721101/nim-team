# Hunt Targets Today PRD Analysis & Cross-Protocol Blueprint

**Session:** `2026-11-16-engine-upgrade-for-instant-profit-and-hunt-prd`  
**Reference Document:** [research/all-defi-protocol/2026-11-16-liquidation-hunt-targets-today/README.md](file:///Users/phamdat/biz-team/bd-team/research/all-defi-protocol/2026-11-16-liquidation-hunt-targets-today/README.md)  
**Point-in-Time Snapshot:** 2026-11-16 13:00 UTC  

---

## 1. Macro Regime: Post-Cascade Clean Books

Following a severe -14% to -29% 7-day crypto correction:
- **Total Repaid (Nov 10–15)**: **~$143.5M across DeFi** ($103M Morpho, $39.5M Aave, $1.07M Sui).
- **Current Pace**: Near-complete silence since Nov 15 03:00 UTC (Morpho: $11k; Aave: $333; Sui: $400).
- **Core Market Fact**: The weak positions have already been liquidated. Surviving volatile positions sit in an air pocket requiring a fresh market leg down of **at least 2% to 4%** to trigger large-scale liquidations.

---

## 2. Morpho Liquidation Walls & Bonus Structure

Morpho Blue features an asset-specific liquidation incentive factor (LIF) derived from LLTV:

$$\text{Bonus} = \min\left(1.15, \frac{1}{0.3 \times \text{LLTV} + 0.7}\right) - 1$$

| Market / Collateral | LLTV | Liquidation Bonus | Trigger Threshold | Wall Size (Debt) | Competition (7d Liquidators) | Strategy / Recommendation |
|---|---|---|---|---|---|---|
| **cbBTC / USDC** | 86.0% | **4.4%** | -3.10% (BTC ≈ $62.1k) | $1M at -3.5%, $5M at -4.1%, $20M at -5.3% | **83 bots** | Crowded. SVR oracle auctions backrun. Monitor as macro lead indicator. |
| **WETH / USDC** | 86.0% | **4.4%** | -4.70% (ETH ≈ $1,713) | $1M at -7.3% ($1,666) | 44 bots | Moderate volume, heavy MEV competition. |
| **AERO / USDC (Unlisted)** | 77.0% | **12.7%** | **-0.40% ($301)**, **-1.10% ($5.1k)** | ~$11.2k total | **ONLY 5 bots** | **P0 Top Instant Target**. High bonus, immediate strike distance. |
| **wsNET / USDG (Robinhood)** | 77.0% | **12.7%–15.0%** | **-1.0% to -3.0% ($27.7k)** | $32k+ total | **ONLY 1 bot** | **P0 Top Instant Target**. 128.5% APR drift, FIFO execution. |
| **12.7% Alt Basket** (`cbXRP`, `SOL`, `DOGE`, `LTC`, `ADA`, `ZEC`) | 77.0% | **12.7%** | -3.0% to -5.5% | $16k–$70k each ($1M XRP at -7.7%) | 15–44 bots | Arm for market-wide leg down towards BTC $62k. |

---

## 3. Aave v3 On-Chain Census (Base, Arbitrum, Ethereum Core)

Aave v3 provides higher baseline liquidation bonuses on blue-chip assets (5.0%–7.5%) compared to Morpho (4.4%):

| Chain | Target Pair | Bonus | First Strike Trigger | Debt at -3% / -5% | 7d Liquidators | Strategic Role |
|---|---|---|---|---|---|---|
| **Base** | **WETH / USDC** | **5.0%** | **-1.9% (ETH ≈ $1,763)** | **$15.4k** / $21.9k | 23 bots | **Closest blue chip in entire DeFi census**. Needs Aave watcher lane. |
| **Base** | `cbBTC / USDC` | 6.0% | -3.6% (BTC ≈ $61.8k) | $0 / $72.0k | 18 bots | Fires alongside Morpho cbBTC wall. |
| **Arbitrum** | `WBTC / USDC` | 7.0% | -3.1% (BTC ≈ $62.1k) | ~$0 / $18.4k | 27 bots | High bonus on Arbitrum. |
| **Arbitrum** | `WETH / USDC` | 5.0% | -4.0% to -4.1% | $0 / $35.6k | 21 bots | Secondary tier. |
| **Ethereum** | **weETH Whale** | **7.0%** | **-3.7%** | $0 / **$1.24M** | 42 bots | Single whale position; ~$43k bonus at 50% close factor. |

---

## 4. Sui Lending Census (NAVI, Suilend, Scallop)

Sui represents an untapped goldmine with **15.0% liquidation bonuses** and virtually zero competition:

| Protocol | Market | Bonus | Debt within -10% | First Trigger | 7d Liquidators | Standout Feature |
|---|---|---|---:|---|---:|---|
| **NAVI** | **suiETH → USDC** | **15.0%** | **$182,000.00** | **ETH -5.7%** | **ONLY 1 bot** | **Highest risk/reward score in all DeFi**. |
| **NAVI** | **wBTC → USDSUI** | **15.0%** | **$74,000.00** | **BTC -6.2%** | **0 bots** | **Zero competing liquidators in 7 days**. |
| **Suilend** | **SUI → USDC** | 3.0% | **$582,000.00** | SUI -4.3% ($10k by -6.0%) | 17 bots | Largest liquidation volume on Sui ($698k 7d). |
| **Scallop** | `wBTC → USDC` | 2.0% | $241,000.00 | BTC -5.8% | — | Backstop liquidity. |
| **NAVI** | `SUI → USDC` | 10.0% | $40,000.00 | SUI -5.2% | 28 bots | High bonus on native SUI. |

---

## 5. Cross-Protocol Strategic Synthesis: The PRD Score Formula

The PRD defines the target attractiveness score:

$$\text{Score} = \frac{\text{Liquidation Bonus} \times \text{Debt within -10\%}}{1 + \text{Active Liquidators (7d)}}$$

### Target Attractiveness Ranking:

1. **NAVI `suiETH→USDC`**: $\frac{15\% \times \$182,000}{1 + 1} = \mathbf{\$13,650}$ (Rank #1 overall)
2. **NAVI `wBTC→USDSUI`**: $\frac{15\% \times \$74,000}{1 + 0} = \mathbf{\$11,100}$ (Rank #2 overall)
3. **Robinhood `wsNET/USDG`**: $\frac{12.7\% \times \$27,700}{1 + 1} = \mathbf{\$1,758}$ (Rank #3 overall, FIFO advantage)
4. **Base `AERO/USDC` (Unlisted)**: $\frac{12.7\% \times \$11,200}{1 + 5} = \mathbf{\$237}$ (Rank #4 overall, closest at -0.4%)
5. **Base Aave `WETH/USDC`**: $\frac{5.0\% \times \$15,400}{1 + 23} = \mathbf{\$32}$ (Rank #5, closest blue chip at -1.9%)
6. **Morpho `cbBTC/USDC`**: $\frac{4.4\% \times \$18,000,000}{1 + 83} = \mathbf{\$9,428}$ (High gross, but extreme MEV congestion)

**Conclusion**: The optimal path to instant profit is targeting the **high-bonus, low-competition alts (AERO, wsNET, suiETH, wBTC)** rather than competing in crowded cbBTC mempools.
