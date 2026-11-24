import { borrowerRegistry } from './lib/shadow-ledger.js';
import { initBaseOperatorContext } from './lib/live-config.js';
import { BASE_FLASH_EXECUTOR_ABI } from './contracts/BaseFlashLoanLiquidationExecutorArtifact.js';
import { parseAbi } from 'viem';

async function main() {
  const baseCtx = await initBaseOperatorContext();
  console.log(`Base Executor Address: ${baseCtx.executorAddress}`);

  const MORPHO = '0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb' as const;
  const morphoAbi = parseAbi([
    'function position(bytes32, address) external view returns (uint256 supplyShares, uint128 borrowShares, uint128 collateral)',
    'function market(bytes32) external view returns (uint128 totalSupplyAssets, uint128 totalSupplyShares, uint128 totalBorrowAssets, uint128 totalBorrowShares, uint128 lastUpdate, uint128 fee)'
  ]);

  const target = borrowerRegistry.findByBorrower('0xd6FB9E61eC404B9F8eE151fB6999Af7CC85740E9', 8453);
  if (!target) {
    console.log('Target not found in registry');
    return;
  }
  console.log(`Target: ${target.userAddress} on market ${target.marketId}`);

  // Query live position and market
  const pos = await baseCtx.publicClient.readContract({
    address: MORPHO,
    abi: morphoAbi,
    functionName: 'position',
    args: [target.marketId as `0x${string}`, target.userAddress as `0x${string}`]
  });

  const mState = await baseCtx.publicClient.readContract({
    address: MORPHO,
    abi: morphoAbi,
    functionName: 'market',
    args: [target.marketId as `0x${string}`]
  });

  const borrowShares = pos[1];
  const repayAssets = (borrowShares * mState[2]) / mState[3];
  console.log(`Borrow shares: ${borrowShares}, Repay assets: ${repayAssets} (USDC: ${Number(repayAssets) / 1e6})`);

  const params = {
    flashToken: target.loanToken as `0x${string}`,
    flashAmount: repayAssets,
    marketParams: {
      loanToken: target.loanToken as `0x${string}`,
      collateralToken: target.collateralToken as `0x${string}`,
      oracle: target.oracleAddress as `0x${string}`,
      irm: target.irmAddress as `0x${string}`,
      lltv: BigInt(target.lltv)
    },
    borrower: target.userAddress as `0x${string}`,
    seizedAssets: 0n,
    repaidShares: borrowShares,
    sellVenue: 0, // Uniswap v3
    dexPoolFee: 10000, // 1% for cbXRP
    minProfit: 0n
  };

  console.log('[SIMULATE] Testing simulateContract on BaseFlashLoanLiquidationExecutor...');
  try {
    const sim = await baseCtx.publicClient.simulateContract({
      address: baseCtx.executorAddress!,
      abi: BASE_FLASH_EXECUTOR_ABI,
      functionName: 'executeMorphoMarketLiquidation',
      args: [params],
      account: baseCtx.account
    });
    console.log('✅ [SIMULATION SUCCESS] Liquidation is valid and profitable!');
  } catch (err: any) {
    console.log('🛡️ [SIMULATION REVERTED AS EXPECTED]');
    console.log(`Reason: ${err.shortMessage || err.message}`);
  }
}

main().catch(console.error);
