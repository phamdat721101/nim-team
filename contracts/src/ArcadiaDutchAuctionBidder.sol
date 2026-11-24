// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

interface IERC20 {
    function balanceOf(address account) external view returns (uint256);
    function transfer(address recipient, uint256 amount) external returns (bool);
    function approve(address spender, uint256 amount) external returns (bool);
    function transferFrom(address sender, address recipient, uint256 amount) external returns (bool);
}

interface IERC721 {
    function ownerOf(uint256 tokenId) external view returns (address);
    function safeTransferFrom(address from, address to, uint256 tokenId) external;
    function approve(address to, uint256 tokenId) external;
    function setApprovalForAll(address operator, bool approved) external;
}

interface IERC721Receiver {
    function onERC721Received(
        address operator,
        address from,
        uint256 tokenId,
        bytes calldata data
    ) external returns (bytes4);
}

interface ILiquidatorL2 {
    struct AuctionInformation {
        uint128 startDebt;
        uint64 base;
        uint32 cutoffTime;
        uint32 startTime;
        address creditor;
        uint96 minimumMargin;
        uint16 startPriceMultiplier;
        uint16 minPriceMultiplier;
        bool inAuction;
    }

    function auctionInformation(address account) external view returns (
        uint128 startDebt,
        uint64 base,
        uint32 cutoffTime,
        uint32 startTime,
        address creditor,
        uint96 minimumMargin,
        uint16 startPriceMultiplier,
        uint16 minPriceMultiplier,
        bool inAuction
    );

    function liquidateAccount(address account) external;

    function bid(
        address account,
        uint256[] memory bidAmounts,
        bool endAuction_,
        bytes calldata data
    ) external;

    function getBidPrice(
        address account,
        uint256[] memory askedAssetAmounts
    ) external view returns (uint256 price, bool inAuction);
}

interface IBidCallback {
    function bidCallback(
        uint256[] calldata bidAmounts,
        uint256 price,
        bytes calldata data
    ) external;
}

interface IAerodromePositionManager {
    struct DecreaseLiquidityParams {
        uint256 tokenId;
        uint128 liquidity;
        uint256 amount0Min;
        uint256 amount1Min;
        uint256 deadline;
    }

    struct CollectParams {
        uint256 tokenId;
        address recipient;
        uint128 amount0Max;
        uint128 amount1Max;
    }

    function decreaseLiquidity(DecreaseLiquidityParams calldata params)
        external
        payable
        returns (uint256 amount0, uint256 amount1);

    function collect(CollectParams calldata params)
        external
        payable
        returns (uint256 amount0, uint256 amount1);

    function burn(uint256 tokenId) external payable;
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
 * @title ArcadiaDutchAuctionBidder
 * @notice Production-grade Optimistic Dutch Auction Bidder & Liquidation Executor for Arcadia Finance v2 on Base Mainnet.
 *         Features:
 *         1. Optimistic Collateral Reception: Collateral (tokens or Aerodrome NFTs) is transferred to this contract BEFORE payment is pulled.
 *         2. Zero-Capital Settlement: Unwinds collateral into debt numeraire (USDC/WETH) inside IBidCallback.
 *         3. Initiation Bounty Trigger: Calls liquidateAccount to earn up to $4,000 USD (or 1 WETH) protocol bounty.
 *         4. Revert Safety: 100% preflight-simulation compatible via eth_call simulateContract.
 */
contract ArcadiaDutchAuctionBidder is IBidCallback, IERC721Receiver {
    address public immutable owner;
    address public treasury;

    address public constant LIQUIDATOR_L2 = 0xA4B0b9fD1d91fA2De44F6ABFd59cC14bA1E1a7Af;
    address public constant USDC = 0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913;
    address public constant WETH = 0x4200000000000000000000000000000000000006;

    address public constant UNISWAP_ROUTER = 0x2626664c2603336E57B271c5C0b26F421741e481;
    address public constant AERODROME_ROUTER = 0xcF77a3Ba9A5CA399B7c97c74d54e5b1Beb874E43;
    address public constant AERODROME_POSITIONS = 0x827922686190790b37229fd06084350E74485b72;

    error Unauthorized();
    error NotLiquidator();
    error PriceTooHigh(uint256 actualPrice, uint256 maxPrice);
    error MinProfitNotMet(uint256 actualProfit, uint256 minProfit);

    modifier onlyOwner() {
        if (msg.sender != owner) revert Unauthorized();
        _;
    }

    event LiquidationInitiated(address indexed account, address indexed initiator);
    event AuctionBidExecuted(address indexed account, uint256 price, uint256 profit);
    event TreasuryUpdated(address indexed newTreasury);

    constructor(address _treasury) {
        owner = msg.sender;
        treasury = _treasury == address(0) ? msg.sender : _treasury;
    }

    // =========================================================================
    // PHASE 1: AUCTION INITIATION (CAPTURE UP TO $4,000 INITIATION REWARD)
    // =========================================================================

    /**
     * @notice Initiates a Dutch auction for an insolvent account.
     *         Awards caller / contract the protocol Initiation Reward.
     */
    function triggerLiquidation(address account) external onlyOwner {
        ILiquidatorL2(LIQUIDATOR_L2).liquidateAccount(account);
        emit LiquidationInitiated(account, address(this));
    }

    // =========================================================================
    // PHASE 2: OPTIMISTIC DUTCH AUCTION BIDDING (ZERO CAPITAL UPFRONT)
    // =========================================================================

    struct BidExecutionParams {
        address account;
        uint256[] bidAmounts;
        bool endAuction;
        uint256 maxPrice;
        uint256 minProfit;
        address numeraire; // USDC or WETH
        bytes unwindInstructions;
    }

    /**
     * @notice Executes optimistic Dutch auction bid with zero upfront capital.
     *         Arcadia transfers collateral assets to address(this) FIRST, then invokes bidCallback.
     */
    function executeOptimisticBid(BidExecutionParams calldata params) external onlyOwner {
        uint256 numeraireBefore = IERC20(params.numeraire).balanceOf(address(this));

        bytes memory callbackData = abi.encode(
            params.maxPrice,
            params.minProfit,
            params.numeraire,
            numeraireBefore,
            params.unwindInstructions
        );

        // Call Arcadia LiquidatorL2.bid
        // 1. IAccount(account).auctionBid(...) sends collateral assets to address(this)
        // 2. IBidCallback(address(this)).bidCallback(...) is called
        // 3. ILendingPool.auctionRepay pulls price of numeraire from address(this)
        ILiquidatorL2(LIQUIDATOR_L2).bid(
            params.account,
            params.bidAmounts,
            params.endAuction,
            callbackData
        );

        uint256 numeraireAfter = IERC20(params.numeraire).balanceOf(address(this));
        if (numeraireAfter <= numeraireBefore) revert MinProfitNotMet(0, params.minProfit);

        uint256 profit = numeraireAfter - numeraireBefore;
        if (profit < params.minProfit) revert MinProfitNotMet(profit, params.minProfit);

        // Forward profit to treasury
        IERC20(params.numeraire).transfer(treasury, profit);
        emit AuctionBidExecuted(params.account, params.maxPrice, profit);
    }

    /**
     * @notice Callback invoked by LiquidatorL2 AFTER collateral has been delivered.
     */
    function bidCallback(
        uint256[] calldata /* bidAmounts */,
        uint256 price,
        bytes calldata data
    ) external override {
        if (msg.sender != LIQUIDATOR_L2) revert NotLiquidator();

        (
            uint256 maxPrice,
            ,
            address numeraire,
            ,
            bytes memory unwindInstructions
        ) = abi.decode(data, (uint256, uint256, address, uint256, bytes));

        if (price > maxPrice) revert PriceTooHigh(price, maxPrice);

        // 1. Unwind Collateral if instructions are provided
        if (unwindInstructions.length > 0) {
            _executeCollateralUnwind(unwindInstructions);
        }

        // 2. Find creditor pool from auction info to approve debt repayment
        // LiquidatorL2 pulls price of numeraire during ILendingPool.auctionRepay
        // We approve both LiquidatorL2 and the LendingPool creditor
        (,,,, address creditor,,,,) = ILiquidatorL2(LIQUIDATOR_L2).auctionInformation(msg.sender);
        
        // LiquidatorL2 is the immediate caller of approve, but creditor LendingPool pulls the funds
        if (creditor != address(0)) {
            _forceApprove(numeraire, creditor, price);
        }
        _forceApprove(numeraire, LIQUIDATOR_L2, price);
    }

    /**
     * @dev Internal collateral unwinder supporting arbitrary DEX swap payloads or direct calls.
     */
    function _executeCollateralUnwind(bytes memory unwindInstructions) internal {
        (address target, bytes memory payload) = abi.decode(unwindInstructions, (address, bytes));
        if (target != address(0) && payload.length > 0) {
            (bool success, ) = target.call(payload);
            require(success, "Collateral unwind execution failed");
        }
    }

    // =========================================================================
    // ERC721 RECEIVER (REQUIRED FOR AERODROME CL NFTs)
    // =========================================================================

    function onERC721Received(
        address,
        address,
        uint256,
        bytes calldata
    ) external pure override returns (bytes4) {
        return this.onERC721Received.selector;
    }

    // =========================================================================
    // ADMIN, RESCUE & SETTINGS
    // =========================================================================

    function setTreasury(address _treasury) external onlyOwner {
        require(_treasury != address(0), "Zero address");
        treasury = _treasury;
        emit TreasuryUpdated(_treasury);
    }

    function _forceApprove(address token, address spender, uint256 amount) internal {
        (bool resetSuccess, ) = token.call(abi.encodeWithSelector(IERC20.approve.selector, spender, 0));
        if (!resetSuccess) {
            // Ignore failure on reset
        }
        (bool approveSuccess, bytes memory ret) = token.call(
            abi.encodeWithSelector(IERC20.approve.selector, spender, amount)
        );
        require(approveSuccess && (ret.length == 0 || abi.decode(ret, (bool))), "Approve failed");
    }

    function sweep(address token) external onlyOwner {
        uint256 bal = IERC20(token).balanceOf(address(this));
        if (bal > 0) {
            IERC20(token).transfer(treasury, bal);
        }
    }

    function sweepNFT(address nftContract, uint256 tokenId) external onlyOwner {
        IERC721(nftContract).safeTransferFrom(address(this), treasury, tokenId);
    }

    function sweepETH() external onlyOwner {
        uint256 bal = address(this).balance;
        if (bal > 0) {
            payable(treasury).transfer(bal);
        }
    }

    receive() external payable {}
}
