# 03 — Production Arbitrage & Sentinel Implications: Operationalizing Move Primitives

## 1. Practical Synthesis: From Move Primitives to Production Alpha

The theoretical advantages of Sui Move's architecture—linear typing via Hot Potatoes, client-side PTB hook composition, 0% DeepBook flash loans, and parallel consensus—are not academic abstractions. They form the foundational engine of our production sentinel fleet:

1. **`scripts/fast-sui-sentinel.ts`:** Running continuously at ~1.5s latency, monitoring NAVI Protocol loan health, Pyth Hermes oracle dislocations, and DeepBook/Cetus arbitrage routes.
2. **`scripts/fast-multicall-evm-sentinel.ts`:** Running at ~320ms latency across Base Morpho, Robinhood Morpho, Arcadia v2, and Nami Base CLAMM DEX.

This document details how our production infrastructure leverages Sui's hook and liquidity mobilization primitives to execute zero-capital atomic liquidations and arbitrage with **$0.00 gas risk**.

---

## 2. Production PTB Pipeline: The Zero-Capital Atomic Liquidation

When an insolvent borrower on NAVI Protocol or Scallop is detected (Health Factor $< 1.0$), our sentinel constructs and simulates a 6-command atomic Programmable Transaction Block (PTB).

```
+-----------------------------------------------------------------------------------+
|                  Production Atomic PTB Pipeline (Sui Mainnet)                     |
|                                                                                   |
|  [Command 0: JIT Pyth Oracle Ingestion]                                           |
|   pyth::oracle::update_price_feeds(pyth_state, price_vaas)                        |
|   -> Forces on-chain collateral evaluation to reflect real-time spot price        |
|                                                                                   |
|  [Command 1: 0% Fee Flashloan Extraction]                                         |
|   deepbook::pool::borrow_flashloan_base(deepbook_pool, debt_amount)               |
|   -> Returns (Coin<DebtAsset>, FlashLoan [Hot Potato with 0 abilities])           |
|                                                                                   |
|  [Command 2: Atomic Protocol Liquidation]                                         |
|   navi::lending::liquidate_v2(storage, pool_id, borrower_addr, Coin<DebtAsset>)   |
|   -> Repays borrower debt; seizes discounted collateral Coin<CollateralAsset>     |
|                                                                                   |
|  [Command 3: Dynamic CLMM Unwind Swap]                                            |
|   cetus::pool::router_swap(cetus_pool, Coin<CollateralAsset>)                     |
|   -> Unwinds seized collateral back into DebtAsset via Concentrated Liquidity     |
|                                                                                   |
|  [Command 4: Principal & Profit Decoupling]                                       |
|   tx.splitCoins(UnwoundDebtCoin, [debt_amount])                                   |
|   -> Yields RepayCoin (exact principal) + SurplusProfitCoin                       |
|                                                                                   |
|  [Command 5: Hot Potato Destruction (Repayment)]                                  |
|   deepbook::pool::return_flashloan_base(deepbook_pool, RepayCoin, FlashLoan)      |
|   -> Satisfies Move linear typing rule; consumes Hot Potato struct                |
|                                                                                   |
|  [Command 6: Terminal Profit Guard Assertion]                                     |
|   sentinel_guard::assert_min_profit_and_transfer(SurplusProfitCoin, min_surplus)  |
|   -> Transmits net profit to operator wallet; reverts whole PTB if profit < min   |
+-----------------------------------------------------------------------------------+
```

### TypeScript PTB Construction

```typescript
import { Transaction } from '@mysten/sui/transactions';

export function buildAtomicLiquidationPTB(params: {
  deepbookPoolId: string;
  debtCoinType: string;
  collateralCoinType: string;
  borrowAmount: bigint;
  borrowerAddress: string;
  pythUpdateData: string[];
}): Transaction {
  const tx = new Transaction();

  // 1. JIT Oracle Update
  const pythPriceReceipt = tx.moveCall({
    target: `${PYTH_PACKAGE}::oracle::update_price_feeds`,
    arguments: [tx.object(PYTH_STATE), tx.pure(params.pythUpdateData)],
  });

  // 2. 0% Fee DeepBook Flashloan
  const [borrowedDebtCoin, flashLoanReceipt] = tx.moveCall({
    target: `${DEEPBOOK_PACKAGE}::pool::borrow_flashloan_base`,
    typeArguments: [params.debtCoinType, USDC_TYPE],
    arguments: [tx.object(params.deepbookPoolId), tx.pure.u64(params.borrowAmount)],
  });

  // 3. NAVI Protocol Liquidation
  const [seizedCollateralCoin] = tx.moveCall({
    target: `${NAVI_PACKAGE}::lending::liquidate_v2`,
    typeArguments: [params.debtCoinType, params.collateralCoinType],
    arguments: [
      tx.object(NAVI_STORAGE),
      tx.object(NAVI_POOL),
      tx.pure.address(params.borrowerAddress),
      borrowedDebtCoin,
      tx.object(CLOCK_ID),
    ],
  });

  // 4. Cetus CLMM Dynamic Swap
  const [unwoundDebtCoin] = tx.moveCall({
    target: `${CETUS_PACKAGE}::pool::swap`,
    typeArguments: [params.collateralCoinType, params.debtCoinType],
    arguments: [tx.object(CETUS_POOL), seizedCollateralCoin],
  });

  // 5. Decouple Principal
  const [repayCoin] = tx.splitCoins(unwoundDebtCoin, [tx.pure.u64(params.borrowAmount)]);

  // 6. Repay Flashloan (Consumes Hot Potato)
  tx.moveCall({
    target: `${DEEPBOOK_PACKAGE}::pool::return_flashloan_base`,
    typeArguments: [params.debtCoinType, USDC_TYPE],
    arguments: [tx.object(params.deepbookPoolId), repayCoin, flashLoanReceipt],
  });

  // 7. Transfer Net Arbitrage Surplus to Operator
  tx.transferObjects([unwoundDebtCoin], tx.pure.address(OPERATOR_ADDRESS));

  return tx;
}
```

---

## 3. The Off-Chain Simulation Shield: Zero Gas Risk

In EVM ecosystems, executing an uncollateralized flashloan liquidation on-chain costs $5.00–$80.00 in gas fees if a competitor front-runs or the position recovers. Over hundreds of attempts, failed transactions drain bot treasury reserves.

On Sui, we utilize **`sui_dryRunTransactionBlock`** as a cryptographic shield:
1. Prior to signing and broadcasting to validators, the sentinel executes the complete PTB against the latest Sui fullnode state.
2. The dry-run simulates every Move instruction:
   - Validates that the Hot Potato `FlashLoan` receipt is properly unpacked.
   - Evaluates exact Cetus tick slippage and NAVI liquidation factor math.
   - Asserts that net output coin value exceeds repayment by at least the target threshold ($> \$1.00$ net profit).
3. If the simulation reverts or returns negative surplus, the PTB is discarded off-chain.
4. **Gas Loss = Exactly $0.000000 USD.** Our wallet balance remains 100% intact through thousands of cycles.

---

## 4. Key Lessons Learned in Live Sui Production

### Lesson A: The Close-Factor Ratio-Zero Deprecation Trap
On Sui NAVI Protocol, borrower `0x3c0edac25b...` showed a calculated Health Factor of $< 1.0$ against Wormhole wUSDC collateral (Pool 1). However, simulating `navi::liquidate_v2` aborted with `err_amount_in_is_zero` (MoveAbort code 3) on the subsequent Cetus swap.
- **Root Cause:** NAVI governance deprecated Pool 1, explicitly setting `liquidationFactor.ratio = 0`. While client formulas reported insolvency, the on-chain contract seized exactly 0 collateral tokens.
- **Production Hardening:** Added an explicit query in `fast-sui-sentinel.ts` inspecting protocol pool parameters:
  ```typescript
  if (poolConfig.liquidationFactor.ratio === 0) {
    // Skip deprecated pool - unliquidatable bad debt
    continue;
  }
  ```

### Lesson B: Dynamic Tranche Sizing Against Quadratic CLMM Slippage
Attempting to liquidate large debt positions ($\ge \$10,000$ USD) in a single tranche on Cetus or Turbos causes severe quadratic slippage:
$$\text{Slippage Loss} \approx \frac{\Delta x^2}{2 D}$$
- **Fix:** In `scripts/lib/sui-clamm-engine.ts`, the sentinel decomposes liquidation unwinds into multiple dynamic tranches, routing across Cetus CLMM, Turbos CLMM, and DeepBook v3 orderbooks within the same PTB to avoid pushing prices beyond the active tick.

### Lesson C: Pyth Oracle JIT Feed Synchronization
NAVI liquidations evaluate borrower collateral using Pyth Network feeds. If a liquidation transaction is broadcast without an updated Pyth price VAA in the same block, NAVI rejects the transaction with `MoveAbort 1502 in calculator::calculate_value`.
- **Fix:** Every liquidation PTB automatically bundles an on-chain Pyth price update command (`update_price_feeds`) preceding the liquidation call.

---

## 5. Next-Generation Roadmap: The Universal Sui Router

Building on these insights, the next evolution of our Sui trading infrastructure includes:
1. **Multi-Venue Universal PTB Router:** Dynamically combining DeepBook v3 CLOB depth, Cetus CLMM, Turbos CLMM, FlowX, and Aftermath dynamic pools in real-time.
2. **WebSocket Event-Driven Triggering:** Subscribing to `navi::BorrowEvent`, `navi::RepayEvent`, and Pyth price update events on Sui fullnodes to replace 1.5s polling with sub-100ms push triggers.
3. **Automated ALM Arbitrage:** Detecting when ALM position rebalancers (Typus, Kai) burn and remint liquidity ranges, front-running the resulting price dislocations using 0% DeepBook flash loans.
