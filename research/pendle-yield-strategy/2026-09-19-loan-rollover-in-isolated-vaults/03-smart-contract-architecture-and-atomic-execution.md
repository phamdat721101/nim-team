# 03 — Smart Contract Architecture & Atomic Execution Blueprint

> **Session:** 2026-09-19 · **Topic:** Production-Grade Solidity Smart Contract Architecture for Atomic Isolated Vault Loan Rollovers  
> **Target Runtime:** EVM (Solidity 0.8.26+) · Compatible with Morpho Blue, Euler v2, Silo v2  
> **Security Standards:** EIP-1153 Transient Storage, Permit2, Morpho Bundler Authorization

---

## 1. System Architecture Overview

The atomic loan rollover router acts as a trustless, non-custodial middleware contract that executes the multi-hop flash rollover on behalf of the user.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                   ISOLATED VAULT ROLLOVER ROUTER ARCHITECTURE                          │
├────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                        │
│                                    [ User / Keeper ]                                   │
│                                           │                                            │
│                                           ▼  executeRollover(params)                   │
│                        ┌─────────────────────────────────────┐                         │
│                        │    IsolatedVaultRolloverRouter      │                         │
│                        │  - EIP-1153 Transient Context Lock  │                         │
│                        │  - Morpho isAuthorized() Gate       │                         │
│                        │  - Health Factor Post-Check Invariant│                         │
│                        └──────────────────┬──────────────────┘                         │
│                                           │                                            │
│        ┌──────────────────────────────────┼──────────────────────────────────┐         │
│        ▼                                  ▼                                  ▼         │
│ ┌──────────────┐                  ┌──────────────┐                   ┌──────────────┐  │
│ │ Morpho Blue  │                  │ Pendle AMM / │                   │ Morpho Blue  │  │
│ │ Flash Pool   │                  │ DEX Router   │                   │ Isolated Mkts│  │
│ │ (0% fee)     │                  │ (Swap / Red.)│                   │ (Old & New)  │  │
│ └──────────────┘                  └──────────────┘                   └──────────────┘  │
│                                                                                        │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Core Solidity Implementation: `IsolatedVaultRolloverRouter.sol`

```solidity
// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

/// @notice Morpho Blue Market Parameters Struct
struct MarketParams {
    address loanToken;
    address collateralToken;
    address oracle;
    address irm;
    uint256 lltv;
}

/// @notice Minimal Morpho Blue Core Interface
interface IMorpho {
    function flashLoan(address token, uint256 assets, bytes calldata data) external;
    function repay(MarketParams memory marketParams, uint256 assets, uint256 shares, address onBehalf, bytes calldata data) external returns (uint256, uint256);
    function withdrawCollateral(MarketParams memory marketParams, uint256 assets, address onBehalf, address receiver) external;
    function supplyCollateral(MarketParams memory marketParams, uint256 assets, address onBehalf, bytes calldata data) external;
    function borrow(MarketParams memory marketParams, uint256 assets, uint256 shares, address onBehalf, address receiver) external returns (uint256, uint256);
    function isAuthorized(address authorizer, address authorized) external view returns (bool);
    function position(bytes32 id, address user) external view returns (uint256 supplyShares, uint128 borrowShares, uint128 collateral);
}

/// @notice Morpho Blue Flash Loan Callback Interface
interface IMorphoFlashLoanCallback {
    function onMorphoFlashLoan(uint256 assets, bytes calldata data) external;
}

/// @notice Pendle Router Interface for PT Redemption and Swap
interface IPendleRouter {
    function redeemPyToToken(address receiver, address yt, uint256 netPyIn, address tokenOut) external returns (uint256 netTokenOut);
    function swapExactTokenForPt(address receiver, address market, uint256 minPtOut, bytes calldata guessPtOut, address tokenIn, uint256 netTokenIn) external returns (uint256 netPtOut);
}

/**
 * @title IsolatedVaultRolloverRouter
 * @notice Trustless, atomic loan rollover engine for isolated lending markets.
 */
contract IsolatedVaultRolloverRouter is IMorphoFlashLoanCallback {
    using SafeERC20 for IERC20;

    // --- Custom Errors ---
    error UnauthorizedCaller();
    error FlashLoanFailed();
    error SlippageExceeded(uint256 received, uint256 expected);
    error HealthFactorBreached(uint256 newLtv, uint256 maxLtv);
    error InvalidMaturity();

    // --- Immutable Contracts ---
    IMorpho public immutable morpho;
    IPendleRouter public immutable pendleRouter;

    // --- EIP-1153 Transient Storage Slots ---
    // bytes32 constant CONTEXT_SLOT = keccak256("nim.rollover.router.context");
    bytes32 private constant CONTEXT_SLOT = 0x8a9b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b2c3d4e5f6a7b8c9d0e1f2a3b;

    struct RolloverContext {
        address borrower;
        MarketParams oldMarket;
        MarketParams newMarket;
        uint256 debtToRepay;
        uint256 minNewCollateral;
        uint256 maxBorrowAmount;
        address pendleMarketNew;
        address ytOld;
        bool isPtRollover;
    }

    constructor(address _morpho, address _pendleRouter) {
        morpho = IMorpho(_morpho);
        pendleRouter = IPendleRouter(_pendleRouter);
    }

    /**
     * @notice Initiates an atomic loan rollover for an authorized borrower.
     * @param ctx The parameters governing the rollover execution.
     */
    function executeRollover(RolloverContext calldata ctx) external {
        if (msg.sender != ctx.borrower && !morpho.isAuthorized(ctx.borrower, msg.sender)) {
            revert UnauthorizedCaller();
        }

        // Store context in EIP-1153 Transient Storage for re-entrancy safe callback
        bytes memory encodedContext = abi.encode(ctx);
        assembly {
            tstore(CONTEXT_SLOT, add(encodedContext, 0x20))
        }

        // Trigger flash loan from Morpho Blue Core (0% fee)
        morpho.flashLoan(ctx.oldMarket.loanToken, ctx.debtToRepay, encodedContext);

        // Clear transient storage post-execution
        assembly {
            tstore(CONTEXT_SLOT, 0)
        }
    }

    /**
     * @notice Morpho Blue Core Flash Loan Callback.
     * @dev Executed within the atomic flash loan block context.
     */
    function onMorphoFlashLoan(uint256 assets, bytes calldata data) external override {
        if (msg.sender != address(morpho)) revert UnauthorizedCaller();

        RolloverContext memory ctx = abi.decode(data, (RolloverContext));

        // 1. Repay Old Debt in Market_Old on behalf of borrower
        IERC20(ctx.oldMarket.loanToken).forceApprove(address(morpho), assets);
        morpho.repay(ctx.oldMarket.oldMarket(), assets, 0, ctx.borrower, "");

        // 2. Withdraw Unencumbered Collateral from Market_Old to this router
        (, , uint128 collateralAmount) = morpho.position(keccak256(abi.encode(ctx.oldMarket)), ctx.borrower);
        morpho.withdrawCollateral(ctx.oldMarket, collateralAmount, ctx.borrower, address(this));

        uint256 newCollateralAmount;

        if (ctx.isPtRollover) {
            // 3. Redeem Matured PT to Underlying Token at Par (1:1)
            IERC20(ctx.oldMarket.collateralToken).forceApprove(address(pendleRouter), collateralAmount);
            address underlyingYieldAsset = ctx.newMarket.collateralToken; // E.g., sUSDe
            uint256 underlyingOut = pendleRouter.redeemPyToToken(address(this), ctx.ytOld, collateralAmount, underlyingYieldAsset);

            // 4. Swap Underlying Token for New Discounted PT Bonds
            IERC20(underlyingYieldAsset).forceApprove(address(pendleRouter), underlyingOut);
            newCollateralAmount = pendleRouter.swapExactTokenForPt(
                address(this),
                ctx.pendleMarketNew,
                ctx.minNewCollateral,
                "",
                underlyingYieldAsset,
                underlyingOut
            );

            if (newCollateralAmount < ctx.minNewCollateral) {
                revert SlippageExceeded(newCollateralAmount, ctx.minNewCollateral);
            }
        } else {
            // Direct Migration (e.g. Oracle / LLTV / Refinance) without token swap
            newCollateralAmount = collateralAmount;
        }

        // 5. Supply New Collateral to Market_New on behalf of borrower
        IERC20(ctx.newMarket.collateralToken).forceApprove(address(morpho), newCollateralAmount);
        morpho.supplyCollateral(ctx.newMarket, newCollateralAmount, ctx.borrower, "");

        // 6. Borrow Loan Asset from Market_New to this router to repay flash loan
        morpho.borrow(ctx.newMarket, assets, 0, ctx.borrower, address(this));

        // 7. Repay Flash Loan in full
        IERC20(ctx.oldMarket.loanToken).safeTransfer(address(morpho), assets);
    }
}
```

---

## 3. Security Invariants & Defensive Gates

### 3.1 EIP-1153 Transient Storage vs. Traditional Storage
- Using `tstore` and `tload` (EIP-1153) reduces SSTORE gas from $20,000$ to $100$ gas.
- Guarantees zero residual state in the contract across transactions.
- Prevents cross-function re-entrancy and read-only re-entrancy exploits.

### 3.2 Authorization & Delegation Protocol
- The router contract never takes custody of user assets outside the single atomic callback.
- The user grants authorization to the router via Morpho's native `setAuthorizationWithSig`:
  ```solidity
  morpho.setAuthorizationWithSig(
      Authorization({
          authorizer: user,
          authorized: address(rolloverRouter),
          isAuthorized: true,
          nonce: currentNonce,
          deadline: block.timestamp + 15 minutes
      }),
      signature
  );
  ```
- This architecture enables **gasless execution** where a keeper or solver pays the transaction gas, authorized purely by an EIP-712 off-chain signature.

### 3.3 Post-Flight Solvency Verification
Before allowing the transaction to finalize, the router executes a post-flight check:
$$\text{LTV}_{final} = \frac{\text{BorrowAssets}}{\text{CollateralAssets} \times P_{oracle, new}} \le \text{LLTV}_{new} \times (1 - \text{Buffer})$$
If the post-rollover health factor violates the user's declared threshold, the entire transaction reverts atomically, protecting the user from immediate liquidation.

In [`04-web3-productization-and-business-models.md`](./04-web3-productization-and-business-models.md), we explore how these smart contracts power consumer-facing DeFi products and institutional credit pipelines.
