import { initBaseOperatorContext } from './lib/live-config.js';
import { BASE_FLASH_EXECUTOR_ABI } from './contracts/BaseFlashLoanLiquidationExecutorArtifact.js';
import fs from 'fs';

async function main() {
  const ctx = await initBaseOperatorContext();
  const realExecutor = '0x68c850bb0d8dc5be5584aca725dfaca00d7f384a' as const;
  
  const reg = JSON.parse(fs.readFileSync('./logs/borrower-registry.json', 'utf8'));
  const b = reg.find((x: any) => x.userAddress.toLowerCase() === '0xc83c7ef1deba2abc11360371a9293d4307dd2cf0');
  
  console.log('Testing TOSHI liquidation on Real Executor:', realExecutor);
  console.log('Operator Account:', ctx.account.address);

  // Check venues: 0 = Uniswap V3, 1 = Aerodrome
  // For Uniswap V3, pool fee for TOSHI/USDC is 100 (0.01%) or 3000 (0.3%)
  // Earlier we found fee tier 100 has 5.0e30 liquidity!
  const exactShares = 147689541080226n;
  for (const sellVenue of [0, 1]) {
    for (const dexPoolFee of [100, 500, 3000, 10000]) {
      const params = {
        flashToken: b.loanToken as `0x${string}`, // USDC
        flashAmount: 300_000_000n, // $300 USDC (ample buffer over $199.36 debt)
        marketParams: {
          loanToken: b.loanToken as `0x${string}`,
          collateralToken: b.collateralToken as `0x${string}`,
          oracle: b.oracleAddress as `0x${string}`,
          irm: b.irmAddress as `0x${string}`,
          lltv: BigInt(b.lltv)
        },
        borrower: b.userAddress as `0x${string}`,
        seizedAssets: 0n,
        repaidShares: exactShares, // exact borrow shares
        sellVenue, // 0 = Uniswap V3, 1 = Aerodrome
        dexPoolFee,
        minProfit: 0n
      };

      try {
        const res = await ctx.publicClient.simulateContract({
          address: realExecutor,
          abi: BASE_FLASH_EXECUTOR_ABI,
          functionName: 'executeMorphoMarketLiquidation',
          args: [params],
          account: ctx.account
        });
        console.log(`✅ SUCCESS with Venue ${sellVenue === 0 ? 'Uniswap V3' : 'Aerodrome'} Fee ${dexPoolFee}:`, res);
        return;
      } catch (err: any) {
        console.log(`❌ Venue ${sellVenue === 0 ? 'UniV3' : 'Aero'} Fee ${dexPoolFee}: ${err.shortMessage || err.message}`);
        if (err.data) console.log('   Data:', err.data);
        if (err.cause?.data) console.log('   Cause Data:', err.cause.data);
      }
    }
  }
}

main().catch(console.error);
