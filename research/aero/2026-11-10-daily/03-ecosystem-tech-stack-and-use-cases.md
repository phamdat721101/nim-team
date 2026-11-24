# Aerodrome Daily Research — 2026-11-10 · Tech Stack & Trending Use Cases

> **Analysis:** Comprehensive architectural breakdown of Aerodrome Finance's liquidity tech stack, trending production use cases, and builder feature support matrix.

---

## 1. Aerodrome Liquidity Tech Stack Architecture

```
┌────────────────────────────────────────────────────────────────────────┐
│                   AERODROME FINANCE TECH STACK (2026)                  │
├────────────────────────────────────────────────────────────────────────┤
│  AMM & Execution Engines:                                              │
│    • Slipstream Concentrated Liquidity (CLMM - Uniswap v3 mechanics)   │
│    • Classic Volatile Pools (xy=k constant product AMM)               │
│    • Classic Stable Pools (x³y + y³x = k Curve-style stable invariant) │
│    • Universal Router (Multi-pool dynamic split routing)               │
├────────────────────────────────────────────────────────────────────────┤
│  ve(3,3) Governance & Incentives Layer:                                │
│    • AERO Utility Token & Weekly Decaying Emissions Schedule           │
│    • veAERO Vote-Escrowed NFTs (Up to 4-year linear lock)              │
│    • 100% Zero-Leak Fee Allocation to Active Epoch Voters              │
│    • External Protocol Bribe Marketplaces & Gauge Directing            │
├────────────────────────────────────────────────────────────────────────┤
│  Automation & Vault Products:                                          │
│    • Aerodrome Relay (Automated epoch voting & auto-compounding)       │
│    • Targeted Concentrated Liquidity Rebalancing Adapters              │
├────────────────────────────────────────────────────────────────────────┤
│  Superchain & Base L2 Synergy:                                         │
│    • Native 200ms Base Denim Execution Alignment                       │
│    • ERC-7802 Cross-Rollup Bridging with Velodrome (OP Mainnet)        │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Trending Production Use Cases

### A. Concentrated Capital Efficiency via Slipstream
- Liquidity providers supply capital within concentrated price ticks (e.g. 0.999 to 1.001 on stablecoins, or +/- 5% on correlated assets).
- Yields up to 10x higher fee APR compared to unconstrained v2 AMMs while reducing price impact for traders.

### B. Automated Bribe & Yield Harvesting via Relay
- Treasury managers lock AERO into Relay compounding vaults. Relay algorithms cast votes each Wednesday before the 23:50 UTC cutoff for the highest bribe-paying gauges, claiming bribes and compounding them into larger veAERO positions automatically.

### C. Flash Arbitrage & Lending Liquidation Routing
- Liquidators and arbitrageurs use Aerodrome as the primary terminal swap venue to liquidate distressed debt on Morpho Blue and Aave v3, dumping seized collateral (e.g. cbBTC, wstETH) into deep Slipstream pools.

---

## 3. Feature Support Matrix

| Feature / Primitive | Status on Aerodrome | Metric / Throughput | Workspace Integration Point |
|---|---|---|---|
| **Slipstream CLMM** | `ACTIVE` | 68% of DEX volume | `openx-rollover`, `HyperMove` |
| **Classic AMM (v2)** | `ACTIVE` | Long-tail meme tokens | Swap solver fallback |
| **Relay Auto-Compounding** | `ACTIVE` | $240M+ veAERO automated | `OpenX` statement tracking |
| **ve(3,3) Voting Escrow** | `ACTIVE` | 44.6% avg weekly APR | Governance auditor |
| **Denim 200ms Execution** | `ACTIVE` | Sub-second settlement | HFT arbitrage engine |
| **Superchain Interop** | `ACTIVE (ERC-7802)` | Cross-L2 liquidity routing | `openx-deep-research-analyst` |
