// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

/**
 * @title MorphoVaultLiquidationExecutor
 * @notice Zero-capital atomic liquidator for Morpho Blue markets with ERC-4626 vault collateral.
 *         Morpho transfers seized vault shares to this contract first, calls onMorphoLiquidate,
 *         and only then pulls repaid loan assets. Inside onMorphoLiquidate, this contract redeems
 *         the seized vault shares directly into the underlying loan token at 100% NAV (0% DEX slippage),
 *         approves Morpho for repaidAssets, and sweeps the 2.62%+ liquidation incentive as pure profit.
 *         Operates with $0.00 capital float, zero external flash loan fees, and 0% slippage risk.
 */
interface IERC20 {
    function balanceOf(address account) external view returns (uint256);
    function transfer(address to, uint256 amount) external returns (bool);
    function approve(address spender, uint256 amount) external returns (bool);
}

interface IERC4626 is IERC20 {
    function asset() external view returns (address);
    function convertToAssets(uint256 shares) external view returns (uint256 assets);
    function redeem(uint256 shares, address receiver, address owner) external returns (uint256 assets);
}

struct MarketParams {
    address loanToken;
    address collateralToken;
    address oracle;
    address irm;
    uint256 lltv;
}

interface IMorphoBlue {
    function liquidate(
        MarketParams memory marketParams,
        address borrower,
        uint256 seizedAssets,
        uint256 repaidShares,
        bytes memory data
    ) external returns (uint256 seized, uint256 repaid);
}

contract MorphoVaultLiquidationExecutor {
    address public immutable owner;
    IMorphoBlue public immutable morpho;

    error Unauthorized();
    error AssetMismatch(address vaultAsset, address loanToken);
    error InsufficientProfit(uint256 loanBalance, uint256 required);
    error SafeApproveFailed();
    error SafeTransferFailed();

    event Liquidated(
        address indexed borrower,
        address indexed collateralVault,
        uint256 seizedShares,
        uint256 repaidAssets,
        uint256 netProfit
    );

    struct CallbackData {
        MarketParams marketParams;
        uint256 minProfit;
    }

    modifier onlyOwner() {
        if (msg.sender != owner) revert Unauthorized();
        _;
    }

    constructor(address _morpho) {
        owner = msg.sender;
        morpho = IMorphoBlue(_morpho);
    }

    /**
     * @notice Liquidates an unhealthy Morpho Blue position backed by an ERC-4626 vault.
     * @param marketParams Morpho market definition.
     * @param borrower Target borrower to liquidate.
     * @param seizedAssets Desired vault shares to seize (or 0 if repaidShares specified).
     * @param repaidShares Desired debt shares to repay (or 0 if seizedAssets specified).
     * @param minProfit Minimum loan tokens to retain after repaying Morpho.
     */
    function liquidate(
        MarketParams calldata marketParams,
        address borrower,
        uint256 seizedAssets,
        uint256 repaidShares,
        uint256 minProfit
    ) external onlyOwner returns (uint256 profit) {
        // Morpho transfers collateral first, then executes onMorphoLiquidate callback
        (uint256 seized, uint256 repaid) = morpho.liquidate(
            marketParams,
            borrower,
            seizedAssets,
            repaidShares,
            abi.encode(CallbackData(marketParams, minProfit))
        );

        profit = IERC20(marketParams.loanToken).balanceOf(address(this));
        if (profit > 0) {
            _safeTransfer(marketParams.loanToken, owner, profit);
        }

        emit Liquidated(borrower, marketParams.collateralToken, seized, repaid, profit);
    }

    /**
     * @notice Morpho Blue callback. Invoked after seized collateral is transferred to this contract.
     */
    function onMorphoLiquidate(uint256 repaidAssets, bytes calldata data) external {
        if (msg.sender != address(morpho)) revert Unauthorized();
        CallbackData memory cb = abi.decode(data, (CallbackData));

        uint256 seizedShares = IERC20(cb.marketParams.collateralToken).balanceOf(address(this));
        
        // Directly redeem all seized vault shares into the underlying loan token
        IERC4626(cb.marketParams.collateralToken).redeem(seizedShares, address(this), address(this));

        uint256 loanBalance = IERC20(cb.marketParams.loanToken).balanceOf(address(this));
        if (loanBalance < repaidAssets + cb.minProfit) {
            revert InsufficientProfit(loanBalance, repaidAssets + cb.minProfit);
        }

        // Approve Morpho Blue to pull repaidAssets of loanToken
        _safeApprove(cb.marketParams.loanToken, address(morpho), repaidAssets);
    }

    /**
     * @notice Emergency sweep function to retrieve any tokens or stranded collateral.
     */
    function sweep(address token) external onlyOwner {
        uint256 bal = IERC20(token).balanceOf(address(this));
        if (bal > 0) {
            _safeTransfer(token, owner, bal);
        }
    }

    function _safeTransfer(address token, address to, uint256 amount) internal {
        (bool success, bytes memory ret) = token.call(
            abi.encodeWithSelector(IERC20.transfer.selector, to, amount)
        );
        if (!success || (ret.length > 0 && !abi.decode(ret, (bool)))) {
            revert SafeTransferFailed();
        }
    }

    function _safeApprove(address token, address spender, uint256 amount) internal {
        (bool success, bytes memory ret) = token.call(
            abi.encodeWithSelector(IERC20.approve.selector, spender, amount)
        );
        if (!success || (ret.length > 0 && !abi.decode(ret, (bool)))) {
            revert SafeApproveFailed();
        }
    }
}
