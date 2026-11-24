# Yesterday (2026-11-17) Comprehensive On-Chain Missed Trades Audit & Engine Forensics

## Session Overview
- **Session Slug:** `2026-11-18-yesterday-missed-trades-audit-and-engine-upgrades`
- **Topic:** `all-defi-protocol`
- **Execution Date:** 2026-11-18
- **Focus:** Complete, bit-exact on-chain census of every single liquidation and trade executed across all blockchains during the full 24-hour window of yesterday (2026-11-17 00:00:00 to 23:59:59 UTC), identifying whether competitors made net profit or net losses, and isolating the exact lines of code that caused our engine to miss profitable trades.

---

## Key Takeaways
1. **The Full On-Chain Census (68 Total Liquidations):**
   Across all blockchains on Morpho Blue yesterday, exactly 68 liquidations occurred: **Base (21)**, **Robinhood (15)**, **Hyperliquid (10)**, **Ethereum (8)**, **Monad (8)**, **World Chain (5)**, and **Polygon (1)**. Arbitrum had **0** liquidations.
2. **The cbXRP Negative-EV Gas Trap ($75.11 Burned by Competitors):**
   Two competitors rushed into `cbXRP/USDC` liquidations on Base paying **45.51 gwei ($34.58 gas)** and **15.01 gwei ($40.53 gas)** for gross bonuses of $22.48 and $25.00, suffering net losses of **-$12.10** and **-$15.53**. Our simulation shield correctly rejected these executions, protecting capital.
3. **The Micro-Dust Volume on Robinhood (15 Liquidations):**
   14 of the 15 Robinhood liquidations were micro-dust slices ($0.01 to $1.54) on a single borrower (`0x0EEf3dE9...`) in `wsNET` and `sbUSDG` earning pennies ($0.05–$0.20), filtered out by our `$10.00` minimum debt threshold.
4. **The Real Missed Profitable Trades (yoUSD on Base):**
   Two profitable liquidations occurred on Base in `yoUSD/USDC`:
   - `0xB5BbbD06...` ($841.63 repaid) at 17:37:40 UTC $\rightarrow$ **+$13.72 USD net profit** (Liquidator: `0x5AC9bC14...`).
   - `0x99917bCf...` ($562.11 repaid) at 18:43:16 UTC $\rightarrow$ **+$12.42 USD net profit** (Liquidator: `0x715A3219...`).
5. **The Two Root Causes in Sentinel Code:**
   Both borrowers were already in our `borrower-registry.json`. Our sentinel failed to execute because:
   - *Bug 1 (Stablecoin Health Factor Drift):* `fast-multicall-evm-sentinel.ts` scaled HF by `livePrice / baselinePrice`. For `yoUSD` (a stablecoin), oracle price does not move; insolvency was caused by interest accrual / collateral withdrawal, which was never polled because `currentHf` appeared static.
   - *Bug 2 (Hardcoded DEX Venue):* The executor hardcoded `sellVenue: 0` (Uniswap v3) and `fee: 100` (0.01%). `yoUSD` trades on Aerodrome/Curve pool `0x46415998...`; swapping on Uniswap v3 100 reverts with `transferF`.

---

## File Table
| Filename | Purpose | Status |
| :--- | :--- | :--- |
| [`00-tldr.md`](file:///Users/phamdat/biz-team/bd-team/research/all-defi-protocol/2026-11-18-yesterday-missed-trades-audit-and-engine-upgrades/00-tldr.md) | Executive summary of yesterday's missed trades audit | Verified |
| [`01-yesterday-all-chain-liquidation-census.md`](file:///Users/phamdat/biz-team/bd-team/research/all-defi-protocol/2026-11-18-yesterday-missed-trades-audit-and-engine-upgrades/01-yesterday-all-chain-liquidation-census.md) | Bit-exact ledger of all 68 liquidations across all 7 chains | Verified |
| [`02-yousd-and-cbxrp-deep-forensics.md`](file:///Users/phamdat/biz-team/bd-team/research/all-defi-protocol/2026-11-18-yesterday-missed-trades-audit-and-engine-upgrades/02-yousd-and-cbxrp-deep-forensics.md) | Forensic comparison between negative-EV traps and profitable yoUSD trades | Verified |
| [`03-sentinel-code-fixes-and-instant-profit-engine.md`](file:///Users/phamdat/biz-team/bd-team/research/all-defi-protocol/2026-11-18-yesterday-missed-trades-audit-and-engine-upgrades/03-sentinel-code-fixes-and-instant-profit-engine.md) | Concrete code fixes for stablecoin interest drift and dynamic DEX venue routing | Verified |

---

## Cross-References
- Upstream: [`research/all-defi-protocol/2026-11-17-multi-chain-engine-upgrade-and-relayer-fill-optimization/`](file:///Users/phamdat/biz-team/bd-team/research/all-defi-protocol/2026-11-17-multi-chain-engine-upgrade-and-relayer-fill-optimization/)
- Audit Script: [`scripts/scratch-audit-nov17-liqs.py`](file:///Users/phamdat/biz-team/bd-team/scripts/scratch-audit-nov17-liqs.py)
- Gas Forensic Script: [`scripts/scratch-audit-gas.py`](file:///Users/phamdat/biz-team/bd-team/scripts/scratch-audit-gas.py)

---

## Locked Sentence
> Yesterday's comprehensive on-chain audit proves that while our preflight shield saved capital by rejecting $75 in negative-EV gas war liquidations on cbXRP, the engine missed two legitimate +$13 net profit yoUSD liquidations due to stablecoin health factor drift neglect and a hardcoded Uniswap v3 fee tier in the executor parameters.
