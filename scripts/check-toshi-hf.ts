import { initBaseOperatorContext } from './lib/live-config.js';
import { parseAbi } from 'viem';

const MORPHO_BLUE_BASE = '0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb';
const MORPHO_READ_ABI = parseAbi([
  'function position(bytes32 id, address user) view returns (uint256 supplyShares, uint128 borrowShares, uint128 collateral)',
  'function market(bytes32 id) view returns (uint128 totalSupplyAssets, uint128 totalSupplyShares, uint128 totalBorrowAssets, uint128 totalBorrowShares, uint128 lastUpdate, uint128 fee)'
]);
const ORACLE_ABI = parseAbi(['function price() view returns (uint256)']);

async function main() {
  const ctx = await initBaseOperatorContext();
  const fs = await import('fs');
  const reg = JSON.parse(fs.readFileSync('./logs/borrower-registry.json', 'utf8'));
  
  const target = reg.find((b: any) => b.userAddress.toLowerCase() === '0xc83c7ef1deba2abc11360371a9293d4307dd2cf0');
  if (!target) return console.log('Target not found');

  const [pos, mState, oraclePrice] = await Promise.all([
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
    }),
    ctx.publicClient.readContract({
      address: target.oracleAddress as `0x${string}`,
      abi: ORACLE_ABI,
      functionName: 'price'
    })
  ]);

  const borrowShares = pos[1];
  const collateral = pos[2];
  const debtAssets = (borrowShares * mState[2] + mState[3] - 1n) / mState[3];
  const lltv = BigInt(target.lltv);
  const maxBorrow = (collateral * oraclePrice) / (10n ** 36n);
  const liqThresh = (maxBorrow * lltv) / (10n ** 18n);
  const exactHf = Number(liqThresh * 1000000n / debtAssets) / 1000000;

  console.log({
    borrower: target.userAddress,
    pair: target.collateralSymbol + '/' + target.loanSymbol,
    supplyShares: pos[0].toString(),
    borrowShares: pos[1].toString(),
    collateral: collateral.toString(),
    debtAssets: debtAssets.toString() + ' ($' + (Number(debtAssets)/1e6).toFixed(2) + ')',
    oraclePrice: oraclePrice.toString(),
    maxBorrow: maxBorrow.toString(),
    liqThresh: liqThresh.toString(),
    exactHf,
    isLiquidatable: exactHf < 1.0
  });
}

main().catch(console.error);
