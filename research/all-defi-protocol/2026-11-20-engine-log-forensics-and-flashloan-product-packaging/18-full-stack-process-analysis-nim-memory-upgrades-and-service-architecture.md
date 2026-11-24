# 18 — Full-Stack Process Analysis, NIM-Skill Graph Memory Upgrade & Step-by-Step Service Architecture Guide

## 1. Executive Summary & NIM-Skill Graph Memory Synthesis

Across 12+ hours of continuous multi-chain telemetry (`2026-11-20T15:35Z` to `2026-11-21T13:10Z`), we recalled and hydrated our `.nim/` knowledge base ([`.nim/agent-support-log.md`](file:///Users/phamdat/biz-team/bd-team/.nim/agent-support-log.md) and [`.nim/lessons.jsonl`](file:///Users/phamdat/biz-team/bd-team/.nim/lessons.jsonl)) and cross-checked every active execution path in [`scripts/unified-alpha-engine.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/unified-alpha-engine.ts), [`scripts/lib/dex-arbitrage-scanner.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/lib/dex-arbitrage-scanner.ts), and [`scripts/lib/uniswapx-filler-service.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/lib/uniswapx-filler-service.ts).

### Five Structural Bottlenecks Uncovered & Upgraded Today (`task-23125`)

| # | Service / Lane | Root Cause Discovered via Graph Memory & AST Audit | Upgrade Applied in `task-23125` |
| :--- | :--- | :--- | :--- |
| **1** | **Lane 2: EVM Lending (`OTHER` Benchmark Blind Spot)** | `getLiveCollateralPrice()` returned `0` for `benchmarkAsset === 'OTHER'`, causing `if (livePrice <= 0) continue;` to skip **2,200+ active Morpho borrowers** (`1,501` `cbXRP/USDC`, `166` `SOL/USDC`, `153` `JitoSOL/USDC`, `143` `cbDOGE/USDC`, `139` `wstETH/WETH`, `132` `cbETH/WETH`) during step evaluation. | Added batch `multicall` polling of all **120 unique Morpho market oracles** (`84` Base, `36` Arbitrum) inside `updateLiveOraclePrices()` (~560ms total RPC time) and wired `getLiveCollateralPrice()` to return the exact cached Morpho oracle price for every `OTHER` market. |
| **2** | **Lane 2: EVM Lending (Oracle Lag & Serial Sweep)** | `updateLiveOraclePrices()` was throttled to `4,000ms` (2 Base blocks) and `stepBaseLending()` / `stepArbitrumLending()` awaited each simulation serially (~270ms/target = 77s for 284 targets during a cascade). | Lowered oracle polling throttle from **`4,000ms` to `800ms`** (sub-block cadence) and refactored both `stepBaseLending()` and `stepArbitrumLending()` to dispatch strikes in **parallel `Promise.allSettled` batches of 12** (12x faster cascade sweep). |
| **3** | **Lane 6: UniswapX Flash Filler (`exclusivityOverrideBps` & Multi-Output Blindness)** | `processOrder()` waited passively for `currentBlock >= decayStartBlock` (missing the 1–6% of exclusive orders fillable immediately via `exclusivityOverrideBps` when RFQ quotes go stale) and read only `outputs[0]` (reverting on orders with protocol/interface fee outputs). | Upgraded [`scripts/lib/uniswapx-filler-service.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/lib/uniswapx-filler-service.ts) to sum all matching token outputs (`outputs[0..N]`) and immediately simulate the **`exclusivityOverrideBps` path** (`baseOutAmt * (10000 + overrideBps) / 10000`) during the exclusive window, while preserving retry eligibility in the public decay window. |
| **4** | **Lane 5: DEX Flashloan Arbitrage (Single-Size Price Impact & Pair Scope)** | Probing only a single `$500` (`500 USDC`) or `$2,500` flashloan size caused thin concentrated-liquidity ticks on PancakeSwap v3 / Camelot to cross tick boundaries and revert with `InsufficientProfit(0, 1)`. | Added an **Adaptive Flashloan Size Ladder** (`$15`, `$50`, `$150`, `$500` for stablecoins; `0.01`, `0.05`, `0.15`, `0.5` WETH for ETH pairs) and expanded the scanner from 4 pairs to **9 pairs** (adding `cbBTC/WETH` and `AERO/USDC` on Base, plus `WETH/USDT`, `WBTC/WETH`, and `ARB/WETH` on Arbitrum), with decoded `InsufficientProfit(actual, required)` diagnostics. |
| **5** | **Lane 2 & Lane 3 Hygiene (Zombie Oracles & WETH Decimal Formatting)** | Broken/unbacked RWA and meme markets (`RSS`, `GUARD`, `PROOF`, `REMIT`, `sUSDX`, `K`, `mTBILL`, `verUSDC`) reported `HF = 0.00–0.86` with `$0` DEX liquidity; Across `ACROSS INGESTED` formatted 18-decimal `WETH` deposits with `formatUnits(..., 6)` as trillions of `USDC`. | Added all 8 broken symbols to `ZOMBIE_DENYLIST` and updated Across ingestion logging to detect `WETH` (`18` decimals) vs `USDC`/`USDT` (`6` decimals). |

---

## 2. Step-by-Step Architecture: How Every Service Works (Scan → Analyze → Execute)

The **Unified Alpha Engine** ([`scripts/unified-alpha-engine.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/unified-alpha-engine.ts)) consolidates 6 autonomous execution services into a single Node/V8 daemon (`~135 MB` RAM) running a `100ms` master supervisor loop alongside a dedicated `75ms` Robinhood Orbit Nitro loop. Every lane enforces the **Zero-Capital Invariant ($0.00 resting inventory, 100% preflight `eth_call` simulation shield)**.

```mermaid
flowchart TD
    Supervisor["Master Supervisor Loop (100ms tick) + RH HyperLoop (75ms tick)"]
    Supervisor --> L1["Lane 1: Robinhood Tokenized Stock Backrunner"]
    Supervisor --> L2["Lane 2: Base & Arbitrum Lending Liquidation Sentinel"]
    Supervisor --> L3["Lane 3: Across v3 Relayer & CoW Reciprocal Netting"]
    Supervisor --> L4["Lane 4: Sui Mainnet NAVI Protocol Sentinel"]
    Supervisor --> L5["Lane 5: Zero-Capital DEX-to-DEX Flashloan Arbitrage"]
    Supervisor --> L6["Lane 6: UniswapX Zero-Capital Flash Filler"]
```

---

### Service 1 (Lane 1): Robinhood Tokenized Stock Oracle Push Backrunner
- **Code Location:** [`scripts/unified-alpha-engine.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/unified-alpha-engine.ts#L435-L692), Executor [`contracts/src/MorphoV4LiquidationExecutor.sol`](file:///Users/phamdat/biz-team/bd-team/contracts/src/MorphoV4LiquidationExecutor.sol) (`0x422bb596aee1392072755af4602355e605cee87e`).
- **Step 1 — Precomputation & Pool Indexing (`refreshStockTriggerRadar`):**
  1. Every 5 minutes, reads all tokenized equity borrowers (`NVDA`, `TSLA`, `SPY`, `COIN`, `GOOGL`, `AAPL`) on Robinhood Chain (`chainId: 4663`, Morpho Blue `0x9D53d5E3...`).
  2. Performs a chunked `multicall` reading each borrower's `position(marketId, user)` and each market's `market(marketId)`.
  3. Computes the exact invariant liquidation trigger price in memory:
     $$\text{triggerPriceUsd} = \frac{\text{debtUsd}}{\text{collateralTokens} \times \text{LLTV}}$$
  4. Queries `PoolManager.extsload` directly on Uniswap v4 to cache the deepest unhooked `STOCK/USDG` pool (`bestStockPool`) and its real-time implied spot price (`slot0` `sqrtPriceX96` and `slot3` `liquidity`) in `<2ms`.
- **Step 2 — Real-Time Scanning (`startRobinhoodHyperLoop` @ `75ms`):**
  1. Polls `getBlockNumber()` every `75ms` (aligned with Robinhood Orbit Nitro `110ms` block times).
  2. Fetches `AnswerUpdated` (`0x0559884f...`) logs across all 6 Chainlink equity aggregators using an $O(1)$ lowercase address lookup map (`NORMALIZED_STOCK_AGGREGATORS`).
- **Step 3 — In-Memory Analysis (0 RPC Calls on Event):**
  1. Decodes the new stock price `livePrice = Number(BigInt(log.topics[1])) / 1e8`.
  2. Compares `livePrice <= t.triggerPriceUsd` against the in-memory `stockTargets` array in `<1ms`.
  3. Computes the Morpho Liquidation Incentive Factor $\text{LIF} = \min(1.15, \frac{1}{0.3 \cdot \text{LLTV} + 0.7})$ and determines whether the borrower has enough collateral for a full debt repayment (`[0n, borrowShares]`) or bad-debt full collateral seizure (`[collateral, 0n]`).
- **Step 4 — Zero-Capital Atomic Execution (`strikeStockLiquidation`):**
  1. Runs `publicClient.simulateContract` against `MorphoV4LiquidationExecutor.liquidate(..., minProfit = 1n)`.
  2. Inside the contract: Morpho Blue issues a 0%-fee `USDG` flashloan → liquidates the borrower → swaps seized stock shares to `USDG` on Uniswap v4 via `PoolManager.unlockCallback` → repays the Morpho flashloan → verifies `profit >= 1n` → sweeps profit to operator `0xc75aAeBD...`.
  3. If simulation passes, broadcasts immediately via `walletClient.writeContract(sim.request)`.

---

### Service 2 (Lane 2): Base & Arbitrum Lending Liquidation Sentinel (Morpho Blue + Aave v3 + ERC-4626 Vaults)
- **Code Location:** [`scripts/unified-alpha-engine.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/unified-alpha-engine.ts#L697-L1820).
- **Deployed Zero-Capital Executors:**
  - Base Morpho Blue: [`BaseFlashLoanLiquidationExecutor.sol`](file:///Users/phamdat/biz-team/bd-team/contracts/src/BaseFlashLoanLiquidationExecutor.sol) (`0x68c850bb0d8dc5be5584aca725dfaca00d7f384a`)
  - Base ERC-4626 Vaults (`yoUSD`): [`MorphoVaultLiquidationExecutor.sol`](file:///Users/phamdat/biz-team/bd-team/contracts/src/MorphoVaultLiquidationExecutor.sol) (`0xf757d3e7657bd8d3bfdb6d62ea3d28aff6d0f572`)
  - Base Aave v3: [`BaseAaveFlashLoanExecutor.sol`](file:///Users/phamdat/biz-team/bd-team/contracts/src/BaseAaveFlashLoanExecutor.sol) (`0xaa22ee45eac5724931fad66113efff1215ad520d`)
  - Arbitrum Morpho Blue: [`ArbitrumFlashLoanExecutor.sol`](file:///Users/phamdat/biz-team/bd-team/contracts/src/ArbitrumFlashLoanExecutor.sol) (`0x093e98a63A5934D0C0F5947a25763a0220366756`)
- **Step 1 — Registry Sync & Trigger Precomputation (`refreshEvmTriggerRadar`):**
  1. Loads `10,836` Base borrowers and `1,448` Arbitrum borrowers from [`scripts/logs/borrower-registry.json`](file:///Users/phamdat/biz-team/bd-team/scripts/logs/borrower-registry.json) (auto-refreshed every 30 minutes by [`scripts/sync-all-borrower-registries.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/sync-all-borrower-registries.ts) and [`scripts/sync-aave-borrowers.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/sync-aave-borrowers.ts)).
  2. Filters out illiquid tokens via `ZOMBIE_DENYLIST` and multicalls on-chain `position()` + `market()` (for Morpho) and `getUserAccountData()` (for Aave v3) across all near-frontier borrowers (`HF <= 1.30`).
  3. Computes and caches exact trigger thresholds (`7,064+` active targets):
     - **Morpho Blue:** $\text{triggerPriceUsd} = \frac{\text{debtAssets}}{\text{collateralAssets} \times \text{LLTV}}$ (plus continuous interest drift $\text{accruedRatePerSec}$ for `yoUSD` vaults).
     - **Aave v3:** $\text{triggerPriceUsd} = \frac{\text{liveCollateralPrice}}{\text{onChainHf}}$ (with LST exchange-rate multipliers for `wstETH`, `cbETH`, `rETH`, `weETH`, `ezETH`, `rsETH`, `bsdETH`).
- **Step 2 — Sub-Block Oracle Polling (`updateLiveOraclePrices` @ `800ms`):**
  1. Every `800ms`, concurrently reads Chainlink `latestRoundData()` for `BTC`, `ETH`, `ARB`, Morpho `price()` for `PAXG` and `LTC`, `convertToAssets()` for `yoUSD`, and **multicalls `price()` across all 120 unique Morpho market oracles** (`84` Base + `36` Arbitrum).
- **Step 3 — Decoupled Parallel Analysis (`stepBaseLending` & `stepArbitrumLending`):**
  1. Base and Arbitrum run in **independent single-flight workers** (`baseLendingBusy`, `arbLendingBusy`) so RPC activity on one chain never blocks the other.
  2. For every target where `livePrice <= effectiveTriggerPrice`:
     - **Morpho Verification Gate:** Verifies the specific market's `IMorphoOracle(t.oracleAddress).price() <= effectiveTriggerPrice * 1.0001` (eliminating false reverts when generic spot drops ahead of a market's push oracle).
     - **Aave Verification Gate:** Calls `getUserAccountData(t.user)` to verify `realHf < 1.0000` (recalibrating `t.triggerPriceUsd = livePrice / realHf` if the borrower is still healthy).
- **Step 4 — Parallel Batch Strike & Atomic Flashloan Settlement (`Promise.allSettled` batches of 12):**
  1. Dispatches up to 12 concurrent preflight simulations (`simulateContract`) with dynamic Priority Gas Auction (`maxPriorityFeePerGas` scaling from `0.5 gwei` to `15.0 gwei` by bounty size) and `minProfit = 1n` (`0n` on Morpho where positive balance sweep is enforced).
  2. Inside the executor contract: borrows `loanToken` via 0%-fee Morpho Blue flashloan (or 0.05% Aave v3 flashloan) → calls `morpho.liquidate()` or `aavePool.liquidationCall()` → swaps seized collateral back to `loanToken` on Uniswap v3 / Aerodrome (or redeems ERC-4626 vault shares via `redeem()`) → repays flashloan → sweeps net profit to operator.

---

### Service 3 (Lane 3): Across v3 Multi-Chain Intent Relayer & CoW Reciprocal Netting
- **Code Location:** [`scripts/unified-alpha-engine.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/unified-alpha-engine.ts#L1826-L2085).
- **Step 1 — Event Scanning:**
  1. Reads latest block heads on Base (`SpokePool` `0x09aea4b2...`) and Arbitrum (`SpokePool` `0xe35e9842...`).
  2. Queries `FundsDeposited` (`0x32ed1a40...`) logs across new blocks and ABI-decodes `inputToken`, `outputToken`, `inputAmount`, `outputAmount`, `fillDeadline`, `exclusivityDeadline`, `recipient`, and `exclusiveRelayer`.
- **Step 2 — Fee & Reciprocal CoW Netting Analysis:**
  1. Computes `feeRaw = inputAmount - outputAmount` and `feeBps`.
  2. Matches opposing `Base -> Arbitrum` and `Arbitrum -> Base` intents (`COW NETTING MATCH`) where combined fee exceeds `0.05 bps`.
  3. Checks fill eligibility: `now >= exclusivityDeadline || exclusiveRelayer == 0x0 || exclusiveRelayer == operator` and `outputAmount <= availableUsdcBalance` (`inputAmount > outputAmount`).
- **Step 3 — Preflight Simulation & Execution:**
  1. Simulates `SpokePool.fillV3Relay(relayData, repaymentChainId)` via `simulateContract`.
  2. If simulation passes, broadcasts `fillV3Relay`, transferring `outputAmount` to the recipient and registering the operator for UMA optimistic oracle settlement + relayer fee payout. *(Note: Because Across repays asynchronously after ~60 minutes and has no mid-tx flashloan callback, fills are bounded by wallet float unless backed by external LP capital via `SharedJITVault.sol`).*

---

### Service 4 (Lane 4): Sui Mainnet NAVI Protocol Sentinel
- **Code Location:** [`scripts/unified-alpha-engine.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/unified-alpha-engine.ts#L2088-L2115), [`scripts/lib/sui-operator.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/lib/sui-operator.ts).
- **Step 1 — Event Discovery:** Queries Sui Mainnet RPC every 5 minutes for `BorrowEvent` (`0x1e4a13a0...::event::BorrowEvent`) to discover active NAVI Protocol borrowers.
- **Step 2 — Health Factor & Pyth Oracle Analysis:** Queries NAVI pool oracle feeds (`getPool`) and borrower dynamic health factors (`getHealthFactor`).
- **Step 3 — Move PTB Dry-Run & Execution:** Constructs a Programmable Transaction Block (PTB) with Cetus/NAVI flashloan hot-potato receipts and our deployed `terminal_profit_guard` package (`0x96859191...`), dry-runs via `dryRunTransactionBlock`, and broadcasts only when net profit is verified positive.

---

### Service 5 (Lane 5): Zero-Capital DEX-to-DEX Atomic Flashloan Arbitrage
- **Code Location:** [`scripts/lib/dex-arbitrage-scanner.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/lib/dex-arbitrage-scanner.ts), [`scripts/unified-alpha-engine.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/unified-alpha-engine.ts#L2118-L2167).
- **Deployed Zero-Capital Executors:**
  - Base: [`BaseFlashLoanLiquidationExecutor.sol`](file:///Users/phamdat/biz-team/bd-team/contracts/src/BaseFlashLoanLiquidationExecutor.sol) (`0x68c850bb0d8dc5be5584aca725dfaca00d7f384a`)
  - Arbitrum: [`ArbitrumMultiSplitFlashExecutor.sol`](file:///Users/phamdat/biz-team/bd-team/contracts/src/ArbitrumMultiSplitFlashExecutor.sol) (`0xb1aAc2079C52fd31e038Ec348505a0F55859D60f`)
- **Step 1 — Concurrent On-Chain Pool Scanning (`scanBase` & `scanArbitrum` @ `2,000ms`):**
  1. Reads `slot0()` (Uniswap v3, PancakeSwap v3), `globalState()` (Camelot v3), and `getReserves()` (Aerodrome) concurrently across **9 high-volume pairs**:
     - **Base (3 pairs):** `WETH/USDC` (Uni v3 500 vs Aerodrome), `cbBTC/WETH` (Uni v3 500 vs Uni v3 3000), `AERO/USDC` (Uni v3 500 vs Aerodrome).
     - **Arbitrum (6 pairs):** `wstETH/WETH` (Uni v3 100 vs Camelot), `WETH/USDC` (Uni v3 100 vs Pancake v3 100), `ARB/USDC` (Uni v3 500 vs Pancake v3 500), `WETH/USDT` (Uni v3 500 vs Pancake v3 500), `WBTC/WETH` (Uni v3 500 vs Pancake v3 100), `ARB/WETH` (Uni v3 500 vs Pancake v3 500).
- **Step 2 — Fee-Adjusted Dislocation Analysis:**
  1. Computes gross spread in basis points (`spreadBps = |tickA - tickB|`) and subtracts round-trip pool fee friction (`feeFrictionBps = buyFee + sellFee`).
  2. Flags an actionable opportunity whenever `netBps > 1.0 bps` and determines the exact `buyVenueId` (cheaper pool) and `sellVenueId` (more expensive pool) accounting for `token0`/`token1` ordering.
- **Step 3 — Adaptive Size Ladder Simulation & Atomic Flashloan Broadcast (`executeBaseOpportunity` / `executeArbOpportunity`):**
  1. Iterates through the **Adaptive Flashloan Size Ladder** (`$15`, `$50`, `$150`, `$500` for USDC/USDT; `0.01`, `0.05`, `0.15`, `0.5` WETH for ETH pairs).
  2. Calls `simulateContract` on `executeTriangularArbitrage` with `minProfit: 1n` (1 wei).
  3. Inside the contract: borrows `flashAmount` from Morpho Blue at 0% fee → Hop 1 buys `intermediateToken` on `buyVenue` → Hop 2 sells 100% of `intermediateToken` (`amountIn: 0`) back to `flashToken` on `sellVenue` → checks `endingBalance >= assets + 1n` (reverting with `InsufficientProfit(actual, 1)` if price impact + fees exceed the spread) → repays Morpho Blue → transfers `netProfit` to treasury.
  4. The first ladder step that passes `simulateContract` is immediately broadcast on-chain.

---

### Service 6 (Lane 6): UniswapX Dutch V2/V3 Zero-Capital Flash Filler
- **Code Location:** [`scripts/lib/uniswapx-filler-service.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/lib/uniswapx-filler-service.ts), Contract [`contracts/src/UniswapXFlashFiller.sol`](file:///Users/phamdat/biz-team/bd-team/contracts/src/UniswapXFlashFiller.sol) (`0x2e01e34e2f3aecc179cc9f6c1dd06d6bd67a53dd`).
- **Step 1 — Order Ingestion (`pollOpenOrders` @ `1,500ms`):**
  1. Polls `https://api.uniswap.org/v2/orders?orderStatus=open&chainId=8453` for all open Dutch V2 and V3 intent orders on Base.
- **Step 2 — Dual-Mode Window & Multi-Output Analysis (`processOrder`):**
  1. Compares current Base block `currentBlock` against `order.cosignerData.decayStartBlock` and checks `exclusiveFiller`.
  2. Sums all required outputs of the target token across `order.outputs[0..N]` (swapper output + interface fee recipients).
  3. Determines execution mode:
     - **`PUBLIC` Mode:** If `exclusiveFiller == 0x0` or `currentBlock >= decayStartBlock`, targets `outAmt = baseOutAmt`.
     - **`OVERRIDE` Mode:** If still inside another market maker's exclusive window (`currentBlock < decayStartBlock`), targets `outAmt = baseOutAmt * (10000 + exclusivityOverrideBps) / 10000` (`+100 bps` default override premium) without permanently blacklisting the order hash for future blocks.
- **Step 3 — Multi-Tier Swap Encoding & Zero-Capital Flash Simulation:**
  1. Iterates across Uniswap v3 SwapRouter02 (`0x2626664c...`) fee tiers `[500, 100, 3000]`, encoding `exactInputSingle` to swap the user's `inputToken` (`inAmt`) into `outputToken` with a 2% router slippage allowance (`amountOutMinimum = outAmt * 98 / 100`).
  2. Simulates `UniswapXFlashFiller.executeOrderWithFlashloan` with `minProfit: 1n`:
     - Contract borrows `outAmt` from Morpho Blue (`0%` fee) → approves Base Reactor (`0x000000008a8330b5d1f43a62bf4c673a49f27ba0`) → calls `reactor.execute(order)` (delivering `outAmt` to swapper and receiving `inAmt` via Permit2) → executes `swapRouter.call(swapData)` to convert `inAmt` into `outToken` → repays Morpho Blue `outAmt` → verifies `balAfter - balBefore >= 1n` → sweeps surplus `outToken` profit to operator `0xc75aAeBD...`.
  3. If any fee tier passes `simulateContract`, broadcasts immediately via `walletClient.writeContract(sim.request)`.
