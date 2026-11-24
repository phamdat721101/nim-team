import { initBaseOperatorContext } from './lib/live-config.js';
import { BASE_FLASH_EXECUTOR_ABI } from './contracts/BaseFlashLoanLiquidationExecutorArtifact.js';
import { parseAbi, decodeErrorResult } from 'viem';

const MORPHO_BLUE_BASE = '0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb';
const MORPHO_READ_ABI = parseAbi([
  'function position(bytes32 id, address user) view returns (uint256 supplyShares, uint128 borrowShares, uint128 collateral)',
  'function market(bytes32 id) view returns (uint128 totalSupplyAssets, uint128 totalSupplyShares, uint128 totalBorrowAssets, uint128 totalBorrowShares, uint128 lastUpdate, uint128 fee)'
]);

async function main() {
  const ctx = await initBaseOperatorContext();
  const fs = await import('fs');
  const reg = JSON.parse(fs.readFileSync('./logs/borrower-registry.json', 'utf8'));
  
  // Test target: TOSHI/USDC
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
  const totalBorrowAssets = mState[2];
  const totalBorrowShares = mState[3];
  const debtAssets = totalBorrowShares > 0n ? (borrowShares * totalBorrowAssets) / totalBorrowShares : 0n;

  console.log('Live borrower:', {
    borrowShares: borrowShares.toString(),
    debtAssets: debtAssets.toString() + ' ($' + (Number(debtAssets)/1e6).toFixed(2) + ')'
  });

  const liquidationParams = {
    flashToken: target.loanToken as `0x${string}`,
    flashAmount: debtAssets,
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
    dexPoolFee: 100, // 0.01% tier with active liquidity!
    minProfit: 0n
  };

  try {
    const sim = await ctx.publicClient.simulateContract({
      address: ctx.executorAddress!,
      abi: BASE_FLASH_EXECUTOR_ABI,
      functionName: 'executeMorphoMarketLiquidation',
      args: [liquidationParams],
      account: ctx.account
    });
    console.log('SIMULATION SUCCESSFUL! Request:', sim.request);
  } catch (err: any) {
    console.log('SIMULATION REVERTED:', err.message);
    if (err.data) {
      try {
        const decoded = decodeErrorResult({
          abi: BASE_FLASH_EXECUTOR_ABI,
          data: err.data
        });
        console.log('Decoded Error:', decoded);
      } catch (d) {
        console.log('Raw data:', err.data);
      }
    }
  }
}

main().catch(console.error);
