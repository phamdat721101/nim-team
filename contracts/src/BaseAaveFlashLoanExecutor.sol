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

/// @notice Uniswap v3 SwapRouter02 Interface (Base 0x2626664c2603336E57B271c5C0b26F421741e481)
interface IUniswapRouter {
    struct ExactInputSingleParams {
        address tokenIn;
        address tokenOut;
        uint24 fee;
        address recipient;
        uint256 amountIn;
        uint256 amountOutMinimum;
        uint160 sqrtPriceLimitX96;
    }
    function exactInputSingle(ExactInputSingleParams calldata params) external payable returns (uint256 amountOut);
}

/**
 * @title BaseAaveFlashLoanExecutor
 * @notice Production Turnkey Flash Loan Liquidator for Aave v3 on Base Mainnet (Chain ID 8453).
 *         Uses 0%-fee Morpho Blue flash loans to liquidate underwater Aave v3 positions
 *         (e.g. cbBTC, WETH, wstETH) and swap seized collateral on Uniswap v3 SwapRouter02.
 *         Zero upfront capital required; 100% atomic simulation & revert protection.
 */
contract BaseAaveFlashLoanExecutor {
    // --- Structs ---
    struct LiquidationParams {
        address debtToken;
        uint256 debtAmount;
        address collateralToken;
        address insolventUser;
        uint24 dexPoolFee;
        uint256 minProfit;
    }

    // --- Constants (Base Mainnet) ---
    address public immutable owner;
    address public constant MORPHO_BLUE = 0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb;
    address public constant AAVE_POOL = 0xA238Dd80C259a72e81d7e4664a9801593F98d1c5;
    address public constant UNISWAP_ROUTER = 0x2626664c2603336E57B271c5C0b26F421741e481;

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

    /**
     * @notice Trigger an atomic Flash Liquidation against an insolvent Base Aave v3 user
     */
    function executeFlashLiquidation(LiquidationParams calldata params) external onlyOwner {
        bytes memory payload = abi.encode(params);
        IMorpho(MORPHO_BLUE).flashLoan(params.debtToken, params.debtAmount, payload);
    }

    /**
     * @notice Morpho Blue Flash Loan Callback
     */
    function onMorphoFlashLoan(uint256 assets, bytes calldata data) external onlyMorpho {
        LiquidationParams memory p = abi.decode(data, (LiquidationParams));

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

        // 3. Swap Seized Collateral on Uniswap v3 SwapRouter02
        _safeApprove(p.collateralToken, UNISWAP_ROUTER, seizedBalance);
        IUniswapRouter.ExactInputSingleParams memory swapParams = IUniswapRouter.ExactInputSingleParams({
            tokenIn: p.collateralToken,
            tokenOut: p.debtToken,
            fee: p.dexPoolFee,
            recipient: address(this),
            amountIn: seizedBalance,
            amountOutMinimum: p.debtAmount + p.minProfit, // Strict slippage & profit gate
            sqrtPriceLimitX96: 0
        });
        IUniswapRouter(UNISWAP_ROUTER).exactInputSingle(swapParams);

        // 4. Verify Profit & Repay Morpho
        uint256 endingDebtBalance = IERC20(p.debtToken).balanceOf(address(this));
        if (endingDebtBalance < assets + p.minProfit) {
            revert InsufficientProfit(endingDebtBalance > assets ? endingDebtBalance - assets : 0, p.minProfit);
        }

        // Approve Morpho Blue to pull principal
        _safeApprove(p.debtToken, MORPHO_BLUE, assets);

        // 5. Send Net Profit to Treasury
        uint256 netProfit = endingDebtBalance - assets;
        if (netProfit > 0) {
            _safeTransfer(p.debtToken, treasury, netProfit);
        }

        emit LiquidationExecuted(p.insolventUser, p.debtToken, p.collateralToken, p.debtAmount, netProfit);
    }

    // --- Emergency & Admin Functions ---
    function setTreasury(address _newTreasury) external onlyOwner {
        if (_newTreasury == address(0)) revert ExecutionFailed("Invalid treasury");
        treasury = _newTreasury;
    }

    function rescueToken(address token) external onlyOwner {
        uint256 bal = IERC20(token).balanceOf(address(this));
        if (bal > 0) {
            _safeTransfer(token, owner, bal);
            emit ProfitSwept(token, bal, owner);
        }
    }

    function rescueETH() external onlyOwner {
        uint256 bal = address(this).balance;
        if (bal > 0) {
            (bool s, ) = owner.call{value: bal}("");
            if (!s) revert SafeTransferFailed();
        }
    }

    // --- Internal Safe Transfer/Approve Helpers ---
    function _safeTransfer(address token, address to, uint256 amount) internal {
        (bool s, bytes memory ret) = token.call(
            abi.encodeWithSelector(IERC20.transfer.selector, to, amount)
        );
        if (!s || (ret.length > 0 && !abi.decode(ret, (bool)))) {
            revert SafeTransferFailed();
        }
    }

    function _safeApprove(address token, address spender, uint256 amount) internal {
        // Zero-reset first for tokens that require it (e.g. USDT)
        (bool s0, ) = token.call(
            abi.encodeWithSelector(IERC20.approve.selector, spender, 0)
        );
        s0; // suppress unused warning

        (bool s, bytes memory ret) = token.call(
            abi.encodeWithSelector(IERC20.approve.selector, spender, amount)
        );
        if (!s || (ret.length > 0 && !abi.decode(ret, (bool)))) {
            revert SafeApproveFailed();
        }
    }

    receive() external payable {}
}
