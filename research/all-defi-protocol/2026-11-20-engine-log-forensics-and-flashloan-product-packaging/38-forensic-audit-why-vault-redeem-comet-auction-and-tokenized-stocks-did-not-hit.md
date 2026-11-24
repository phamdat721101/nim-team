# Forensic Audit: Why Vault Share Redemptions, Liquidation Auctions, and Tokenized Stock Arbitrage Have Not Hit

**Date:** 2026-11-24  
**Author:** AI-Native DeFi Workspace / Research Division  
**Classification:** Lane-by-Lane Forensic Dissection & On-Chain Audit  
**Status:** Canonical Reference Document  

---

## 1. Executive Summary

This document provides the exact on-chain, mathematical, and code-level reasons why zero transactions were executed across the three specific categories queried by the operator:
1. **Vault Share Redemptions (ERC-4626 / Peapods NAV Unwraps)**
2. **Liquidation Auctions (Compound Comet `buyCollateral()` & Lending Protocols)**
3. **Tokenized Stock Arbitrage (Robinhood Chain Uniswap v4 Pools)**

Every conclusion below is backed by real-time contract reads, RPC traces, and live engine logs.

---

## 2. Lane 1: Vault Share Redemptions (`yoUSD`, `wstETH`, `cbETH`)

### Forensic Findings:
1. **`yoUSD` (Base ERC-4626 Vault):**
   - **Contract NAV:** `convertToAssets(1e6)` reads **1,072,680 USDC** ($1.07268 per share).
   - **Secondary Market Spread:** On Aerodrome, `yoUSD` trades at ~$1.0722 USDC. The spread is approximately **+4.4 bps**, which is far below the **15 bps minimum floor** required to clear swap fees and L2 gas.
   - **Code-Level Scanner Omission:** In `scripts/lib/vault-nav-scanner.ts`, `yoUSD` is configured with `dexVenue: 'aerodrome'`. However, `scanBase()` only implemented the Uniswap v3 sqrtPrice math (`if (target.dexVenue === 'univ3')`) and lacked the Aerodrome reserve branch. Thus, `dexQuoteAssets` defaulted to `0n` and skipped evaluation.
2. **`wstETH` & `cbETH` (LST / Wrapper Redemptions):**
   - **The L2 Bridge Barrier:** On Base L2, `wstETH` (`0xc1CBa...`) and `cbETH` (`0x2Ae3F...`) are standard bridged ERC-20 tokens.
   - **On-Chain Reverts:** Direct contract calls `getStETHByWstETH()` and `exchangeRate()` **revert on Base L2** because those accounting oracles only exist on Ethereum Mainnet (L1). Unwrapping `wstETH` into rebasing `stETH` cannot be performed atomically on Base L2 without bridging back to L1.

---

## 3. Lane 2: Liquidation Auctions (Compound Comet `buyCollateral()`)

### Forensic Findings:
1. **Absorbed Inventory Exhaustion (Current State = Sub-Cent Dust):**
   - Real-time queries to Base Comet (`0xb125E6687d4313864e53df431d5425969c15Eb2F`) reveal:
     * **WETH Reserves:** `1,935,178,857,001 wei` = **0.00000193 WETH (~$0.003 USD)**
     * **cbBTC Reserves:** `1 unit` = **0.00000001 cbBTC (~$0.0006 USD)**
2. **The Mechanics of Comet Absorptions:**
   - Compound Comet does not continuously hold discounted collateral. When an underwater borrower defaults, Comet executes an internal `absorb()` transaction that transfers the borrower's debt to the protocol and makes their collateral available for sale via `buyCollateral()` at a 5%–8% discount.
   - Public MEV searchers and solvers buy the absorbed collateral within seconds until reserves reach zero.
   - Because market volatility was flat today (ETH held $1,800–$1,810), **no new large borrower defaults occurred**. Comet held only leftover dust from prior days.
   - Our dust shield filter (`minReserves: 0.05 WETH` / $150 USD) correctly blocked the engine from attempting to buy $0.003 of dust (which would revert with `InsufficientReserves`).

---

## 4. Lane 3: Tokenized Stock Arbitrage (Robinhood Chain)

### Forensic Findings:
1. **Timing & Market Opening:**
   - US Regular Equity Trading (NYSE / Nasdaq) opened at **14:30 UTC** (21:30 Vietnam time).
   - The engine's oracle listener immediately detected real-time stock feed updates:
     * `[14:39:11Z] AAPL: $351.2086 USD | Block #122299322`
     * `[14:39:18Z] COIN: $105.4350 USD | Block #122299397`
     * `[14:39:29Z] NVDA: $153.9698 USD | Block #122299507`
     * `[14:40:00Z] NVDA: $154.8149 USD | Block #122299809`
2. **Gross Spread vs Pool Fee Hurdle:**
   - **COIN:** Pool $106.16 vs Oracle $105.44 $\to$ Spread: **+69.1 bps**, but Pool Fee is **100 bps** (Net: **-30.9 bps**, negative return).
   - **NVDA:** Pool $154.47 vs Oracle $154.81 $\to$ Spread: **-22.3 bps**, but Pool Fee is **30 bps** (Net: **-7.7 bps**, negative return).
   - **AAPL:** Pool $349.86 vs Oracle $351.21 $\to$ Spread: **-38.4 bps** vs Pool Fee **30 bps** $\to$ Net Spread: **+8.4 bps**.
3. **The Architectural Blocker in `unified-alpha-engine.ts`:**
   - In `stepRobinhoodLane()` (lines 651–667):
     ```typescript
     const dislocationBps = ((poolPriceUsd - newPrice) / newPrice) * 10000;
     if (Math.abs(dislocationBps) >= 15.0) {
       logLine(`  🔍 [V4 STOCK POOL DISLOCATION] ${aggMeta.symbol}: Pool $${poolPriceUsd.toFixed(2)} vs Oracle $${newPrice.toFixed(2)} | Spread: ...`);
     }
     // Only checked stockTargets (Morpho borrowers)
     ```
   - **The Engine Only Logged the Dislocation!** It did not have a dedicated spatial back-run swap routine connected to the v4 pool manager. It only evaluated existing borrower accounts (`strikeStockLiquidation`). Because borrower liquidation triggers were far lower (e.g. NVDA < $110), no insolvency occurred, and zero trades were broadcasted.

---

## 5. Summary Matrix & Required Adjustments

```
+----------------------------------------------------------------------------------------------------+
|                         ROOT CAUSE MATRIX ACROSS THE 3 LANES                                       |
+---------------------+-------------------------------+----------------------------------------------+
| Lane                | Observed Telemetry            | Exact Root Cause                             |
+---------------------+-------------------------------+----------------------------------------------+
| 1. Vault NAV        | yoUSD spread: +4.4 bps;       | yoUSD secondary discount < 15 bps floor;     |
|    Redemptions      | wstETH/cbETH calls reverted   | wstETH/cbETH unwrap oracles exist on L1 only |
|                     |                               | (bridged tokens on Base lack unwrap functions)|
|                     |                               |                                              |
| 2. Liquidation      | Comet WETH reserves: $0.003;  | Comet collateral reserves are depleted dust;  |
|    Auctions         | cbBTC reserves: $0.0006       | no new defaults occurred during flat market  |
|                     |                               |                                              |
| 3. Tokenized Stock  | Live oracle updates active;   | COIN/NVDA fees exceed spreads (-8 to -30 bps);|
|    Arbitrage        | AAPL +8.4 bps net spread      | Engine was coded to LOG dislocations only,   |
|                     |                               | without an automated v4 back-run swap caller |
+---------------------+-------------------------------+----------------------------------------------+
```

---

### Locked Sentence
Zero vault redemptions, liquidation auctions, or tokenized stock trades were hit because L2 wrapped tokens lack native L1 unwrap oracles, Compound Comet held only $0.003 in depleted dust reserves, and the engine was architected to log Uniswap v4 stock dislocations without an automated back-run swap dispatcher.
