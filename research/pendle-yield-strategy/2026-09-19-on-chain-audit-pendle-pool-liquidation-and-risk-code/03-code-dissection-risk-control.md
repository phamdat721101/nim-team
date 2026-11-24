# 03 — Code Dissection: Reading Risk Control Code Instead of Whitepapers

> *A 20-minute line-by-line autopsy of production smart contract risk controls: dissecting Morpho Blue's `liquidate()` and callback mechanics, Aave's `executeOperation()`, Pendle's `MarketMathCore.sol`, and oracle pricing guards.*

---

## 1. Why Real Risk Lives in Code, Not Whitepapers

Whitepapers describe ideal equilibrium conditions; smart contracts execute unforgiving integer arithmetic under violent market stress. To understand liquidation cascades on Pendle markets, we inspect the exact source code running in production.

---

## 2. Morpho Blue `liquidate()`: Line-by-Line Code Dissection

Unlike Aave's multi-contract architecture, Morpho Blue implements its entire liquidation logic inside a single immutable contract: [`Morpho.sol`](https://github.com/morpho-org/morpho-blue/blob/main/src/Morpho.sol).

```solidity
// SPDX-License-Identifier: GPL-2.0-or-later
pragma solidity 0.8.24;

function liquidate(
    MarketParams memory marketParams,
    address borrower,
    uint256 seizedAssets,
    uint256 repaidShares,
    bytes calldata data
) external returns (uint256 seizedAssetsActual, uint256 repaidAssetsActual) {
    Id id = marketParams.id();
    require(market[id].lastUpdate != 0, ErrorsLib.MARKET_NOT_CREATED);
    
    // STEP 1: Accrue interest to ensure debt calculation reflects the current second
    _accrueInterest(marketParams, id);

    // STEP 2: Read live oracle price (1 collateral unit priced in loan asset, 36-decimal scale)
    uint256 price = IOracle(marketParams.oracle).price();

    // STEP 3: Read borrower state & total debt shares
    Position memory pos = position[id][borrower];
    uint256 borrowAssets = pos.borrowShares.toAssetsUp(
        market[id].totalBorrowAssets, 
        market[id].totalBorrowShares
    );

    // STEP 4: STRICT HEALTH CHECK — REVERT IF POSITION IS NOT UNDERWATER
    // maxBorrow = (collateral * price * LLTV) / (ORACLE_PRICE_SCALE * WAD)
    uint256 maxBorrow = pos.collateral.mulDivDown(
        price.mulDivDown(marketParams.lltv, ORACLE_PRICE_SCALE), 
        WAD
    );
    require(borrowAssets > maxBorrow, ErrorsLib.HEALTHY_POSITION);

    // STEP 5: CALCULATE LIQUIDATION INCENTIVE FACTOR (LIF) AND AMOUNTS
    // Liquidation bonus is mathematically bounded to avoid bad debt
    (seizedAssetsActual, repaidAssetsActual) = _liquidationAmounts(
        marketParams, pos.collateral, borrowAssets, seizedAssets, repaidShares, price
    );

    // STEP 6: UPDATE BORROWER BALANCES
    pos.collateral -= seizedAssetsActual;
    pos.borrowShares -= repaidAssetsActual.toSharesDown(
        market[id].totalBorrowAssets, 
        market[id].totalBorrowShares
    );
    position[id][borrower] = pos;

    // STEP 7: PUSH COLLATERAL TO CALLER FIRST (NATIVE FLASH CAPABILITY)
    IERC20(marketParams.collateralToken).safeTransfer(msg.sender, seizedAssetsActual);

    // STEP 8: OPTIONAL CALLBACK EXECUTION
    if (data.length > 0) {
        IMorphoLiquidateCallback(msg.sender).onMorphoLiquidate(
            repaidAssetsActual, 
            data
        );
    }

    // STEP 9: PULL REPAID DEBT FROM CALLER
    IERC20(marketParams.loanToken).safeTransferFrom(
        msg.sender, 
        address(this), 
        repaidAssetsActual
    );

    emit EventsLib.Liquidate(id, msg.sender, borrower, repaidAssetsActual, seizedAssetsActual);
}
```

### Critical Architectural Revelations in Morpho's Code:

1. **Native Flash-Liquidation (Step 7 before Step 9):**
   Notice that Morpho sends `seizedAssetsActual` (the PT collateral) to `msg.sender` **before** calling `safeTransferFrom` for `repaidAssetsActual`. 
   - *Implication:* A liquidator bot does not even need Balancer or Aave flash loans! It can receive the seized PT collateral for free, dump it via Pendle Router inside `onMorphoLiquidate()`, and use the proceeds to satisfy Step 9.
2. **Deterministic Bad Debt Protection (`_liquidationAmounts`):**
   If a borrower's total collateral is insufficient to cover the debt plus the liquidation fee, Morpho seizes 100% of the collateral and marks the remaining uncollectible debt as a socialization loss (`badDebt`), preserving system solvency without bricking the contract.

---

## 3. Aave v3 `executeOperation()`: The External Flashloan Pattern

When searchers use Balancer or Aave flash loans instead of Morpho's native callback, they implement the standard receiver interface:

```solidity
contract MEVFlashLiquidator is IFlashLoanSimpleReceiver {
    address immutable morphoContract;
    address immutable pendleRouter;

    function executeOperation(
        address asset,
        uint256 amount,
        uint256 premium,
        address initiator,
        bytes calldata params
    ) external override returns (bool) {
        require(msg.sender == aavePool, "Untrusted caller");

        // Decode target liquidation details
        (MarketParams memory marketParams, address borrower, uint256 repaidShares) = 
            abi.decode(params, (MarketParams, address, uint256));

        // 1. Approve Morpho to spend borrowed loan asset
        IERC20(asset).forceApprove(morphoContract, amount);

        // 2. Execute Liquidation on Morpho
        (uint256 seizedCollateral, ) = IMorpho(morphoContract).liquidate(
            marketParams, borrower, 0, repaidShares, ""
        );

        // 3. Unwind seized PT collateral on Pendle AMM
        IERC20(marketParams.collateralToken).forceApprove(pendleRouter, seizedCollateral);
        uint256 proceeds = IPendleRouter(pendleRouter).swapExactPtForSy(
            marketParams.collateralToken, 
            seizedCollateral, 
            minSyOut
        );

        // 4. Verify profitability before repaying flash loan
        uint256 totalOwed = amount + premium;
        require(proceeds > totalOwed, "Unprofitable liquidation");

        // 5. Pay builder bribe via coinbase transfer
        uint256 profit = proceeds - totalOwed;
        uint256 bribe = (profit * 55) / 100;
        block.coinbase.transfer(bribe);

        return true;
    }
}
```

---

## 4. Pendle V3 AMM: `MarketMathCore.sol` & Virtual Invariant

When the liquidator sells 200,000 PT tokens into Pendle, how does the AMM determine the exact price without blowing up liquidity providers?

Pendle's AMM does **not** use the constant product formula ($x \cdot y = k$). It implements a custom **Log-Normal Invariant with Rate Anchoring**:

```solidity
// From Pendle core: MarketMathCore.sol
function _swapExactPtForSy(
    MarketState memory state,
    uint256 netPtIn
) internal pure returns (uint256 netSyOut, uint256 netFee) {
    // 1. Calculate current trade invariant k based on time to maturity (t)
    // k is anchored to an implied rate scalar: scalar = rateScalar * (T - t) / 365
    uint256 scalar = _getRateScalar(state);

    // 2. Logit curve transformation:
    // As PT is dumped into the pool, implied yield increases asymptotically
    uint256 newPtReserve = state.totalPt + netPtIn;
    uint256 newSyReserve = _calculateSyReserveFromInvariant(state, newPtReserve, scalar);

    netSyOut = state.totalSy - newSyReserve;
    
    // 3. Deduct protocol and LP swap fee (dynamic based on implied yield)
    netFee = (netSyOut * state.feeRate) / 1e18;
    netSyOut -= netFee;
}
```

### Risk Takeaway:
Because Pendle's curve anchors prices to time-to-maturity, dumping large volumes of PT causes the implied yield to climb steeply along the Logit curve. If a liquidator tries to liquidate more than 15% of the pool's virtual depth in one transaction, **slippage exceeds the 9.5% liquidation bonus**, causing the liquidation transaction to revert!
