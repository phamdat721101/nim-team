# 03 — Four Concrete Flashloan Stock Trading Mechanisms

**Session:** `2026-11-19-us-stock-flashloan-universe-and-execution-matrix`  
**Topic:** [Robinhood Chain & DeFi Stock Trading](../README.md)  
**Smart Contract Executers:**  
- `MorphoV4LiquidationExecutor` (`0x422bb596aee1392072755af4602355e605cee87e`) on Robinhood Chain  
- `ArbitrumMultiSplitFlashExecutor` (`0xb1aac2079c52fd31e038ec348505a0f55859d60f`) on Arbitrum One  

---

## 1. Mechanism 1: Morpho Blue 0% Flash Loan Liquidation Unwinding

This mechanism operates with **zero upfront capital ($0.00 float required)** using Morpho Blue's atomic callback structure.

```mermaid
sequenceDiagram
    autonumber
    participant Bot as Unified Alpha Engine (task-18476)
    participant Morpho as Morpho Blue (0x9D53d5E3...)
    participant Executor as MorphoV4LiquidationExecutor (0x422b...)
    participant V4 as Uniswap v4 PoolManager (0x8366a39c...)

    Bot->>Executor: liquidate(marketParams, borrower, seizedAssets, repaidShares, poolKey, minProfit)
    Executor->>Morpho: morpho.liquidate(marketParams, borrower, seizedAssets, repaidShares, data)
    Morpho->>Executor: Transfer seized stock collateral (NVDA / TSLA / AAPL)
    Morpho->>Executor: onMorphoLiquidate(repaidAssets, data)
    Executor->>V4: Swap seized stock for USDG via deepest v4 pool
    V4-->>Executor: USDG received (Principal + 7.5% to 12.7% Bounty)
    Executor->>Morpho: Approve and transfer repaid USDG debt
    Morpho-->>Executor: Liquidation complete
    Note over Executor: Retains net profit in USDG
```

### Key Metrics
- **Capital Required:** $0.00
- **Flash Loan Fee:** 0.00% (Morpho Blue native)
- **Net Margin:** 7.5% (GOOGL) to 12.7% (NVDA, TSLA, AAPL, SPY, COIN)
- **Execution Cost:** ~$0.0001 (Gasless under Karma quotas)

---

## 2. Mechanism 2: Uniswap v4 Flash-Accounting Cluster Arbitrage

Uniswap v4 replaces isolated pool contracts with a single **PoolManager singleton (`0x8366a39c...`)** using transient storage and flash accounting (`unlock` callback).

Inside `unlock()`, an executor can borrow **any token in the PoolManager** without paying a flash loan fee, provided net balance deltas are balanced at the end of the transaction:

$$\sum \Delta \text{Token}_{\text{in}} \ge \sum \Delta \text{Token}_{\text{out}}$$

### The SPY/USDG Cluster Dislocation
As proven in [`research/robinhood/.../03-measured-opportunity.md`](../2026-11-12-tokenized-stock-flashloan-ground-truth/03-measured-opportunity.md):
- SPY/USDG trades across 4 distinct Uniswap v4 pools: **1 bps pool**, **5 bps pool**, **30 bps pool**, and a **dynamic-fee hook pool (`0xa0e8fb...`)**.
- When retail traders execute swaps on the 1 bps pool, prices dislocate from the dynamic-hook pool:
  * **Observed Frequency:** **41 profitable windows per hour**.
  * **Excess Spread:** **+2.76 bps** above total pool friction.
  * **Trade Size Supported:** $2,000–$5,000 flash swap size.
  * **Gross Profit per Window:** **$0.30 to $0.70 net of gas**.

---

## 3. Mechanism 3: Triangular Hub-and-Spoke Stock Arbitrage

SPY acts as the **central quote hub** for other equities on Robinhood Chain rather than USDG directly:
- `QQQ/SPY`: $1.73M liquidity
- `GOOGL/SPY`: $745K liquidity
- `NVDA/SPY`: $712K liquidity
- `AAPL/SPY`: $502K liquidity
- `TSLA/SPY`: $255K liquidity

### Arbitrage Route
Whenever a direct `STOCK/USDG` pool experiences a price print that diverges from `STOCK/SPY` and `SPY/USDG`:

```
               [Flashloan USDG from Morpho Blue]
                             │
                             ▼
                    Swap USDG ──► SPY
                     (via deep 1 bps pool)
                             │
                             ▼
                     Swap SPY ──► NVDA
                     (via NVDA/SPY pool)
                             │
                             ▼
                    Swap NVDA ──► USDG
                    (via NVDA/USDG pool)
                             │
                             ▼
       [Repay Morpho Blue Flashloan + Retain Net Yield]
```

Because all three legs settle in the same block, this triangular cycle carries **0 overnight equity price risk**.

---

## 4. Mechanism 4: Cross-Venue Arbitrage (Uniswap v4 vs v3 / Ramses / Metric)

On Robinhood Chain, 95 pools hold >$20K liquidity across 9 different AMM venues:
- Uniswap v4 (41 pools)
- Uniswap v3 (28 pools)
- Ramses v3 (8 pools)
- Metric (6 pools)
- Aerodrome Slipstream (3 pools)

### Execution Flow
1. During market opening volatility wicks (14:30 to 15:00 UTC), off-chain retail flow hitting Metric or Ramses moves the spot tick by 50–150 bps.
2. The Uniswap v4 pool (where institutional market makers maintain tighter depth) lags or leads by 2–5 blocks.
3. The bot takes a Morpho Blue flash loan of USDG $\rightarrow$ buys stock cheaply on Uniswap v4 $\rightarrow$ sells on Ramses/Metric at a premium $\rightarrow$ repays USDG.

---

## 5. Risk Controls & Simulation Guard

Every single strategy is protected by the **Preflight Simulation Shield**:
- Candidate routes are simulated via `publicClient.simulateContract` or `eth_call` before broadcast.
- If the net profit does not exceed `minProfit` (e.g. $0.50 USDG), the transaction is rejected locally with **$0.00 gas spent**.
- On-chain execution benefits from the Robinhood Nitro FIFO sequencer: zero priority gas auctions, zero frontrunning bribes, and $0.000000 gas fees under Karma quotas.
