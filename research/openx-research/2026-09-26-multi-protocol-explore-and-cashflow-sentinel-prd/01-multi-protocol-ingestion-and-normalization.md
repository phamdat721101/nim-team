# 01 — Multi-Protocol On-Chain Ingestion & Normalization Architecture

**Topic:** [`openx-research`](../README.md)  
**Date:** 2026-09-26  
**Product:** `openx-rollover` (`../../openx/openx-rollover`)  

---

## 1. The Multi-Protocol Ingestion Challenge

Lending protocols in Web3 use fundamentally disparate internal accounting models, interest-rate math, collateral valuation mechanics, and liquidation triggers. Building an institutional Explore Dashboard requires aggregating these protocols without obscuring their native risk characteristics:

```
┌───────────────────────────────────────────────────────────────────────────────┐
│                             ON-CHAIN PROTOCOLS                                │
│   ┌────────────────┐ ┌────────────────┐ ┌────────────────┐ ┌────────────────┐ │
│   │ Dolomite Margin│ │  Morpho Blue   │ │    Aave v3     │ │    Silo v2     │ │
│   │ Isolated Accts │ │  Shares/Assets │ │ Scaled Balance │ │ Isolated Silos │ │
│   │ Pendle PT TWAP │ │  1-Block IRM   │ │ Ray Math (1e27)│ │ Bridge Assets  │ │
│   └───────┬────────┘ └───────┬────────┘ └───────┬────────┘ └───────┬────────┘ │
└───────────┼──────────────────┼──────────────────┼──────────────────┼──────────┘
            │                  │                  │                  │
            ▼                  ▼                  ▼                  ▼
┌───────────────────────────────────────────────────────────────────────────────┐
│              ARBITRUM ONE NITRO MULTICALL3 & PROTOCOL LENSES                 │
│                 (0xca11bde05977b3631167028862be2a173976ca11)                 │
└──────────────────────────────────────┬────────────────────────────────────────┘
                                       │
                                       ▼
┌───────────────────────────────────────────────────────────────────────────────┐
│                  NORMALIZATION & PROVENANCE ENGINE (BFF)                     │
│  • Pinned Block Alignment (Block Number + Hash)                              │
│  • Decimal Alignment (Token Decimals -> 6-decimal USD strings)               │
│  • Rate & Yield Normalization (Annualized Supply APY vs Borrow Cost APY)     │
│  • Health & Risk Normalization (HF, LTV, Liquidation LTV, Safety Buffer %)   │
│  • Fail-Closed Oracle Freshness Check (staleAfterSeconds gate)               │
└──────────────────────────────────────┬────────────────────────────────────────┘
                                       │
                                       ▼
┌───────────────────────────────────────────────────────────────────────────────┐
│                      NORMALIZED BORROW POSITION CONTRACT                      │
│                  (PositionSnapshot v1.1 + CashFlowSummary)                    │
└───────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Protocol Lens & Contract Interaction Matrix

### 2.1. Dolomite Margin (Primary Arbitrum Wedge)
- **Protocol Lens**: `BorrowPositionLens` / `DolomiteMargin` (`0x6Bd780E7fDf01D77e454729a47b30fCDdC1b35C3`).
- **Collateral Mechanism**: Isolated margin account containing `PT-sUSDai-15OCT2026` or tokenized interest-bearing assets.
- **Pricing Oracle**: `PendlePtTwapOracle` (900-second TWAP window) with pull-to-par discount convergence.
- **Liquidation Parameters**: Market-specific liquidation threshold (LLTV = 85.00%), safety buffer derived from collateral USD vs borrow USD.
- **Cash-Flow Calculation**:
  $$\text{Collateral Yield APY} = \left(\frac{1.00}{\text{PT Price}} - 1\right) \times \left(\frac{365}{\text{Days to Expiry}}\right)$$
  $$\text{Borrow APY} = \text{Dolomite USDC Borrow Interest Rate}$$
  $$\text{Net Carry APY} = \text{Collateral Yield APY} - \text{Borrow APY}$$

### 2.2. Morpho Blue (Permissionless Isolated Markets)
- **Protocol Lens**: `MorphoBlueLens` (`0xbbbbbb...`).
- **Accounting Math**: Collateral assets are tracked in absolute token units; debt is stored as `borrowShares`.
  $$\text{Debt Assets} = \text{borrowShares} \times \text{borrowIndex} / 10^{12}$$
- **Liquidation Parameters**: Immutable `LLTV` (e.g., 86.00% or 91.50%).
- **Pricing Oracle**: Custom 1:1 or Chainlink oracle feed pinned at target block.
- **Cash-Flow Calculation**:
  $$\text{Net Carry APY} = \text{Supply APY} - \text{1-Block Dynamic Borrow Rate}$$

### 2.3. Aave v3 (Pooled Liquidity)
- **Protocol Lens**: `AaveProtocolDataProvider` (`0x69FA688f1Dc47d4B5d8029D5a35FB7a548310654`).
- **Accounting Math**: Ray math ($10^{27}$) using `variableBorrowIndex`.
  $$\text{Current Debt} = \text{scaledVariableDebt} \times \text{variableBorrowIndex} / 10^{27}$$
- **Liquidation Parameters**: Account-level Health Factor:
  $$HF = \frac{\sum (\text{Collateral}_i \times \text{LiquidationThreshold}_i)}{\sum \text{Debt}_j}$$

### 2.4. Silo v2 (Isolated Modular Lending)
- **Protocol Lens**: `SiloLens` on Arbitrum.
- **Accounting Math**: Silo shares to underlying conversion.
- **Liquidation Parameters**: Silo-specific LTV and liquidation threshold for high-beta collateral.

---

## 3. Ingestion Modes & Pipeline Architecture

The Explore Dashboard supports **three distinct ingestion vectors**:

| Ingestion Mode | Trigger Mechanism | Latency / Frequency | Use Case |
|---|---|---|---|
| **Mode A: On-Demand Scan** | User connects wallet or inputs public address | Sub-second (< 800ms) | Direct borrower audit & pre-flight inspection |
| **Mode B: Public Cursor Feed** | Paginated background crawler over lending event logs | Every 30 seconds / cursor pagination | Discovering public liquidation risks & opportunities |
| **Mode C: Real-Time Sentinel Daemon** | WebSocket filter over Arbitrum block headers | Sub-second (~510ms on Arbitrum Nitro) | Automated emergency detection for $HF < 1.10$ |

---

## 4. Normalization Invariants & Error Handling

To satisfy the `strict enforcer` and fail-closed security contract, the ingestion engine adheres to strict mathematical invariants:

1. **Zero Approximation of Raw Decimals**:
   - Collateral and debt tokens specify explicit on-chain decimals (e.g., USDC = 6, WETH = 18, PT-sUSDai = 18).
   - Display strings and USD values are computed with arbitrary-precision decimal strings, avoiding IEEE-754 float precision loss.

2. **Deterministic Block Pinned Provenance**:
   - Every returned snapshot includes the exact block number, block hash, and RPC invocation trace.
   - Cross-protocol multicalls are bundled into a single Multicall3 execution block so that collateral and debt prices share the identical block timestamp.

3. **Fail-Closed Oracle Staleness**:
   - If `observedAt - oracleTimestamp > staleAfterSeconds`, the snapshot status transitions from `READY` to `STALE` or `PARTIAL`.
   - A `STALE` snapshot disables backtest eligibility, requiring a fresh block scan before any simulation or intent receipt can be issued.
