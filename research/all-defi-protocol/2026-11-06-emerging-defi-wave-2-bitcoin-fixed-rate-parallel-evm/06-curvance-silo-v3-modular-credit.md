# 06 -- Curvance & Silo v3: Modular Credit Markets for Yield-Bearing & RWA Collateral

> **Session:** [`2026-11-06-emerging-defi-wave-2-bitcoin-fixed-rate-parallel-evm`](./README.md)  
> **Topic:** [All DeFi Protocol](../README.md)  
> **Classification:** Yield-Bearing Asset Lending, Tokenized RWA Silos & Dual-Liquidation Engines

---

## 1. Curvance: The Everything-Yield Money Market

Traditional lending protocols (Aave, Compound) struggle to onboard complex yield-bearing assets (e.g. Pendle PT/YT, Curve LP tokens, EigenLayer/Symbiotic LRTs, Camelot DEX LP tokens) because:
- Their yields and price discovery depend on external protocols.
- Secondary market liquidity varies wildly, creating flash-liquidation failure risks.

**Curvance** addresses this market gap as a **cross-chain modular money market specialized in yield-bearing assets**:
- **Scale:** TVL crossed **$130M+ USD** across multi-chain deployments.
- **Yield Preservation:** Deposited LP tokens and yield-bearing assets continue to earn underlying DEX fees, staking rewards, and emission incentives while serving as borrow collateral.
- **Oracle Redundancy:** Employs RedStone oracles with multi-path fallbacks to eliminate oracle-manipulation flash loans.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                              CURVANCE MODULAR COLLATERAL FLOW                          │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ 1. Collateral Deposit:                                                                 │
│    - User deposits Pendle PT-sUSDe, Camelot wstETH/WETH LP, or Symbiotic Restaked Token │
│    - Underlying yield continues to compound inside the Curvance vault                  │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ 2. Isolated Borrow Capacity:                                                           │
│    - Asset risk is categorized into isolated risk tiers (Core vs Volatile vs Exotic)   │
│    - Exotic collateral can only borrow stablecoins from isolated sub-pools             │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ 3. Automated Rebalancing & Yield Sweeping:                                             │
│    - Harvested yield rewards are automatically directed toward servicing debt interest │
│    - Self-repaying loans reduce liquidation risk over time without manual capital top-ups│
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Silo Finance v3: Dual-Liquidation Isolation for Tokenized RWAs

Following lessons learned from historical oracle exploits on volatile collateral, **Silo Finance rolled out Silo V3** across Sonic, Arbitrum, and Optimism:
- **Two-Asset Silos:** Every lending market consists strictly of a single volatile/RWA asset paired with a base asset (USDC or ETH).
- **Zero Cross-Collateral Contagion:** A complete collapse or smart-contract exploit in Silo A (e.g. tokenized real estate or unrated junk debt) has zero mathematical impact on Silo B (e.g. wstETH/ETH).
- **Dual Liquidation Mechanism:**
  1. *Dutch Auction Liquidation:* Under standard conditions, liquidations execute via progressive Dutch auctions, minimizing price impact and maximizing recovery.
  2. *Grace-Period Circuit Breaker for RWAs:* For tokenized RWAs subject to banking off-chain settlement delays, Silo v3 enforces a temporary liquidation buffer, preventing flash-crash liquidations during off-market bank holidays.

---

## 3. Autonomous Agent Integration Blueprint

### Touchpoint 1: Self-Repaying Debt Optimization in [`openx-rollover`](file:///Users/phamdat/biz-team/bd-team/openx-rollover/README.md)
When an agent or borrower holds high-yield assets (e.g. 15% APY Pendle PT or sUSDe):
- Deposits into Curvance to borrow USDC at 6% APY.
- Streams the 9% net yield surplus directly into `openx-rollover`'s debt servicing account.
- The loan amortizes itself automatically with zero risk of health factor decay.

### Touchpoint 2: Isolated RWA Sentinel in [`OpenX`](file:///Users/phamdat/biz-team/bd-team/openx-position-report/README.md)
OpenX deploys an autonomous risk-auditing agent monitoring Silo v3 RWA silos:
- Audits off-chain real estate and Treasury backing attestations against on-chain silo debt caps.
- Alerts depositors if borrow utilization breaches 85% or if oracle delays exceed the Dutch auction threshold.
