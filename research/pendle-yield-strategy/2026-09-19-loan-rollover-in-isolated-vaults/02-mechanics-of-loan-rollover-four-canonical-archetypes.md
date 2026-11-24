# 02 — Mechanics of Loan Rollover: Four Canonical Archetypes

> **Session:** 2026-09-19 · **Topic:** Detailed Execution Traces, Balance Sheets, and Mathematical Transitions for the 4 Rollover Archetypes  
> **Applicability:** Isolated DeFi Vaults (Morpho Blue, Euler v2, Silo v2, Curvance)

---

## 1. Overview of the Four Rollover Archetypes

In an isolated lending ecosystem, loan rollovers fall into four distinct operational patterns based on what changes during the transaction:

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│                            THE FOUR LOAN ROLLOVER ARCHETYPES                                     │
├────────────────────────────────┬───────────────────────────────┬─────────────────────────────────┤
│ Archetype                      │ Collateral State Change       │ Debt / Market State Change      │
├────────────────────────────────┼───────────────────────────────┼─────────────────────────────────┤
│ 1. Fixed-Maturity Rollover     │ Old Maturity $\to$ New Mat.   │ Market_Old $\to$ Market_New     │
│ 2. Risk / Parameter Migration  │ Identical Collateral Asset    │ Old Oracle/LLTV $\to$ New Setup │
│ 3. Refinance / Rate Arbitrage  │ Identical Collateral Asset    │ High Borrow APR $\to$ Low APR   │
│ 4. Collateral Asset Rotation   │ Asset_A $\to$ Asset_B         │ Market_A $\to$ Market_B         │
└────────────────────────────────┴───────────────────────────────┴─────────────────────────────────┘
```

---

## 2. Archetype 1: Fixed-Maturity Rollover (Pendle PT / RWA Tranches)

### 2.1 The Financial Problem
Principal Tokens (PTs) trade at a discount to underlying yield assets and appreciate to par ($1.0000$) at maturity date $T_0$. At $T_0$, the fixed APY drops to $0\%$. A leveraged PT borrower who leaves their position open continues paying borrow interest (e.g. $5.5\%$ APR on USDC debt) while earning $0\%$ on collateral.

### 2.2 Balance Sheet State Transition
- **Initial Balance Sheet ($T_0$)**:
  - Collateral: $50,000$ units of `PT-sUSDe-26DEC` (Matured, price $= \$1.0000$). Total value $= \$50,000.00$.
  - Debt: $\$40,542.46$ USDC in Morpho `Market_Old` ($81.08\%$ LTV, 91.5% LLTV).
  - Equity (NAV): $\$9,457.54$.
- **Target Market ($T_1 = T_0 + 90 \text{ days}$)**:
  - Collateral: `PT-sUSDe-26MAR` (Price $= \$0.9672$, offering $14.0\%$ fixed APY).
  - Debt Asset: USDC.

### 2.3 The 8-Hop Atomic Execution Trace

```mermaid
sequenceDiagram
    autonumber
    participant Router as RolloverRouter
    participant Flash as Morpho Core Flash
    participant OldMkt as Morpho Market_Old
    participant Pendle as Pendle Router
    participant NewMkt as Morpho Market_New

    Router->>Flash: flashLoan(USDC, $40,542.46)
    Flash-->>Router: onMorphoFlashLoan(data)
    Router->>OldMkt: repay(Market_Old, $40,542.46)
    Router->>OldMkt: withdrawCollateral(Market_Old, 50,000 PT)
    Router->>Pendle: redeemPyToToken(50,000 PT -> 50,000 sUSDe)
    Router->>Pendle: swapExactTokenForPt(50,000 sUSDe -> 51,695.6 PT-New)
    Router->>NewMkt: supplyCollateral(Market_New, 51,695.6 PT-New)
    Router->>NewMkt: borrow(Market_New, $40,542.46 USDC)
    Router->>Flash: transfer(USDC, $40,542.46)
```

### 2.4 Mathematical Yield Output
- **Collateral Purchased**:
  $$C_{new} = \frac{\$50,000.00}{P_{PT-New}} = \frac{50,000}{0.9672} = \mathbf{51,695.61 \text{ units}}$$
- **New Value at Maturity $T_1$**: $\$51,695.61$.
- **Gross Fixed Income Earned**: $\$1,695.61$.
- **Borrow Interest Owed ($5.5\%$ APR / 90 days)**:
  $$I_{borrow} = \$40,542.46 \times \left(0.055 \times \frac{90}{365}\right) = \$550.08$$
- **Net Position Profit**:
  $$\Pi_{net} = \$1,695.61 - \$550.08 = \mathbf{\$1,145.53}$$
- **Annualized Net Return on Equity**:
  $$\text{ROE} = \left(\frac{\$1,145.53}{\$9,457.54}\right) \times \left(\frac{365}{90}\right) = \mathbf{49.1\% \text{ Net APY}}$$

---

## 3. Archetype 2: Risk / Parameter Migration Rollover

### 3.1 The Financial Problem
Risk curators (e.g. Steakhouse Financial, Gauntlet, Block Analitica) continuously audit market parameters. When market conditions shift, curators may:
1. **Lower LLTV**: E.g., lowering LLTV from $91.5\%$ to $86.0\%$ to guard against volatility. A user borrowing at $88\%$ LTV faces an immediate liquidation risk if they stay.
2. **Upgrade Price Oracles**: Migrating from a legacy Chainlink push oracle to a low-latency pull oracle (Chainlink Streams or Pyth).
3. **Deprecate Market**: The curator sets supply caps to zero and raises borrow rates to force migration out of a deprecated pool.

### 3.2 The 6-Hop Execution Trace (No Collateral Swap Needed)

Because the underlying collateral asset is identical, no DEX swap or AMM routing is required:

```
[ Step 1: Flash Borrow Debt D ]
          │
          ▼
[ Step 2: Repay Market_Deprecated ]
          │
          ▼
[ Step 3: Withdraw 100% Unencumbered Collateral C ]
          │
          ▼
[ Step 4: Supply Collateral C to Market_Upgraded ]
          │
          ▼
[ Step 5: Borrow Debt D from Market_Upgraded ]
          │
          ▼
[ Step 6: Settle Flash Loan ]
```

- **Slippage**: **0.00%** (zero token conversion).
- **Execution Cost**: Pure gas overhead ($\approx 180,000$ gas on EVM).
- **Capital Protection**: The borrower is safely migrated to the updated oracle/LLTV parameter set with zero downtime.

---

## 4. Archetype 3: Refinancing & Spread Rollover (Rate Optimization)

### 4.1 The Financial Problem
In isolated lending, interest rates fluctuate based on utilization. If a large whale deposits $\$20\text{M}$ into Morpho Market B, its utilization drops to $40\%$, pushing borrow APR down to $3.5\%$. Meanwhile, Market A sits at $92\%$ utilization with an $8.8\%$ borrow APR.

### 4.2 Economic Spread Arbitrage Model

A position with debt $D = \$1,000,000$ earns an immediate annual interest savings:

$$\Delta \text{Interest} = D \times (r_A - r_B) = \$1,000,000 \times (0.088 - 0.035) = \mathbf{\$53,000 \text{ / year}}$$

### 4.3 Break-Even Horizon Formula

Let $G_{tx}$ be the total gas and transaction cost of executing the atomic rollover, and $F_{flash}$ be any flash loan fee (if using non-Morpho flash sources):

$$T_{\text{breakeven}} = \frac{G_{tx} + F_{flash}}{D \times (r_A - r_B)} \times 365 \text{ days}$$

On Arbitrum or Base ($G_{tx} \approx \$0.30, F_{flash} = \$0$):
$$T_{\text{breakeven}} = \frac{\$0.30}{\$53,000} \times 365 \approx \mathbf{0.002 \text{ days (3 minutes!)}}$$

Even on Ethereum L1 ($G_{tx} \approx \$45.00$):
$$T_{\text{breakeven}} = \frac{\$45.00}{\$53,000} \times 365 \approx \mathbf{0.31 \text{ days (7.4 hours)}}$$

Any position held for more than 8 hours generates pure net profit from the rollover.

---

## 5. Archetype 4: Collateral Asset Rotation Rollover

### 5.1 The Financial Problem
Liquid Staking and Restaking Tokens (LSTs/LRTs) frequently offer shifting reward incentives, point multipliers, and base staking yields. A borrower holding leveraged `weETH` against WETH debt may want to rotate into `ezETH` or `wstETH` to capture higher staking yields or airdrop points.

### 5.2 The 7-Hop Swap Execution Flow

```
[ Step 1: Flash Borrow WETH ]
          │
          ▼
[ Step 2: Repay weETH/WETH Market Debt ]
          │
          ▼
[ Step 3: Withdraw Unencumbered weETH ]
          │
          ▼
[ Step 4: Swap weETH -> ezETH via DEX Aggregator (CoW / 1inch / Uniswap) ]
          │
          ▼
[ Step 5: Deposit ezETH to ezETH/WETH Market ]
          │
          ▼
[ Step 6: Borrow WETH from ezETH/WETH Market ]
          │
          ▼
[ Step 7: Repay Flash Loan ]
```

### 5.3 Critical Slippage & Health Factor Constraint

When swapping collateral in Step 4, trading fees and price impact occur:

$$C_{new} = C_{old} \times P_{\text{swap}} \times (1 - \text{slippage})$$

To maintain position solvency and prevent liquidation immediately following Step 6, the maximum safe borrow capacity of the new position must satisfy:

$$D_{new} \le C_{new} \times P_{oracle, new} \times \text{LLTV}_{new} \times (1 - \text{SafetyBuffer})$$

Where $\text{SafetyBuffer} \ge 2.0\%$ to absorb post-execution oracle fluctuations. If the swap proceeds yield an LTV exceeding the safety threshold, the router contract automatically injects a small slice of equity or reduces borrow size, reverting if parameters cannot be reconciled.

In [`03-smart-contract-architecture-and-atomic-execution.md`](./03-smart-contract-architecture-and-atomic-execution.md), we present the complete Solidity smart contract implementation that executes these four archetypes atomically.
