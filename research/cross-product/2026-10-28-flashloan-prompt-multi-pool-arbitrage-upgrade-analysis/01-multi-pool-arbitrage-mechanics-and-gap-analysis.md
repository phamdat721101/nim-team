# 1-Token Multi-Pool Flashloan Arbitrage Mechanics & Gap Analysis

Why did previous rounds fail to execute trades, and how does true 1-token multi-pool arbitrage operate?

---

## 1. The 1-Token Multi-Pool Arbitrage Flow

In an atomic flashloan, an arbitrageur borrows **Token A**, trades Token A across multiple liquidity pools to accumulate more of Token A, repays the loan in Token A, and keeps the leftover Token A as pure profit.

```mermaid
sequenceDiagram
    autonumber
    actor Sentinel as Arbitrage Sentinel
    participant Flash as Flashloan Lender (Aave/Balancer)
    participant PoolA as Venue 1 (Aerodrome Slipstream 1 bp)
    participant PoolB as Venue 2 (Uniswap v3 5 bp)
    
    Sentinel->>Flash: 1. Flashloan 50,000 USDC
    Flash-->>Sentinel: Transfer 50,000 USDC
    Sentinel->>PoolA: 2. Swap 50,000 USDC -> 21.40 WETH (Buy WETH cheaper)
    PoolA-->>Sentinel: Deliver 21.40 WETH
    Sentinel->>PoolB: 3. Swap 21.40 WETH -> 50,085 USDC (Sell WETH higher)
    PoolB-->>Sentinel: Deliver 50,085 USDC
    Sentinel->>Flash: 4. Repay 50,000 USDC + 0 fee
    Flash-->>Sentinel: Loan Settled
    Note over Sentinel: Net Profit = +85 USDC retained
```

---

## 2. Mathematical Root Cause of Prompt v4 Halts

In all previous Base rounds (R70 to R76), the agent was instructed to evaluate only **Uniswap v3 5 bp** and **Uniswap v3 30 bp**:

$$\text{Combined Fee Toll } F = 5\text{ bp} + 30\text{ bp} + 5\text{ bp (lender)} = 40.1253\text{ bps}$$

At block 53207691 (Base R76), the resting price discrepancy was:
$$\text{Resting Spot Gap } G = 6.6673\text{ bps}$$
$$\text{Net Resting Deficit } G - F = 6.6673 - 40.1253 = -33.4580\text{ bps}$$

Because the trade would lose ~$33.46 per $10k traded, the atomic repayment solvency invariant ($\text{BalanceAfter} \ge \text{Principal} + \text{Fee}$) was mathematically breached. Prompt v4 had no cross-venue candidate pools to explore, so it terminated with `INPUT_BLOCKED`.

---

## 3. Cross-Venue Multi-Pool Advantage

When we expand candidate pools across distinct venues:
1. **Fee Toll Collapses from 40.13 bps to 6.00 bps**:
   - Buy on Aerodrome Slipstream: **1 bp** fee
   - Sell on Uniswap v3: **5 bp** fee
   - Flashloan on Balancer: **0 bp** fee
   - Total Fee: **6 bp (0.06%)**
2. **True Price Divergence**:
   - Different user flows on Aerodrome vs Uniswap create real cross-DEX spreads of 15–30 bps.
   - At a 15 bps spread, net edge is $+9.00\text{ bps}$, producing **+$45.00 net profit per $50,000 trade**.
