# 01 — Deep Solution & Rollover Architecture Specification

> *Detailed architectural, mathematical, and protocol-level specification for the `defi_rollover_decision_engine` upgrade in `n-payment SDK` (v0.32.0).*

---

## 1. Problem Statement: The Debt-Lock Paradox

In traditional pooled lending protocols (e.g. Aave v2/v3, Compound v2), collateral and debt assets share a monolithic protocol-wide balance sheet. A user holding excess collateral can swap collateral types internally or cross-collateralize without fully unwinding their position.

However, modern institutional DeFi credit has decisively shifted toward **Isolated 2-Asset Lending Vaults** (Morpho Blue, Silo v2, Euler v2 Vault Kit, Fluid). In an isolated vault, each market is an immutable tuple:
$$\text{Market} = \langle \text{LoanAsset}, \text{CollateralAsset}, \text{Oracle}, \text{IRM}, \text{LLTV} \rangle$$

While this architecture prevents bad-debt contagion from illiquid tokens, it introduces the **Debt-Lock Paradox**:
> **The Debt-Lock Paradox:** A borrower cannot withdraw collateral $C$ from Market $A$ without first repaying debt $D$. They cannot borrow from Market $B$ without first depositing new collateral. Unless the borrower has $100\%$ liquid cash upfront to extinguish $D$, their leveraged position is frozen.

### The Trigger Conditions for a Rollover

| Trigger Archetype | Mathematical Condition | Real-World Scenario |
| :--- | :--- | :--- |
| **1. Fixed-Maturity Expiration** | $T_{\text{maturity}} - t_{\text{current}} \le 7\text{ days}$ | Expiring Pendle Principal Token (e.g., `PT-USDG-24SEP2026`). Upon maturity, PT redeems at par ($1:1$) and stops yielding fixed APY, while debt continues accruing interest. |
| **2. Rate Inversion / Negative Carry** | $r_{\text{borrow}}(t) > r_{\text{yield}}(t)$ | High utilization spikes on Morpho/Aave push borrow APR to $18\%$, while collateral yield is locked at $14\%$. Compounding debt outpaces collateral. |
| **3. LTV Compression / Proximity to LLTV** | $\text{LLTV} - \text{LTV} \le 5.0\%$ | Yield asset discount increases or underlying asset depreciates, pushing LTV toward liquidation. |
| **4. Refinancing Spread Arbitrage** | $r_{\text{borrow}}^{\text{old}} - r_{\text{borrow}}^{\text{new}} \ge 150\text{ bps}$ | A competing market or curator-sponsored vault offers significantly cheaper credit. |

---

## 2. Why Each Protocol is Selected

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                               DEFI CREDIT ECOSYSTEM STACK                               │
├────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                        │
│  [ 1. YIELD PRIMITIVE & STRIPS ENGINE ] ──────────────► PENDLE FINANCE                 │
│  • Separates Yield (YT) from Principal (PT)                                            │
│  • Creates Fixed Discount Bonds (PT) with Deterministic APY: P_pt = 1 / (1+r)^t        │
│  • Imposes discrete maturities (Quarterly roll cycles)                                 │
│                                                                                        │
│  [ 2. ISOLATED LEVERAGE & EXECUTION CORE ] ──────────► MORPHO BLUE                    │
│  • 2-Asset Isolated Silos (Zero systemic contagion from new assets)                    │
│  • Ultra-High LLTVs (86.0% - 94.5% for correlated pairs)                               │
│  • 0% Fee Flash Loans (Free atomic rebalancing engine in Morpho Core)                  │
│                                                                                        │
│  [ 3. ZERO-FEE FLASH LIQUIDITY PROVIDER ] ───────────► BALANCER V2 VAULT               │
│  • Omnipresent 0% fee flash loans on Arbitrum One and Ethereum                         │
│  • Solves upfront capital requirement without paying Aave's 5 bps flash fee            │
│                                                                                        │
│  [ 4. POOLED LIQUIDITY BACKBONE & MACRO BENCHMARK ] ──► AAVE V3                        │
│  • Monolithic shared balance sheet ($Billions in multi-asset depth)                    │
│  • Cross-collateral netting & eMode for blue-chip assets                               │
│                                                                                        │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Why Pendle?
* **Zero-Coupon Bond Math:** Pendle tokenizes yield-bearing assets into Principal Tokens (PT) and Yield Tokens (YT). PT trades at a discount to $1.00$ par value:
  $$P_{\text{PT}}(t) = \frac{1}{(1 + r_{\text{implied}})^{\frac{T - t}{365}}}$$
* **Deterministic Positive Carry:** When looped on Morpho Blue at $85\%$ LTV, a $14\%$ PT fixed yield against a $5\%$ USDC borrow rate yields **$+36\%$ net equity APY**.
* **Why it needs Rollovers:** When $t \to T$, the discount vanishes ($P_{\text{PT}} \to 1.00$) and yield ceases. Borrowers must rotate into new discount PTs to keep earning.

### Why Morpho Blue?
* **Permissionless Isolated Risk Silos:** Traditional pooled lenders cannot list quarterly-expiring Pendle PTs due to cross-asset contagion risk. Morpho isolates risk to 2 tokens.
* **Ultra-High LLTV:** Aave caps stablecoin LTVs at $75\% - 80\%$. Morpho markets offer **$86.0\%$, $91.5\%$, and $94.5\%$ LLTV**, maximizing capital efficiency.
* **0% Fee Flash Loans:** Morpho Blue core exposes `flashLoan(...)` at **zero fee**, and allows "collateral-first" callback execution.

### Why Balancer V2 Vault?
* **Zero-Fee Capital Provider on L2:** On chains where Morpho Blue is not natively deployed or where external liquidity is preferred (such as Arbitrum One), Balancer V2 Vault (`0xBA12222222228d8Ba445958a75a0704d566BF2C8`) provides **0% fee flash loans**. In contrast, Aave v3 charges 5 bps ($0.05\%$), creating unnecessary drag.

### Why Aave v3?
* **The Macro Liquidity Anchor:** Deepest pooled liquidity across Ethereum, Arbitrum, and Base. Serves as the ultimate funding source for institutional credit, cross-collateral borrowing, and benchmark interest rates.

---

## 3. The 8-Hop Atomic Flash Loan Rollover Architecture

The rollover engine executes an atomic 8-hop sequence inside a single Ethereum transaction block:

```mermaid
sequenceDiagram
    autonumber
    participant Agent as Autonomous Rollover Executor
    participant FlashSource as Morpho Core / Balancer V2 (0% Flash)
    participant VaultOld as Morpho Vault Old (Expiring)
    participant PendleRouter as Pendle V3 Router / AMM
    participant VaultNew as Morpho Vault New (Next Maturity)

    Agent->>FlashSource: flashLoan(USDC, requiredDebt, callbackPayload)
    FlashSource->>Agent: Transfer requiredDebt USDC (0% flash fee)
    activate Agent
    Agent->>VaultOld: 1. morpho.repay(MarketOld, liveDebt)
    Note over VaultOld: Debt wiped to $0.00
    Agent->>VaultOld: 2. morpho.withdrawCollateral(MarketOld, oldPtAmount)
    Note over Agent: Unencumbered Matured PT in hand
    Agent->>PendleRouter: 3. redeemPyToToken(Matured PT)
    PendleRouter-->>Agent: Underlying Token at Par (1:1)
    Agent->>PendleRouter: 4. swapExactTokenForPt(Underlying -> New PT)
    PendleRouter-->>Agent: New Discounted PT (Next Maturity)
    Agent->>VaultNew: 5. morpho.supplyCollateral(MarketNew, newPtAmount)
    Agent->>VaultNew: 6. morpho.borrow(MarketNew, requiredDebt)
    VaultNew-->>Agent: requiredDebt USDC
    Agent->>FlashSource: 7. Transfer requiredDebt USDC (Repay flash loan)
    deactivate Agent
    Note over FlashSource: Flash loan verified & closed. 100% equity preserved.
```

---

## 4. Production Edge Cases & On-Chain Failure Modes

Based on verified lessons codified in `.nim/lessons.jsonl`:

### A. The Dynamic Interest Accrual Trap (Micro-Dust Debt)
* **Failure Mode:** If a rollover bot calculates debt off-chain and passes a static integer amount (e.g. `69,920,974,692` units), block timestamp drift during execution accrues micro-dust debt ($\approx \$0.0001$). Morpho's `withdrawCollateral` reverts with `Unauthorized()` or `InsufficientCollateral()` because non-zero debt remains.
* **Mandatory Pattern:** The contract must dynamically query live debt on-chain inside the callback:
  ```solidity
  uint256 liveDebt = morpho.expectedBorrowAssets(marketOld, address(this));
  morpho.repay(marketOld, liveDebt, 0, address(this), "");
  ```

### B. New Market Borrow Capacity & Cap Exhaustion
* **Failure Mode:** If Market B has reached its borrow cap (`totalBorrowAssets >= borrowCap`), Step 6 (`morpho.borrow`) reverts, causing the entire atomic transaction to unwind.
* **Pre-Flight Guard:**
  ```solidity
  MarketBalances memory b = morpho.expectedMarketBalances(marketNew);
  require(b.totalBorrowAssets + requiredDebt <= borrowCap, "CapExceeded");
  ```

### C. AMM Price Impact & Slippage Protection
* **Failure Mode:** During Step 4 (`swapExactTokenForPt`), low liquidity in the new PT tranche causes excessive slippage, resulting in fewer new PT tokens and higher post-rollover LTV.
* **Slippage Guard:** Compute `minPtOut` based on the 30-minute PT TWAP oracle, asserting maximum allowable slippage $\le 0.15\%$ (15 bps).
