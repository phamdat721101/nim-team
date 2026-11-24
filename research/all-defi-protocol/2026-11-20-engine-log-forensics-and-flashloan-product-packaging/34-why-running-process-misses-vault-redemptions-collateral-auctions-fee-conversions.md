# Architectural Forensics: Why the Running Process Misses Profits in Vault Share Redemptions, Collateral Auctions, and Fee Conversions

**Date:** 2026-11-24  
**Author:** AI-Native DeFi Workspace / Research Division  
**Classification:** Engine Architecture & Execution Lane Forensics  
**Status:** Canonical Reference Document  

---

## 1. Executive Summary

Our live background engine (`unified-alpha-engine.ts`, running as `task-25626` in `LIVE_GATED` mode under `LEVEL_3_COORDINATE`) actively operates 4 lanes:
1. **Robinhood Tokenized Stock Radar & Oracle Lane**
2. **EVM Multicall Lending Lane** (Aave v3 & Morpho Blue borrower monitoring)
3. **Across v3 Intent Relayer Lane**
4. **DEX Spatial Arbitrage Lane** (`dex-arbitrage-scanner.ts`) & **UniswapX Intent Lane** (`uniswapx-filler-service.ts`)

While the market generated significant profits today in:
- **Vault Share Redemptions** (e.g., Peapods `pod.unwrap()`, ERC-4626 `redeem()` netting +$412.30 in Base Tx `0xc709aa95...`),
- **Collateral Absorption Auctions** (e.g., Compound Comet `buyCollateral()` at an instant 7% protocol discount), and
- **Protocol Fee Conversions** (e.g., Aerodrome `FeeDistributor.convert()` / SushiMaker),

the running process **captured zero profits from these three opportunities**.

This document conducts a root-cause forensic audit of the engine's TypeScript codebase, execution loops, and Solidity executor bytecodes to identify exactly why these profits were missed and how to architecturally upgrade the running process to capture them.

---

## 2. The 4 Root Causes: Why the Running Process Is Blind

```
+----------------------------------------------------------------------------------------------------+
|                         ROOT CAUSE ARCHITECTURAL MAPPING                                           |
+------------------------------------+---------------------------------------------------------------+
| Flaw Area                          | Running Process Reality                                       |
+------------------------------------+---------------------------------------------------------------+
| 1. Blind Ingestion Loop            | Engine loops only poll Morpho/Aave HF, Across API, UniswapX   |
|                                    | and 8 static DEX pairs. Zero event listeners for Comet/Vaults.|
| 2. Executor Bytecode Incapacity    | `BaseMultiSplitFlashExecutor.sol` only implements UniV3 and   |
|                                    | Aerodrome AMM swaps. Reverts on `redeem()`, `unwrap()`,       |
|                                    | or `buyCollateral()` calls.                                   |
| 3. Pricing Model Mismatch          | Scanner calculates AMM-to-AMM spread: `(PriceA - PriceB)`.    |
|                                    | Cannot calculate Intrinsic NAV vs Market Price:               |
|                                    | `(convertToAssets() - DEX_Market_Price)`.                     |
| 4. Missing Fee Conversion Triggers | Zero balance monitoring of Aerodrome `FeeDistributor` tokens  |
|                                    | and no bundled JIT routing for protocol buybacks.             |
+------------------------------------+---------------------------------------------------------------+
```

---

## 3. Deep Dive into the 3 Missed Profit Streams

### 3.1 Missed Stream 1: Vault Share Redemptions (ERC-4626 & Peapods Unwraps)

#### The On-Chain Opportunity:
In Base Transaction [`0xc709aa959ece1809f47f34caed6b488dff94d6eebc0d1fe9290db5710d1b2f09`](https://basescan.org/tx/0xc709aa959ece1809f47f34caed6b488dff94d6eebc0d1fe9290db5710d1b2f09), a retail searcher extracted **+$412.30 USDC** in 1 atomic block by:
1. Flashloaning USDC from Balancer Vault at 0% fee.
2. Swapping USDC for discounted `pfUSDC` shares on Aerodrome (trading at 98.8% of NAV).
3. Invoking `pod.unwrap(shares)` directly on the Peapods contract, receiving 100% mathematical NAV underlying assets.
4. Repaying the flashloan and pocketing the spread.

#### Why the Running Process Missed It:
1. **Pricing Ingestion Failure (`dex-arbitrage-scanner.ts`):**
   Lines 100–120 define pool pairs strictly as AMM-to-AMM pairs (e.g. `BASE_UNI_WETH_USDC_500` vs `BASE_AERO_WETH_USDC_V`).
   The scanner determines profit via:
   $$\text{Spread} = \frac{\text{Price}_{\text{UniV3}} - \text{Price}_{\text{Aero}}}{\text{Price}_{\text{Aero}}}$$
   For vault shares, the spread exists between **DEX Price** and **Contract NAV (`convertToAssets(1e18)`)**:
   $$\text{Spread}_{\text{Vault}} = \frac{\text{NAV}_{\text{Contract}} - \text{Price}_{\text{DEX}}}{\text{Price}_{\text{DEX}}}$$
   Because the scanner never reads `convertToAssets()` on the vault contract, its opportunity detector recorded $\Delta = 0$.

2. **Executor Bytecode Rejection (`BaseMultiSplitFlashExecutor.sol`):**
   In `contracts/src/BaseMultiSplitFlashExecutor.sol`, the callback `onMorphoFlashLoan()` strictly handles two action types:
   ```solidity
   enum ActionType {
       MULTI_SPLIT_PAIR,
       TRIANGULAR_MULTI_HOP
   }
   ```
   Both action types execute swaps exclusively through `IUniswapRouter` (`UNISWAP_ROUTER = 0x2626...`) or `IAerodromeRouter` (`AERODROME_ROUTER = 0xcF77...`).
   The contract has **no interface or instruction** to call:
   ```solidity
   IERC4626(vault).redeem(shares, address(this), address(this));
   // OR
   IPod(pod).unwrap(shares);
   ```
   Even if the scanner detected the mispricing, submitting calldata to `BaseMultiSplitFlashExecutor` would immediately revert with invalid execution path.

---

### 3.2 Missed Stream 2: Collateral Absorption Auctions (Compound Comet `buyCollateral`)

#### The On-Chain Opportunity:
Compound v3 (Comet) on Base (`0xb125E6687d4313864e53df431d5425969c15Eb2F`) and Arbitrum (`0xA5EDBDD9646f8dFF606d7448e414884C7d905dCA`) does not liquidate borrowers into DEX pools.
When a borrower's account falls below minimum collateralization, Comet executes `absorb()`, transferring the collateral (WETH, cbBTC, ARB) to protocol reserves and absorbing the bad debt.
Comet then exposes:
```solidity
function buyCollateral(
    address asset,
    uint256 minAmount,
    uint256 baseAmount,
    address recipient
) external;
```
Comet computes the collateral price via Chainlink oracle with an **embedded protocol discount of 5.0% to 8.0%**.
Searchers flashloan USDC, call `buyCollateral()` to purchase absorbed WETH at a 7% discount, and sell the WETH on Uniswap v3 at full spot price, capturing $500–$3,500 with zero price slippage on the purchase.

#### Why the Running Process Missed It:
1. **Total Absence from Ingestion Radar:**
   In `scripts/unified-alpha-engine.ts`, line 2382 executes `stepEvmMulticallLane()`.
   `stepEvmMulticallLane()` only queries:
   - `MorphoBlue.getHealthFactor()`
   - `AavePool.getUserAccountData()`
   Compound Comet is **completely omitted** from `unified-alpha-engine.ts`. Searching for `COMET` in `unified-alpha-engine.ts` yields **0 occurrences**.
2. **Event Listener Blindness:**
   To capture Comet auctions, an engine must listen for the event:
   ```solidity
   event AbsorbCollateral(address indexed absorber, address indexed borrower, address indexed asset, uint256 basePaidOut, uint256 collateralAbsorbed);
   ```
   When `AbsorbCollateral` fires, Comet reserves hold discounted collateral ready for `buyCollateral()`. Because our engine has no WebSocket or log subscription for Comet, it never knows when collateral is available.
3. **Solidity Execution Inability:**
   None of our deployed executors (`BaseMultiSplitFlashExecutor`, `ArbitrumFlashLoanExecutor`, `FlashJITRelayer7702`) have an implementation of `IComet.buyCollateral()`.

---

### 3.3 Missed Stream 3: Protocol Fee Conversion Routines (Aerodrome `FeeDistributor` & SushiMaker)

#### The On-Chain Opportunity:
Aerodrome on Base generates trading fees across 500+ token pools.
Fees accumulate in `FeeDistributor.sol` (`0x16613524e0...`).
Periodically, these long-tail fees must be converted into `AERO` or `USDC` for distribution to `veAERO` voters.
The contract exposes permissionless `convert(tokenA, tokenB)` functions.
To incentivize third-party execution, the protocol sells fee tokens at a pre-set discount or awards an on-chain bounty to `msg.sender`. Searchers back-run the conversion transaction to capture the fee conversion spread.

#### Why the Running Process Missed It:
1. **No Fee Pool Balance Tracker:**
   Our engine maintains a token registry (`evm_canonical_tokens.json`) with only 12 major tokens (USDC, WETH, cbBTC, EURC, etc.). It does not monitor the token balances held by Aerodrome's fee contracts.
2. **No Conversion Dispatcher:**
   `unified-alpha-engine.ts` has no dispatcher that simulates calling `FeeDistributor.convert()` and checks if `outputTokens - gasCost > minNetFloor`.
3. **Zero JIT Bundling:**
   When a large fee conversion occurs, the conversion transaction pushes a predictable volume into the AMM pool. Profitable searchers bundle a JIT liquidity provision or an atomic back-run swap immediately after the conversion. Our engine has no mempool listener to detect pending `convert()` transactions.

---

## 4. Comprehensive Comparison: Engine Capability vs Market Reality

| Feature / Dimension | What the Market Is Profiting From | What the Running Process Currently Does | Architectural Deficiency |
|:---|:---|:---|:---|
| **Vault Share Pricing** | Contract NAV (`convertToAssets`) vs DEX Spot Price | AMM Mid-Price Pool A vs AMM Mid-Price Pool B | Missing ERC-4626 NAV reader; scanner only compares AMM tick/reserves |
| **Vault Redemption Action** | `vault.redeem(shares)` or `pod.unwrap(shares)` | `router.exactInputSingle()` only | Executor reverts on any non-router function call |
| **Collateral Absorption** | Comet `absorb()` $\to$ `buyCollateral()` at 7% discount | Aave/Morpho `liquidationCall()` at 5% bonus | Comet protocol completely omitted from engine radar |
| **Comet Event Radar** | Subscribes to `AbsorbCollateral` events | Only batch-polls cached borrower address health factors | No event-driven trigger for absorption reserves |
| **Protocol Fee Conversion** | Monitors `FeeDistributor` balances $\to$ calls `convert()` | Only monitors 8 static DEX pairs for spatial price gap | No fee contract balance query or conversion caller logic |
| **Flashloan Execution** | Balancer Vault (0% fee, >$50M USDC liquidity) | Morpho Blue hardcoded (0 USDC on Arbitrum $\to$ revert) | Arbitrum flashloan provider must be switched to Balancer |

---

## 5. Blueprint: The 3 Upgrades Required to Capture These Profits

To enable the running process to capture these 3 high-margin profit streams, the following 3 modular upgrades must be implemented:

```
+----------------------------------------------------------------------------------------------------+
|                         3-STEP UPGRADE BLUEPRINT                                                   |
+------------------------------------+---------------------------------------------------------------+
| Step 1: Universal Vault Radar      | Add `VaultNavScanner` polling `convertToAssets()` on          |
|                                    | Peapods, Yearn, and sUSDe vs DEX `getAmountOut()`.           |
+------------------------------------+---------------------------------------------------------------+
| Step 2: Comet Absorption Listener  | Add Comet WebSocket listener on Base & Arb for                |
|                                    | `AbsorbCollateral` $\to$ trigger `buyCollateral()` strike.    |
+------------------------------------+---------------------------------------------------------------+
| Step 3: Generic Call in Executor   | Upgrade `DeFiWorkspaceExecutor7702.sol` to support arbitrary  |
|                                    | flashloan callbacks (`target.call(data)`), enabling           |
|                                    | `redeem()`, `unwrap()`, and `buyCollateral()` natively.       |
+------------------------------------+---------------------------------------------------------------+
```

### 5.1 Code Upgrade 1: `VaultNavScanner` Implementation
Add a dedicated scanner module that monitors vault share tokens (`pfUSDC`, `yoUSD`, `yvUSDC`, `sUSDe`):
```typescript
async function checkVaultNavMispricing(vaultAddress: Address, dexPoolAddress: Address) {
  const [navAssets, dexAssets] = await Promise.all([
    client.readContract({ address: vaultAddress, abi: ERC4626_ABI, functionName: 'convertToAssets', args: [ONE_SHARE] }),
    client.readContract({ address: dexPoolAddress, abi: DEX_POOL_ABI, functionName: 'getAmountOut', args: [ONE_SHARE] })
  ]);
  
  const spreadBps = Number((navAssets - dexAssets) * 10000n / navAssets);
  if (spreadBps > 30) { // Spread > 0.30%
    return { profitable: true, spreadBps, vault: vaultAddress };
  }
  return { profitable: false };
}
```

### 5.2 Code Upgrade 2: Comet `buyCollateral` Listener
Add Comet markets (`COMET_USDC_BASE` `0xb125E668...`, `COMET_USDC_ARB` `0xA5EDBD...`) to `unified-alpha-engine.ts`:
- On `AbsorbCollateral`: query `getCollateralReserves(asset)`.
- If reserves $> \$5,000$, simulate:
  $$\text{USDC Flashloan} \longrightarrow \text{Comet.buyCollateral}() \longrightarrow \text{UniV3.exactInputSingle}() \longrightarrow \text{Repay Flashloan}$$
- Execute atomically when net profit $> \$5.00$.

### 5.3 Code Upgrade 3: Generic Execution in `DeFiWorkspaceExecutor7702.sol`
Upgrade our batch executor to accept arbitrary external call sequences inside the flashloan callback:
```solidity
struct ExecutionAction {
    address target;
    bytes callData;
    uint256 value;
}

function executeActions(ExecutionAction[] calldata actions) external onlyOwner {
    for (uint256 i = 0; i < actions.length; i++) {
        (bool success, ) = actions[i].target.call{value: actions[i].value}(actions[i].callData);
        require(success, "Action failed");
    }
}
```
This enables our bot to execute:
1. `DEX.swap()` (Buy discounted shares)
2. `Vault.redeem()` (Unwrap at NAV)
3. `Comet.buyCollateral()` (Buy discounted collateral)
without redeploying a new contract for every new protocol!

---

### Locked Sentence
The running process failed to capture profits from vault share redemptions, collateral auctions, and fee conversions because its ingestion pipeline only monitors standard AMM mid-prices and two lending protocols, while its deployed executor bytecode is restricted to router swaps and cannot execute contract redemptions or Comet collateral purchases.
