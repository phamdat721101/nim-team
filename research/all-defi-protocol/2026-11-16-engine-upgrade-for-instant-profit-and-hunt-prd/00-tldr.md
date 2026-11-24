# TL;DR: Engine Upgrade for Instant Profit & Hunt Targets PRD

**Session:** `2026-11-16-engine-upgrade-for-instant-profit-and-hunt-prd`  
**Time of Audit:** 2026-11-16 20:55 GMT+7 (13:55 UTC)  

---

## 1. Engine Defects & Remediation Scorecard

A forensic audit of running logs against 7,823 recent on-chain liquidations identified 6 structural defects that prevented profit realization:

| # | Component | Defect | Practical Impact | Fix / Remediation |
|---|---|---|---|---|
| **B1** | `scripts/sync-all-borrower-registries.ts` | Filtered `marketListed: true` on Base and Arbitrum | **Blinded to 96% of post-cascade liquidated volume** ($10.4k AERO/USDC on Nov 16 01:43 UTC while engine was awake). Missed active AERO targets sitting 0.4% away. | Remove `marketListed: true`. Filter by `borrowAssetsUsd >= 50` + valid oracle sanity check. |
| **B4** | `scripts/fast-multicall-evm-sentinel.ts` | Filtered `baseBorrowers`/`rhBorrowers`/`arbBorrowers` as `const` at boot | **Newly indexed sync additions never entered active polling loop**. 10-minute sync expansions were completely dead code until manual reboot. | Re-slice arrays and oracle address caches dynamically on every sync completion. |
| **B2/B3** | `scripts/fast-multicall-evm-sentinel.ts` | Ratio extrapolation `lastUpdatedHf * (live/baseline)` | Per-oracle baseline compounding caused phantom alarms (COIN/USDG) and desynchronized multi-borrower baselines. | Cache `(collateral, borrowShares)` and evaluate bitwise exact Morpho math every tick. |
| **B5** | `scripts/fast-multicall-evm-sentinel.ts` | Checked `.total` instead of `.totalIndexed` | Falsely logged `[BORROWER SYNC COMPLETE] Expanded to 0 total borrowers`. | Update log line to read `res?.totalIndexed || 0`. |
| **B6** | `scripts/fast-multicall-evm-sentinel.ts` | `triggerNamiEvaluation` ran purely as telemetry | Logged `🎯 [ACTIONABLE NAMI ARBITRAGE] cbBTC | Net Profit: +$4.32 USD` without calling execution router. | Wire automated multicall flashloan execution when `isExecutable === true`. |
| **HOST**| Host Environment | Mac laptop slept Nov 15 19:08 → Nov 16 01:08 UTC | Missed $12M cascade ($207k in registry, 540 events). | Run with `caffeinate -dimsu` or migrate daemon to 24/7 dedicated VPS. |

---

## 2. Instant Profit Target Ranking (Referencing PRD)

Based on the [Liquidation Hunt Targets Today PRD](file:///Users/phamdat/biz-team/bd-team/research/all-defi-protocol/2026-11-16-liquidation-hunt-targets-today/README.md), the optimal hunting strategy avoids crowded blue-chip SVR auctions (cbBTC has 83 competing bots) and prioritizes **high-bonus alts with few competitors**:

```mermaid
flowchart TD
    subgraph InstantProfitHotlist["Instant Profit Hotlist (High Bonus + Low Competition)"]
        direction TB
        AERO["1. Base AERO/USDC (Unlisted)<br/>• Debt: $301 at HF 1.0043 (-0.4% drop) & $5,094 at HF 1.0117 (-1.1%)<br/>• Bonus: 12.7% LIF (~$685 gross profit)<br/>• Competition: ONLY 5 competing bots<br/>• Requires: B1 sync fix"]
        wsNET["2. Robinhood wsNET/USDG<br/>• Debt: $27.7k within 1%–3% (Whales: $20.6k + $5.5k)<br/>• Drift: 128.5% borrow APR (rapid monotonic drift)<br/>• Bonus: 12.7%–15% LIF (~$3,500 gross profit)<br/>• Competition: ONLY 1 competing bot (FIFO Nitro)"]
        AaveWETH["3. Aave v3 Base WETH/USDC<br/>• Debt: $15.4k at ETH ≈ $1,763 (-1.9% drop)<br/>• Bonus: 5.0% (~$770 gross profit)<br/>• Competition: 23 bots<br/>• Requires: Adding Aave multicall watcher lane"]
        NAVIETH["4. Sui NAVI suiETH & wBTC (15% Bonus)<br/>• suiETH→USDC: $182k debt within -5.7% ETH drop (1 bot!)<br/>• wBTC→USDSUI: $74k debt within -6.2% BTC drop (0 bots!)<br/>• Bonus: 15.0% (~$38,400 gross profit pool)<br/>• Requires: Expanding NAVI target list beyond SUI"]
    end
```

---

## 3. High-Priority Action Items

1. **Apply B1 Patch**: Edit `scripts/sync-all-borrower-registries.ts` to remove `marketListed: true` on Base and Arbitrum, immediately pulling in the 5 `AERO/USDC` borrowers ($11.2k debt).
2. **Apply B4 & B5 Patches**: Edit `scripts/fast-multicall-evm-sentinel.ts` to reload `baseBorrowers`, `rhBorrowers`, `arbBorrowers`, and oracle sets dynamically after each sync, and fix the sync summary log line.
3. **Deploy Aave v3 Base Watcher**: Ingest the $15.4k `WETH/USDC` target sitting at -1.9% ETH drop into the EVM sentinel.
4. **Expand Sui NAVI Sentinel**: Add `suiETH` ($182k) and `wBTC` ($74k) markets into `scripts/fast-sui-sentinel.ts`.
5. **Ensure Host Uptime**: Keep daemon running under `caffeinate` as US cash equity market opens at 21:30 GMT+7 (14:30 UTC).
