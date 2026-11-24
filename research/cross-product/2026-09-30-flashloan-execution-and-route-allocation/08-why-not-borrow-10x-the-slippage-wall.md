# 08 — The Slippage Wall: Why You Cannot Simply Borrow 10x to Get 10x Profit

> **Topic:** Non-Linear AMM Dynamics & Optimal Sizing | **Core Concept:** The Slippage Wall & Price Impact Drag  
> **Status:** Quantitative Economics & Algorithmic Analysis  

---

## 1. The Core Question

When reviewing the real on-chain transaction:
- **Capital Borrowed:** $\$18,747$ USDC
- **Net Cash Profit:** $+\$16.26$ USDC

The most intuitive question every trader and builder asks is:
> *"If borrowing $\$18,747$ generated $\$16.26$ in profit, why not borrow $10\times$ ($\$187,470$) to make $\$162.60$, or borrow $100\times$ ($\$1,874,700$) to make $\$1,626$?"*

### The Short Answer:
If the bot had borrowed $10\times$ ($\$187,470$), **it would not have made $\$160.00$. It would have lost over $-\$1,500.00$, and the smart contract would have REVERTED completely**, burning gas with zero profit.

---

## 2. The Non-Linear AMM Reality: Price Impact & The Slippage Wall

In traditional centralized finance with deep electronic order books, doubling trade size might only slightly widen the bid-ask spread. 

In Decentralized Finance (DeFi), prices on Automated Market Makers (AMMs) are governed by mathematical invariant curves (e.g. Constant Product $x \cdot y = k$, Stableswap, or Uniswap v3 Concentrated Liquidity ticks). 

As trade size increases, **price impact grows quadratically or exponentially**, not linearly:

```
Profit ($)
  ^
  |                                Peak Profit: x* ($18,747)
  |                                      / \   Net Profit = +$16.26
  |                                     /   \
  |                                    /     \
  |      Gas Cost Floor               /       \
  |      ----------------------------/         \
  |                                 /           \  AMM Price Slippage Wall
  |                                /             \
  +-------------------------------+---------------+-------------------------> Borrow Size (X)
  0                           x_min              x_max ($32,000)
                                                    \
                                                     \   10x Borrow ($187,470)
                                                      \  Net Loss: -$1,450
                                                       v [TRANSACTION REVERTS]
```

---

## 3. Mathematical Walkthrough: $1\times$ vs. $10\times$

Let us walk through the exact numbers of what happens at $\$18,747$ versus $\$187,470$ across the target pools.

Suppose there is a temporary price discrepancy between **Pool A** (where Token Y is underpriced) and **Pool B** (where Token Y is overpriced):
- **Initial Price on Pool A:** $P_A = \$0.9985$ per token
- **Initial Price on Pool B:** $P_B = \$1.0018$ per token
- **Initial Gross Spread:** $\Delta P = 1.0018 - 0.9985 = +0.0033$ ($+33\text{ bps}$ or $+0.33\%$).

---

### Scenario A: Borrowing $1\times$ ($X = \$18,747$) — What Actually Happened
1. **Swap on Pool A ($18,747 USDC $\to$ Token Y):**
   - The trade size is small relative to Pool A's active liquidity tick.
   - Price slips slightly by $+0.08\%$ from $\$0.9985 \to \$0.9993$.
   - Average execution price: **$\$0.9989$**.
   - Token Y received: $\frac{18,747}{0.9989} = \mathbf{18,767.64\text{ Token Y}}$.
2. **Swap on Pool B (18,767.64 Token Y $\to$ USDC):**
   - Price slips slightly by $-0.07\%$ from $\$1.0018 \to \$1.0011$.
   - Average execution price: **$\$1.00145$**.
   - USDC received: $18,767.64 \times 1.00145 = \mathbf{\$18,794.85\text{ USDC}}$.
3. **Repay Flash Loan:**
   - Return $\$18,747.33$ USDC to Aave v3.
4. **Result:**
   - Gross Margin: $\$18,794.85 - \$18,747.33 = \mathbf{+\$47.52}$.
   - After pool swap fees & L2 gas: **+$16.26 Net Profit**.
   - **Transaction Commits Successfully.**

---

### Scenario B: Borrowing $10\times$ ($X = \$187,470$) — What Would Happen
1. **Swap on Pool A ($187,470 USDC $\to$ Token Y):**
   - The $\$187,470$ order exhausts the current liquidity tick and "walks the order book" across 4 higher price ticks.
   - Price impact spikes by **$+1.25\%$** from $\$0.9985 \to \$1.0110$.
   - Average execution price degrades to **$\$1.0048$**.
   - Token Y received: $\frac{187,470}{1.0048} = \mathbf{186,574.44\text{ Token Y}}$.
2. **Swap on Pool B (186,574.44 Token Y $\to$ USDC):**
   - Selling $186,574$ Token Y into Pool B crushes its bid price down by **$-1.10\%$** from $\$1.0018 \to \$0.9908$.
   - Average execution price degrades to **$\$0.9963$**.
   - USDC received: $186,574.44 \times 0.9963 = \mathbf{\$185,884.11\text{ USDC}}$.
3. **Repay Flash Loan:**
   - Obligation owed to lender: **$\$187,470.00 USDC**.
4. **The Catastrophic Shortfall:**
   $$\text{Contract Balance} - \text{Repayment Owed} = \$185,884.11 - \$187,470.00 = -\mathbf{\$1,585.89\text{ SHORTFALL}}$$
5. **The EVM Execution:**
   - The smart contract does not have the extra $\$1,585.89$ to pay Aave v3.
   - In Step 25, Aave v3 checks `balanceAfter >= balanceBefore`.
   - The check evaluates to `false` $\implies$ Aave calls **`revert("REPAYMENT_INSUFFICIENT")`**.
   - **The entire transaction is wiped out. Net Profit = $0.00. Gas fee of $0.50 is burned.**

---

## 4. The 3 Hard Ceilings on Flash Loan Sizing

There are three physical constraints that cap the maximum profitable borrow size:

### 1. Active Tick Depth in Concentrated Liquidity (Uniswap v3 / v4)
In Uniswap v3, liquidity is not infinite; it is clustered inside discrete tick ranges. 
- As long as your trade stays within the tick where the price mispricing exists, slippage is minimal.
- The instant your trade size exceeds the tick liquidity $L_{\text{tick}}$, the AMM shifts to the next tick, where the price gap is already closed or reversed.
- In this transaction, the available depth inside the mispriced tick was approximately **$\$19,000$**.

### 2. Debt Capacity of the Target Position
In liquidation and refinancing strategies, the size is bounded by the **underlying borrower's debt**:
- If an undercollateralized borrower owes **$\$18,747$**, you **cannot** liquidate or refinance $\$187,470$.
- Attempting to repay more than the borrower's total debt will cause the lending contract to reject the call (`revert("DEBT_EXCEEDED")`).

### 3. Competitor MEV Counter-Balancing
Price discrepancies in DeFi exist for fractions of a second. 
- If a spread exists that could absorb $\$200,000$ without slippage, large institutional block builders and algorithms would have already extracted it blocks ago.
- The only discrepancies that survive long enough for keepers to capture are modest anomalies ($10,000 to $50,000) that exist in the marginal liquidity buffer.

---

## 5. Summary: Sizing is an Optimization, Not a Scaling Multiplier

```
+----------------------------------------------------------------------------------------------------+
|                                    SIZING TAKEAWAY SUMMARY                                         |
+----------------------------------------------------------------------------------------------------+
|                                                                                                    |
|  • Flash loans offer INFINITE CAPITAL, but liquidity pools offer FINITE CAPACITY.                  |
|                                                                                                    |
|  • Profit in DeFi is NOT a linear multiplier of borrowed capital.                                  |
|                                                                                                    |
|  • Borrowing below optimal size x*: You leave money on the table.                                  |
|                                                                                                    |
|  • Borrowing at optimal size x* ($18,747): You extract the maximum mathematical profit (+$16.26).  |
|                                                                                                    |
|  • Borrowing 10x above x* ($187,470): Price slippage guarantees an atomic transaction REVERT.     |
|                                                                                                    |
+----------------------------------------------------------------------------------------------------+
```
