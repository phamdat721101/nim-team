// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

interface IERC20 {
    function balanceOf(address account) external view returns (uint256);
    function transfer(address to, uint256 amount) external returns (bool);
    function approve(address spender, uint256 amount) external returns (bool);
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
}

interface IWETH is IERC20 {
    function deposit() external payable;
    function withdraw(uint256 amount) external;
}

interface IMorphoBlue {
    function flashLoan(address token, uint256 assets, bytes calldata data) external;
}

struct SignedOrder {
    bytes order;
    bytes sig;
}

struct OrderInfo {
    address reactor;
    address swapper;
    uint256 nonce;
    uint256 deadline;
    address additionalValidationContract;
    bytes additionalValidationData;
}

struct InputToken {
    address token;
    uint256 amount;
    uint256 maxAmount;
}

struct OutputToken {
    address token;
    uint256 amount;
    address recipient;
}

struct ResolvedOrder {
    OrderInfo info;
    InputToken input;
    OutputToken[] outputs;
    bytes sig;
    bytes32 hash;
}

interface IUniswapXReactor {
    function execute(SignedOrder calldata order) external;
    function executeBatch(SignedOrder[] calldata orders) external;
    function executeWithCallback(SignedOrder calldata order, bytes calldata callbackData) external;
    function executeBatchWithCallback(SignedOrder[] calldata orders, bytes calldata callbackData) external;
}

/**
 * @title UniswapXFlashFiller
 * @notice Zero-capital atomic UniswapX intent filler supporting BOTH:
 *         1. Native Reactor Flash-Callback (`executeWithCallback` / `reactorCallback` selector 0x585da628):
 *            Reactor transfers swapper's inputToken to this contract FIRST, invokes `reactorCallback`,
 *            this contract swaps inputToken -> outputToken (single-hop, multi-hop, or Aerodrome) and
 *            approves the reactor (or unwraps WETH to native ETH), and reactor pulls outputToken.
 *            Works for 100% of tokens (including long-tail tokens with 0 Morpho Blue liquidity) and saves ~80k gas.
 *         2. Morpho Blue 0-bps Flashloan Backstop (`executeOrderWithFlashloan`).
 */
contract UniswapXFlashFiller {
    address public immutable owner;
    IMorphoBlue public immutable morpho;
    address public immutable weth;

    address private activeReactor;

    error Unauthorized();
    error OnlyMorphoCaller();
    error OnlyActiveReactor();
    error InsufficientProfit(uint256 actual, uint256 required);
    error SwapFailed();
    error EthTransferFailed();

    modifier onlyOwner() {
        if (msg.sender != owner) revert Unauthorized();
        _;
    }

    modifier onlyMorpho() {
        if (msg.sender != address(morpho)) revert OnlyMorphoCaller();
        _;
    }

    struct NativeCallbackFillParams {
        SignedOrder order;
        address reactor;
        address inputToken;
        address outputToken; // address(0) if native ETH output
        uint256 approveAmount;
        address swapRouter;
        bytes swapData;
        address profitToken; // address(0) for native ETH, else ERC20
        uint256 minProfit;
    }

    struct FlashFillParams {
        SignedOrder order;
        address reactor;
        address flashToken;
        uint256 flashAmount;
        address inputToken;
        address swapRouter;
        bytes swapData;
        address profitToken;
        uint256 minProfit;
    }

    constructor(address _morpho, address _weth) {
        owner = msg.sender;
        morpho = IMorphoBlue(_morpho);
        weth = _weth;
    }

    receive() external payable {}

    /**
     * @notice Primary Zero-Capital Execution Path: Native UniswapX Reactor Flash-Callback (`executeWithCallback`).
     *         Requires 0 external flashloan liquidity — funded directly by swapper's inputToken!
     */
    function executeOrderNativeCallback(NativeCallbackFillParams calldata params) external onlyOwner returns (uint256 profit) {
        uint256 balBefore = _getBalance(params.profitToken);

        activeReactor = params.reactor;
        bytes memory cbData = abi.encode(
            params.inputToken,
            params.outputToken,
            params.approveAmount,
            params.swapRouter,
            params.swapData
        );

        IUniswapXReactor(params.reactor).executeWithCallback(params.order, cbData);
        activeReactor = address(0);

        uint256 balAfter = _getBalance(params.profitToken);
        if (balAfter <= balBefore || balAfter - balBefore < params.minProfit) {
            uint256 actualProfit = balAfter > balBefore ? balAfter - balBefore : 0;
            revert InsufficientProfit(actualProfit, params.minProfit);
        }

        profit = balAfter - balBefore;
        if (profit > 0) {
            _transferOut(params.profitToken, owner, profit);
        }
    }

    /**
     * @notice UniswapX Reactor Callback (selector 0x585da628).
     *         Invoked by the reactor AFTER transferring the swapper's inputToken to this contract
     *         and BEFORE pulling the required outputToken.
     */
    function reactorCallback(
        ResolvedOrder[] calldata resolvedOrders,
        bytes calldata callbackData
    ) external {
        if (msg.sender != activeReactor) revert OnlyActiveReactor();

        (
            address inputToken,
            address outputToken,
            uint256 approveAmount,
            address swapRouter,
            bytes memory swapData
        ) = abi.decode(callbackData, (address, address, uint256, address, bytes));

        // 1. If swapper provided native ETH (rare, usually Permit2 ERC20), wrap to WETH for DEX router
        if (address(this).balance > 0 && inputToken == weth) {
            IWETH(weth).deposit{value: address(this).balance}();
        }

        // 2. Execute DEX swap (Single-hop, 2-hop WETH/USDC hub, or Aerodrome) using swapper's inputToken
        if (swapRouter != address(0) && swapData.length > 0) {
            uint256 inputBal = IERC20(inputToken).balanceOf(address(this));
            if (inputBal > 0) {
                _safeApprove(inputToken, swapRouter, inputBal);
                (bool success, ) = swapRouter.call(swapData);
                if (!success) revert SwapFailed();
            }
        }

        // 3. Compute exact required output across all resolvedOrders outputs
        uint256 requiredOut = approveAmount;
        uint256 nativeRequired = 0;
        if (resolvedOrders.length > 0) {
            uint256 sumErc20 = 0;
            for (uint256 i = 0; i < resolvedOrders.length; i++) {
                OutputToken[] calldata outs = resolvedOrders[i].outputs;
                for (uint256 j = 0; j < outs.length; j++) {
                    if (outs[j].token == address(0)) {
                        nativeRequired += outs[j].amount;
                    } else if (outs[j].token == outputToken) {
                        sumErc20 += outs[j].amount;
                    } else {
                        // Secondary fee token approval if different from primary outputToken
                        uint256 secBal = IERC20(outs[j].token).balanceOf(address(this));
                        if (secBal >= outs[j].amount) {
                            _safeApprove(outs[j].token, msg.sender, outs[j].amount);
                        }
                    }
                }
            }
            if (sumErc20 > requiredOut) {
                requiredOut = sumErc20;
            }
        }

        // 4. If output is native ETH, unwrap WETH so reactor can pull or receive native ETH
        if (outputToken == address(0) || nativeRequired > 0) {
            uint256 unwrapAmt = nativeRequired > 0 ? nativeRequired : requiredOut;
            uint256 wethBal = IERC20(weth).balanceOf(address(this));
            if (wethBal >= unwrapAmt && unwrapAmt > 0) {
                IWETH(weth).withdraw(unwrapAmt);
            }
        }

        // 5. Approve reactor to pull the ERC20 outputToken
        if (outputToken != address(0)) {
            uint256 outBal = IERC20(outputToken).balanceOf(address(this));
            uint256 toApprove = outBal > requiredOut ? outBal : requiredOut;
            if (toApprove > 0) {
                _safeApprove(outputToken, msg.sender, toApprove);
            }
        }
    }

    /**
     * @notice Fallback Zero-Capital Path: Execute a UniswapX intent order backed by an atomic Morpho Blue flashloan.
     */
    function executeOrderWithFlashloan(FlashFillParams calldata params) external onlyOwner returns (uint256 profit) {
        uint256 balBefore = IERC20(params.profitToken).balanceOf(address(this));

        bytes memory payload = abi.encode(params);
        morpho.flashLoan(params.flashToken, params.flashAmount, payload);

        uint256 balAfter = IERC20(params.profitToken).balanceOf(address(this));
        if (balAfter <= balBefore || balAfter - balBefore < params.minProfit) {
            uint256 actualProfit = balAfter > balBefore ? balAfter - balBefore : 0;
            revert InsufficientProfit(actualProfit, params.minProfit);
        }

        profit = balAfter - balBefore;
        if (profit > 0) {
            _safeTransfer(params.profitToken, owner, profit);
        }
    }

    /**
     * @notice Morpho Blue 0-bps flashloan callback.
     */
    function onMorphoFlashLoan(uint256 assets, bytes calldata data) external onlyMorpho {
        FlashFillParams memory params = abi.decode(data, (FlashFillParams));

        _safeApprove(params.flashToken, params.reactor, params.flashAmount);
        IUniswapXReactor(params.reactor).execute(params.order);

        if (params.swapRouter != address(0) && params.swapData.length > 0) {
            uint256 inputBal = IERC20(params.inputToken).balanceOf(address(this));
            if (inputBal > 0) {
                _safeApprove(params.inputToken, params.swapRouter, inputBal);
                (bool success, ) = params.swapRouter.call(params.swapData);
                if (!success) revert SwapFailed();
            }
        }

        _safeApprove(params.flashToken, address(morpho), assets);
    }

    function _getBalance(address token) internal view returns (uint256) {
        if (token == address(0)) return address(this).balance;
        return IERC20(token).balanceOf(address(this));
    }

    function _transferOut(address token, address to, uint256 amount) internal {
        if (token == address(0)) {
            (bool ok, ) = to.call{value: amount}("");
            if (!ok) revert EthTransferFailed();
        } else {
            _safeTransfer(token, to, amount);
        }
    }

    function _safeApprove(address token, address spender, uint256 amount) internal {
        (bool success, bytes memory ret) = token.call(abi.encodeWithSelector(IERC20.approve.selector, spender, amount));
        if (!success || (ret.length != 0 && !abi.decode(ret, (bool)))) {
            token.call(abi.encodeWithSelector(IERC20.approve.selector, spender, 0));
            (bool success2, bytes memory ret2) = token.call(abi.encodeWithSelector(IERC20.approve.selector, spender, amount));
            if (!success2) revert SwapFailed();
        }
    }

    function _safeTransfer(address token, address to, uint256 amount) internal {
        (bool success, bytes memory ret) = token.call(abi.encodeWithSelector(IERC20.transfer.selector, to, amount));
        if (!success || (ret.length != 0 && !abi.decode(ret, (bool)))) revert SwapFailed();
    }

    /**
     * @notice Rescue or sweep any tokens or ETH accidentally sent to this contract.
     */
    function sweep(address token) external onlyOwner {
        uint256 bal = _getBalance(token);
        if (bal > 0) {
            _transferOut(token, owner, bal);
        }
    }
}
