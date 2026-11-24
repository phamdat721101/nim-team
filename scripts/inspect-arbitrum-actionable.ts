import { initOperatorContext } from './lib/live-config.js';
import { MORPHO_BLUE_ARBITRUM, MORPHO_READ_ABI, ORACLE_READ_ABI, computeExactMorphoHealth } from './fast-multicall-evm-sentinel.js';
import * as fs from 'fs';

async function main() {
  const ctx = await initOperatorContext();
  const borrower = '0x649BbC82359D6d1408B17463B400D6044A5bC01a';
  const reg = JSON.parse(fs.readFileSync('logs/borrower-registry.json', 'utf8'));
  const b = reg.find((x: any) => x.userAddress.toLowerCase() === borrower.toLowerCase());
  console.log('Borrower in reg:', b.collateralSymbol, b.loanSymbol, b.lastUpdatedHf, b.lastDebtUsd);

  const [pos, mState, price] = await Promise.all([
    ctx.publicClient.readContract({ address: MORPHO_BLUE_ARBITRUM, abi: MORPHO_READ_ABI, functionName: 'position', args: [b.marketId as `0x${string}`, b.userAddress as `0x${string}`] }),
    ctx.publicClient.readContract({ address: MORPHO_BLUE_ARBITRUM, abi: MORPHO_READ_ABI, functionName: 'market', args: [b.marketId as `0x${string}`] }),
    ctx.publicClient.readContract({ address: b.oracleAddress as `0x${string}`, abi: ORACLE_READ_ABI, functionName: 'price' })
  ]);
  console.log('Position raw:', { supplyShares: pos[0].toString(), borrowShares: pos[1].toString(), collateral: pos[2].toString() });
  console.log('Market raw:', { totalSupplyAssets: mState[0].toString(), totalBorrowAssets: mState[2].toString(), totalBorrowShares: mState[3].toString() });
  console.log('Live Oracle Price:', price.toString());

  const exact = computeExactMorphoHealth(pos[2], pos[1], price, BigInt(b.lltv), mState[2], mState[3]);
  console.log('Exact Health Check:', {
    isLiquidatable: exact.isLiquidatable,
    maxBorrow: exact.maxBorrow.toString(),
    debtAssets: exact.debtAssets.toString(),
    exactHf: exact.exactHf
  });
}

main().catch(console.error);
