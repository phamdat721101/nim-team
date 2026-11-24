# 2026-11-21 BTC/ETH Drop Liquidation Autopsy & 4 Production Fixes

**Session:** `2026-11-20-engine-log-forensics-and-flashloan-product-packaging`  
**Artifact:** `17-btc-drop-liquidation-autopsy-and-4-fixes.md`  
**Window Analysed:** `2026-11-21 03:30:00Z → 04:35:00Z` (BTC `$58,141 → $55,581` / ETH `$1,606 → $1,537`)  
**Status:** COMPLETE & DEPLOYED

---

## 1. Ground-Truth On-Chain Liquidation Census (`03:30Z–04:35Z`)

During the 65-minute BTC (-4.4%) and ETH (-4.3%) drop, we audited every `Liquidate` event on Morpho Blue and `LiquidationCall` event on Aave v3 across Base and Arbitrum:

| Protocol & Chain | Total Liquidations | Total Debt Covered | SVR / Atlas Bundled (`txIdx: 2`) | Public (Non-SVR) Reachable |
| :--- | :---: | :---: | :---: | :---: |
| **Base Morpho Blue** | **9** | **$19,183.21** | **8 events ($19,176.98 / 99.97%)** via Atlas `0x583dcfef…` | **1 event ($6.23 dust)** at `txIdx: 5` |
| **Base Aave v3** | **0** | **$0.00** | 0 | **0** |
| **Arbitrum Aave v3** | **175** | **$664,448.62** | **88 events ($615,251.30 / 92.6%)** via Atlas `0x8ad1ae9d…` | **87 events ($49,197.32 / ~$2,460 bounty)** |
| **Arbitrum Morpho Blue** | **5** | **$3,338.43** | 0 | **5 events ($3,338.43 / ~$167 bounty)** |

### Key Structural Findings
1. **Base Morpho Blue (`99.97%` SVR Bundled):**
   - At `04:23:15Z` (block `60223098`, `txIdx: 2`, tx `0xb54fb6d373bf3c425faf8c0c592d86aaa108aa36496c018b6610eb20325cfab6`), 6 `cbBTC/USDC` positions (`0x449e181C…` $8,116, `0x2bd9ee13…` $5,195, `0x78725Fa6…` $3,214, `0xd595cd0E…` $359, `0x4529e4e0…` $198, `0xa40A5A9e…` $189 — 100% present in our registry) were liquidated inside the Chainlink SVR `metacall` bundle (`to: 0x583dcfef0d240dc80753f0f0b26513fee27d9b77`).
   - At `04:28:47Z` (block `60224761`, `txIdx: 2`, tx `0x98f59764144ca20bfe9bd8b15538b130f7fddf15c3f824f00c07ea7e3959f4f3`), 2 more positions (`0xa72D1Cf3…` $1,901, `0xbC0ab6FF…` $1.28) were liquidated via the same SVR bundler.
   - Only 1 dust position (`0x0894b39A…`, $6.23 at `txIdx: 5`) was public.
2. **Arbitrum Aave v3 (`$49,197.32` Public Non-SVR Volume):**
   - While 88 events ($615,251.30) executed through the Arbitrum Atlas SVR contract (`0x8ad1ae9d97c79aa68a0a151e83ff3942f68f86c1`), **87 events ($49,197.32 debt covered)** were public, unbundled liquidations (`ansUpdInTx: false`, effective gas price `0.038–0.051 gwei`):
     - **Native `USDC` (`0xaf88…`):** 18 public liquidations covering **$20,019.99**
     - **`USDT` (`USD₮0`, `0xFd08…`):** 6 public liquidations covering **$26,040.41**
     - **Bridged `USDC.e` (`0xFF97…`):** 40 public liquidations covering **$1,847.99**
     - **`GHO` (`0x7dfF…`):** 1 public liquidation covering **$1,041.90**
     - **`LUSD` (`0x93b3…`) & `EURS` (`0xD22a…`):** 21 micro-chunk liquidations covering **$246.12**

---

## 2. Forensic Root Causes: Why the Engine Hit 0 Public Liquidations

### Bug 1: Cross-Lane Starvation (`stepBaseLending` Froze `stepArbitrumLending` for 16–34 Seconds)
- In [`scripts/unified-alpha-engine.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/unified-alpha-engine.ts), `stepEvmMulticallLane()` awaited `Promise.allSettled([this.stepBaseLending(), this.stepArbitrumLending()])`.
- `stepBaseLending()` evaluated Base Morpho `cbBTC/USDC` positions against generic Chainlink `BTC/USD` (`BASE_BTC_ORACLE`). When `BTC/USD` dropped below `$56,513`, Morpho's market-specific `cbBTC/USDC` oracle (`0x663BECd10daE6C4A3Dcd89F1d76c1174199639B9`) had not updated yet.
- Without pre-checking `IMorphoOracle(t.oracleAddress).price()`, `stepBaseLending()` executed 120–196 sequential `simulateContract(executeMorphoMarketLiquidation)` calls (`~285ms` each), all reverting with `position is healthy`.
- This froze the Arbitrum loop for **16.6 to 34.4 seconds** during the exact liquidation blocks:
  - **Freeze `03:44:54.112Z → 03:45:28.473Z` (34.36s):** Missed `0x2Fc90dAb…` (**$8,321.90 USDC** public Arbitrum Aave liquidation at `03:45:19Z`, block `526125580`, `txIdx: 1`, which our engine had detected at `03:44:53.427Z`).
  - **Freeze `04:04:36.535Z → 04:04:53.178Z` (16.64s):** Missed `0xD4ce0977…` (**$1,659.01 USDT0** Arbitrum Morpho liquidation at `04:04:40Z`, block `526130215`, `txIdx: 14`) and `0xCaBba456…` (**$2,868.17 USDC** public Arbitrum Aave liquidation at `04:04:49Z`, block `526130251`, `txIdx: 1`).

### Bug 2: `sync-aave-borrowers.ts` Symbol Filter Missed `USD₮0`, `weETH`, `tBTC`, `LUSD`, `EURS` (`0x3653732b` Reverts)
- In [`scripts/sync-aave-borrowers.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/sync-aave-borrowers.ts), `topTokens` filtered reserves via `['WETH', 'WBTC', 'USDC', 'USDT', ...].some(s => t.symbol.includes(s))`.
- On Arbitrum Aave v3, USDT's symbol is **`USD₮0`** (Unicode `\u20ae`), so `'USD₮0'.includes('USDT')` returned `false`. It also excluded `weETH`, `tBTC`, `ezETH`, `rsETH`, `GHO`, `LUSD`, and `EURS`.
- Whenever a user borrowed `USD₮0`, `LUSD`, `EURS`, or `GHO`, `maxDebtUsd` remained `0` and `sync-aave-borrowers.ts` saved the hardcoded fallback `loanToken = USDC (0xaf88…)`.
- This caused **1,914 `0x3653732b` (`SpecifiedCurrencyNotBorrowedByUser()`) simulation reverts** on 4 insolvent `LUSD`/`EURS` borrowers (`0xfb702e95…`, `0x1451b33d…`, `0xa973d096…`, `0x9647793d…`) and mislabeled public `USDT` whale targets (`0xba6FE5d4…` $11,017 USDT, `0xDe08747f…` $12,248 USDT).

### Bug 3: Startup Unprimed Oracle Prices & Unscaled LST `colPrice` in `refreshEvmTriggerRadar()`
- `initialize()` called `refreshEvmTriggerRadar()` before `updateLiveOraclePrices()`, causing `refreshEvmTriggerRadar()` to compute initial Aave trigger prices from stale class defaults (`$63,420` BTC, `$1,800` ETH).
- Inside `refreshEvmTriggerRadar()`, `colPrice` for `wstETH`, `cbETH`, `rETH`, `weETH` used unscaled `cachedArbEthPrice` (`$1,550`) instead of `getLiveCollateralPrice(t)` (`$1,936`), making `triggerPriceUsd` 20%–25% too low for LST collateral borrowers after a radar refresh.
- When `strikeBaseAaveLiquidation` / `strikeArbAaveLiquidation` checked `getUserAccountData` and found `realHf >= 1.0000`, it only updated `t.onChainHf = realHf` without recalibrating `t.triggerPriceUsd = livePrice / realHf`.

### Bug 4: `sellVenue: 0` (`CAMELOT_V3`) in `strikeArbMorphoLiquidation` & Non-Flashable Debt Denylist
- In `ArbitrumFlashLoanExecutor.sol`, `DexVenue.UNISWAP_V3` is `1` (`0` is `CAMELOT_V3`). `strikeArbMorphoLiquidation` passed `sellVenue: 0`.
- Morpho Blue Arbitrum (`0x6c247b1F…`) holds `$394k USDC`, `$527k USDT`, `234 WETH`, `89 WBTC`, and `$0` of `LUSD`, `EURS`, `MAI`, `FRAX`, `USDC.e`, `GHO`.

---

## 3. Production Upgrades Implemented

1. **Decoupled Single-Flight Lending Loops + Morpho Market Oracle Pre-Verification (`getActualMorphoOraclePrice`):**
   - `stepBaseLending()` and `stepArbitrumLending()` now run as independent non-blocking single-flight workers (`baseLendingBusy`, `arbLendingBusy`).
   - Before simulating any Morpho liquidation, the engine reads `IMorphoOracle(t.oracleAddress).price()` (cached for `1,500ms` per market oracle) and verifies `morphoPrice <= effectiveTriggerPrice * 1.0001`, collapsing 120 sequential `position is healthy` reverts (34.4s) into 1 read (25ms).
2. **Full-Reserve Multicall Resolution in [`scripts/sync-aave-borrowers.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/sync-aave-borrowers.ts) + Registry Repair:**
   - Replaced the partial substring filter with 100% reserve coverage from `getAllReservesTokens()`, exact on-chain `decimals()` multicalls, `USDC.e` disambiguation, and guarded against saving any record with `maxColUsd <= 0 || maxDebtUsd <= 0`.
   - Executed an immediate on-chain multicall repair across all Arbitrum Aave v3 borrowers in `borrower-registry.json`.
3. **Startup Oracle Priming, LST-Consistent `triggerPriceUsd`, and On-Chain HF Recalibration:**
   - `initialize()` and `refreshEvmTriggerRadar()` now await `updateLiveOraclePrices()` before computing triggers, and `refreshEvmTriggerRadar()` computes `colPrice` via `this.getLiveCollateralPrice(...)`.
   - When `getUserAccountData` returns `realHf >= 1.0000`, `t.triggerPriceUsd` is immediately recalibrated to `livePrice / realHf`.
   - Added `'EURS'`, `'MAI'`, `'FRAX'`, `'USDC.e'`, `'GHO'` to `ZOMBIE_DENYLIST` and quarantined `0x3653732b` / `0x979b5ce8` reverts for 30 minutes.
4. **Fixed `sellVenue: 1` (`UNISWAP_V3`) in `strikeArbMorphoLiquidation`.**

---

## 4. Locked Sentence

> **During the 03:30Z–04:35Z BTC/ETH drop, 99.97% of Base Morpho ($19.2k) and 92.6% of Arbitrum Aave ($615.3k) liquidations were captured atomically inside Chainlink SVR/Atlas oracle bundles, while our engine missed the $49.2k public Arbitrum Aave and $3.3k Arbitrum Morpho liquidations due to 34-second cross-lane blocking from unverified Base Morpho simulations and a `USD₮0` Unicode filter bug in `sync-aave-borrowers.ts`—all four defects have now been fixed, the registry repaired on-chain, and the production daemon restarted.**
