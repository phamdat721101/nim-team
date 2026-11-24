# Deep Dive: What Actually Happens Inside the Contracts for Each User Action

**Source:** direct read of Aave V3's real, current library source on GitHub (`aave-dao/aave-v3-origin`, `main` branch, `src/contracts/protocol/libraries/logic/`) — `SupplyLogic.sol`, `BorrowLogic.sol`, `LiquidationLogic.sol`, `FlashLoanLogic.sol` — cross-checked against the official `Pool.sol`/`Tokenization`/`Oracles` doc pages read earlier this session. Function bodies below are the real code (lightly trimmed for length), not a paraphrase, so the call order is exact.

## 0. The architecture that makes this possible: Pool.sol is a thin router, the libraries hold the logic

`Pool.sol` itself is deliberately small — Solidity has a 24KB contract-size limit, and Aave V3's actual business logic is too large to fit in one contract alongside the Pool's own storage and proxy machinery. So Aave splits the logic into external **library contracts**, each deployed once and linked into `Pool.sol` at compile time via Solidity's library-linking (effectively a `delegatecall` that runs the library's code in the Pool's own storage context — so the library can read/write the Pool's reserve/user data as if the code were inline):

```
            ┌─────────────────────────────────────────────────────────┐
            │                      Pool.sol (proxy)                    │
            │  user-facing entry points: supply/withdraw/borrow/repay/ │
            │  liquidationCall/flashLoan/flashLoanSimple/...           │
            └──────────────────────┬────────────────────────────────┘
                                    │ delegatecall (library-linked)
        ┌────────────┬─────────────┼─────────────┬─────────────┬──────────────┐
        ▼            ▼             ▼             ▼             ▼              ▼
  SupplyLogic   BorrowLogic  LiquidationLogic FlashLoanLogic ValidationLogic ReserveLogic
  (supply/      (borrow/     (liquidationCall) (flashLoan/   (all the        (per-reserve
   withdraw)     repay)                         flashLoanSimple) require()s)   state: cache,
                                                                                updateState,
                                                                                rate update)
                       all of these call back into:
                 GenericLogic (health-factor / account-data aggregation across every reserve)
                 IAToken / IVariableDebtToken (mint/burn — the actual token-balance changes)
                 IPriceOracleGetter (AaveOracle — asset prices for HF/liquidation math)
```

Every one of the six user actions below follows the same skeleton: **load reserve state into a memory cache → validate → mutate token balances (mint/burn) → recompute interest rates → emit an event** — with one deliberate exception (flash loans) noted in §6.

---

## 1. Supply (`Pool.supply` → `SupplyLogic.executeSupply`)

```
User                Pool.sol          SupplyLogic        ValidationLogic   ReserveLogic   AToken        Underlying ERC20
 │  supply(asset,     │                   │                    │               │            │                │
 │  amount,            │                   │                    │               │            │                │
 │  onBehalfOf, ref)   │                   │                    │               │            │                │
 │────────────────────>│                   │                    │               │            │                │
 │                     │  executeSupply()  │                    │               │            │                │
 │                     │──────────────────>│                    │               │            │                │
 │                     │                   │ reserve.cache()    │               │            │                │
 │                     │                   │────────────────────────────────────>│            │                │
 │                     │                   │ reserve.updateState()  (accrue interest, roll     │                │
 │                     │                   │────────────────────────────────────>│  indexes)  │                │
 │                     │                   │ validateSupply()   │               │            │                │
 │                     │                   │───────────────────>│ (active? not frozen/paused? │                │
 │                     │                   │                    │  amount>0? supply cap OK?)  │                │
 │                     │                   │ updateInterestRatesAndVirtualBalance()            │                │
 │                     │                   │────────────────────────────────────>│ (recompute │                │
 │                     │                   │                    │               │  rates via  │                │
 │                     │                   │                    │               │  InterestRateStrategy)        │
 │                     │                   │ IERC20.safeTransferFrom(user -> aToken contract)  │                │
 │                     │                   │───────────────────────────────────────────────────────────────────>│
 │                     │                   │                    │               │   (underlying moves DIRECTLY  │
 │                     │                   │                    │               │    from user's wallet to the  │
 │                     │                   │                    │               │    aToken contract — Pool.sol │
 │                     │                   │                    │               │    never custodies it)        │
 │                     │                   │ aToken.mint(user, onBehalfOf, scaledAmount, index) │                │
 │                     │                   │───────────────────────────────────────────────────>│                │
 │                     │                   │ (if first supply) validateUseAsCollateral() +      │                │
 │                     │                   │   userConfig.setUsingAsCollateral(true)            │                │
 │                     │                   │ emit Supply(asset,user,onBehalfOf,amount,ref)      │                │
 │<────────────────────┴───────────────────┴─────────────────────────────────────────────────────┘
```

Key facts confirmed directly from `SupplyLogic.sol`:
- The reserve's interest-rate state is updated **before** the token transfer, and the underlying ERC20 is pulled **directly from the user into the `aToken` contract's own address** — not into `Pool.sol`. `Pool.sol` never holds a balance of the underlying asset in steady state; the `aToken` contract is the actual custodian.
- `aToken.mint()` returns `true` only if the user's previous balance was zero — that return value is what gates the "first supply → optionally auto-enable as collateral" branch (only if the asset's LTV/eMode rules permit it).

## 2. Withdraw (`Pool.withdraw` → `SupplyLogic.executeWithdraw`)

```
User           Pool.sol      SupplyLogic      ValidationLogic    ReserveLogic   AToken          Underlying ERC20
 │ withdraw()    │               │                  │                 │            │                  │
 │──────────────>│ executeWithdraw()                │                 │            │                  │
 │               │──────────────>│                  │                 │            │                  │
 │               │               │ cache() + updateState()             │            │                  │
 │               │               │─────────────────────────────────────>│          │                  │
 │               │               │ read scaledUserBalance (aToken.scaledBalanceOf) │                  │
 │               │               │─────────────────────────────────────────────────>│                  │
 │               │               │ if amount==max: withdraw entire balance; else exact amount          │
 │               │               │ validateWithdraw()│                 │            │                  │
 │               │               │─────────────────>│ (enough unborrowed liquidity? not aToken-to-aToken) │
 │               │               │ updateInterestRatesAndVirtualBalance() (liquidityTaken = amount)    │
 │               │               │─────────────────────────────────────>│          │                  │
 │               │               │ aToken.burn(from=user, receiverOfUnderlying=to, amount, index)      │
 │               │               │───────────────────────────────────────────────────>│                  │
 │               │               │                  │                 │            │ burns scaled balance,
 │               │               │                  │                 │            │ THEN transfers underlying
 │               │               │                  │                 │            │ from itself -> `to`     │
 │               │               │                  │                 │            │──────────────────────────>│
 │               │               │ if was collateral AND now zero balance: clear collateral flag        │
 │               │               │ if still borrowing anything: validateHFAndLtvzero()  (must the        │
 │               │               │   remaining position still be solvent after losing this collateral?) │
 │               │               │ emit Withdraw(asset,user,to,amount)                                  │
 │<──────────────┴───────────────┴──────────────────────────────────────────────────────────────────────┘
```

The important ordering detail: the aToken contract both burns the scaled balance **and** moves the underlying out, in one call. The health-factor check for a user with remaining debt happens **after** the withdrawal already executed — it works because the whole transaction reverts if the check fails, so nothing is actually left in an unsafe state on-chain.

## 3. Borrow (`Pool.borrow` → `BorrowLogic.executeBorrow`)

```
User         Pool.sol      BorrowLogic      ValidationLogic   VariableDebtToken   ReserveLogic   AToken
 │ borrow()    │               │                 │                   │                │            │
 │────────────>│ executeBorrow()                 │                   │                │            │
 │             │──────────────>│                 │                   │                │            │
 │             │               │ cache() + updateState()              │                │            │
 │             │               │──────────────────────────────────────────────────────>│            │
 │             │               │ validateBorrow() │                   │                │            │
 │             │               │────────────────>│ (reserve active/not frozen/not paused,           │
 │             │               │                  │  borrowing enabled, amount <= remaining borrow cap) │
 │             │               │ variableDebtToken.mint(user, onBehalfOf, amount, amountScaled, index) │
 │             │               │────────────────────────────────>│                   │            │
 │             │               │ (first-time borrow) userConfig.setBorrowing(true)   │            │
 │             │               │ updateInterestRatesAndVirtualBalance() (liquidityTaken = amount)  │
 │             │               │──────────────────────────────────────────────────────>│            │
 │             │               │ aToken.transferUnderlyingTo(user, amount)             │            │
 │             │               │───────────────────────────────────────────────────────────────────>│
 │             │               │                  │                   │                │  (sends underlying
 │             │               │                  │                   │                │   straight to the
 │             │               │                  │                   │                │   borrower's wallet)
 │             │               │ validateHFAndLtv()  ⚠ run AFTER the debt is minted AND the funds are
 │             │               │────────────────>│   already sent — relies entirely on the whole tx
 │             │               │                  │   reverting if the resulting health factor is unsafe
 │             │               │ emit Borrow(asset,user,onBehalfOf,amount,VARIABLE,rate,ref)          │
 │<────────────┴───────────────┴───────────────────────────────────────────────────────────────────────┘
```

Notable, directly confirmed from the source: **the debt token is minted and the funds are sent to the borrower's wallet BEFORE the health-factor/LTV check runs.** This is safe only because Solidity transactions are all-or-nothing — if `validateHFAndLtv()` reverts, the entire mint + transfer + state change unwinds atomically. It is a deliberate "do the work, then check, and let revert handle the failure case" ordering rather than "check first."

## 4. Repay (`Pool.repay` / `repayWithATokens` → `BorrowLogic.executeRepay`)

```
User          Pool.sol      BorrowLogic      ValidationLogic   VariableDebtToken   AToken        Underlying ERC20
 │ repay()      │               │                 │                   │               │                │
 │─────────────>│ executeRepay()│                 │                   │               │                │
 │              │──────────────>│                 │                   │               │                │
 │              │               │ cache()+updateState(); read current userDebt (scaled → real)          │
 │              │               │────────────────────────────────────>│               │                │
 │              │               │ validateRepay() │                   │               │                │
 │              │               │────────────────>│ (debt exists, amount>0, variable-rate mode only)    │
 │              │               │ clamp paybackAmount to userDebt (and handle type(uint256).max/        │
 │              │               │   repay-with-aTokens-dust-cleanup cases)                               │
 │              │               │ variableDebtToken.burn(from=onBehalfOf, scaledAmount, index)           │
 │              │               │──────────────────────────────────────>│               │                │
 │              │               │ (if debt now zero) userConfig.setBorrowing(false)                      │
 │              │               │ updateInterestRatesAndVirtualBalance() (liquidityAdded = paybackAmount) │
 │              │               │                                                                         │
 │              │               │ ── branch: useATokens? ──────────────────────────────────────────────  │
 │              │               │  YES: aToken.burn(from=user, receiverOfUnderlying=aTokenAddress itself, │
 │              │               │        amount, index)  — i.e. the aToken is burned and the underlying   │
 │              │               │        just stays inside the aToken contract; no external transfer      │
 │              │               │──────────────────────────────────────────────────>│                    │
 │              │               │        then, if still using as collateral & still borrowing elsewhere:  │
 │              │               │        validateHealthFactor()                                           │
 │              │               │  NO:  IERC20.safeTransferFrom(user -> aTokenAddress, paybackAmount)      │
 │              │               │────────────────────────────────────────────────────────────────────────>│
 │              │               │ emit Repay(asset,onBehalfOf,user,paybackAmount,useATokens)                │
 │<─────────────┴───────────────┴──────────────────────────────────────────────────────────────────────────┘
```

Confirmed detail: `repayWithATokens` doesn't move any underlying ERC20 at all — it just burns the repayer's aTokens and simultaneously burns the equivalent debt tokens, net-settling the position with zero external token transfer. A normal repay pulls the underlying from the repayer's wallet into the aToken contract (symmetric to supply).

## 5. Liquidate (`Pool.liquidationCall` → `LiquidationLogic.executeLiquidationCall`)

This is the most involved flow — it touches **two reserves** (the debt asset and the collateral asset), the price oracle, and a close-factor/dust-prevention rule set.

```
Liquidator      Pool.sol    LiquidationLogic   GenericLogic   ValidationLogic   AaveOracle   VariableDebtToken   AToken(collateral)   Underlying(debtAsset)
 │ liquidationCall  │             │                 │               │               │              │                    │                    │
 │ (collateralAsset, │             │                 │               │               │              │                    │                    │
 │  debtAsset,       │             │                 │               │               │              │                    │                    │
 │  borrower,        │             │                 │               │               │              │                    │                    │
 │  debtToCover,     │             │                 │               │               │              │                    │                    │
 │  receiveAToken)   │             │                 │               │               │              │                    │                    │
 │──────────────────>│ executeLiquidationCall()      │               │               │              │                    │                    │
 │                   │────────────>│                 │               │               │              │                    │                    │
 │                   │             │ cache+updateState BOTH reserves (debt first, then collateral)   │              │                    │                    │
 │                   │             │ calculateUserAccountData(borrower)  — aggregates ALL the        │              │                    │                    │
 │                   │             │────────────────>│ borrower's reserves using live oracle prices  │              │                    │                    │
 │                   │             │                 │   -> totalCollateral$, totalDebt$, healthFactor│              │                    │                    │
 │                   │             │ read borrower's actual collateral aToken balance + debt balance │              │                    │                    │
 │                   │             │────────────────────────────────────────────────────────────────────────────────>│                    │                    │
 │                   │             │ validateLiquidationCall()        │               │              │                    │                    │
 │                   │             │────────────────────────────────>│ (healthFactor < 1? debtToCover>0?)              │                    │                    │
 │                   │             │ resolve liquidationBonus (eMode-aware)            │              │                    │                    │
 │                   │             │ getAssetPrice(collateralAsset) + getAssetPrice(debtAsset)        │                    │                    │
 │                   │             │───────────────────────────────────────────────────>│              │                    │                    │
 │                   │             │ compute maxLiquidatableDebt:                      │               │              │                    │                    │
 │                   │             │   healthFactor <= 0.95  → up to 100% of debt may be liquidated    │                    │                    │
 │                   │             │   else                  → close factor = 50% of total debt       │                    │                    │
 │                   │             │   (small positions < $2000 base-currency also default to 100%)   │                    │                    │
 │                   │             │ _calculateAvailableCollateralToLiquidate() → actualDebtToLiquidate,              │                    │                    │
 │                   │             │   actualCollateralToLiquidate (bonus-adjusted), liquidationProtocolFeeAmount      │                    │                    │
 │                   │             │ dust-prevention check: must fully clear debt OR fully clear      │                    │                    │
 │                   │             │   collateral OR leave >= MIN_LEFTOVER_BASE of both                │                    │                    │
 │                   │             │ variableDebtToken.burn(borrower, actualDebtToLiquidate-worth)     │                    │                    │
 │                   │             │─────────────────────────────────────────────────────────────────>│                    │                    │
 │                   │             │ IERC20.safeTransferFrom(liquidator -> debtReserve's aToken, actualDebtToLiquidate)    │                    │
 │                   │             │───────────────────────────────────────────────────────────────────────────────────────────────────────────>│
 │                   │             │ seize collateral: either                                          │                    │                    │
 │                   │             │   receiveAToken=true  → AToken.transferOnLiquidation(borrower -> liquidator)         │                    │                    │
 │                   │             │   receiveAToken=false → AToken.burn(borrower, receiverOfUnderlying=liquidator, ...)  │                    │                    │
 │                   │             │─────────────────────────────────────────────────────────────────────────────────────>│                    │                    │
 │                   │             │ protocol-fee share of seized collateral routed toward the treasury accounting path   │                    │                    │
 │                   │             │ if debt remains unpaid with zero collateral left → emit DeficitCreated (bad debt)    │                    │                    │
 │                   │             │ emit LiquidationCall(collateralAsset,debtAsset,borrower,actualDebtToLiquidate,       │                    │                    │
 │                   │             │   actualCollateralToLiquidate,liquidator,receiveAToken)                             │                    │                    │
 │<──────────────────┴─────────────┴───────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

Key confirmed mechanics from the real source (`LiquidationLogic.sol`), beyond what the public docs page states:
- **Close factor is not a flat 50%.** It's 50% of total debt *unless* either (a) the borrower's health factor is at or below `0.95` (`CLOSE_FACTOR_HF_THRESHOLD`), or (b) the position's collateral/debt value is below `$2,000` in base currency (`MIN_BASE_MAX_CLOSE_FACTOR_THRESHOLD`) — in either of those cases, up to 100% of the debt becomes liquidatable in one call.
- **Dust-prevention rule**: a liquidation that would leave a partial, uneconomically-small remainder (less than `MIN_LEFTOVER_BASE = $1,000` in either collateral or debt) is rejected unless it fully clears one side entirely — this stops liquidators from gaming gas costs by leaving unliquidatable dust behind.
- **Two separate reserves' state is cached and updated, debt-reserve first, then collateral-reserve** — the code comment explicitly notes this ordering exists "to ensure a non stale cache is used."
- **If the seized collateral can't cover the full debt (bad debt scenario)**, the library emits `DeficitCreated` and tracks a `reserve.deficit` — a later, separate, Umbrella-contract-only function (`executeEliminateDeficit`, also in `LiquidationLogic.sol`) is the only path that can clear that deficit, by burning the Umbrella's own aTokens against it. This is a concrete example of Aave's bad-debt socialization mechanism living in the same library as ordinary liquidation.

## 6. Flash Loan (`Pool.flashLoanSimple` / `Pool.flashLoan` → `FlashLoanLogic`)

Flash loans deliberately **break the usual ordering** every other action follows. The library's own code comment states this explicitly: *"The usual action flow (cache → updateState → validation → changeState → updateRates) is altered to (validation → user payload → cache → updateState → changeState → updateRates) for flashloans. This is done to protect against reentrance and rate manipulation within the user-specified payload."*

```
Caller      Pool.sol      FlashLoanLogic     ValidationLogic   AToken          Receiver contract        Underlying ERC20
 │ flashLoan   │               │                  │               │              (your contract)             │
 │ Simple()    │               │                  │               │                    │                    │
 │────────────>│ executeFlashLoanSimple()         │               │                    │                    │
 │             │──────────────>│                  │               │                    │                    │
 │             │               │ validateFlashloanSimple()        │                    │                    │
 │             │               │─────────────────>│ (reserve active, flashLoanEnabled, amount<=available)   │
 │             │               │ totalPremium = amount * flashLoanPremiumBps (ceil-rounded)                 │
 │             │               │ reserve.virtualUnderlyingBalance -= amount   (accounting debit, pre-callback)│
 │             │               │ aToken.transferUnderlyingTo(receiverAddress, amount)                        │
 │             │               │──────────────────────────────────>│                    │                    │
 │             │               │                  │               │  (funds sent to the receiver contract   │
 │             │               │                  │               │   BEFORE the callback — the money is    │
 │             │               │                  │               │   already in your contract's hands)     │
 │             │               │ receiver.executeOperation(asset,amount,premium,initiator,params)            │
 │             │               │─────────────────────────────────────────────────>│                          │
 │             │               │                  │               │     ... your arbitrary logic runs here ...
 │             │               │                  │               │     (arbitrage swaps, liquidation, etc.) │
 │             │               │                  │               │     your contract approves Pool for      │
 │             │               │                  │               │     amount+premium before returning true │
 │             │               │<─────────────────────────────────────────────────┘ returns true             │
 │             │               │ require(returned true) or the whole tx reverts                              │
 │             │               │ _handleFlashLoanRepayment():                                                │
 │             │               │   cache()+updateState() (NOW, after the callback)                           │
 │             │               │   reserve.accruedToTreasury += scaled(totalPremium)  (earmarked for treasury)│
 │             │               │   updateInterestRatesAndVirtualBalance(liquidityAdded = amount+totalPremium)│
 │             │               │   IERC20.safeTransferFrom(receiverAddress -> aToken, amount+totalPremium)    │
 │             │               │───────────────────────────────────────────────────────────────────────────>│
 │             │               │   emit FlashLoan(receiverAddress,user,asset,amount,NONE,totalPremium,ref)    │
 │<────────────┴───────────────┴───────────────────────────────────────────────────────────────────────────────┘
```

Confirmed, precise mechanics from `FlashLoanLogic.sol`:
- **Validation happens first, before anything moves** — but then the *rest* of the normal "cache → updateState → updateRates" sequence is deliberately deferred until *after* the receiver's callback returns, specifically to stop the arbitrary user payload from manipulating rates or reading stale state mid-flashloan.
- **The full loan amount is sent to the receiver before the callback runs** — the receiver contract genuinely holds the funds and can do anything with them (swap, repay a debt elsewhere, etc.) for the remainder of that single transaction.
- **Repayment is pulled, not pushed**: the receiver must `approve()` the Pool for `amount + premium` during its own `executeOperation()`; the Pool then calls `safeTransferFrom(receiverAddress → aToken contract, amount + premium)` itself. If that pull fails (insufficient balance or missing approval), the entire transaction — including everything the receiver already did — reverts.
- **The premium is tracked via `reserve.accruedToTreasury`** and the full repaid amount (`amount + totalPremium`) is counted as `liquidityAdded`, which feeds into the same `updateInterestRatesAndVirtualBalance` call every other action uses — meaning a flash loan's fee genuinely raises the reserve's liquidity index (the mechanism by which the LP side of the fee split reaches aToken holders), while the `accruedToTreasury` figure is what eventually gets minted to the Collector/treasury contract via `Pool.mintToTreasury()` — the same contract this session's §3 (file `03-onchain-case-study-arbitrum-collector.md`) identified live on Arbitrum.
- **`Pool.flashLoan()` (multi-asset)** follows the identical two-phase shape but loops over every requested asset, and — for any asset where the caller specified `interestRateModes[i] != NONE` — instead of pulling repayment back, it calls `BorrowLogic.executeBorrow()` directly (with `releaseUnderlying: false`, since the funds were already sent) to open a real variable-rate debt position for that asset against the caller's (`onBehalfOf`'s) existing collateral. This is the literal mechanism behind the "open a debt position instead of repaying" capability documented in the public flash-loan guide — confirmed here as calling the exact same `BorrowLogic.executeBorrow` function a normal `Pool.borrow()` call would use.

## 7. One cross-cutting thread: `ReserveLogic.updateInterestRatesAndVirtualBalance`

Every single flow above — supply, withdraw, borrow, repay, and flash-loan repayment — ends its state mutation by calling into `ReserveLogic`'s rate-update function, which in turn calls the reserve's configured `DefaultReserveInterestRateStrategy.calculateInterestRates()` (documented in `01-liquidity-pool-management-and-rebalancing.md`) with the net `liquidityAdded`/`liquidityTaken` for that action. This is the literal, mechanical reason every action — not just explicit governance votes — is part of "liquidity rebalancing": the rate curve recomputes on every single one of these calls, so the next user to interact with the reserve always sees a rate reflecting the most current utilization, one block behind at most.
