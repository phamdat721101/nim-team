// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import "forge-std/Test.sol";
import "../src/MorphoVaultLiquidationExecutor.sol";

contract MorphoVaultLiquidationTest is Test {
    address constant MORPHO = 0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb;
    bytes32 constant YO_MARKET_ID = 0x1a3e69d0109bb1be42b80e11034bb6ee98fc466721f26845dc83b2aa8d979137;
    address constant YO_USD = 0x0000000f2eB9f69274678c76222B35eEc7588a65;
    address constant USDC = 0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913;
    address constant TARGET_BORROWER = 0x88f301A50D4dc21a98B6b6fb4dbcAbdd82797379; // $156.91 debt, HF 1.000185

    MorphoVaultLiquidationExecutor executor;
    MarketParams marketParams;

    function setUp() public {
        // Fork Base mainnet
        vm.createSelectFork("https://base-rpc.publicnode.com");

        executor = new MorphoVaultLiquidationExecutor(MORPHO);

        marketParams = MarketParams({
            loanToken: USDC,
            collateralToken: YO_USD,
            oracle: 0x77f59C5C09e7ABEF6991B456170930324FE36222,
            irm: 0x46415998764C29aB2a25CbeA6254146D50D22687,
            lltv: 915000000000000000
        });
    }

    function test_zero_capital_accrual_liquidation_success() public {
        // 1. Initial State: Executor and test contract have 0 USDC
        assertEq(IERC20(USDC).balanceOf(address(executor)), 0, "Executor starts with 0 USDC");
        assertEq(IERC20(USDC).balanceOf(address(this)), 0, "Caller starts with 0 USDC");

        // 2. Warp time by 10 hours so interest accrues and pushes borrower into insolvency (HF < 1.000)
        vm.warp(block.timestamp + 10 hours);

        // 3. Execute zero-capital liquidation seizing 50 yoUSD collateral
        uint256 seizedShares = 50 * 1e6; // 50 yoUSD
        uint256 profit = executor.liquidate(
            marketParams,
            TARGET_BORROWER,
            seizedShares,
            0, // repaidShares = 0
            0  // minProfit = 0
        );

        // 4. Assert profit > 0 and received by caller (address(this))
        uint256 finalUsdc = IERC20(USDC).balanceOf(address(this));
        console.log("Liquidation Net Profit (USDC):", finalUsdc);
        assertTrue(finalUsdc > 0, "Net profit must be positive");
        assertEq(profit, finalUsdc, "Returned profit matches actual balance received");

        // 5. Assert executor holds 0 lingering debt or tokens
        assertEq(IERC20(USDC).balanceOf(address(executor)), 0, "Executor holds 0 lingering USDC");
        assertEq(IERC20(YO_USD).balanceOf(address(executor)), 0, "Executor holds 0 lingering yoUSD");
    }
}
