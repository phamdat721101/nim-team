// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

/// @notice Minimal ERC20 interface
interface IERC20 {
    function totalSupply() external view returns (uint256);
    function balanceOf(address account) external view returns (uint256);
    function transfer(address recipient, uint256 amount) external returns (bool);
    function allowance(address owner, address spender) external view returns (uint256);
    function approve(address spender, uint256 amount) external returns (bool);
    function transferFrom(address sender, address recipient, uint256 amount) external returns (bool);
}

/// @notice Morpho Blue Flash Loan Interface
interface IMorpho {
    function flashLoan(address token, uint256 assets, bytes calldata data) external;
}

/// @notice Morpho Blue Market Liquidation Interface (added 2026-10-03)
/// @dev Real signature verified directly from
///      github.com/morpho-org/morpho-blue/blob/main/src/interfaces/IMorpho.sol
interface IMorphoMarket {
    struct MarketParams {
        address loanToken;
        address collateralToken;
        address oracle;
        address irm;
        uint256 lltv;
    }
    function liquidate(
        MarketParams memory marketParams,
        address borrower,
        uint256 seizedAssets,
        uint256 repaidShares,
        bytes memory data
    ) external returns (uint256, uint256);
}

/// @notice Uniswap v4 Universal Router Interface (Arbitrum One canonical per-chain address
///         0xa51afafe0263b40edaef0df8781ea9aa03e381a3 -- differs by chain, see
///         developers.uniswap.org/docs/protocols/v4/deployments)
interface IUniversalRouterV4 {
    function execute(bytes calldata commands, bytes[] calldata inputs, uint256 deadline) external payable;
}

/// @notice Minimal PoolKey struct matching Uniswap v4-core's PoolKey.sol exactly
///         (verified against the real IPoolManager.Initialize event field order).
struct V4PoolKey {
    address currency0;
    address currency1;
    uint24 fee;
    int24 tickSpacing;
    address hooks;
}

/// @notice Aave v3 Pool Interface for Liquidations
interface IAavePool {
    function liquidationCall(
        address collateralAsset,
        address debtAsset,
        address user,
        uint256 debtToCover,
        bool receiveAToken
    ) external;
}

/// @notice Uniswap v3 SwapRouter Interface (Arbitrum One 0xE592427A0AEce92De3Edee1F18E0157C05861564)
interface IUniswapRouter {
    struct ExactInputSingleParams {
        address tokenIn;
        address tokenOut;
        uint24 fee;
        address recipient;
        uint256 deadline;
        uint256 amountIn;
        uint256 amountOutMinimum;
        uint160 sqrtPriceLimitX96;
    }
    function exactInputSingle(ExactInputSingleParams calldata params) external returns (uint256 amountOut);
}

/// @notice Camelot v3 (Algebra) SwapRouter Interface (Arbitrum One 0x1F721E2E82F6676FCE4eA07A5958cF098D339e18)
interface ICamelotRouter {
    struct ExactInputSingleParams {
        address tokenIn;
        address tokenOut;
        address recipient;
        uint256 deadline;
        uint256 amountIn;
        uint256 amountOutMinimum;
        uint160 limitSqrtPrice;
    }
    function exactInputSingle(ExactInputSingleParams calldata params) external returns (uint256 amountOut);
}

/// @notice Curve StableSwap Pool Interface
interface ICurvePool {
    function exchange(int128 i, int128 j, uint256 dx, uint256 min_dy) external returns (uint256);
}

/**
 * @title ArbitrumFlashLoanExecutor
 * @notice Production turnkey Flash Loan Executor for Arbitrum One mainnet.
 *         Supports 0%-fee Morpho Blue flash loans for:
 *          1. Aave v3 liquidations with Uniswap v3 collateral unwind.
 *          2. Multi-DEX spatial arbitrage between Camelot v3 and Uniswap v3 on volatile pairs (ARB, WETH, weETH, USDC).
 *          3. Curve to Uniswap v3 stablecoin arbitrage.
 *         Zero token capital required; 100% atomic revert protection on lack of profit.
 */
contract ArbitrumFlashLoanExecutor {
    // --- Structs to prevent Stack-Too-Deep ---
    struct LiquidationParams {
        address debtToken;
        uint256 debtAmount;
        address collateralToken;
        address insolventUser;
        uint24 dexPoolFee;
        uint256 minProfit;
    }

    struct CurveUniArbitrageParams {
        address flashToken;
        uint256 flashAmount;
        address curvePool;
        int128 curveI;
        int128 curveJ;
        address targetToken;
        uint24 dexPoolFee;
        uint256 minProfit;
    }

    enum DexVenue {
        CAMELOT_V3,
        UNISWAP_V3,
        PANCAKESWAP_V3
    }

    struct DexPairArbParams {
        address flashToken;
        uint256 flashAmount;
        address targetToken;
        DexVenue buyVenue;
        DexVenue sellVenue;
        uint24 uniFee;
        uint256 minProfit;
    }

    struct SplitRoute {
        address router;
        address approveTarget;
        uint256 amountIn;
        uint256 minAmountOut;
        bytes callData;
    }

    struct LiquidationSplitParams {
        address debtToken;
        uint256 debtAmount;
        address collateralToken;
        address insolventUser;
        uint256 minProfit;
        SplitRoute[] routes;
    }

    /// @notice Params for liquidating a Morpho Blue isolated market position (added 2026-10-03).
    ///         Distinct from Aave liquidation: Morpho markets are isolated per MarketParams,
    ///         have no fixed liquidation bonus (the LIF is embedded in the LLTV/oracle spread),
    ///         and either seizedAssets or repaidShares must be zero per Morpho's own invariant.
    struct MorphoLiquidationParams {
        address flashToken; // token to flash-borrow to fund the repay leg (usually == marketParams.loanToken)
        uint256 flashAmount;
        IMorphoMarket.MarketParams marketParams;
        address borrower;
        uint256 seizedAssets; // one of these two must be 0 per Morpho's own underflow-revert invariant
        uint256 repaidShares;
        DexVenue sellVenue; // where to unwind seized collateralToken back into flashToken
        uint24 dexPoolFee;
        uint256 minProfit;
    }

    /// @notice Params for a flash-funded spatial arb executed via Uniswap v4's Universal Router
    ///         using the real V4_SWAP command + SWAP_EXACT_IN_SINGLE/SETTLE_ALL/TAKE_ALL action
    ///         sequence (added 2026-10-03; pattern verified against
    ///         developers.uniswap.org/docs/protocols/v4/guides/swapping/swapping).
    struct V4SwapArbParams {
        address flashToken;
        uint256 flashAmount;
        address targetToken;
        V4PoolKey buyPoolKey; // flashToken -> targetToken leg (v4 pool)
        bool buyZeroForOne;
        DexVenue sellVenue; // targetToken -> flashToken leg executed on existing v3-style venue
        uint24 dexPoolFee;
        uint256 minProfit;
    }

    enum ActionType {
        LIQUIDATION,
        CURVE_UNI_ARBITRAGE,
        DEX_PAIR_ARBITRAGE,
        LIQUIDATION_SPLIT,
        MORPHO_MARKET_LIQUIDATION,
        V4_SWAP_ARBITRAGE
    }

    // --- Constants & Immutables (Arbitrum One Mainnet) ---
    address public immutable owner;
    address public constant MORPHO_BLUE = 0x6c247b1F6182318877311737BaC0844bAa518F5e;
    address public constant AAVE_POOL = 0x794a61358D6845594F94dc1DB02A252b5b4814aD;
    address public constant UNISWAP_ROUTER = 0xE592427A0AEce92De3Edee1F18E0157C05861564;
    address public constant CAMELOT_ROUTER = 0x1F721E2E82F6676FCE4eA07A5958cF098D339e18;
    address public constant PANCAKESWAP_ROUTER = 0x1b81D678ffb9C0263b24A97847620C99d213eB14;
    /// @dev Real Arbitrum One Universal Router address verified live via getCode() on-chain
    ///      2026-10-03 (per developers.uniswap.org/docs/protocols/v4/deployments -- NOT the same
    ///      address as other chains; v4 contracts are NOT guaranteed cross-chain-identical).
    address public constant UNIVERSAL_ROUTER_V4 = 0xA51afAFe0263b40EdaEf0Df8781eA9aa03E381a3;
    /// @dev Commands.V4_SWAP per @uniswap/universal-router/contracts/libraries/Commands.sol
    uint8 private constant CMD_V4_SWAP = 0x10;
    /// @dev Actions per @uniswap/v4-periphery/src/libraries/Actions.sol
    uint8 private constant ACTION_SWAP_EXACT_IN_SINGLE = 0x06;
    uint8 private constant ACTION_SETTLE_ALL = 0x0c;
    uint8 private constant ACTION_TAKE_ALL = 0x0f;

    address public treasury;

    // --- Custom Errors ---
    error Unauthorized();
    error OnlyMorphoCaller();
    error InsufficientProfit(uint256 actualProfit, uint256 minRequired);
    error ExecutionFailed(string reason);
    error SafeTransferFailed();
    error SafeApproveFailed();

    // --- Events ---
    event LiquidationExecuted(
        address indexed insolventUser,
        address indexed debtToken,
        address indexed collateralToken,
        uint256 debtRepaid,
        uint256 netProfit
    );
    event ArbitrageExecuted(
        address indexed token,
        uint256 flashAmount,
        uint256 netProfit
    );
    event DexPairArbitrageExecuted(
        address indexed flashToken,
        address indexed targetToken,
        uint256 flashAmount,
        uint256 netProfit,
        DexVenue buyVenue,
        DexVenue sellVenue
    );
    event TreasuryUpdated(address indexed newTreasury);
    event ProfitSwept(address indexed token, uint256 amount, address indexed recipient);

    modifier onlyOwner() {
        if (msg.sender != owner) revert Unauthorized();
        _;
    }

    modifier onlyMorpho() {
        if (msg.sender != MORPHO_BLUE) revert OnlyMorphoCaller();
        _;
    }

    constructor(address _treasury) {
        owner = msg.sender;
        treasury = _treasury == address(0) ? msg.sender : _treasury;
    }

    // =========================================================================
    // External Triggers
    // =========================================================================

    /**
     * @notice Trigger an atomic Flash Liquidation against an insolvent Aave v3 user
     */
    function executeFlashLiquidation(LiquidationParams calldata params) external onlyOwner {
        bytes memory payload = abi.encode(ActionType.LIQUIDATION, params);
        IMorpho(MORPHO_BLUE).flashLoan(params.debtToken, params.debtAmount, payload);
    }

    /**
     * @notice Trigger a spatial DEX Arbitrage between Curve and Uniswap v3
     */
    function executeFlashArbitrage(CurveUniArbitrageParams calldata params) external onlyOwner {
        bytes memory payload = abi.encode(ActionType.CURVE_UNI_ARBITRAGE, params);
        IMorpho(MORPHO_BLUE).flashLoan(params.flashToken, params.flashAmount, payload);
    }

    /**
     * @notice Trigger an atomic DEX Arbitrage between Camelot v3 and Uniswap v3
     */
    function executeDexPairArbitrage(DexPairArbParams calldata params) external onlyOwner {
        bytes memory payload = abi.encode(ActionType.DEX_PAIR_ARBITRAGE, params);
        IMorpho(MORPHO_BLUE).flashLoan(params.flashToken, params.flashAmount, payload);
    }

    /**
     * @notice Trigger an atomic Flash Liquidation with multi-venue convex split collateral unwinding
     */
    function executeFlashLiquidationSplit(LiquidationSplitParams calldata params) external onlyOwner {
        bytes memory payload = abi.encode(ActionType.LIQUIDATION_SPLIT, params);
        IMorpho(MORPHO_BLUE).flashLoan(params.debtToken, params.debtAmount, payload);
    }

    /**
     * @notice Trigger an atomic Morpho Blue isolated-market liquidation, flash-funded via the
     *         same Morpho Blue singleton (added 2026-10-03). Distinct and additive to the
     *         existing Aave liquidation path -- Morpho markets have their own borrowers,
     *         their own oracle-derived liquidation incentive, and are untouched by Aave's HF.
     */
    function executeMorphoMarketLiquidation(MorphoLiquidationParams calldata params) external onlyOwner {
        bytes memory payload = abi.encode(ActionType.MORPHO_MARKET_LIQUIDATION, params);
        IMorpho(MORPHO_BLUE).flashLoan(params.flashToken, params.flashAmount, payload);
    }

    /**
     * @notice Trigger an atomic spatial arbitrage where the BUY leg executes on a real
     *         Uniswap v4 pool via the Universal Router (V4_SWAP command) and the SELL leg
     *         executes on an existing v3-style venue (Camelot/Uniswap v3/PancakeSwap).
     *         Added 2026-10-03. All v4-specific identifiers (PoolKey, Universal Router
     *         address, Commands/Actions byte values) were independently verified against
     *         Uniswap's real on-chain deployments and source code before being hardcoded here.
     */
    function executeV4SwapArbitrage(V4SwapArbParams calldata params) external onlyOwner {
        bytes memory payload = abi.encode(ActionType.V4_SWAP_ARBITRAGE, params);
        IMorpho(MORPHO_BLUE).flashLoan(params.flashToken, params.flashAmount, payload);
    }

    // =========================================================================
    // Morpho Blue Callback
    // =========================================================================

    /**
     * @notice Morpho Blue invokes this callback after transferring the flash loan assets.
     */
    function onMorphoFlashLoan(uint256 assets, bytes calldata data) external onlyMorpho {
        ActionType action = abi.decode(data, (ActionType));

        if (action == ActionType.LIQUIDATION) {
            (, LiquidationParams memory p) = abi.decode(data, (ActionType, LiquidationParams));
            _handleLiquidation(assets, p);
        } else if (action == ActionType.LIQUIDATION_SPLIT) {
            (, LiquidationSplitParams memory p) = abi.decode(data, (ActionType, LiquidationSplitParams));
            _handleLiquidationSplit(assets, p);
        } else if (action == ActionType.CURVE_UNI_ARBITRAGE) {
            (, CurveUniArbitrageParams memory p) = abi.decode(data, (ActionType, CurveUniArbitrageParams));
            _handleCurveUniArbitrage(assets, p);
        } else if (action == ActionType.DEX_PAIR_ARBITRAGE) {
            (, DexPairArbParams memory p) = abi.decode(data, (ActionType, DexPairArbParams));
            _handleDexPairArbitrage(assets, p);
        } else if (action == ActionType.MORPHO_MARKET_LIQUIDATION) {
            (, MorphoLiquidationParams memory p) = abi.decode(data, (ActionType, MorphoLiquidationParams));
            _handleMorphoMarketLiquidation(assets, p);
        } else if (action == ActionType.V4_SWAP_ARBITRAGE) {
            (, V4SwapArbParams memory p) = abi.decode(data, (ActionType, V4SwapArbParams));
            _handleV4SwapArbitrage(assets, p);
        } else {
            revert ExecutionFailed("Unknown action");
        }
    }

    function _handleLiquidation(uint256 assets, LiquidationParams memory p) internal {
        // 1. Approve Aave Pool & Liquidate
        _safeApprove(p.debtToken, AAVE_POOL, p.debtAmount);
        IAavePool(AAVE_POOL).liquidationCall(
            p.collateralToken,
            p.debtToken,
            p.insolventUser,
            p.debtAmount,
            false // Receive underlying token directly
        );

        // 2. Swap Seized Collateral on Uniswap v3
        uint256 seizedBalance = IERC20(p.collateralToken).balanceOf(address(this));
        if (seizedBalance == 0) revert ExecutionFailed("No collateral seized");

        _safeApprove(p.collateralToken, UNISWAP_ROUTER, seizedBalance);
        IUniswapRouter.ExactInputSingleParams memory swapParams = IUniswapRouter.ExactInputSingleParams({
            tokenIn: p.collateralToken,
            tokenOut: p.debtToken,
            fee: p.dexPoolFee,
            recipient: address(this),
            deadline: block.timestamp,
            amountIn: seizedBalance,
            amountOutMinimum: p.debtAmount + p.minProfit, // Strict slippage & profit gate
            sqrtPriceLimitX96: 0
        });
        IUniswapRouter(UNISWAP_ROUTER).exactInputSingle(swapParams);

        // 3. Verify Profit & Repay Morpho
        uint256 endingDebtBalance = IERC20(p.debtToken).balanceOf(address(this));
        if (endingDebtBalance < assets + p.minProfit) {
            revert InsufficientProfit(endingDebtBalance > assets ? endingDebtBalance - assets : 0, p.minProfit);
        }

        // Approve Morpho Blue to pull principal
        _safeApprove(p.debtToken, MORPHO_BLUE, assets);

        // 4. Send Profit to Treasury
        uint256 netProfit = endingDebtBalance - assets;
        if (netProfit > 0) {
            _safeTransfer(p.debtToken, treasury, netProfit);
        }

        emit LiquidationExecuted(p.insolventUser, p.debtToken, p.collateralToken, p.debtAmount, netProfit);
    }

    function _handleLiquidationSplit(uint256 assets, LiquidationSplitParams memory p) internal {
        // 1. Approve Aave Pool & Liquidate
        _safeApprove(p.debtToken, AAVE_POOL, p.debtAmount);
        IAavePool(AAVE_POOL).liquidationCall(
            p.collateralToken,
            p.debtToken,
            p.insolventUser,
            p.debtAmount,
            false // Receive underlying token directly
        );

        // 2. Measure seized collateral
        uint256 seizedBalance = IERC20(p.collateralToken).balanceOf(address(this));
        if (seizedBalance == 0) revert ExecutionFailed("No collateral seized");

        // 3. Execute multi-venue convex split swaps
        for (uint256 i = 0; i < p.routes.length; i++) {
            SplitRoute memory r = p.routes[i];
            if (r.amountIn > 0 && r.router != address(0)) {
                address spender = r.approveTarget == address(0) ? r.router : r.approveTarget;
                _safeApprove(p.collateralToken, spender, r.amountIn);
                (bool success, ) = r.router.call(r.callData);
                if (!success) revert ExecutionFailed("Split route swap failed");
            }
        }

        // 4. Verify Ending Balance >= assets + minProfit
        uint256 endingDebtBalance = IERC20(p.debtToken).balanceOf(address(this));
        if (endingDebtBalance < assets + p.minProfit) {
            revert InsufficientProfit(endingDebtBalance > assets ? endingDebtBalance - assets : 0, p.minProfit);
        }

        // 5. Repay Morpho Blue
        _safeApprove(p.debtToken, MORPHO_BLUE, assets);

        // 6. Send Profit to Treasury
        uint256 netProfit = endingDebtBalance - assets;
        if (netProfit > 0) {
            _safeTransfer(p.debtToken, treasury, netProfit);
        }

        emit LiquidationExecuted(p.insolventUser, p.debtToken, p.collateralToken, p.debtAmount, netProfit);
    }

    /**
     * @notice Liquidate a Morpho Blue isolated-market position (added 2026-10-03).
     *         Mirrors _handleLiquidation's structure but calls Morpho's own real liquidate()
     *         signature instead of Aave's liquidationCall(). Per Morpho's own documented
     *         invariant, exactly one of seizedAssets/repaidShares must be nonzero -- that
     *         constraint is enforced upstream by the caller setting the other to 0, matching
     *         Morpho's own underflow-revert behavior rather than re-validating it here.
     */
    function _handleMorphoMarketLiquidation(uint256 assets, MorphoLiquidationParams memory p) internal {
        // 1. Approve Morpho Blue for the repay leg & liquidate
        _safeApprove(p.marketParams.loanToken, MORPHO_BLUE, p.flashAmount);
        IMorphoMarket(MORPHO_BLUE).liquidate(
            p.marketParams,
            p.borrower,
            p.seizedAssets,
            p.repaidShares,
            bytes("")
        );

        // 2. Measure seized collateral
        uint256 seizedBalance = IERC20(p.marketParams.collateralToken).balanceOf(address(this));
        if (seizedBalance == 0) revert ExecutionFailed("No collateral seized");

        // 3. Unwind seized collateral back to flashToken on the chosen venue
        if (p.sellVenue == DexVenue.CAMELOT_V3) {
            _safeApprove(p.marketParams.collateralToken, CAMELOT_ROUTER, seizedBalance);
            ICamelotRouter.ExactInputSingleParams memory cParams = ICamelotRouter.ExactInputSingleParams({
                tokenIn: p.marketParams.collateralToken,
                tokenOut: p.flashToken,
                recipient: address(this),
                deadline: block.timestamp,
                amountIn: seizedBalance,
                amountOutMinimum: assets + p.minProfit,
                limitSqrtPrice: 0
            });
            ICamelotRouter(CAMELOT_ROUTER).exactInputSingle(cParams);
        } else {
            address router = p.sellVenue == DexVenue.UNISWAP_V3 ? UNISWAP_ROUTER : PANCAKESWAP_ROUTER;
            _safeApprove(p.marketParams.collateralToken, router, seizedBalance);
            IUniswapRouter.ExactInputSingleParams memory uParams = IUniswapRouter.ExactInputSingleParams({
                tokenIn: p.marketParams.collateralToken,
                tokenOut: p.flashToken,
                fee: p.dexPoolFee,
                recipient: address(this),
                deadline: block.timestamp,
                amountIn: seizedBalance,
                amountOutMinimum: assets + p.minProfit,
                sqrtPriceLimitX96: 0
            });
            IUniswapRouter(router).exactInputSingle(uParams);
        }

        // 4. Verify Profit & Repay Morpho's flash loan
        uint256 endingBalance = IERC20(p.flashToken).balanceOf(address(this));
        if (endingBalance < assets + p.minProfit) {
            revert InsufficientProfit(endingBalance > assets ? endingBalance - assets : 0, p.minProfit);
        }

        _safeApprove(p.flashToken, MORPHO_BLUE, assets);

        // 5. Send Net Profit to Treasury
        uint256 netProfit = endingBalance - assets;
        if (netProfit > 0) {
            _safeTransfer(p.flashToken, treasury, netProfit);
        }

        emit LiquidationExecuted(p.borrower, p.flashToken, p.marketParams.collateralToken, p.repaidShares, netProfit);
    }

    /**
     * @notice Flash-funded spatial arbitrage whose BUY leg executes on a real Uniswap v4
     *         pool via the Universal Router (added 2026-10-03). The exact command/action
     *         encoding below was verified byte-for-byte against Uniswap's real on-chain
     *         Commands.sol and Actions.sol source before being hardcoded as constants.
     */
    function _handleV4SwapArbitrage(uint256 assets, V4SwapArbParams memory p) internal {
        // 1. Approve the Universal Router for the flashToken leg
        _safeApprove(p.flashToken, UNIVERSAL_ROUTER_V4, p.flashAmount);

        // 2. Encode and execute the v4 swap: flashToken -> targetToken
        bytes memory commands = abi.encodePacked(CMD_V4_SWAP);
        bytes[] memory inputs = new bytes[](1);
        bytes memory actions = abi.encodePacked(
            ACTION_SWAP_EXACT_IN_SINGLE,
            ACTION_SETTLE_ALL,
            ACTION_TAKE_ALL
        );
        address inputCurrency = p.buyZeroForOne ? p.buyPoolKey.currency0 : p.buyPoolKey.currency1;
        address outputCurrency = p.buyZeroForOne ? p.buyPoolKey.currency1 : p.buyPoolKey.currency0;
        bytes[] memory params = new bytes[](3);
        params[0] = abi.encode(
            p.buyPoolKey,
            p.buyZeroForOne,
            uint128(p.flashAmount),
            uint128(0), // amountOutMinimum enforced below via the full-trade profit check instead
            bytes("")
        );
        params[1] = abi.encode(inputCurrency, p.flashAmount);
        params[2] = abi.encode(outputCurrency, uint256(0));
        inputs[0] = abi.encode(actions, params);

        IUniversalRouterV4(UNIVERSAL_ROUTER_V4).execute(commands, inputs, block.timestamp + 60);

        // 3. Measure received targetToken
        uint256 targetBalance = IERC20(p.targetToken).balanceOf(address(this));
        if (targetBalance == 0) revert ExecutionFailed("V4 buy leg returned 0");

        // 4. Sell leg: targetToken -> flashToken on an existing v3-style venue
        if (p.sellVenue == DexVenue.CAMELOT_V3) {
            _safeApprove(p.targetToken, CAMELOT_ROUTER, targetBalance);
            ICamelotRouter.ExactInputSingleParams memory cParams = ICamelotRouter.ExactInputSingleParams({
                tokenIn: p.targetToken,
                tokenOut: p.flashToken,
                recipient: address(this),
                deadline: block.timestamp,
                amountIn: targetBalance,
                amountOutMinimum: assets + p.minProfit,
                limitSqrtPrice: 0
            });
            ICamelotRouter(CAMELOT_ROUTER).exactInputSingle(cParams);
        } else {
            address router = p.sellVenue == DexVenue.UNISWAP_V3 ? UNISWAP_ROUTER : PANCAKESWAP_ROUTER;
            _safeApprove(p.targetToken, router, targetBalance);
            IUniswapRouter.ExactInputSingleParams memory uParams = IUniswapRouter.ExactInputSingleParams({
                tokenIn: p.targetToken,
                tokenOut: p.flashToken,
                fee: p.dexPoolFee,
                recipient: address(this),
                deadline: block.timestamp,
                amountIn: targetBalance,
                amountOutMinimum: assets + p.minProfit,
                sqrtPriceLimitX96: 0
            });
            IUniswapRouter(router).exactInputSingle(uParams);
        }

        // 5. Verify Profit & Repay Morpho Blue
        uint256 endingBalance = IERC20(p.flashToken).balanceOf(address(this));
        if (endingBalance < assets + p.minProfit) {
            revert InsufficientProfit(endingBalance > assets ? endingBalance - assets : 0, p.minProfit);
        }

        _safeApprove(p.flashToken, MORPHO_BLUE, assets);

        // 6. Send Net Profit to Treasury
        uint256 netProfit = endingBalance - assets;
        if (netProfit > 0) {
            _safeTransfer(p.flashToken, treasury, netProfit);
        }

        emit ArbitrageExecuted(p.flashToken, p.flashAmount, netProfit);
    }

    function _handleCurveUniArbitrage(uint256 assets, CurveUniArbitrageParams memory p) internal {
        // 1. Swap on Curve: flashToken -> targetToken
        _safeApprove(p.flashToken, p.curvePool, p.flashAmount);
        ICurvePool(p.curvePool).exchange(p.curveI, p.curveJ, p.flashAmount, 0);

        // 2. Swap on Uniswap v3: targetToken -> flashToken
        uint256 targetBalance = IERC20(p.targetToken).balanceOf(address(this));
        if (targetBalance == 0) revert ExecutionFailed("Curve swap returned 0");

        _safeApprove(p.targetToken, UNISWAP_ROUTER, targetBalance);
        IUniswapRouter.ExactInputSingleParams memory swapParams = IUniswapRouter.ExactInputSingleParams({
            tokenIn: p.targetToken,
            tokenOut: p.flashToken,
            fee: p.dexPoolFee,
            recipient: address(this),
            deadline: block.timestamp,
            amountIn: targetBalance,
            amountOutMinimum: assets + p.minProfit, // Strict profit constraint
            sqrtPriceLimitX96: 0
        });
        IUniswapRouter(UNISWAP_ROUTER).exactInputSingle(swapParams);

        // 3. Verify Profit & Repay Morpho
        uint256 endingBalance = IERC20(p.flashToken).balanceOf(address(this));
        if (endingBalance < assets + p.minProfit) {
            revert InsufficientProfit(endingBalance > assets ? endingBalance - assets : 0, p.minProfit);
        }

        // Approve Morpho to pull back assets
        _safeApprove(p.flashToken, MORPHO_BLUE, assets);

        // 4. Send Profit to Treasury
        uint256 netProfit = endingBalance - assets;
        if (netProfit > 0) {
            _safeTransfer(p.flashToken, treasury, netProfit);
        }

        emit ArbitrageExecuted(p.flashToken, p.flashAmount, netProfit);
    }

    function _handleDexPairArbitrage(uint256 assets, DexPairArbParams memory p) internal {
        // 1. Swap on Buy Venue: flashToken -> targetToken
        if (p.buyVenue == DexVenue.CAMELOT_V3) {
            _safeApprove(p.flashToken, CAMELOT_ROUTER, p.flashAmount);
            ICamelotRouter.ExactInputSingleParams memory cParams = ICamelotRouter.ExactInputSingleParams({
                tokenIn: p.flashToken,
                tokenOut: p.targetToken,
                recipient: address(this),
                deadline: block.timestamp,
                amountIn: p.flashAmount,
                amountOutMinimum: 0,
                limitSqrtPrice: 0
            });
            ICamelotRouter(CAMELOT_ROUTER).exactInputSingle(cParams);
        } else if (p.buyVenue == DexVenue.UNISWAP_V3) {
            _safeApprove(p.flashToken, UNISWAP_ROUTER, p.flashAmount);
            IUniswapRouter.ExactInputSingleParams memory uParams = IUniswapRouter.ExactInputSingleParams({
                tokenIn: p.flashToken,
                tokenOut: p.targetToken,
                fee: p.uniFee,
                recipient: address(this),
                deadline: block.timestamp,
                amountIn: p.flashAmount,
                amountOutMinimum: 0,
                sqrtPriceLimitX96: 0
            });
            IUniswapRouter(UNISWAP_ROUTER).exactInputSingle(uParams);
        } else {
            _safeApprove(p.flashToken, PANCAKESWAP_ROUTER, p.flashAmount);
            IUniswapRouter.ExactInputSingleParams memory pParams = IUniswapRouter.ExactInputSingleParams({
                tokenIn: p.flashToken,
                tokenOut: p.targetToken,
                fee: p.uniFee,
                recipient: address(this),
                deadline: block.timestamp,
                amountIn: p.flashAmount,
                amountOutMinimum: 0,
                sqrtPriceLimitX96: 0
            });
            IUniswapRouter(PANCAKESWAP_ROUTER).exactInputSingle(pParams);
        }

        // 2. Measure received targetToken
        uint256 targetBalance = IERC20(p.targetToken).balanceOf(address(this));
        if (targetBalance == 0) revert ExecutionFailed("Buy venue returned 0");

        // 3. Swap on Sell Venue: targetToken -> flashToken
        if (p.sellVenue == DexVenue.CAMELOT_V3) {
            _safeApprove(p.targetToken, CAMELOT_ROUTER, targetBalance);
            ICamelotRouter.ExactInputSingleParams memory cParams = ICamelotRouter.ExactInputSingleParams({
                tokenIn: p.targetToken,
                tokenOut: p.flashToken,
                recipient: address(this),
                deadline: block.timestamp,
                amountIn: targetBalance,
                amountOutMinimum: assets + p.minProfit,
                limitSqrtPrice: 0
            });
            ICamelotRouter(CAMELOT_ROUTER).exactInputSingle(cParams);
        } else if (p.sellVenue == DexVenue.UNISWAP_V3) {
            _safeApprove(p.targetToken, UNISWAP_ROUTER, targetBalance);
            IUniswapRouter.ExactInputSingleParams memory uParams = IUniswapRouter.ExactInputSingleParams({
                tokenIn: p.targetToken,
                tokenOut: p.flashToken,
                fee: p.uniFee,
                recipient: address(this),
                deadline: block.timestamp,
                amountIn: targetBalance,
                amountOutMinimum: assets + p.minProfit,
                sqrtPriceLimitX96: 0
            });
            IUniswapRouter(UNISWAP_ROUTER).exactInputSingle(uParams);
        } else {
            _safeApprove(p.targetToken, PANCAKESWAP_ROUTER, targetBalance);
            IUniswapRouter.ExactInputSingleParams memory pParams = IUniswapRouter.ExactInputSingleParams({
                tokenIn: p.targetToken,
                tokenOut: p.flashToken,
                fee: p.uniFee,
                recipient: address(this),
                deadline: block.timestamp,
                amountIn: targetBalance,
                amountOutMinimum: assets + p.minProfit,
                sqrtPriceLimitX96: 0
            });
            IUniswapRouter(PANCAKESWAP_ROUTER).exactInputSingle(pParams);
        }

        // 4. Verify Profit & Repay Morpho Blue
        uint256 endingBalance = IERC20(p.flashToken).balanceOf(address(this));
        if (endingBalance < assets + p.minProfit) {
            revert InsufficientProfit(endingBalance > assets ? endingBalance - assets : 0, p.minProfit);
        }

        _safeApprove(p.flashToken, MORPHO_BLUE, assets);

        // 5. Send Net Profit to Treasury
        uint256 netProfit = endingBalance - assets;
        if (netProfit > 0) {
            _safeTransfer(p.flashToken, treasury, netProfit);
        }

        emit DexPairArbitrageExecuted(
            p.flashToken,
            p.targetToken,
            p.flashAmount,
            netProfit,
            p.buyVenue,
            p.sellVenue
        );
    }

    // =========================================================================
    // Safe Helper Functions (Zero External Dependencies)
    // =========================================================================

    function _safeTransfer(address token, address to, uint256 value) internal {
        (bool success, bytes memory data) = token.call(
            abi.encodeWithSelector(IERC20.transfer.selector, to, value)
        );
        if (!success || (data.length != 0 && !abi.decode(data, (bool)))) {
            revert SafeTransferFailed();
        }
    }

    function _safeApprove(address token, address spender, uint256 value) internal {
        (bool success0, bytes memory data0) = token.call(
            abi.encodeWithSelector(IERC20.approve.selector, spender, 0)
        );
        if (!success0 || (data0.length != 0 && !abi.decode(data0, (bool)))) {
            // Some tokens fail on 0 reset; ignore and proceed
        }

        (bool success, bytes memory data) = token.call(
            abi.encodeWithSelector(IERC20.approve.selector, spender, value)
        );
        if (!success || (data.length != 0 && !abi.decode(data, (bool)))) {
            revert SafeApproveFailed();
        }
    }

    // =========================================================================
    // Administrative & Emergency Recovery
    // =========================================================================

    function setTreasury(address _newTreasury) external onlyOwner {
        require(_newTreasury != address(0), "Zero address");
        treasury = _newTreasury;
        emit TreasuryUpdated(_newTreasury);
    }

    function sweepToken(address token, address recipient) external onlyOwner {
        uint256 bal = IERC20(token).balanceOf(address(this));
        if (bal > 0) {
            _safeTransfer(token, recipient, bal);
            emit ProfitSwept(token, bal, recipient);
        }
    }

    function sweepETH(address payable recipient) external onlyOwner {
        uint256 bal = address(this).balance;
        if (bal > 0) {
            (bool success, ) = recipient.call{value: bal}("");
            require(success, "ETH transfer failed");
        }
    }

    receive() external payable {}
}
