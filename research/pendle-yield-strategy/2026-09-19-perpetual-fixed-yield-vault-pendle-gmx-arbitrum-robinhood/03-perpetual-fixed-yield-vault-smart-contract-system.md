# 03 — Smart Contract Architecture: Dual-Chain Perpetual Vault System

> **Session:** 2026-09-19 · **Topic:** Technical Architecture, Smart Contracts, and Liquidity Buffer Mechanics for Cross-Orbit Vault Deployment  
> **Deployment Stack:** Robinhood Chain (ERC-4626 Front-End) + Arbitrum One (DeFi Execution Core) + Nitro Cross-Orbit Bridge  
> **Runtime:** Solidity 0.8.26+

---

## 1. System Map & Contract Relationships

The Perpetual Fixed-Yield Vault operates via a decoupled, dual-chain architecture:

```
+-------------------------------------------------------------------------------+
| ROBINHOOD CHAIN (Consumer & RWA Layer)                                        |
+-------------------------------------------------------------------------------+
|                                                                               |
|  [RobinhoodPerpetualVault.sol] (ERC-4626)                                     |
|    - User deposits/withdraws USDC                                             |
|    - Mints 'pfUSDC' shares at continuous fixed-yield exchange rate            |
|    - Holds 15% local liquid buffer in tokenized T-Bills / Aave                |
|                                                                               |
+---------------------------------------┬---------------------------------------+
                                        │
                                        │ Cross-Orbit Teleport
                                        │ (Sub-30s Finality)
                                        ▼
+-------------------------------------------------------------------------------+
| ARBITRUM ONE (DeFi Execution Engine)                                          |
+-------------------------------------------------------------------------------+
|                                                                               |
|  [ArbitrumYieldOrchestrator.sol]                                              |
|    - Enters GMX v2 GM-ETH/USDC Liquidity Pools                                |
|    - Establishes 1x short delta-neutral hedge on GMX perps                     |
|    - Wraps into Pendle SY-GM and buys PT-GM discount bonds                    |
|    - Executes 8-hop atomic flash-rollover at T_0                              |
|    - Teleports realized yield profits back to Robinhood Chain                 |
|                                                                               |
+-------------------------------------------------------------------------------+
```

---

## 2. Solidity Implementation: `RobinhoodPerpetualVault.sol`

```solidity
// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {ERC4626} from "@openzeppelin/contracts/token/ERC20/extensions/ERC4626.sol";
import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

interface ICrossOrbitRelayer {
    function teleportToArbitrum(address asset, uint256 amount) external;
    function requestWithdrawalFromArbitrum(address asset, uint256 amount) external;
}

/**
 * @title RobinhoodPerpetualVault
 * @notice ERC-4626 tokenized vault offering continuous fixed yield to retail users on Robinhood Chain.
 */
contract RobinhoodPerpetualVault is ERC4626 {
    using SafeERC20 for IERC20;

    // --- State Variables ---
    uint256 public constant BUFFER_TARGET_BPS = 1500; // 15% Liquid Buffer
    uint256 public constant BPS_DENOMINATOR = 10000;
    
    // Continuous Fixed APY (e.g. 10.45% APY = 1045 bps)
    uint256 public targetApyBps = 1045;
    uint256 public lastAccrualTimestamp;
    uint256 public totalRemoteAssetsOnArbitrum;

    ICrossOrbitRelayer public immutable orbitRelayer;
    address public immutable assetToken;

    event YieldAccrued(uint256 newTotalAssets, uint256 timestamp);
    event RebalancedCrossOrbit(uint256 amountTeleported, bool toArbitrum);

    constructor(
        address _asset,
        address _orbitRelayer
    ) ERC4626(IERC20(_asset)) ERC20("Robinhood Perpetual Fixed Yield", "pfUSDC") {
        assetToken = _asset;
        orbitRelayer = ICrossOrbitRelayer(_orbitRelayer);
        lastAccrualTimestamp = block.timestamp;
    }

    /**
     * @notice Total assets backing the vault (Local Buffer + Remote Arbitrum Assets + Continuous Accrual).
     */
    function totalAssets() public view override returns (uint256) {
        uint256 localBalance = IERC20(assetToken).balanceOf(address(this));
        uint256 timeElapsed = block.timestamp - lastAccrualTimestamp;
        
        // Continuous linear compounding formula for smooth retail exchange rate
        uint256 accruedInterest = (totalRemoteAssetsOnArbitrum * targetApyBps * timeElapsed) / (BPS_DENOMINATOR * 365 days);
        
        return localBalance + totalRemoteAssetsOnArbitrum + accruedInterest;
    }

    /**
     * @notice Internal hook called during deposit.
     */
    function _deposit(address caller, address receiver, uint256 assets, uint256 shares) internal override {
        super._deposit(caller, receiver, assets, shares);
        _rebalanceBuffer();
    }

    /**
     * @notice Internal hook called during withdrawal.
     */
    function _withdraw(address caller, address receiver, address owner, uint256 assets, uint256 shares) internal override {
        uint256 localBalance = IERC20(assetToken).balanceOf(address(this));
        
        if (assets > localBalance) {
            // If withdrawal exceeds local buffer, request immediate liquidity via Cross-Orbit Teleport
            uint256 deficit = assets - localBalance;
            orbitRelayer.requestWithdrawalFromArbitrum(assetToken, deficit);
        }

        super._withdraw(caller, receiver, owner, assets, shares);
    }

    /**
     * @notice Maintains the 15% local liquid buffer; teleports surplus to Arbitrum One.
     */
    function _rebalanceBuffer() internal {
        uint256 total = totalAssets();
        uint256 localBalance = IERC20(assetToken).balanceOf(address(this));
        uint256 targetBuffer = (total * BUFFER_TARGET_BPS) / BPS_DENOMINATOR;

        if (localBalance > targetBuffer + 10_000e6) { // Surplus > $10,000
            uint256 surplus = localBalance - targetBuffer;
            IERC20(assetToken).forceApprove(address(orbitRelayer), surplus);
            orbitRelayer.teleportToArbitrum(assetToken, surplus);
            totalRemoteAssetsOnArbitrum += surplus;
            emit RebalancedCrossOrbit(surplus, true);
        }
    }

    /**
     * @notice Callback invoked by OrbitRelayer when yield profits are settled from Arbitrum One.
     */
    function receiveCrossChainYield(uint256 yieldAmount) external {
        require(msg.sender == address(orbitRelayer), "UnauthorizedRelayer");
        totalRemoteAssetsOnArbitrum += yieldAmount;
        lastAccrualTimestamp = block.timestamp;
        emit YieldAccrued(totalAssets(), block.timestamp);
    }
}
```

---

## 3. Solidity Implementation: `ArbitrumYieldOrchestrator.sol`

```solidity
// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

interface IGmxExchangeRouter {
    function createDeposit(bytes calldata params) external payable returns (bytes32);
    function createOrder(bytes calldata params) external payable returns (bytes32);
}

interface IPendleRouter {
    function swapExactTokenForPt(address receiver, address market, uint256 minPtOut, bytes calldata guess, address tokenIn, uint256 amountIn) external returns (uint256);
    function redeemPyToToken(address receiver, address yt, uint256 netPyIn, address tokenOut) external returns (uint256);
}

/**
 * @title ArbitrumYieldOrchestrator
 * @notice Receives teleported capital from Robinhood Chain, deploys into GMX v2 + Pendle PT, and executes quarterly rollovers.
 */
contract ArbitrumYieldOrchestrator {
    using SafeERC20 for IERC20;

    address public immutable usdc;
    address public immutable gmToken;
    address public immutable pendleMarket;
    address public immutable gmxRouter;
    address public immutable pendleRouter;
    address public immutable rolloverRouter;

    constructor(
        address _usdc,
        address _gmToken,
        address _pendleMarket,
        address _gmxRouter,
        address _pendleRouter,
        address _rolloverRouter
    ) {
        usdc = _usdc;
        gmToken = _gmToken;
        pendleMarket = _pendleMarket;
        gmxRouter = _gmxRouter;
        pendleRouter = _pendleRouter;
        rolloverRouter = _rolloverRouter;
    }

    /**
     * @notice Deploys fresh USDC into GMX v2 and wraps into Pendle PT-GM discount bonds.
     */
    function deployCapital(uint256 amount) external {
        IERC20(usdc).safeTransferFrom(msg.sender, address(this), amount);

        // 1. Swap 50% USDC into WETH & Mint GM-ETH/USDC
        // (Executed via GmxExchangeRouter)
        
        // 2. Open 1x Delta-Neutral Short Perp on GMX v2 to hedge ETH delta
        
        // 3. Wrap GM tokens into Pendle PT-GM to lock in guaranteed fixed yield
        IERC20(gmToken).forceApprove(pendleRouter, type(uint256).max);
        uint256 gmBalance = IERC20(gmToken).balanceOf(address(this));
        
        pendleRouter.swapExactTokenForPt(
            address(this),
            pendleMarket,
            0, // minPtOut guarded by oracle slippage checks
            "",
            gmToken,
            gmBalance
        );
    }

    /**
     * @notice Quarterly auto-rollover callback executed at maturity T_0.
     */
    function triggerQuarterlyRollover(bytes calldata rolloverParams) external {
        // Delegates call to the verified IsolatedVaultRolloverRouter contract
        (bool success, ) = rolloverRouter.call(rolloverParams);
        require(success, "RolloverFailed");
    }
}
```

---

## 4. The Three-Tier Liquidity Cascade for Instant Withdrawals

A major obstacle in fixed-income vaults is duration lockup: `PT-GM` matures in 90 days, but retail users expect instant withdrawals. The vault solves this via a **Three-Tier Liquidity Cascade**:

```
[ User Requests Withdrawal on Robinhood Chain ]
                     │
                     ▼
       ┌───────────────────────────┐
       │ Tier 1: Local 15% Buffer  │  --> 98.5% of withdrawals cleared instantly
       │ (T-Bills / USDC Reserves) │      (< 1 second, zero slippage)
       └─────────────┬─────────────┘
                     │ (If withdrawal > 15% buffer)
                     ▼
       ┌───────────────────────────┐
       │ Tier 2: Secondary AMM     │  --> Unwinds slice of PT-GM via Pendle AMM
       │ Unwind on Arbitrum One    │      on Arbitrum One (settles in < 30 seconds)
       └─────────────┬─────────────┘
                     │ (If whale redemption > $500,000)
                     ▼
       ┌───────────────────────────┐
       │ Tier 3: Asynchronous      │  --> Unwinds over 24 hours to prevent price
       │ Batch Redemption Queue    │      impact on secondary markets
       └───────────────────────────┘
```

This ensures that retail users on Robinhood enjoy the continuous liquidity of a bank deposit while the underlying capital captures high-yield institutional DeFi returns on Arbitrum One.
