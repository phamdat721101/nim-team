import { initBaseOperatorContext } from './lib/live-config.js';
import { BASE_BATCH_EXECUTOR_ABI } from './fast-multicall-evm-sentinel.js';
import fs from 'fs';

async function main() {
  const ctx = await initBaseOperatorContext();
  const reg = JSON.parse(fs.readFileSync('./logs/borrower-registry.json', 'utf8'));
  const b = reg.find((x: any) => x.userAddress.toLowerCase() === '0xc83c7ef1deba2abc11360371a9293d4307dd2cf0');
  
  console.log('Testing TOSHI borrower:', b.userAddress);
  console.log('Executor Address:', ctx.executorAddress);

  const batchParams = {
    flashToken: b.loanToken as `0x${string}`,
    flashAmount: 199361271n, // ~$199.36 USDC
    marketParams: {
      loanToken: b.loanToken as `0x${string}`,
      collateralToken: b.collateralToken as `0x${string}`,
      oracle: b.oracleAddress as `0x${string}`,
      irm: b.irmAddress as `0x${string}`,
      lltv: BigInt(b.lltv)
    },
    targets: [{
      borrower: b.userAddress as `0x${string}`,
      repaidShares: 190000000000000n, // partial or full
      seizedAssets: 0n
    }],
    swapCommands: '0x' as `0x${string}`,
    swapInputs: [] as `0x${string}`[],
    builderBidWei: 0n,
    minNetProfit: 0n
  };

  try {
    const res = await ctx.publicClient.simulateContract({
      address: ctx.executorAddress,
      abi: BASE_BATCH_EXECUTOR_ABI,
      functionName: 'executeBatchLiquidation',
      args: [batchParams],
      account: ctx.account
    });
    console.log('SIMULATION SUCCESS:', res);
  } catch (err: any) {
    console.log('SIMULATION REVERT REASON:', err?.shortMessage || err?.message);
    if (err?.cause) console.log('Revert Cause:', err.cause);
  }
}

main().catch(console.error);
