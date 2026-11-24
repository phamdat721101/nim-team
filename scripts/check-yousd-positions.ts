import { initBaseOperatorContext } from './lib/live-config.js';
import { MORPHO_BLUE_BASE, MORPHO_READ_ABI, ORACLE_READ_ABI } from './fast-multicall-evm-sentinel.js';
import fs from 'fs';

async function main() {
  const ctx = await initBaseOperatorContext();
  const reg = JSON.parse(fs.readFileSync('./logs/borrower-registry.json', 'utf8'));
  const yousdLoans = reg.filter((b: any) => b.collateralSymbol === 'yoUSD' || b.loanSymbol === 'yoUSD');
  
  console.log(`Found ${yousdLoans.length} yoUSD loans.`);
  for (const target of yousdLoans) {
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
        abi: ORACLE_READ_ABI,
        functionName: 'price'
      })
    ]);

    const borrowShares = pos[1];
    const collateral = pos[2];
    if (borrowShares === 0n) continue;

    const debtAssets = (borrowShares * mState[2] + mState[3] - 1n) / mState[3];
    const lltv = BigInt(target.lltv);
    const maxBorrow = (collateral * oraclePrice) / (10n ** 36n);
    const liqThresh = (maxBorrow * lltv) / (10n ** 18n);
    const exactHf = Number(liqThresh * 1000000n / debtAssets) / 1000000;

    console.log({
      borrower: target.userAddress,
      collateral: collateral.toString(),
      debtAssets: `$${(Number(debtAssets)/1e6).toFixed(2)}`,
      exactHf,
      bufferBps: Math.round((exactHf - 1.0) * 10000)
    });
  }
}

main().catch(console.error);
