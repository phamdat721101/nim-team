# 04 — Case Study: Comparative Financial Modeling ("The Tale of Two Borrowers")

To demonstrate the concrete financial power of a debt rollover, this case study tracks two identical investors over a 12-month market cycle featuring an initial calm period, a severe mid-cycle market crash, and a subsequent price recovery.

---

## 1. Initial Baseline Parameters (Day 0)

Both investors are high-conviction, long-term asset holders who wish to access liquidity without selling their principal.

| Parameter | Borrower A (Unrolled / Passive) | Borrower B (Strategic Rollover) |
| :--- | :--- | :--- |
| **Initial Collateral Deposit** | $100,000 (40.0 Units of Asset X @ $2,500) | $100,000 (40.0 Units of Asset X @ $2,500) |
| **Cost Basis of Collateral** | $20,000 ($500 / unit — early stage) | $20,000 ($500 / unit — early stage) |
| **Unrealized Capital Gain** | $80,000 | $80,000 |
| **Cash Borrowed** | $75,000 (USDC) | $75,000 (USDC) |
| **Initial Loan-to-Value (LTV)** | 75.0% | 75.0% |
| **Liquidation LTV Threshold** | 80.0% (Safety buffer: $6,250 or 6.25%) | 80.0% (Safety buffer: $6,250 or 6.25%) |
| **External Liquid Cash Reserves** | $0 (All liquid wealth deployed) | $0 (All liquid wealth deployed) |
| **Borrowing Interest Rate** | 6.0% APR floating | 6.0% APR floating |
| **Collateral Yield** | 0.0% (Dormant collateral) | 0.0% (Dormant collateral) |

Both borrowers use the $75,000 in borrowed cash to fund business operations or real-world investments.

---

## 2. The Mid-Cycle Stress Event (Month 2)

At Month 2, a macroeconomic liquidity squeeze causes the market price of Asset X to plunge by **15.0%**, dropping from $2,500 to **$2,125 per unit**.

- **New Total Collateral Value:** $2,125 \times 40.0 = \mathbf{\$85,000}$
- **Outstanding Debt:** $\mathbf{\$75,750}$ ($75,000 principal + $750 accrued interest)
- **Current Loan-to-Value:** $\$75,750 / \$85,000 = \mathbf{89.12\%}$

Both borrowers have breached the 80.0% liquidation threshold. Neither borrower has $75,000 of liquid cash in a bank account to immediately pay off the loan.

---

## 3. Divergent Outcomes During the Crash

### Borrower A: The Unrolled Liquidation Bloodbath
Borrower A is asleep when the crash occurs. The lending protocol’s automated liquidation bot executes:

1. **Debt Repayment via Liquidation:** The protocol liquidates 50% of the outstanding loan balance ($\$37,875$).
2. **Explicit Liquidation Penalty (10%):** The protocol seizes an extra 10% penalty on the liquidated debt ($\$3,787.50$).
3. **Fire-Sale Execution Slippage (3%):** Because the collateral is dumped during peak market volatility, slippage consumes an additional $\$1,136.25$.
4. **Total Collateral Confiscated:**  
   $$\$37,875 + \$3,787.50 + \$1,136.25 = \mathbf{\$42,798.75}$$  
   At $2,125/unit, the protocol permanently seizes **20.14 Units of Asset X**.
5. **Remaining Balance Sheet at Month 2:**
   - Remaining Collateral: 19.86 Units of Asset X ($\$42,201.25$ value)
   - Remaining Debt: $\$37,875.00$
   - **Net Equity Remaining:** $\$42,201.25 - \$37,875.00 = \mathbf{\$4,326.25}$ (Decimated from $25,000 initial equity).
6. **The Surprise Tax Bill:**  
   The seizure of 20.14 units is legally classified as an involuntary sale.  
   - Gross sale proceeds: $\$42,798.75$  
   - Cost basis of seized units: $20.14 \times \$500 = \$10,070$  
   - Realized Capital Gain: $\$32,728.75$  
   - **Federal & State Tax Due (25% rate):** $\mathbf{\$8,182.19}$ in cash!

---

### Borrower B: The Strategic Rollover Rescue
As the collateral approaches the 80.0% threshold (at $93,750), Borrower B's strategic rollover triggers automatically:

1. **Zero Out-of-Pocket Cash Required:** The rollover uses the existing collateral value to refinance into a more resilient credit facility.
2. **Collateral & Venue Optimization:**
   - The position is refinanced into an institutional facility with an 85.0% liquidation threshold.
   - Concurrently, the collateral is structured into discounted fixed-yield credit instruments yielding **15.0% annualized**.
3. **Liquidation Penalty Avoided:** **$0.00** penalty paid.
4. **Fire-Sale Slippage Avoided:** **$0.00** slippage incurred.
5. **Asset Base Preserved:** Borrower B still owns **40.0 full Units of Asset X**.
6. **Tax Bill:** **$0.00** (no asset was sold; debt was merely refinanced).
7. **Positive Carry Activated:**
   - Collateral Yield: $\$85,000 \times 15.0\% = +\$12,750/\text{year}$ ($+\$1,062.50/\text{month}$)
   - Borrow Cost: $\$75,000 \times 6.0\% = -\$4,500/\text{year}$ ($-\$375.00/\text{month}$)
   - **Net Positive Monthly Cash Flow:** $\mathbf{+\$687.50/\text{month}}$

---

## 4. The Market Recovery & Terminal Wealth (Month 12)

Over the following 10 months (Months 3 through 12), macroeconomic conditions stabilize. Asset X rebounds strongly, appreciating by **50.0%** from its bottom price of $2,125 to **$3,187.50 per unit** (representing a +27.5% net gain over the original $2,500 entry price).

Here is the final balance sheet accounting at Month 12:

### Borrower A Terminal Balance Sheet:
- **Collateral Remaining:** 19.86 Units $\times \$3,187.50 = \mathbf{\$63,303.75}$
- **Outstanding Debt:** $\$37,875 + \text{accrued interest } (\$1,893.75) = \mathbf{\$39,768.75}$
- **Gross Equity:** $\$63,303.75 - \$39,768.75 = \mathbf{\$23,535.00}$
- **Less Forced Tax Bill Paid:** $-\$8,182.19$
- **Net Terminal Wealth:** $\mathbf{\$15,352.81}$

### Borrower B Terminal Balance Sheet:
- **Collateral Remaining:** 40.00 Units $\times \$3,187.50 = \mathbf{\$127,500.00}$
- **Outstanding Debt:** $\$75,000 + \text{accrued interest } (\$4,500) - \text{net positive carry yield } (\$6,875) = \mathbf{\$72,625.00}$
- **Gross Equity:** $\$127,500.00 - \$72,625.00 = \mathbf{\$54,875.00}$
- **Less Tax Bill:** $\mathbf{\$0.00}$ (100% tax deferred)
- **Net Terminal Wealth:** $\mathbf{\$54,875.00}$

---

## 5. Master Comparative Scorecard

```
Terminal Net Wealth at Month 12:
Borrower A (Unrolled):   $15,353  [████]
Borrower B (Rolled):     $54,875  [██████████████] (+257% Wealth Advantage)
```

| Financial Metric | Borrower A (Unrolled / Default) | Borrower B (Strategic Rollover) | Net Advantage of Rollover |
| :--- | :--- | :--- | :--- |
| **Units of Principal Asset Retained** | 19.86 Units | **40.00 Units** | **+20.14 Units (+101.4%)** |
| **Liquidation Penalties Paid** | -$3,787.50 | **$0.00** | **+$3,787.50 preserved** |
| **Fire-Sale Market Slippage** | -$1,136.25 | **$0.00** | **+$1,136.25 preserved** |
| **Forced Realized Taxes Owed** | -$8,182.19 | **$0.00** (Deferred) | **+$8,182.19 cash saved** |
| **Net Interest Carry Over 12 Mo** | -$2,643.75 (Expense) | **+$2,375.00 (Net Income)** | **+$5,018.75 cash flow** |
| **Final Collateral Value** | $63,303.75 | **$127,500.00** | **+$64,196.25 asset base** |
| **Final Debt Balance** | $39,768.75 | **$72,625.00** | -$32,856.25 (Maintained debt) |
| **NET TERMINAL WEALTH** | **$15,352.81** | **$54,875.00** | **+$39,522.19 (+257.4%)** |

---

## 6. The Core Financial Lesson

Borrower A did not fail because their investment thesis was wrong. Their thesis was correct—Asset X grew from $2,500 to $3,187.50! 

Borrower A failed because of a **structural failure of debt management**:
1. Their liquidity was locked inside their collateral.
2. A temporary mid-cycle price fluctuation triggered an irreversible liquidation.
3. Over half their assets were confiscated at the exact cyclical bottom.
4. They were hit with an involuntary cash tax liability.

In contrast, **Borrower B used a rollover to decouple their long-term investment horizon from short-term market turbulence**. By refinancing through the downturn, Borrower B preserved 100% of their principal, paid zero liquidation penalties, deferred all taxes, generated positive cash-flow carry, and walked away with **3.5x more net wealth** than Borrower A.
