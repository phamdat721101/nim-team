# 03 — Pendle PT Discount & Implied Yield Arbitrage

> *How professional yield desks exploit retail's irrational appetite for airdrop lottery tickets to lock in 15%–28% guaranteed fixed yields with zero liquidation risk.*

---

## 1. The Cognitive Flaw of Retail: Lottery Ticket Bias

In behavioral economics, retail market participants consistently demonstrate **Lottery Ticket Bias**: they willingly overpay for low-probability, high-payoff speculative outcomes while drastically undervaluing steady, high-probability compounding returns.

In decentralized finance, this behavioral asymmetry reached its peak during the 2024–2026 restaking and synthetic dollar waves (EigenLayer, Ether.fi, Renzo, Ethena):
- Retail farmers wanted **Points**: the unpriced, speculative promise of future token airdrops.
- To maximize points per dollar, retail participants discovered that buying Pendle's **Yield Tokens (YT)** gave them **$20\times - 50\times$ points leverage**.
- To fund their insatiable purchases of YT, retail and speculative degens continuously **dumped their Principal Tokens (PT)** on secondary AMMs at steep discounts.

Professional DeFi desks realized that retail's reckless dumping of PT created the greatest **fixed-income arbitrage** in crypto history.

---

## 2. Mathematical Mechanics: The Implied Yield Explosion

When 1 unit of a yield-bearing asset (e.g. 1 USDe or 1 eETH) is stripped into $1\text{ PT} + 1\text{ YT}$, the price relationship is governed by:

$$P_{\text{PT}} + P_{\text{YT}} = P_{\text{Underlying}} \approx 1.0$$

The **Implied Fixed APY ($\text{APY}_{\text{fixed}}$)** of a Principal Token maturing in $t_{\text{days}}$ is determined exclusively by its market discount:

$$\text{APY}_{\text{fixed}} = \left( \frac{1}{P_{\text{PT}}} \right)^{\frac{365}{t_{\text{days}}}} - 1$$

### The Sell-Off Dynamics

```
RETAIL DEGEN ACTION:
Dumps PT at $0.91 (Matures in 120 days) to buy more leveraged YT points
                      │
                      ▼
AMM DISCOUNT EXPANDS:
P_PT falls from $0.96 ──► $0.91
                      │
                      ▼
IMPLIED FIXED APY EXPLODES:
APY_fixed = (1 / 0.91)^(365 / 120) - 1 = (1.0989)^3.0416 - 1 = 33.1% APY!
                      │
                      ▼
PRO DEFI DESK ACTION:
Buys the dumped PT at $0.91; holds to maturity; redeems 1:1 for $1.00 USD!
Guarantees 33.1% annual return with ZERO LIQUIDATION RISK!
```

---

## 3. Empirical Case Study: PT-sUSDe & PT-eETH Arbitrage

During the height of the 2024 Ethena and Ether.fi campaigns, the divergence between vanilla retail yields and pro PT yields was staggering:

| Asset | Vanilla Retail APY | Retail Action | PT Market Price (120-day maturity) | Pro Fixed APY (Locked) | Yield Multiplier |
|---|:---:|:---:|:---:|:---:|:---:|
| **USDe (Ethena)** | $12.0\%$ (sUSDe staking) | Dumped PT for Shards | **$\$0.932$** | **$23.8\%$ APY** | **$1.98\times$** |
| **eETH (Ether.fi)** | $3.3\%$ (L1 staking) | Dumped PT for Loyalty Pts | **$\$0.951$** | **$16.4\%$ APY** | **$4.96\times$** |

While retail participants held volatile points that later suffered sharp dilution upon token generation events (TGE), professional desks locked in **$23.8\%$ fixed USD returns** and **$16.4\%$ fixed ETH returns**, backed entirely by smart contract redemption invariants.

---

## 4. Why Professional Desks Prioritize PT Arbitrage

1. **Zero Liquidation Risk:**
   Unlike leveraged looping or margin borrowing, purchasing a PT token is a **spot purchase**. There is no health factor, no debt balance, and no price threshold where a smart contract can liquidate your position.
2. **Absolute Maturity Invariant:**
   At the maturity timestamp $T$, the Pendle contract guarantees that:
   $$\lim_{t \to T} P_{\text{PT}} = 1.0 \text{ Underlying}$$
   Regardless of whether secondary AMM liquidity dries up or market panic ensues, the smart contract settles $1\text{ PT}$ for $1\text{ base asset}$ upon expiry.
3. **Institutional Tax & Balance Sheet Predictability:**
   Large treasuries and funds can report exact, guaranteed cashflow schedules to auditors and limited partners (LPs), satisfying fiduciary mandates that forbid speculative floating yields.

---

## 5. The Advanced Pro Move: Looping Discounted PT (The 40%+ Supercharger)

Sophisticated quantitative desks do not stop at simply holding discounted PT. They combine **PT Fixed Yield with Morpho Blue / Silo Finance Lending**:

```
                       THE PT LEVERAGED CARRY LOOP
┌────────────────────────────────────────────────────────────────────────┐
│                                                                        │
│  Step 1: Buy $100,000 of PT-USDe yielding 22% Fixed APY                │
│  Step 2: Deposit PT-USDe as collateral into Morpho Blue (86% LLTV)    │
│  Step 3: Borrow $75,000 of USDC at 6% variable borrow cost             │
│  Step 4: Buy an additional $75,000 of PT-USDe yielding 22% Fixed APY   │
│                                                                        │
│  Total Collateral: $175,000 @ 22% = +$38,500/year                     │
│  Total Borrow:     $75,000 @ 6%   = -$4,500/year                      │
│                                                                        │
│  Net Annual Profit on $100k Equity: $34,000                            │
│  Final Supercharged APY: 34.0% APY IN PURE USD!                        │
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘
```

Because PT tokens are stable and experience decreasing volatility as they approach maturity, borrowing against them carries significantly lower liquidation variance than borrowing against volatile crypto assets.
