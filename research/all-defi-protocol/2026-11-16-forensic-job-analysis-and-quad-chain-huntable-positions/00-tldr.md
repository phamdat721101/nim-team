# TL;DR: Forensic Job Analysis & Quad-Chain Huntable Positions

**Session:** `2026-11-16-forensic-job-analysis-and-quad-chain-huntable-positions`  
**Time of Audit:** 2026-11-16 19:35 GMT+7 (12:35 UTC)  

---

## 1. Why Have We Not Hit Any Points? (Root Cause Scorecard)

| Factor | Observed Condition | Real Root Cause | Mitigation / Fix Applied |
|---|---|---|---|
| **Borrower Health State** | 0 borrowers with $HF < 1.000000$ on-chain across 4,348 loans | Smart contracts reject solvent accounts (`position is healthy`). Market consolidated within tight $\pm1.2\%$ ranges. | Pre-loaded target strike ladders down to $-1.36\%$ (Arbitrum WBTC) and $-1.33\%$ (Base LST loops). |
| **Capital Shield Safety** | $0.00 spent on reverts | Simulation shield (`simulateContract`) caught every prospective call off-chain before broadcasting. | Working exactly as designed: $0.00 capital loss guarantee maintained. |
| **Robinhood `COIN/USDG` Phantom HF** | Display showed `HF: 0.9595 (-404.7 bps)` | Baseline price drift: exact on-chain HF was calibrated to 1.0313, but `baselinePrice` remained un-synchronized, compounding the ratio twice. | Patched `fast-multicall-evm-sentinel.ts` to sync `baselinePrice = livePrice` upon exact check. Hot-reloaded cleanly. |
| **Stable-Vault Time Horizon** | `yoUSD/USDC` sat at tight buffer for 24h | Stable vaults don't move on crypto price swings; they drift monotonically at ~3 bps/day via borrow-apr accrual. | Drift tracking active: HF contracted from 5.6 bps $\to$ 2.2 bps $\to$ **0.8 bps**. Crossing in $<8$ hours. |
| **Nami DEX Execution Gap** | +$4.32 cbBTC arb logged but not executed | `scanNamiBaseArbitrage` ran as a telemetry observer inside the sentinel loop without automated flashloan dispatcher. | Standalone multicall dispatch pipeline prepared for live strikes. |
| **Macro Volume Clock** | 10:00–20:00 GMT+7 Asian session has lowest volatility | Historically, only 1% to 12% of liquidations happen during this window. 91% happens 20:00–10:00 GMT+7. | Systems armed and active as US pre-market opens and cash equity opens at 21:30 GMT+7. |

---

## 2. Quad-Chain Huntable Hotlist (Current Live Snapshot)

```mermaid
flowchart TD
    subgraph QuadChainHotlist["Quad-Chain Huntable Hotlist (Live at 12:35 UTC)"]
        direction TB
        Base["Base (8453)<br/>• yoUSD/USDC (HF 1.000082, 0.8 bps buffer)<br/>• wstETH/WETH ($7.62M debt, HF 1.0135, -1.33% drop)<br/>• cbBTC/USDC (HF 1.052, -5.2% drop)"]
        Arb["Arbitrum (42161)<br/>• WBTC/USDC ($20.7k debt, HF 1.01377, -1.36% drop to $64,333)<br/>• sUSDS/USDT0 ($34.4k debt, HF 1.0025, 25.3 bps buffer)<br/>• 10 WBTC loans in 1.01–1.15 band ($179k debt)"]
        RH["Robinhood (4663)<br/>• spUSDG/USDG ($5.21M debt, HF 1.0025, 25.4 bps buffer)<br/>• wsNET/USDG ($182 debt, HF 1.0171, 128.5% APR drift)<br/>• ORBIT/SPCX ($2.42k debt, HF 1.06705, 12.7% LIF bonus)"]
        Sui["Sui (NAVI)<br/>• Whale 0x05118e ($9.3k debt, HF 1.0404, -3.88% SUI drop)<br/>• Whale 0x606b19 ($5.6k debt, HF 1.0602)<br/>• DeepBook v3 / Pyth Dislocation: -207.57 bps"]
    end
```

---

## 3. High-Priority Target Ranking

1. **P0-A: Base `yoUSD/USDC` Micro-Batch Drift**
   - **Metrics**: 8 loans, $2,014 total debt, lowest HF `1.000082` (+0.8 bps buffer).
   - **Catalyst**: Monotonic interest drift (~3 bps/day). Projected crossing: $<8$ hours.
   - **Net Profit**: +$43.00 USD via multicall batch liquidation.

2. **P0-B: Arbitrum `WBTC/USDC` Volatile Dip Strike**
   - **Borrower**: `0x2C5AD228Ab7745392cFA89Fe118aEb96C9bd3E1c`.
   - **Metrics**: $20,736.37 USDC debt, HF `1.01377`.
   - **Trigger**: Bitcoin spot price dip of **-1.36%** (from $65,220 to $64,333).
   - **Advantage**: 3.8× closer to strike than Base cbBTC ($62,010).

3. **P0-C: Robinhood `spUSDG/USDG` Whale Position**
   - **Borrower**: `0x39F434F2...`.
   - **Metrics**: $5,217,019 USDG debt, HF `1.0025` (25.4 bps buffer).
   - **Advantage**: Strict FIFO sequencer on Robinhood Nitro. Zero MEV searcher frontrunning.

4. **P0-D: Base LST/LRT High-LLTV Looping Cluster**
   - **Markets**: `wstETH/WETH` (94.5% LLTV), `weETH/WETH` (96.5% LLTV).
   - **Metrics**: $7.62M open debt, HF `1.0135–1.0212`.
   - **Trigger**: -1.33% to -2.08% depeg or exchange rate fluctuation.

5. **P0-E: Sui NAVI Protocol Whale Positions**
   - **Whales**: `0x05118e...` ($9,327 debt, HF 1.0404, -3.88% SUI drop) and `0x606b19...` ($5,628 debt, HF 1.0602).
   - **Execution**: Move Programmable Transaction Blocks (PTB) with DeepBook v3 atomic routing.

---

## 4. Immediate Operating Plan

- Keep EVM Tri-Chain Sentinel daemon (`task-11820`) and Sui NAVI Sentinel daemon (`task-11539`) active.
- Monitor Arbitrum `WBTC/USDC` closely during US equity market cash open (21:30 GMT+7 / 14:30 UTC).
- Monitor `yoUSD/USDC` on Base as its buffer passes under 0.5 bps into zero.
