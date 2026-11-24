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
    ) external returns (uint256 seized, uint256 repaid);
}

interface IAeroUniversalRouter {
    function execute(bytes calldata commands, bytes[] calldata inputs, uint256 deadline) external payable;
}

/**
 * @title BaseSvrAndBatchLiquidationExecutor
 * @notice Production Flashloan Liquidator for Base Mainnet (Chain ID 8453).
 *         Supports:
 *           1. Chainlink SVR private auction bids via block.coinbase transfers.
 *           2. Multi-borrower atomic batch liquidations (groups small loans in 1 tx).
 *           3. Morpho Blue 0%-fee flash loans for zero personal capital.
 *           4. Aero Universal Router (0xBE6D8f...) & Slipstream CLAMM swap execution.
 *           5. Zero-risk atomic revert guarantee: if net profit < minNetProfit, reverts atomically.
 */
contract BaseSvrAndBatchLiquidationExecutor {
    address public immutable owner;
    address public constant MORPHO_BLUE = 0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb;
    address public constant AERO_UNIVERSAL_ROUTER = 0xBE6D8f0d05cC4be24d5167a3eF062215bE6D18a5;

    address public treasury;

    struct BatchTarget {
        address borrower;
        uint256 repaidShares;
        uint256 seizedAssets;
    }

    struct BatchLiquidationParams {
        address flashToken;
        uint256 flashAmount;
        IMorphoMarket.MarketParams marketParams;
        BatchTarget[] targets;
        bytes swapCommands;
        bytes[] swapInputs;
        uint256 builderBidWei; // For SVR auction payment to block.coinbase
        uint256 minNetProfit;  // Strict profit floor
    }

    error Unauthorized();
    error OnlyMorphoCaller();
    error InsufficientNetProfit(uint256 actualProfit, uint256 minRequired);
    error SafeTransferFailed();
    error SafeApproveFailed();

    event BatchLiquidationExecuted(
        bytes32 indexed marketId,
        address indexed flashToken,
        uint256 targetCount,
        uint256 flashAmount,
        uint256 netProfit,
        uint256 builderBidWei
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
     * @notice Liquidate 1 to N borrowers in a single atomic flashloan transaction.
     *         Can be submitted via public mempool or as Tx 1 in an SVR private bundle.
     */
    function executeBatchLiquidation(BatchLiquidationParams calldata params) external payable onlyOwner {
        bytes memory payload = abi.encode(params);
        IMorpho(MORPHO_BLUE).flashLoan(params.flashToken, params.flashAmount, payload);
    }

    /**
     * @notice Callback from Morpho Blue flashloan.
     */
    function onMorphoFlashLoan(uint256 assets, bytes calldata data) external onlyMorpho {
        BatchLiquidationParams memory p = abi.decode(data, (BatchLiquidationParams));

        // 1. Approve Morpho Blue for debt repayment
        _safeApprove(p.flashToken, MORPHO_BLUE, assets);

        // 2. Liquidate each borrower in the batch sequentially
        for (uint256 i = 0; i < p.targets.length; i++) {
            IMorphoMarket(MORPHO_BLUE).liquidate(
                p.marketParams,
                p.targets[i].borrower,
                p.targets[i].seizedAssets,
                p.targets[i].repaidShares,
                bytes("")
            );
        }

        // 3. Swap aggregated seized collateral back to flashToken via Aero Universal Router
        uint256 seizedBalance = IERC20(p.marketParams.collateralToken).balanceOf(address(this));
        if (p.marketParams.collateralToken != p.flashToken && seizedBalance > 0) {
            _safeApprove(p.marketParams.collateralToken, AERO_UNIVERSAL_ROUTER, seizedBalance);
            if (p.swapCommands.length > 0) {
                IAeroUniversalRouter(AERO_UNIVERSAL_ROUTER).execute(
                    p.swapCommands,
                    p.swapInputs,
                    block.timestamp
                );
            }
        }

        // 4. Verify ending balance covers flashloan principal + minimum required net profit
        uint256 endingBalance = IERC20(p.flashToken).balanceOf(address(this));
        if (endingBalance < assets + p.minNetProfit) {
            revert InsufficientNetProfit(
                endingBalance > assets ? endingBalance - assets : 0,
                p.minNetProfit
            );
        }

        // 5. Repay Morpho Blue flashloan (0% fee)
        _safeApprove(p.flashToken, MORPHO_BLUE, assets);

        // 6. If participating in an SVR auction, pay builder bid to block.coinbase
        if (p.builderBidWei > 0) {
            require(address(this).balance >= p.builderBidWei, "Insufficient ETH for builder bid");
            (bool success, ) = block.coinbase.call{value: p.builderBidWei}("");
            require(success, "Coinbase payment failed");
        }

        // 7. Sweep net profit to treasury
        uint256 netProfit = endingBalance - assets;
        if (netProfit > 0) {
            _safeTransfer(p.flashToken, treasury, netProfit);
        }

        emit BatchLiquidationExecuted(
            keccak256(abi.encode(p.marketParams)),
            p.flashToken,
            p.targets.length,
            assets,
            netProfit,
            p.builderBidWei
        );
    }

    function _safeTransfer(address token, address to, uint256 amount) internal {
        (bool success, bytes memory ret) = token.call(
            abi.encodeWithSelector(IERC20.transfer.selector, to, amount)
        );
        if (!success || (ret.length > 0 && !abi.decode(ret, (bool)))) revert SafeTransferFailed();
    }

    function _safeApprove(address token, address spender, uint256 amount) internal {
        (bool success, bytes memory ret) = token.call(
            abi.encodeWithSelector(IERC20.approve.selector, spender, amount)
        );
        if (!success || (ret.length > 0 && !abi.decode(ret, (bool)))) revert SafeApproveFailed();
    }

    function updateTreasury(address _treasury) external onlyOwner {
        require(_treasury != address(0), "Invalid treasury");
        treasury = _treasury;
    }

    receive() external payable {}
}
