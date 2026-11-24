// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

/**
 * @title MorphoV4LiquidationExecutor
 * @notice Zero-capital Morpho Blue liquidation. Morpho transfers the seized collateral first, calls
 *         onMorphoLiquidate, and only then pulls the repay amount. Inside that callback this contract
 *         sells the collateral on a Uniswap v4 pool (PoolManager.unlock) and approves the repay, so
 *         the operator never holds the loan token. Chain-agnostic: Morpho + PoolManager are immutables.
 */
interface IERC20 {
    function balanceOf(address account) external view returns (uint256);
    function transfer(address to, uint256 amount) external returns (bool);
    function approve(address spender, uint256 amount) external returns (bool);
}

struct MarketParams {
    address loanToken;
    address collateralToken;
    address oracle;
    address irm;
    uint256 lltv;
}

struct PoolKey {
    address currency0;
    address currency1;
    uint24 fee;
    int24 tickSpacing;
    address hooks;
}

struct SwapParams {
    bool zeroForOne;
    int256 amountSpecified;
    uint160 sqrtPriceLimitX96;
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

interface IPoolManager {
    function unlock(bytes calldata data) external returns (bytes memory);
    function swap(PoolKey memory key, SwapParams memory params, bytes calldata hookData) external returns (int256 delta);
    function sync(address currency) external;
    function settle() external payable returns (uint256 paid);
    function take(address currency, address to, uint256 amount) external;
}

contract MorphoV4LiquidationExecutor {
    uint160 internal constant MIN_SQRT_PRICE_PLUS_ONE = 4295128740;
    uint160 internal constant MAX_SQRT_PRICE_MINUS_ONE = 1461446703485210103287273052203988822378723970341;

    address public immutable owner;
    IMorphoBlue public immutable morpho;
    IPoolManager public immutable poolManager;

    error Unauthorized();
    error InvalidPool();
    error InsufficientProfit(uint256 loanBalance, uint256 required);

    event Liquidated(address indexed borrower, address indexed collateral, uint256 seized, uint256 repaid, uint256 profit);

    struct CallbackData {
        MarketParams marketParams;
        PoolKey key;
        uint256 minProfit;
    }

    constructor(address _morpho, address _poolManager) {
        owner = msg.sender;
        morpho = IMorphoBlue(_morpho);
        poolManager = IPoolManager(_poolManager);
    }

    /// @notice Exactly one of seizedAssets / repaidShares must be non-zero (Morpho rule).
    function liquidate(
        MarketParams calldata marketParams,
        address borrower,
        uint256 seizedAssets,
        uint256 repaidShares,
        PoolKey calldata key,
        uint256 minProfit
    ) external returns (uint256 profit) {
        if (msg.sender != owner) revert Unauthorized();
        bool pairMatches = (key.currency0 == marketParams.collateralToken && key.currency1 == marketParams.loanToken)
            || (key.currency1 == marketParams.collateralToken && key.currency0 == marketParams.loanToken);
        if (!pairMatches) revert InvalidPool();

        (uint256 seized, uint256 repaid) = morpho.liquidate(
            marketParams, borrower, seizedAssets, repaidShares, abi.encode(CallbackData(marketParams, key, minProfit))
        );

        profit = IERC20(marketParams.loanToken).balanceOf(address(this));
        if (profit > 0) IERC20(marketParams.loanToken).transfer(owner, profit);
        emit Liquidated(borrower, marketParams.collateralToken, seized, repaid, profit);
    }

    /// @dev Morpho only calls back its own msg.sender, i.e. this contract inside liquidate().
    function onMorphoLiquidate(uint256 repaidAssets, bytes calldata data) external {
        if (msg.sender != address(morpho)) revert Unauthorized();
        CallbackData memory cb = abi.decode(data, (CallbackData));

        uint256 amountIn = IERC20(cb.marketParams.collateralToken).balanceOf(address(this));
        poolManager.unlock(abi.encode(cb.key, cb.marketParams.collateralToken, cb.marketParams.loanToken, amountIn));

        uint256 loanBalance = IERC20(cb.marketParams.loanToken).balanceOf(address(this));
        if (loanBalance < repaidAssets + cb.minProfit) revert InsufficientProfit(loanBalance, repaidAssets + cb.minProfit);
        IERC20(cb.marketParams.loanToken).approve(address(morpho), repaidAssets);
    }

    /// @dev PoolManager only calls back its own unlock() caller, i.e. this contract.
    function unlockCallback(bytes calldata data) external returns (bytes memory) {
        if (msg.sender != address(poolManager)) revert Unauthorized();
        (PoolKey memory key, address tokenIn, address tokenOut, uint256 amountIn) =
            abi.decode(data, (PoolKey, address, address, uint256));

        bool zeroForOne = tokenIn == key.currency0;
        int256 delta = poolManager.swap(
            key,
            SwapParams({
                zeroForOne: zeroForOne,
                amountSpecified: -int256(amountIn), // negative = exact input
                sqrtPriceLimitX96: zeroForOne ? MIN_SQRT_PRICE_PLUS_ONE : MAX_SQRT_PRICE_MINUS_ONE
            }),
            ""
        );
        int128 amount0 = int128(delta >> 128);
        int128 amount1 = int128(delta);
        (int128 inDelta, int128 outDelta) = zeroForOne ? (amount0, amount1) : (amount1, amount0);

        poolManager.sync(tokenIn);
        IERC20(tokenIn).transfer(address(poolManager), uint256(uint128(-inDelta)));
        poolManager.settle();
        poolManager.take(tokenOut, address(this), uint256(uint128(outDelta)));
        return "";
    }

    /// @notice Recover any token left behind (e.g. unsold collateral after a partial fill).
    function sweep(address token) external {
        if (msg.sender != owner) revert Unauthorized();
        IERC20(token).transfer(owner, IERC20(token).balanceOf(address(this)));
    }
}
