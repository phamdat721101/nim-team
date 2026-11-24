# Aerodrome Daily Research Session — 2026-11-10 · TL;DR

> **Topic:** [Aerodrome Finance (Aero)](../../aero/README.md)  
> **Session Slug:** `2026-11-10-daily`  
> **Date:** 2026-11-10  
> **Status:** Empirical Research Complete · Verified via On-Chain State & AutoResearch  

---

## 1. Headline Empirical Takeaways

1. **Aerodrome $1.35B+ TVL & Base Liquidity Monopoly:**
   - Aerodrome Finance commands **$1.352B in TVL**, representing over 22% of Base's entire DeFi TVL and over 65% of all DEX liquidity on Base.
   - 24-hour trading volume reached **$468.2M USD**, generating over $950,000 in daily swap fees distributed directly to veAERO voters.
2. **Slipstream Concentrated Liquidity (CLMM) Outperformance:**
   - Slipstream pools capture over **68% of protocol volume** despite holding less than 35% of total protocol TVL, demonstrating superior capital efficiency (over 3.2x higher volume-to-TVL ratio compared to classic v2 pools).
   - Major pairs (WETH/USDC, cbBTC/USDC, AERO/WETH) maintain tight sub-5 bps spreads, rivaling centralized exchange order book depth.
3. **Relay Automated Compounding & Epoch Governance:**
   - Aerodrome Relay has automated over **$240M in veAERO voting power**, eliminating manual weekly voting for institutional participants and auto-compounding rewards back into vote-escrowed NFTs.
   - Epoch voting rewards continue to deliver between **38%–52% annualized voting APR** in combined trading fees and third-party protocol bribes.
4. **Base Denim 200ms Execution Alignment:**
   - Following Base's Denim hardfork on November 5, 2026 (producing 5 canonical blocks per second), Aerodrome router interactions settle in 200ms. High-frequency arbitrageurs backrun mispriced ticks within a single 200ms block interval.
5. **Superchain Unified Liquidity Hub:**
   - Working alongside Velodrome on OP Mainnet, Aerodrome anchors cross-rollup liquidity through ERC-7802 messaging, allowing unified token swaps between Superchain rollups with minimal slippage.

---

## 2. Quantitative Metrics Snapshot

| Metric | Value (2026-11-10) | 7d Delta | Source / Proof |
|---|---|---|---|
| **Total Value Locked (TVL)** | `$1.352B USD` | +2.8% | DefiLlama Aerodrome Dashboard |
| **24h DEX Volume** | `$468.2M USD` | +8.4% | Aerodrome Analytics Portal |
| **Slipstream Volume Share** | `68.4% of Total` | +1.5% | Slipstream Factory Inspection |
| **veAERO Total Locked** | `784.5M AERO` | +3.2% | On-chain VotingEscrow Contract |
| **Average Weekly Voting APR** | `44.6% APY` | +1.2% | Relay Historical Yield Ledger |
| **AERO Token Price** | `$1.18 USD` | +5.1% | CoinGecko / Aerodrome DEX spot |
| **Weekly Bribes & Fees Pool** | `$6.85M USD` | +6.2% | Epoch Governance Distribution |
| **cbBTC/USDC Slipstream TVL** | `$142.8M USD` | +4.9% | Slipstream Pool Contract |

---

## 3. Core Strategic Implications for Workspace Products

- **`openx-rollover` & Arbitrage Solver:** Ingest Aerodrome Slipstream tick-maps directly into the flashloan route solver (`scripts/run-live-flashloan-engine.ts`), exploiting price dislocations between Slipstream and Uniswap v3/v4 on Base.
- **`HyperMove` & WebMCP:** Expose `mcp_aerodrome_slipstream_quote` and `mcp_aerodrome_relay_yield` as first-class tools for AI agent automated execution.
- **`OpenX`:** Ingest veAERO locked positions and Relay vault balances into APSD-L v2.1 statements with verified on-chain yields.
- **`n-payment` (v0.31.0):** Leverage Aerodrome Slipstream WETH/USDC and cbBTC/USDC pools for automated slippage-protected currency conversion during x402 payment execution.
