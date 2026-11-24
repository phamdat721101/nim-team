import { initBaseOperatorContext } from './lib/live-config.js';
import { parseAbi } from 'viem';

const BATCH_EXECUTOR_ABI = parseAbi([
  'function executeBatchLiquidation((address flashToken, uint256 flashAmount, (address loanToken, address collateralToken, address oracle, address irm, uint256 lltv) marketParams, (address borrower, uint256 repaidShares, uint256 seizedAssets)[] targets, bytes swapCommands, bytes[] swapInputs, uint256 builderBidWei, uint256 minNetProfit) params) external payable'
]);

const MORPHO_BLUE_BASE = '0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb';
const MORPHO_READ_ABI = parseAbi([
  'function position(bytes32 id, address user) view returns (uint256 supplyShares, uint128 borrowShares, uint128 collateral)',
  'function market(bytes32 id) view returns (uint128 totalSupplyAssets, uint128 totalSupplyShares, uint128 totalBorrowAssets, uint128 totalBorrowShares, uint128 lastUpdate, uint128 fee)'
]);

async function main() {
  const ctx = await initBaseOperatorContext();
  const fs = await import('fs');
  const reg = JSON.parse(fs.readFileSync('./logs/borrower-registry.json', 'utf8'));

  // Test target: TOSHI/USDC (Borrower 0xC83C7EF1DEba2aBC11360371A9293d4307dD2cF0)
  const target = reg.find((b: any) => b.userAddress.toLowerCase() === '0xc83c7ef1deba2abc11360371a9293d4307dd2cf0');
  if (!target) return console.log('Target not found');

  const [pos, mState] = await Promise.all([
    ctx.publicClient.readContract({
      address: MORPHO_BLUE_BASE,
      abi: MORPHO_READ_ABI,
      functionName: 'position',
      args: [target.marketId as `0x${string}`, target.userAddress as `0x${string}`]
    }),
    ctx.publicClient.readContract({
      address: MORPHO_BLUE_BASE,
      abi: MORPHO_READ_ABI,
      functionName: 'market',
      args: [target.marketId as `0x${string}`]
    })
  ]);

  const borrowShares = pos[1];
  const debtAssets = (borrowShares * mState[2]) / mState[3];

  console.log('Testing executeBatchLiquidation with target:', {
    borrower: target.userAddress,
    debtAssets: debtAssets.toString(),
    borrowShares: borrowShares.toString()
  });

  const batchParams = {
    flashToken: target.loanToken as `0x${string}`,
    flashAmount: debtAssets,
    marketParams: {
      loanToken: target.loanToken as `0x${string}`,
      collateralToken: target.collateralToken as `0x${string}`,
      oracle: target.oracleAddress as `0x${string}`,
      irm: target.irmAddress as `0x${string}`,
      lltv: BigInt(target.lltv)
    },
    targets: [{
      borrower: target.userAddress as `0x${string}`,
      repaidShares: borrowShares,
      seizedAssets: 0n
    }],
    swapCommands: '0x' as `0x${string}`,
    swapInputs: [] as `0x${string}`[],
    builderBidWei: 0n,
    minNetProfit: 0n
  };

  try {
    const sim = await ctx.publicClient.simulateContract({
      address: ctx.executorAddress!,
      abi: BATCH_EXECUTOR_ABI,
      functionName: 'executeBatchLiquidation',
      args: [batchParams],
      account: ctx.account
    });
    console.log('BATCH SIMULATION SUCCESS:', sim);
  } catch (err: any) {
    console.log('BATCH SIMULATION REVERT:', err.message);
  }
}

main().catch(console.error);
