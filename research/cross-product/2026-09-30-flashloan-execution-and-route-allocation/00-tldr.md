# Flash Loan Execution Lifecycle & Pre-Allocation Route Discovery — TL;DR

> **Topic:** Cross-Product DeFi Systems Architecture (`openx-cash`, `n-payment`, Arbitrum Nitro)  
> **Date:** 2026-09-30  
> **Status:** Production Research & Algorithmic Blueprint  
> **Locked Takeaway:** A flash loan does not create profit; it provides uncollateralized capital for ~250 milliseconds. Profit is entirely determined *before* borrowing through convex route allocation and off-chain simulation, while post-borrow execution is a deterministic callback pipeline that executes the pre-allocated route, repays principal plus fee, and extracts the surplus under atomic revert protection.

---

## 1. Executive Summary

A flash loan is an uncollateralized loan that exists solely within the lifespan of a single atomic Ethereum Virtual Machine (EVM) transaction. If the borrowed principal plus the protocol fee is not returned before the execution frame finishes, the EVM reverts the entire transaction state, as if the transaction never happened.

A frequent misconception among builders is that an on-chain contract "figures out" where to find profit after it borrows the capital. In production DeFi, **this is inverted**:
1. **Before Borrowing (Off-Chain Pre-Allocation):** Searchers, keepers, and autonomous agents solve an off-chain graph optimization problem (convex routing, liquidity pool depth, slippage bounds, flash fee drag, and gas cost) to find the exact optimal borrow size $x^*$ and route allocation. They simulate the execution via local EVM forks (`eth_call` / revm) down to the wei. Only when net profit exceeds gas costs is the transaction broadcast via private MEV-shielded relays.
2. **After Borrowing (On-Chain Callback Lifecycle):** The flash lender transfers funds to the receiver contract and triggers a predefined callback function (`executeOperation`, `receiveFlashLoan`, `onMorphoFlashLoan`, or `onFlashLoan`). Inside this callback, the contract unpacks the pre-allocated route, executes the swap / liquidation / refinancing hops, satisfies the repayment invariant, asserts minimum profit, and returns control to the lender.

---

## 2. End-to-End Flash Loan Execution Sequence

```mermaid
sequenceDiagram
    autonumber
    participant Bot as Autonomous Agent / Keeper
    participant Mempool as Private Relay (Flashbots / Nitro)
    participant Lender as Flash Provider (Balancer / Aave)
    participant Router as Receiver Contract (OpenXCashRouter)
    participant DEX as Liquidity Venues / Lending Pools
    participant Wallet as Keeper Wallet / Treasury

    Note over Bot,DEX: PHASE 1: PRE-BORROW ROUTE ALLOCATION (OFF-CHAIN)
    Bot->>Bot: 1. Scan DEX pools & lending pools via fast feeds
    Bot->>Bot: 2. Solve convex optimization for optimal input size x*
    Bot->>Bot: 3. Allocate multi-pool split route (e.g. 65% Uni v3, 35% Curve)
    Bot->>Bot: 4. Simulate via eth_call (Assert: NetProfit > GasCost)
    Bot->>Bot: 5. ABI-encode route payload into bytes calldata
    Bot->>Mempool: 6. Broadcast private bundle (Zero mempool exposure)

    Note over Lender,Wallet: PHASE 2: ATOMIC EXECUTION (SINGLE EVM TRANSACTION)
    Mempool->>Lender: 7. flashLoan(Router, tokens, amounts, params)
    Lender->>Router: 8. Transfer loan principal (e.g. 100,000 USDC)
    Lender->>Router: 9. Trigger callback: executeOperation() / receiveFlashLoan()
    
    Note over Router,DEX: PHASE 3: POST-BORROW CALLBACK LIFECYCLE
    Router->>Router: 10. Invariant Check (msg.sender == Lender, initiator == self)
    Router->>Router: 11. Decode params (Route paths, pool fees, minOutput)
    Router->>DEX: 12. Leg 1: Swap borrowed asset / Repay debt / Seize collateral
    DEX-->>Router: 13. Output asset returned
    Router->>DEX: 14. Leg 2: Swap collateral / Refinance / Draw fresh debt
    DEX-->>Router: 15. Final cash asset returned (100,430 USDC)
    Router->>Lender: 16. Settle flash loan: transfer(Lender, 100,000 USDC + fee)
    Router->>Router: 17. Invariant Check: require(balance >= minProfit)
    Router->>Wallet: 18. Sweep net profit (+430 USDC) to keeper/treasury
    Router-->>Lender: 19. Return magic hash (0x... or true)
    
    Note over Lender: PHASE 4: LENDER INVARIANT VERIFICATION
    Lender->>Lender: 20. Check post-balance >= pre-balance + fee (Pass -> Commit)
```

---

## 3. High-Level Comparison: The 4 Profitable Route Archetypes

| Route Archetype | Capital Destination | Where Profit Originates | Slippage / Capacity Risk | Average Net Margin |
|---|---|---|---|---|
| **1. Multi-Hop Spatial Arbitrage** | Cyclic DEX Pools (Curve, Uniswap, Camelot) | Temporary pricing discrepancies across liquidity pools | High (AMM price impact curtails size $x^*$) | 0.05% – 0.40% ($50 – $300 / tx) |
| **2. Flash Liquidation & Bonus Seizure** | Lending Pool $\rightarrow$ Aggregator (Aave, Morpho, 1inch) | Protocol liquidation penalty (3% – 10%) paid by distressed borrower | Medium (Liquidation size bounded by borrower debt) | 2.0% – 5.0% ($200 – $2,500 / tx) |
| **3. Zero-Capital Debt Rollover / Carry** | Lending Pool 1 $\rightarrow$ Discount Bond $\rightarrow$ Pool 2 | Maturity discount on yield tokens (Pendle PT) + interest rate spread | Low (Fixed bond pricing + high LTV on Dolomite/Morpho) | 0.50% upfront + 10-15% APY carry |
| **4. CDP Self-Deleveraging** | Distressed CDP / Vault $\rightarrow$ DEX Swap | Difference between liquidation penalty avoided (5-10%) vs. DEX swap fee (0.3%) | Negligible (User's own position is unwound) | 4.0% – 8.0% of user equity saved |

---

## 4. Key Takeaways

1. **Borrowing is Step Zero, Not the Strategy:** Flash loan contracts are empty conduits. The borrow itself produces zero alpha; it only creates an obligation to return $L + \text{fee}$ before the transaction completes.
2. **Pre-Allocation is Non-Negotiable:** Because on-chain loops cannot solve non-linear convex optimizations without bankrupting gas limits, 100% of route allocation, sizing, and multi-venue distribution must be computed off-chain prior to dispatch.
3. **The 3 Mandatory Invariants Inside the Callback:**
   - **Sender Authentication:** `msg.sender == FLASH_LENDER && initiator == address(this)`.
   - **Repayment Provisioning:** Ensuring exact tokens are transferred or approved to the lender.
   - **Profit Assertion:** `require(profit >= minProfit, "SLIPPAGE_OR_NEGATIVE_PROFIT")` to force an atomic revert if price impact eroded margins.
