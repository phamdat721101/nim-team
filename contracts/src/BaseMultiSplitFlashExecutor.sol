// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

interface IERC20 {
    function balanceOf(address account) external view returns (uint256);
    function transfer(address recipient, uint256 amount) external returns (bool);
    function approve(address spender, uint256 amount) external returns (bool);
}

interface IMorpho {
    function flashLoan(address token, uint256 assets, bytes calldata data) external;
}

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

interface IAerodromeRouter {
    struct Route {
        address from;
        address to;
        bool stable;
        address factory;
    }
    function swapExactTokensForTokens(
        uint256 amountIn,
        uint256 amountOutMin,
        Route[] calldata routes,
        address to,
        uint256 deadline
    ) external returns (uint256[] memory amounts);
}

/**
 * @title BaseMultiSplitFlashExecutor
 * @notice Production Flash Loan Executor for Base mainnet (Chain ID 8453).
 *         Supports >= $100k Morpho Blue 0%-fee flash loans with:
 *          1. Multi-pool convex split routes across non-USDC assets (WETH, cbBTC, AERO, VIRTUAL, etc.).
 *          2. Multi-hop triangular routing across DEX venues (Uniswap v3, Aerodrome).
 *          3. Dynamic intermediate balance unwinding avoiding rounding mismatches.
 *          4. 100% atomic profit verification and sweep to operator / treasury.
 */
contract BaseMultiSplitFlashExecutor {
    address public immutable owner;
    address public constant MORPHO_BLUE = 0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb;
    address public constant UNISWAP_ROUTER = 0x2626664c2603336E57B271c5C0b26F421741e481;
    address public constant AERODROME_ROUTER = 0xcF77a3Ba9A5CA399B7c97c74d54e5b1Beb874E43;
    address public constant AERODROME_FACTORY = 0x420DD381b31aEf6683db6B902084cB0FFECe40Da;

    address public treasury;

    enum DexVenue {
        UNISWAP_V3,
        AERODROME
    }

    enum ActionType {
        MULTI_SPLIT_PAIR,
        TRIANGULAR_MULTI_HOP
    }

    struct SplitPairLeg {
        address targetToken;
        uint256 amountIn;
        DexVenue buyVenue;
        DexVenue sellVenue;
        uint24 buyFee;
        uint24 sellFee;
    }

    struct MultiSplitPairParams {
        address flashToken;
        uint256 flashAmount;
        uint256 minProfit;
        SplitPairLeg[] legs;
    }

    struct TriangularHop {
        address tokenIn;
        address tokenOut;
        DexVenue venue;
        uint24 fee;
        uint256 amountIn; // 0 = use entire balance
    }

    struct TriangularParams {
        address flashToken;
        uint256 flashAmount;
        uint256 minProfit;
        TriangularHop[] hops;
    }

    error Unauthorized();
    error OnlyMorphoCaller();
    error InsufficientProfit(uint256 actualProfit, uint256 minRequired);
    error SafeTransferFailed();
    error SafeApproveFailed();

    event MultiSplitArbitrageExecuted(
        address indexed flashToken,
        uint256 flashAmount,
        uint256 netProfit,
        uint256 legsExecuted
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
     * @notice Execute multi-pool split pair arbitrage funded by >= $100k Morpho Blue flash loan
     */
    function executeMultiSplitPairArbitrage(MultiSplitPairParams calldata params) external onlyOwner {
        bytes memory payload = abi.encode(ActionType.MULTI_SPLIT_PAIR, params);
        IMorpho(MORPHO_BLUE).flashLoan(params.flashToken, params.flashAmount, payload);
    }

    /**
     * @notice Execute multi-hop triangular arbitrage funded by >= $100k Morpho Blue flash loan
     */
    function executeTriangularArbitrage(TriangularParams calldata params) external onlyOwner {
        bytes memory payload = abi.encode(ActionType.TRIANGULAR_MULTI_HOP, params);
        IMorpho(MORPHO_BLUE).flashLoan(params.flashToken, params.flashAmount, payload);
    }

    /**
     * @notice Morpho Blue callback
     */
    function onMorphoFlashLoan(uint256 assets, bytes calldata data) external onlyMorpho {
        ActionType action = abi.decode(data, (ActionType));

        if (action == ActionType.MULTI_SPLIT_PAIR) {
            (, MultiSplitPairParams memory p) = abi.decode(data, (ActionType, MultiSplitPairParams));
            _handleMultiSplitPair(assets, p);
        } else if (action == ActionType.TRIANGULAR_MULTI_HOP) {
            (, TriangularParams memory p) = abi.decode(data, (ActionType, TriangularParams));
            _handleTriangular(assets, p);
        }
    }

    function _handleMultiSplitPair(uint256 assets, MultiSplitPairParams memory p) internal {
        for (uint256 i = 0; i < p.legs.length; i++) {
            SplitPairLeg memory leg = p.legs[i];
            if (leg.amountIn > 0 && leg.targetToken != address(0)) {
                // Leg 1: Buy targetToken with flashToken
                _swap(
                    leg.buyVenue,
                    p.flashToken,
                    leg.targetToken,
                    leg.amountIn,
                    leg.buyFee
                );

                // Leg 2: Sell 100% of targetToken back to flashToken dynamically
                uint256 targetBalance = IERC20(leg.targetToken).balanceOf(address(this));
                if (targetBalance > 0) {
                    _swap(
                        leg.sellVenue,
                        leg.targetToken,
                        p.flashToken,
                        targetBalance,
                        leg.sellFee
                    );
                }
            }
        }

        // Verify ending balance
        uint256 endingBalance = IERC20(p.flashToken).balanceOf(address(this));
        if (endingBalance < assets + p.minProfit) {
            revert InsufficientProfit(endingBalance > assets ? endingBalance - assets : 0, p.minProfit);
        }

        // Repay Morpho Blue
        _safeApprove(p.flashToken, MORPHO_BLUE, assets);

        // Sweep profit to treasury
        uint256 netProfit = endingBalance - assets;
        if (netProfit > 0) {
            _safeTransfer(p.flashToken, treasury, netProfit);
            emit ProfitSwept(p.flashToken, netProfit, treasury);
        }

        emit MultiSplitArbitrageExecuted(p.flashToken, assets, netProfit, p.legs.length);
    }

    function _handleTriangular(uint256 assets, TriangularParams memory p) internal {
        for (uint256 i = 0; i < p.hops.length; i++) {
            TriangularHop memory hop = p.hops[i];
            uint256 inAmt = hop.amountIn == 0 ? IERC20(hop.tokenIn).balanceOf(address(this)) : hop.amountIn;
            if (inAmt > 0) {
                _swap(
                    hop.venue,
                    hop.tokenIn,
                    hop.tokenOut,
                    inAmt,
                    hop.fee
                );
            }
        }

        // Verify ending balance
        uint256 endingBalance = IERC20(p.flashToken).balanceOf(address(this));
        if (endingBalance < assets + p.minProfit) {
            revert InsufficientProfit(endingBalance > assets ? endingBalance - assets : 0, p.minProfit);
        }

        // Repay Morpho Blue
        _safeApprove(p.flashToken, MORPHO_BLUE, assets);

        // Sweep profit to treasury
        uint256 netProfit = endingBalance - assets;
        if (netProfit > 0) {
            _safeTransfer(p.flashToken, treasury, netProfit);
            emit ProfitSwept(p.flashToken, netProfit, treasury);
        }

        emit MultiSplitArbitrageExecuted(p.flashToken, assets, netProfit, p.hops.length);
    }

    function _swap(
        DexVenue venue,
        address tokenIn,
        address tokenOut,
        uint256 amountIn,
        uint24 fee
    ) internal returns (uint256 amountOut) {
        if (venue == DexVenue.UNISWAP_V3) {
            _safeApprove(tokenIn, UNISWAP_ROUTER, amountIn);
            IUniswapRouter.ExactInputSingleParams memory params = IUniswapRouter.ExactInputSingleParams({
                tokenIn: tokenIn,
                tokenOut: tokenOut,
                fee: fee,
                recipient: address(this),
                amountIn: amountIn,
                amountOutMinimum: 0,
                sqrtPriceLimitX96: 0
            });
            amountOut = IUniswapRouter(UNISWAP_ROUTER).exactInputSingle(params);
        } else if (venue == DexVenue.AERODROME) {
            _safeApprove(tokenIn, AERODROME_ROUTER, amountIn);
            IAerodromeRouter.Route[] memory routes = new IAerodromeRouter.Route[](1);
            routes[0] = IAerodromeRouter.Route({
                from: tokenIn,
                to: tokenOut,
                stable: fee == 1, // use fee=1 to designate stable, fee=0/other for volatile
                factory: AERODROME_FACTORY
            });
            uint256[] memory amounts = IAerodromeRouter(AERODROME_ROUTER).swapExactTokensForTokens(
                amountIn,
                0,
                routes,
                address(this),
                block.timestamp + 300
            );
            amountOut = amounts[amounts.length - 1];
        }
    }

    function _safeTransfer(address token, address to, uint256 amount) internal {
        (bool success, bytes memory data) = token.call(abi.encodeWithSelector(IERC20.transfer.selector, to, amount));
        if (!success || (data.length != 0 && !abi.decode(data, (bool)))) revert SafeTransferFailed();
    }

    function _safeApprove(address token, address spender, uint256 amount) internal {
        (bool success, bytes memory data) = token.call(abi.encodeWithSelector(IERC20.approve.selector, spender, amount));
        if (!success || (data.length != 0 && !abi.decode(data, (bool)))) {
            // Reset to 0 then approve if token requires it
            token.call(abi.encodeWithSelector(IERC20.approve.selector, spender, 0));
            (success, data) = token.call(abi.encodeWithSelector(IERC20.approve.selector, spender, amount));
            if (!success || (data.length != 0 && !abi.decode(data, (bool)))) revert SafeApproveFailed();
        }
    }

    function setTreasury(address _treasury) external onlyOwner {
        require(_treasury != address(0), "Invalid treasury");
        treasury = _treasury;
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
            require(success, "ETH sweep failed");
        }
    }

    receive() external payable {}
}
