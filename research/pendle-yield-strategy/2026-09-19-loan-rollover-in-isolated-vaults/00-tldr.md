# 00 — TL;DR: Loan Rollovers in Isolated Vault Architectures

> **Session:** 2026-09-19 · **Topic:** Deep Architectural, Mathematical & Product Research on Loan Rollovers in Isolated DeFi Vaults  
> **Target Protocols:** Morpho Blue, Euler v2, Silo Finance, Pendle, Contango, Ethena, Ondo / RWAs  
> **Status:** Completed Research & Product Blueprint

---

## 1. Executive Summary

In traditional multi-asset lending pools (e.g., Aave v2/v3, Compound v2), collateral and debt share a pooled balance sheet. Rolling over or rebalancing a position can often be done via cross-collateral substitution within the pool. 

However, modern DeFi credit has decisively shifted toward **Isolated Lending Vaults** (e.g., Morpho Blue, Euler v2 Vault Kit, Silo v2, Fluid). In an isolated vault, each market is an immutable, isolated silo characterized by a strict 2-token tuple:
$$\text{Market} = \langle \text{LoanAsset}, \text{CollateralAsset}, \text{Oracle}, \text{IRM}, \text{LLTV} \rangle$$

This isolation eliminates systemic protocol-wide contagion from illiquid assets, but creates the **"Debt-Lock Paradox"**:
> **The Debt-Lock Paradox:** A borrower cannot withdraw their locked collateral $C$ from Vault $A$ without first repaying outstanding debt $D$. They cannot borrow from Vault $B$ without first depositing new collateral. Unless the borrower has $100\%$ spare liquid capital to pay off $D$ upfront, their leveraged position is frozen.

A **Loan Rollover in an Isolated Vault** is the programmatic mechanism that unlocks and migrates debt and collateral between independent isolated vaults **without requiring borrower upfront capital, without triggering taxable liquidations, and executing atomically in a single block transaction**.

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│                   THE ATOMIC ISOLATED VAULT LOAN ROLLOVER PARADIGM                               │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                                  │
│       [ 1. Flash Borrow Debt D ] (0% Fee Flash Loan from Morpho Core / Balancer / EIP-3156)      │
│                     │                                                                            │
│                     ▼                                                                            │
│       [ 2. Repay Old Debt D_old ] ─────────► [ 3. Withdraw Unencumbered Collateral C_old ]       │
│            (Vault A debt wiped to $0)             (Vault A position fully closed)                │
│                                                          │                                       │
│                                                          ▼                                       │
│       [ 5. Deposit New Collateral C_new ] ◄─── [ 4. Transform / Re-invest Collateral ]           │
│            (Pledge to Vault B)                     (Redeem matured PT / Swap / Same Asset)       │
│                     │                                                                            │
│                     ▼                                                                            │
│       [ 6. Borrow New Debt D_new ] ────────► [ 7. Settle Flash Loan + Retain Profit ]            │
│            (Borrow from Vault B)                  (Repay initial flash liquidity)                │
│                                                                                                  │
└──────────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Comparative Matrix: Shared Pools vs. Isolated Vault Rollovers

| Dimension | Legacy Shared Pools (Aave v3 / Compound v3) | Isolated Vaults (Morpho Blue / Euler v2) |
| :--- | :--- | :--- |
| **Market Architecture** | Monolithic multi-asset shared liquidity pool | Discrete, 2-asset immutable isolated silos |
| **Contagion Risk** | Shared risk; bad debt in collateral X impairs all depositors | Strictly isolated; failure in market X cannot drain market Y |
| **Collateral Flexibility** | Cross-collateral netting (swap collateral inside pool) | Rigid 1:1 binding; collateral encumbered strictly by market debt |
| **Rollover Necessity** | Infrequent (loans are perpetual until liquidation) | **Frequent & Essential** (maturities expire, LLTV changes, rate shifts) |
| **Execution Mechanism** | In-pool flash loans or collateral swaps via e-Mode | Multi-protocol external atomic flash-loan orchestrator |
| **Capital Requirement** | $0$ (if in-pool collateral swap supported) | **$0$ with atomic flash rollover; $100\%$ without it** |
| **Gas Efficiency** | Moderate (large state updates across monolithic pool) | High (minimalist $\approx 600$ LOC immutable core contracts) |

---

## 3. The 4 Canonical Rollover Archetypes

```
┌───────────────────────────────┬───────────────────────────────┬───────────────────────────────┐
│ Archetype                     │ Core Trigger                  │ Primary Transformation        │
├───────────────────────────────┼───────────────────────────────┼───────────────────────────────┤
│ 1. Fixed-Maturity Rollover    │ Asset maturity date ($T_0$)   │ Expired PT redeemed at par    │
│    (Pendle PT / RWAs / Bonds) │ reached; yield ceases to earn │ $\to$ buy next discount PT    │
├───────────────────────────────┼───────────────────────────────┼───────────────────────────────┤
│ 2. Parameter / Risk Rollover  │ Risk curator modifies LLTV,   │ Move collateral & debt to new │
│    (Curator Migration)        │ updates Oracle, or deprecates │ market with updated risk      │
├───────────────────────────────┼───────────────────────────────┼───────────────────────────────┤
│ 3. Refinancing & Spread Roll  │ Borrow APR in Vault B is      │ Same collateral; debt moved   │
│    (Rate Arbitrage)           │ $\ge 150$ bps cheaper         │ to harvest interest savings   │
├───────────────────────────────┼───────────────────────────────┼───────────────────────────────┤
│ 4. Collateral Rotation Roll   │ Borrower wants to rotate LST/ │ Collateral swapped via DEX/AMM│
│    (Asset Substitution)       │ LRT (e.g. weETH $\to$ ezETH)  │ without unwinding leverage    │
└───────────────────────────────┴───────────────────────────────┴───────────────────────────────┘
```

---

## 4. How this Concept is Applied to Build Web3 Products

1. **Auto-Rolling Leveraged Yield Vaults ("Perpetual PT Vaults")**:
   - *Problem*: Pendle PT has a fixed expiration (e.g. 3 months). When it matures, it stops generating fixed APY, but the user continues paying borrow interest on Morpho.
   - *Product*: ERC-4626 vault (e.g. Contango, Spectra, Yearn v3) that loops deposits into leveraged PT positions and automatically fires an atomic rollover on expiration day. Users enjoy "set-and-forget" $25\% - 45\%$ perpetual fixed yields.
2. **DeFi Debt Refinancing Aggregators ("1-Click DeFi Refinance")**:
   - *Problem*: Borrow rates across isolated vaults fluctuate violently based on supply/borrow utilization.
   - *Product*: A consumer-facing smart account / bot (similar to a mortgage refinancer) that monitors loan rates across Morpho, Silo, Euler, and Fluid. When a rate spread exceeds a threshold, it executes an atomic rollover, saving borrowers thousands in annual interest.
3. **Institutional RWA Revolving Credit Notes**:
   - *Problem*: Tokenized Treasury bills (e.g. Ondo OUSG, BlackRock BUIDL) or private credit tranches have discrete repayment cycles. Liquidating the underlying RWA to pay loans incurs off-chain settlement delays and fees.
   - *Product*: On-chain revolving credit facilities where an institutional borrower rolls 30-day repo credit lines atomically using flash liquidity, preserving collateral holdings continuously.
4. **Intent-Based Rollover Solvers (ERC-7683 & CoW Swap Hooks)**:
   - *Problem*: Manual rollovers expose transactions to MEV sandwiches and front-running during collateral swaps.
   - *Product*: Intent-centric architecture where users sign EIP-712 permits ("Roll my loan if net APY $\ge 18\%$"). Specialized solvers compete to bundle flash loans, routing, and execution via private mempools (Flashbots Protect).

---

## 5. Quantitative Rollover Unit Economics (Ethena sUSDe Example)

A borrower holds $\$50,000$ in leveraged Pendle `PT-sUSDe` against $\$40,542$ USDC debt on Morpho Blue ($81.08\%$ LTV, 91.5% LLTV).

- **Maturity Rollover Delta**:
  - Matured PT redeemed at par: $\$50,000.00$ sUSDe.
  - New 90-day PT bought at discount ($0.9672$): **$51,695.60$ units of new PT**.
  - New fixed yield locked: $14.0\%$ APY.
  - New Borrow Rate on Morpho: $5.5\%$ APY.
  - **Net Leveraged Return**: **$36.2\%$ annualized net equity APY**.
- **Execution Cost**:
  - Flash loan fee: **$0.00** (Morpho Blue core flash loans have $0\%$ fee).
  - Swap slippage: $\le 0.05\%$ (Pendle AMM flash swap / router).
  - Arbitrum / Base L2 gas fee: **$\approx \$0.22$ total**.
- **Financial Result**: The user re-locks high fixed yield for another quarter without injecting a single cent of new equity.
