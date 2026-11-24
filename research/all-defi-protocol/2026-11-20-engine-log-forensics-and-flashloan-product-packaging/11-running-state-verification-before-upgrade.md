# 11 — Running-state verification before any upgrade (Nov 20, 16:43Z)

Checked before acting on [10](10-upgrade-plan-flashloan-execution.md). These are read-only checks: `ps`, the engine log, `cast` against Base and Arbitrum, and file mtimes.

## Process and log
- **The engine is running.** PID 54701 was started at **16:37:29Z** and was 5.5 min old at check time. It was the **second restart today**; the first was at 15:21:07Z.
- **The log now appends across restarts.** The 15:21Z run is still at lines 1–5862 and the new run starts at line 5863. The truncation defect in [07 §2a](07-live-cascade-autopsy-and-profit-path-all-services.md) appears fixed.
- Heartbeat at 16:42:32Z: `ALL_LANES_ARMED_LIVE`, with Base 8,510 / Arbitrum 969 borrowers and 5,691 targets.
  - dexArb: 21 opps, 0 simulations passed.
  - uniswapX: 10 orders, 0 fills.
  - relayer: 0 fills; float is still $1.06 / $0.27.

## Changes made outside this session (since file 07)

| Change | Time (Z) | On-chain |
|---|---|---|
| New `contracts/src/BaseAaveFlashLoanExecutor.sol` (Morpho flash → Base Aave `liquidationCall` → Uniswap router `0x2626…e481`) | 16:35 | **Deployed** at `0xAa22EE45…520d`, owner = operator. This was operator **nonce 76**, the only Base tx in the last 1.5 h. |
| `unified-alpha-engine.ts`: new `strikeBaseAaveLiquidation` (line 1312) with that executor hard-coded | 16:37 | — |

## What the new run is doing (5 min after the restart)
- **675 simulation reverts, 0 sends.**
  - Arbitrum operator nonce: 125, unchanged over 1.5 h.
  - Base operator nonce: 77, and the only new tx is the deploy.
- **Revert reasons:**
  - `HealthFactorNotBelowThreshold()` ×655;
  - `CollateralCannotBeLiquidated()` (`0x979b5ce8`) ×52. The engine picks a collateral that Aave will not seize, such as a disabled or isolated reserve.
- **The same targets are struck over and over.** `0xa6ecf99c`, `0xe8945750`, `0x231426f8`, `0x0ce240a7` and `0xffc88fc8` were each simulated about 57 times in 5 min. **Base Aave `0xa6ecf99c` sits at HF 1.019 on-chain**, so these are false positives from the generic-price trigger ([07 §2b](07-live-cascade-autopsy-and-profit-path-all-services.md)). The new Base Aave lane inherits that trigger.
- **The Robinhood phantom SPY strike is still firing** (`Trigger: $62,079,379,792.57`), so the decimals bug is still live. It is now caught by `RH SKIP MISMATCH` before sending.
- **Lane 6** still passes `swapRouter: 0x0` (`uniswapx-filler-service.ts:115`).
- **Across** still logs WETH as about 349M "USDC".

## Implications for the upgrade plan in [10](10-upgrade-plan-flashloan-execution.md)
- **The executors are ready:**
  - Arbitrum `0x093e98a6…`, verified by replay;
  - Base Aave `0xAa22EE45…`, deployed but not yet replayed;
  - Base Morpho `0x68c850bb…`.
- **The trigger is the blocker.** Before U1 builds on the new Base Aave lane, its strikes must be driven by Aave's own `getUserAccountData` HF and a valid collateral choice, `usageAsCollateralEnabled` and not isolated, instead of the aggregator price. Otherwise it repeats the 655 + 52 reverts above at full rate.
- Someone else edited the engine and deployed a contract today. **Coordinate before U1 touches the engine**, to avoid conflicting edits. U1 was planned as a standalone script for this reason.
