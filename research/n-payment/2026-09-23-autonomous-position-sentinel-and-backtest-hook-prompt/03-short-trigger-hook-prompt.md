# 03 — Short Trigger Hook Prompt: Autonomous Sentinel & Backtester

**Topic:** [`n-payment`](../README.md)  
**Date:** 2026-09-23  
**Status:** Minimalist High-Density Trigger Prompt  

---

## 1. The Short Hook Prompt

Copy and paste this single compact prompt to trigger the entire autonomous sentinel, ephemeral Anvil fork simulation, and reporting pipeline:

```markdown
Use payment-skill and nim-skill to run the real-time Arbitrum borrow sentinel and backtest pipeline:
1. Scan live on-chain borrow positions (Aave v3 / Dolomite Margin) over the last 100k blocks to detect accounts facing upcoming liquidation (HF <= 1.15).
2. Pin the latest block, spawn an ephemeral Anvil fork, and simulate the atomic Balancer V2 0-bps flash rollover strategy (repay debt -> swap collateral to Pendle PT-sUSDai -> deposit Dolomite Market 60 @ 85% LTV -> borrow USDC to reset HF >= 1.25 -> repay flash loan in 1 tx).
3. Run stress shocks (-5% to -25%) and 30-day pull-to-par carry analysis, verifying acceptance gates: min(HF) > 1.02, drag ratio < 15%, Net PnL > 0.
4. Return the full comparative report: scorecard (baseline vs strategy), 12-step atomic execution flow, latency profile (~250ms on-chain), and profit models (borrower capital preserved + net carry yield; keeper bot RaaS profit per tx).
```

---

## 2. Trigger Mechanics & Coverage

| Phase | Directive in Short Hook | Underlying Execution |
|:---|:---|:---|
| **Scan** | `Scan live on-chain borrow positions ... (HF <= 1.15)` | Multicall3 query across Aave v3 & Dolomite pools on Arbitrum One |
| **Fork & Strategy** | `Pin latest block, spawn ephemeral Anvil fork ... Balancer V2 flash rollover` | `anvil --fork-url <RPC> --fork-block <N>` + Balancer 0-bps flash loan + Pendle PT swap |
| **Stress & Verify** | `Stress shocks (-5% to -25%) ... gates: min(HF) > 1.02, drag < 15%, PnL > 0` | Historical replay, oracle shocks, pull-to-par yield calculations |
| **Report** | `Return full comparative report: scorecard, 12-step flow, latency, profit` | Executive Markdown report with exact numeric tables and profit breakdown |
