# 01 — Build With Current Products: Pendle Yield Tokenization & IRS Matrix

**Date:** 2026-09-15 (Tuesday)  
**Topic:** [Pendle](../README.md)  
**Session:** `2026-09-15-daily`  

---

## 1. Executive Direction

Pendle Finance's dual architecture—**Pendle V2 (Fixed/Variable Yield Tokenization via PT/YT)** and **Boros (On-Chain Margin Funding Rate Swaps)**—provides our autonomous agent infrastructure with the missing mathematical certainty for capital allocation:
1. **Fixed-Yield Treasury Locks (PT)**: Enables agents to eliminate reinvestment and yield-decay risk by locking fixed APR on idle reserves (USDC, USDT, RLUSD, ETH) through discounted Principal Tokens.
2. **Funding-Rate Volatility Hedging (Boros)**: Enables agents running delta-neutral or liquidity-provision tasks on perpetual DEXes (Hyperliquid, Binance) to hedge variable funding fee spikes.
3. **TradFi Equities & Dividend Rails**: Pendle's deployment on Robinhood Chain with tokenized stock dividend markets (`NVDA`, `PFE`) opens programmatic agent exposure to synthetic equity dividends.

---

## 2. All 12 Products Implementation Matrix

This matrix maps Pendle yield-tokenization primitives across all 12 snapshot products from `_brain/product-state.md`:

| # | Role | Product | Signal Fit | Next Deliverable | Guardrail |
|---|---|---|---|---|---|
| **1** | CORE | ✅ **n-payment** | PT yield-bearing asset routing on Arbitrum & Base | Add `ptAddress` resolution to payment channel settlement; support redeeming mature PTs for underlying USDC | Only route through audited Pendle Router V2; enforce slippage bounds on swaps |
| **2** | CORE | ✅ **HyperMove** | WebMCP agent tools for yield discovery & Boros hedging | Expose `pendle.getMarketYields`, `pendle.swapExactTokenForPt`, and `boros.hedgeFundingRate` via WebMCP | Do not allow autonomous agents to take uncollateralized or high-leverage positions on Boros |
| **3** | CORE | ✅ **OpenX** | Fixed-yield tracking in Statement Tracking (APSD-L v2.1) | Integrate Pendle PT fixed APR and maturity countdown into Portal allocation view alongside Morpho/Aave | Enforce strict LTV <= 40% when using PT as collateral; isolate fixed vs floating rates |
| **4** | VARIANT | ❌ **OpenX-S** | *Repository missing at `/Users/phamdat/openx/stellar-openx`* | Conceptual mapping: Compare Pendle PT/YT architecture with Stellar Soroban fixed-income smart contracts | No code commits while repository is missing |
| **5** | LIGHTHOUSE | ❌ **Kinetic (signal)** | *Repository missing at `/Users/phamdat/initia/signal`* | Design predictive signal cards tracking Pendle implied yield vs underlying floating APY divergences | No active builds without repository |
| **6** | SDK | ✅ **brain-skill** | Ingestion of Pendle V2 AMM equations & Boros YU specifications | Index Pendle documentation, whitepapers, and smart contract ABIs into searchable knowledge cards | Verify API uptime and avoid scraping rate-limited endpoints |
| **7** | SDK | ❌ **openx-builder-skill** | *Repository missing at `/Users/phamdat/openx/openx-builder-skill`* | Document template for an autonomous "Yield Optimization Agent" using Pendle PT | No distribution claims while repository is missing |
| **8** | SDK | ✅ **payment-skill** | Autonomous payment wrapper with yield-buffering | Implement `settleWithYieldReserve` pulling from mature PT balances | Require human-operator policy confirmation for any trade exceeding treasury limits |
| **9** | SDK | ✅ **agent-payment** | Standardized agent payment interfaces | Add support for EIP-5115 SY token unwrapping in agent client payment flows | Enforce strict preflight validation before broadcasting transactions |
| **10** | EXAMPLE | ✅ **test-payment** | Reference integration test | Add test script verifying swapping mock USDC to PT-USDe on Arbitrum Sepolia via Pendle Router | Testnet execution only; zero real asset risk |
| **11** | LIGHTHOUSE | ❌ **openx-deep-research-analyst** | *Repository missing at `/Users/phamdat/openx/openx-deep-research-analyst`* | Feed Pendle historical yield-curve data into multi-agent macroeconomic research pipeline | Do not claim deployed status while missing |
| **12** | COMMUNITY | ✅ **OverGuild Page** | Developer education on yield tokenization | Publish guide: *"How Autonomous AI Agents Earn Locked Fixed APY with Pendle Principal Tokens"* | Emphasize smart contract risk disclaimers and maturity management |

---

## 3. High-Value Composition Architecture

```
┌───────────────────────────────────────────────────────────────────────────────────────┐
│ AUTONOMOUS AGENT CAPITAL ALLOCATION (OpenX + HyperMove + n-payment)                   │
│                                                                                       │
│  [Agent Idle Capital] ──────────► [Pendle Router V2 (Arbitrum / Base)]                │
│                                           │                                           │
│               ┌───────────────────────────┴───────────────────────────┐               │
│               ▼                                                       ▼               │
│     [Principal Token (PT)]                                  [Boros IRS Engine]        │
│   • Locked Fixed APY until maturity                       • Yield Units (YU)          │
│   • 1:1 redemption for underlying asset                   • On-chain CLOB             │
│   • Zero liquidation risk                                 • Hedges perp funding rates │
│               │                                                       │               │
│               └───────────────────────────┬───────────────────────────┘               │
│                                           ▼                                           │
│                 [OpenX Statement Tracking & Proof Generation]                         │
│                 • Canonical APSD-L v2.1 statement recording                           │
│                 • The Graph telemetry + 1inch execution verification                 │
└───────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 4. What NOT to Build Today

1. **Do NOT build high-leverage speculative Boros strategies for autonomous agents**: Boros allows margin trading on funding rates, which carries liquidation risk under severe funding rate spikes. Autonomous agent treasuries must strictly operate in **hedging or fixed-yield modes**, never unhedged leverage.
2. **Do NOT assume instant redemption for Principal Tokens (PT)**: PTs can only be redeemed 1:1 for the underlying asset **at maturity**. Exiting a PT position prior to maturity requires swapping through the Pendle AMM, which is subject to market liquidity and slippage.
3. **Do NOT conflate Implied APY with Underlying APY**: An agent must distinguish between the current market-implied fixed rate locked in PT and the volatile floating rate of the underlying asset (e.g. sUSDe).
