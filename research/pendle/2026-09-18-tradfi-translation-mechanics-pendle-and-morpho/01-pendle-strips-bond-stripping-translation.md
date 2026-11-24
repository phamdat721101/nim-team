# 01 — Pendle: Translating Wall Street's 1980s STRIPS Revolution

> *How Pendle translated physical bond stripping, Merrill Lynch TIGRs, and the US Treasury's 1985 STRIPS program into Ethereum smart contracts to solve the reinvestment risk of decentralized finance.*

---

## 1. The Wall Street Historical Precedent: The 1980s STRIPS Genesis

To understand Pendle's smart contract architecture, one must examine the high-inflation, high-volatility interest rate regime of Wall Street in the late 1970s and early 1980s under Federal Reserve Chairman Paul Volcker.

### The Problem in TradFi: Reinvestment Risk
A conventional US Treasury bond is a **coupon-bearing bond**:
- An investor buys a 10-year, $\$1,000$ bond paying a $12\%$ annual coupon.
- Every six months, the investor receives a $\$60$ cash coupon payment.
- At the end of 10 years, the investor receives the final $\$60$ coupon plus the $\$1,000$ face value principal.

For institutional investors—specifically **pension funds and life insurance companies**—this structure presented a severe vulnerability known as **Reinvestment Risk**:
- The quoted Yield-to-Maturity (YTM) of $12\%$ assumes that every single $\$60$ coupon received over the 10-year period can be reinvested at the exact same $12\%$ interest rate.
- If interest rates dropped to $6\%$ five years later, the investor had to reinvest those coupons at half the rate, causing their realized return to collapse.
- Pension funds needed a **guaranteed lump sum** in 10 years to pay retirement benefits, without worrying about market interest rates over the intervening decade.

### The Investment Bank Innovation (1982–1984)
Before the US government acted, Wall Street investment banks created synthetic zero-coupon securities:
1. **Merrill Lynch (1982):** Launched **TIGRs** (*Treasury Investment Growth Receipts*). Merrill bought billions of dollars of US Treasury bonds, deposited them into an irrevocable trust at Manufacturers Hanover Trust Company, and physically stripped the paper coupons. They issued separate receipt certificates for the principal and each individual coupon.
2. **Salomon Brothers (1982):** Countered with **CATS** (*Certificates of Accrual on Treasury Securities*).
3. **Lehman Brothers (1984):** Issued **LIONs** (*Lehman Investment Opportunity Notes*).

These securities were an instant multi-billion-dollar hit. Investors who wanted guaranteed zero-reinvestment returns bought the stripped principal certificates at a steep discount (e.g. paying $\$310$ today to receive a guaranteed $\$1,000$ in 10 years, locking in an exact compounded $12\%$ return).

### The US Treasury's 1985 Formalization
In 1985, recognizing that synthetic stripping was fragmenting liquidity and costing the government money, the US Department of the Treasury launched the **STRIPS Program** (*Separate Trading of Registered Interest and Principal of Securities*):
- The Treasury modified its book-entry clearing system at the Federal Reserve to assign separate CUSIP identifiers to the principal component (called the **Corpus**) and each individual coupon payment.
- Any financial institution could electronically strip a Treasury bond into its component parts or reconstitute stripped components back into a complete bond.

---

## 2. Pendle's Direct Translation to Decentralized Finance

In 2020, TN Lee, Vu Nguyen, and the Pendle team recognized that **every yield-bearing token in DeFi is mathematically identical to a coupon-bearing bond**:
- Holding `aUSDC` on Aave earns floating interest cashflows every block.
- Holding `stETH` on Lido earns validator consensus rewards continuously.
- Holding `sUSDe` on Ethena earns basis trade cashflows.

However, DeFi users faced the exact same **Reinvestment Risk** that plagued 1982 Wall Street:
- A user depositing USDC into Aave at $12\%$ APY has zero guarantee that the rate will stay $12\%$. Within 72 hours, borrow repayments or capital inflows can compress the yield to $2\%$.

### The Tokenized Stripping Architecture

Pendle implemented the STRIPS program directly in Solidity by establishing the **Fundamental Stripping Axiom**:

$$\text{1 Yield-Bearing Asset (YBA)} \iff \text{1 Principal Token (PT)} + \text{1 Yield Token (YT)}$$

```
                   WALL STREET STRIPS (1985) VS. PENDLE (2026)
┌────────────────────────────────────────────────────────────────────────┐
│                                                                        │
│   TRADFI BOND STRIPPING                   PENDLE SMART CONTRACT        │
│   ─────────────────────                   ─────────────────────        │
│   Underlying Treasury Bond           ──►  Standardized Yield (SY)      │
│   (e.g., 10-year US Treasury)             (e.g., SY-stETH or SY-USDe)  │
│                                                                        │
│   Corpus (Zero-Coupon Principal)     ──►  Principal Token (PT)         │
│   - Trades at discount ($P < 100)         - Trades at discount (<$1)   │
│   - Pays face value at maturity           - Redeems 1:1 at maturity    │
│   - Zero reinvestment risk                - Guaranteed locked Fixed APY│
│                                                                        │
│   Coupons (Detached Cashflows)       ──►  Yield Token (YT)             │
│   - Sold to cashflow seekers              - Streams floating yield     │
│   - Time-decaying asset                   - Time-decaying to 0 at T    │
│                                                                        │
│   Federal Reserve Reconstitution     ──►  Atomic Smart Contract Mint/Burn│
│   - Recombine Corpus + Coupons = Bond     - 1 PT + 1 YT -> Redeem 1 SY │
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Mathematical Equivalence: Cash Flow Replication

Let us compare the pricing math of Wall Street STRIPS and Pendle PT:

### TradFi Zero-Coupon Bond Pricing:

$$P_{\text{TradFi}} = \frac{F}{(1 + y)^T}$$

Where:
- $P_{\text{TradFi}}$: Market price of the zero-coupon bond.
- $F$: Face value due at maturity (e.g. $\$1,000$).
- $y$: Annualized discount rate (Yield-to-Maturity).
- $T$: Time to maturity in years.

### Pendle Principal Token (PT) Pricing:

$$P_{\text{PT}} = \frac{1.0}{(1 + \text{Implied Fixed APY})^{\frac{t_{\text{days}}}{365}}}$$

Where:
- $P_{\text{PT}}$: Current spot price of the PT token on the AMM (denominated in underlying base asset).
- $1.0$: Guaranteed redemption ratio at maturity timestamp $T$.
- $t_{\text{days}}$: Days remaining until expiration.

### Concrete Numerical Walkthrough

Suppose an autonomous agent or institutional fund holds $\$1,000,000$ USDC and requires deterministic cashflow planning to pay server bills in 180 days:
1. **The Trade:** The fund buys 180-day **PT-USDe** on Pendle trading at $P_{\text{PT}} = \$0.915$.
2. **Capital Deployed:** $\$1,000,000 / 0.915 = 1,092,896\text{ PT-USDe}$ purchased.
3. **The Lock:**
   $$\text{Fixed APY} = \left( \frac{1}{0.915} \right)^{\frac{365}{180}} - 1 = (1.09289)^{2.0277} - 1 = \mathbf{19.68\% \text{ APY}}$$
4. **At Maturity ($T = 180\text{ days}$):**
   The fund presents the $1,092,896\text{ PT-USDe}$ to the smart contract, which redeems them $1:1$ for **$\$1,092,896$ USDC cash**.
5. **Net Profit:** $\$92,896$ earned in 180 days ($19.68\%$ annualized) with **zero reinvestment risk, zero liquidation risk, and zero dependency on floating borrow utilization**.

Pendle took a physical Wall Street process developed by Merrill Lynch in 1982 and converted it into a gas-efficient, permissionless, self-clearing smart contract on Ethereum.
