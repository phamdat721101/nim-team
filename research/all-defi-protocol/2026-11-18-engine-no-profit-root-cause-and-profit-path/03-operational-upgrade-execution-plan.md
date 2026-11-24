# 03 — Operational Upgrade Execution Plan: From Zero Profit to High-Probability Execution

**Date:** 2026-11-18  
**Topic:** [All DeFi Protocol Research](../README.md)  
**Session:** 2026-11-18-engine-no-profit-root-cause-and-profit-path  
**Intent (AS-SCP):** FORENSIC ENGINE UPGRADE TO HIT INSTANT ON-CHAIN PROFIT  

---

## 1. Executive Summary & Graph Memory Forensics

Across the audited 27-hour operational window (2026-11-17 12:00 UTC → 2026-11-18 15:25 UTC), total available on-chain Morpho Blue liquidations across Base, Arbitrum, and Robinhood amounted to **$67.43 USD gross** and **~$21.00 USD net** after winner gas bids. 

Zero profit was realized by our running background jobs due to three mechanical blockers:
1. **Host Sleep Tax (83% of total dollars):** $56.22 of the $67.43 gross occurred while the host Mac was in Sleep/DarkWake mode.
2. **Calldata Format & Capital Trap on Robinhood:** At 14:34 UTC, the only awake opportunity ($11.20 gross, $11.19 net on COIN/USDG) was completely unexecutable because `robinhood-stock-oracle-backrunner.ts` passed non-zero values for *both* `seizedAssets` and `repaidShares` (reverting immediately with `inconsistent input`), and passed `'0x'` callback data requiring USDG float that the operator EOA did not hold.
3. **Sequential Latency vs. Same-Block Oracle Strike:** The winning bot (`0xFa475787`) landed at tx index 7 in the *exact same block* as the Chainlink oracle update (tx index 3). Our backrunner polled `eth_getLogs` every 500–1,500ms and made sequential `readContract` calls for oracles, market states, and positions before simulating, lagging the sequencer by >1,200ms.

```
       [Chainlink Aggregator: AnswerUpdated]
                        │
                        ▼ (Tx Index 3)
      Robinhood Block #117470123 (100ms block time)
                        │
      ┌─────────────────┴──────────────────┐
      │                                    │
      ▼ (Tx Index 7: +15ms)                ▼ (Tx Index 24+: +1,500ms)
[Winner 0xFa475787]                 [Our Previous Daemon]
• Precomputed trigger price         • eth_getLogs poll (500ms)
• onMorphoLiquidate callback        • 3x sequential RPC reads
• Zero initial capital              • Reverted: 'inconsistent input'
• Net Profit: +$11.19 USD           • Net Profit: $0.00 USD
```

---

## 2. Forensic Analysis of Running Background Daemons

| Daemon Task ID | Script Name | Current State | Root Cause for Zero Profit | Immediate Mitigation |
| :--- | :--- | :--- | :--- | :--- |
| `task-14589` | `robinhood-stock-oracle-backrunner.ts` | **RUNNING** (500ms, US Cash Session) | `liquidate()` calldata bug (`inconsistent input`); `'0x'` callback requires USDG float; 1,200ms post-oracle latency. | Fix calldata to `(params, user, 0, borrowShares, data)`; precompute trigger prices in memory; route through `onMorphoLiquidate` callback. |
| `task-14170` | `fast-multicall-evm-sentinel.ts` | **RUNNING** (308ms cycle) | 519 daily simulation aborts on 6 zombie markets (KTA, TOSHI, wbCOIN, etc.); missing interest accrual on stable-on-stable debt (`yoUSD`). | Hard-denylist 6 zombie markets; implement continuous debt compounding `debt × (1 + rate × Δt)` for yoUSD/USDC. |
| `task-15074` | `multi-chain-intent-relayer-daemon.ts` | **RUNNING** (2,500ms scan) | Wrapped Across bridge fills cannot settle in same-tx flash loan due to 90-minute UMA root settlement lag. | Pivot exclusively to CoW reciprocal netting (same-tx peer-to-peer balance offset); disable uncredited single-chain flash fills. |
| `task-13683` | `fast-sui-sentinel.ts` | **RUNNING** (1,485ms cycle) | Silent due to unhandled RPC `fetch failed` exceptions without exponential backoff circuit-breaker. | Add circuit-breaker fallback to official Sui RPC endpoints (`fullnode.mainnet.sui.io`). |

---

## 3. The 4 Ordered Profit Moves (PRD Implementation Blueprint)

### Move 1: Zero-Downtime Host Uptime Harness & Persistent Heartbeat Logs
- **Action:** Prevent macOS sleep during market hours via `caffeinate -dims`.
- **Structured Logging:** Redirect stdout of all background jobs to `scripts/logs/<daemon-name>.log` with an unbuffered 60-second JSON heartbeat (`{"heartbeat": true, "timestamp": "...", "block": 117505...}`).
- **Outcome:** Eliminates the 83% ($56.22) lost opportunity window and allows forensic auditing of silent periods.

### Move 2: Rebuilding the Robinhood Stock Backrunner (The Highest ROI Lane)
Robinhood Chain offers **$0.01 gas fees**, zero priority-gas auctions, **12.7% LIF liquidation bounties**, and massive equity price swings during the US cash session (14:30–21:00 UTC).

#### 1. Correct Morpho Blue Calldata
Morpho Blue's `liquidate` function strictly requires:
$$\text{seizedAssets} == 0 \quad \text{XOR} \quad \text{repaidShares} == 0$$
To execute with zero float, the liquidator passes:
```solidity
morpho.liquidate(
    marketParams,
    borrower,
    0,                  // seizedAssets = 0 (exact repay calculation)
    borrowShares,       // repaidShares = 100% of borrow shares
    callbackData        // non-empty bytes triggering onMorphoLiquidate
);
```

#### 2. Native `onMorphoLiquidate` Callback Execution Flow
Morpho Blue advances the seized stock collateral to `msg.sender` **before** pulling repayment:
```
1. morpho.liquidate(params, borrower, 0, borrowShares, data)
2. morpho transfers seized stock collateral (e.g. 0.9805 COIN) to Executor Contract
3. morpho invokes IMorphoLiquidateCallback(msg.sender).onMorphoLiquidate(seizedAssets, data)
     └── Executor swaps 0.9805 COIN -> 110.11 USDG in Uniswap v4 Stock Pool
     └── Executor approves morpho to pull 98.92 USDG
4. morpho pulls 98.92 USDG from Executor Contract
5. Executor retains +$11.19 USDG net profit in custody
```
*Zero initial capital and zero external flash loans required.*

#### 3. In-Memory Trigger Price Radar (Sub-10ms Reaction)
Instead of querying oracles and market states serially after an oracle update:
1. Precompute `triggerPrice` for every borrower in the registry:
   $$\text{triggerPrice} = \frac{\text{borrowAssets}}{\text{collateral} \times \text{LLTV}}$$
2. On Chainlink `AnswerUpdated(int256 current, uint256 roundId, uint256 updatedAt)`:
   - Decode `newPrice = Number(current) / 1e8`.
   - Iterate cached borrowers in memory (0 RPC round-trips).
   - If `newPrice <= triggerPrice`, dispatch pre-signed liquidation transaction immediately to the Robinhood sequencer.

### Move 3: Base Health Factor Continuous Debt Accrual & Gas Auction Cap
1. **Interest-Drift Model:**
   For pegged stablecoins like `yoUSD/USDC`, oracle price never changes. Insolvency is driven strictly by interest rate compounding:
   $$\text{currentDebt}(t) = \text{totalBorrowAssets} \times \left(1 + \text{borrowRate} \times (t - t_{\text{lastUpdate}})\right)$$
2. **Priority-Gas Auction Cap Rule:**
   On Base, bots bid 12–29 gwei to win liquidations, burning 47–355% of the bonus.
   - Max Priority Fee Bid Formula:
     $$\text{MaxBidWei} = \frac{0.50 \times \text{GrossBonusUSD}}{\text{GasUnits} \times \text{ETHPriceUSD}}$$
   - Strict filter: **Skip if Gross Bonus < $3.00 USD**.

### Move 4: Silencing Dead Lanes (Eliminating Noise & RPC Waste)
1. **Hard Denylist 6 Zombie Markets:** Add permanent filter in `fast-multicall-evm-sentinel.ts` for KTA, TOSHI, wbCOIN, COPS, thBILL, and WXRWA1. Eliminates 519 daily useless simulation attempts.
2. **Intent Relayer Pivot:** Turn off single-tx flashloan Across fills; restrict `multi-chain-intent-relayer-daemon.ts` to instantaneous reciprocal CoW cross-netting where leg 1 and leg 2 fund each other simultaneously.

---

## 4. Expected Performance & Revenue Model

| Market Condition | Primary Winning Lane | Expected Net Profit / Day | Critical Dependency |
| :--- | :--- | :--- | :--- |
| **Quiet Sideways Day** | Robinhood Stock Insolvent Strikes + Base yoUSD Drift | **$10.00 – $25.00 USD** | 100% Host Uptime + In-Memory Trigger Radar |
| **US Stock Gap Open** | High-Beta Equities (NVDA, TSLA, COIN) at Opening Bell | **$50.00 – $250.00 USD** | Same-block Sequencer Strike + `onMorphoLiquidate` |
| **Crypto Cascade Day** | Multi-Market Lending Inundation (Base/Arb/Robinhood) | **$1,000.00 – $5,000.00+ USD** | Uptime + Multi-Position Batching |

---

## 5. Verification & Next Actions

1. Deploy `scripts/fast-stock-trigger-backrunner.ts` implementing the in-memory trigger price table and `onMorphoLiquidate` zero-capital flow.
2. Apply `caffeinate -dims` to host machine or migrate daemon runners to the active always-on VPS.
3. Patch `scripts/fast-multicall-evm-sentinel.ts` with the 6-market zombie denylist and `yoUSD` interest-drift formula.
4. Keep 100% preflight simulation shield intact ($0.00 gas loss on reverts).
