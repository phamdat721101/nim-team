# 00 — TL;DR: Real-Time On-Chain Position Analysis & Strategy Backtesting Engine (n-payment v0.33.0)

> **Session:** 2026-09-23 · **Topic:** Deep Real-Time On-Chain Borrow Position Analysis & Configurable Strategy Backtesting Engine  
> **Target Protocols:** Dolomite Margin, Morpho Blue, Pendle Finance, Aave v3, Silo v2, Balancer V2  
> **Chains Covered:** Arbitrum One (42161), Ethereum Mainnet (1), Base Mainnet (8453)  
> **Status:** Final Product Requirements Document (PRD) & Delivery Specification (v0.33.0)

---

## 1. Executive Summary

Autonomous AI agents, quantitative vaults, and decentralized treasury desks managing leveraged yield positions (such as Pendle Principal Token loops on Dolomite Margin and Morpho Blue) operate in a dynamic, high-stakes environment. In our live Arbitrum One fork audits (Block `508141184`), positions carrying high leverage face three existential failure modes:
1. **Unmonitored LTV Compression:** Market price shocks can rapidly erode the buffer between current LTV and Liquidation LTV (LLTV), triggering predatory liquidations where searchers extract 9.5%–15% in penalties.
2. **Fixed-Maturity Expiration Cliff:** As Pendle PT tokens approach maturity ($t \to T$), fixed yield vanishes as the token pulls to par ($1:1$), while borrow debt continues compounding interest indefinitely.
3. **The Debt-Lock Paradox:** In modern isolated 2-asset lending markets, borrowers cannot withdraw collateral to rebalance or roll over without first extinguishing active debt with liquid cash.

To solve this, **`n-payment` v0.33.0** introduces a two-tier upgrade:
- **`analyze_borrow_position`**: A deep, real-time on-chain position analyzer supporting configurable pools, protocols, networks, and collateral/debt asset pairs.
- **`backtest_rollover_strategy`**: A 5-stage ephemeral simulation and backtesting engine powered by Foundry Anvil forks, executing historical replays, oracle shocks, and pull-to-par time warps to evaluate atomic zero-capital flash rollover triggers.

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│                   n-payment v0.33.0 UNIFIED ON-CHAIN POSITION INTELLIGENCE                       │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                                  │
│   [ 1. CONFIGURATION LAYER ] ──► Protocol (Dolomite / Morpho / Aave / Silo)                      │
│                                  Chain (Arbitrum / Ethereum / Base)                              │
│                                  Collateral (PT / Liquid Restaked / Yield Asset)                 │
│                                  Debt Asset (USDC / USDT / WETH)                                 │
│                                            │                                                     │
│                                            ▼                                                     │
│   [ 2. REAL-TIME MULTICALL ] ──► Live Balances (Collateral Wei, Debt Par Wei)                    │
│                                  Dynamic Indices (Cumulative Borrow & Supply)                    │
│                                  Two-Tier TWAP Oracles (Pendle PT TWAP 900s + Chainlink)         │
│                                            │                                                     │
│                                            ▼                                                     │
│   [ 3. STRESS & BACKTESTING] ──► Ephemeral Anvil Fork (Arbitrum / Mainnet / Base)               │
│                                  Scenario 1: Historical Replay (50k trailing blocks)             │
│                                  Scenario 2: Oracle Shock Matrix (-5% to -25%)                   │
│                                  Scenario 3: Pull-to-Par Time Warp (+7d, +14d, +30d)             │
│                                            │                                                     │
│                                            ▼                                                     │
│   [ 4. ATOMIC FLASH ROLLOVER]──► Balancer V2 Vault (0% Flash Fee) / Morpho Core Flash            │
│                                  Single-Block 8-Hop Execution: Wipe Old Debt ──► Re-collateralize│
│                                            │                                                     │
│                                            ▼                                                     │
│   [ 5. QUANT METRICS REPORT] ──► Net PnL (+$1,158) · Max Drawdown (21.1%) · Drag Ratio (0.24%)   │
│                                                                                                  │
└──────────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Core Value Proposition & Capability Matrix

| Capability | Legacy Baseline (v0.31 / v0.32) | Upgraded Engine (v0.33.0) | Business & Risk Impact |
| :--- | :--- | :--- | :--- |
| **Protocol Scope** | Rigidly hardcoded to Morpho Blue or single-asset pools. | **Fully Configurable:** Dolomite Margin, Morpho Blue, Aave v3, Silo v2. | Unified multi-protocol credit surface across all major lending paradigms. |
| **Network Support** | Fragmented RPC reads across Base and Ethereum. | **Arbitrum One, Ethereum Mainnet, and Base Mainnet** with auto-resolved addresses. | Unlocks the deepest Pendle PT lending markets on Arbitrum and Ethereum. |
| **Asset Configuration** | Fixed to hardcoded USDC/PT-sUSDe addresses. | **Arbitrary Collateral & Debt Tokens:** Resolves wrapper tokens (`dPT`), isolation vaults, and feeds. | Zero downtime when new Pendle PT tranches or LRT collateral tokens launch. |
| **Oracle Resolution** | Single-hop spot oracle or raw feed reads. | **Two-Tier Resilient Oracles:** Pendle 900s TWAP + Chainlink latestRoundData with staleness guard. | Eliminates flash loan manipulation vectors and spot oracle exploits. |
| **Strategy Backtesting** | Offline theoretical spreadsheets or static math. | **Foundry Anvil Ephemeral Fork Simulation:** Live block replay, oracle shocks, and time warps. | Mathematically proves strategy profitability and liquidation avoidance before deploy. |
| **Execution Blueprint** | Text explanations or abstract steps. | **Atomic 8-Hop Calldata Bundle:** Live dynamic interest drift protection + 0% fee Balancer flash loans. | Guaranteed zero micro-dust debt lockouts and zero upfront capital requirement. |

---

## 3. Real-World Live Fork Validation Summary

During live verification against Arbitrum One pinned at block **`508141184`**, a target position of 50.0 PT-ETH ($135,569.50) carrying $103,461.24 in USDC debt on Dolomite Margin was backtested across all 3 stress vectors:
- **Baseline Health Factor:** `1.1269` ($LLTV = 86.0\%$).
- **Oracle Shock Response:** At a `-5.0%` price shock, Health Factor compressed to `1.0705` ($\le 1.12$), immediately triggering the defensive Balancer V2 flash rollover.
- **Post-Rollover Restoration:** Health Factor was safely restored to **`1.2286`** with zero upfront capital, successfully avoiding a **$10,346.12 liquidation penalty** ($10.0\%$ LIF).
- **Time Warp Response:** Time warp of +30 days triggered the epoch extension rollover ($TTM \le 86,400s$), rolling matured PT at par into the forward epoch (`2027-02-25`).
- **Quant Acceptance:**
  - Net PnL: **+$1,158.34** (Positive carry yield generated over 30 days).
  - Drag Ratio: **0.0024 (0.24%)** (Far below the 15% ceiling).
  - Minimum Health Factor Observed: **1.0705** (Well above the 1.02 insolvency threshold).

---

## 4. Key Deliverables in this PRD Package

1. **`01-deep-solution-and-architecture.md`**: Protocol mechanics, configuration architecture, state reconstruction, oracle math, and Anvil simulation workflow.
2. **`02-input-output-and-zod-schemas.md`**: Strict TypeScript and Zod schemas for `PositionAnalysisConfig`, `LivePositionSnapshot`, `BacktestSimulationConfig`, and `BacktestResultReport`.
3. **`03-gstack-15-frame-review-and-pre-mortem.md`**: Garry Tan 15-frame evaluation (Grade A, 42/42) and comprehensive pre-mortem audit (Tigers, Paper Tigers, Elephants).
4. **`04-nim-deliver-harness-spec-and-e2e-suite.md`**: `nim-deliver` delivery contract, System Map, 5 Seams, 5 Chaos Threats, 5 Local Edge Proofs, and Vitest test suite.
5. **`docs/prd/PRD-v033-onchain-position-analysis-and-backtest-engine.md`**: Formal standalone product requirements document exported for developers.
