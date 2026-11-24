import { initBaseOperatorContext } from './lib/live-config.js';
import { EIP7702_BATCH_EXECUTOR_ABI } from './contracts/EIP7702BatchFlashExecutorArtifact.js';

async function main() {
  const ctx = await initBaseOperatorContext();
  const contractAddr = '0x17dc4f7356be7460f0fa7e960a1cb15db5e8231f';
  
  const results: any = {};
  for (const fn of ['MORPHO_BLUE', 'AERO_UNIVERSAL_ROUTER', 'TYPE_HASH', 'SESSION_POLICY_TYPEHASH']) {
    try {
      const val = await ctx.publicClient.readContract({
        address: contractAddr,
        abi: EIP7702_BATCH_EXECUTOR_ABI,
        functionName: fn as any
      });
      results[fn] = val;
    } catch (e: any) {
      results[fn] = 'Reverted: ' + (e.shortMessage || e.message);
    }
  }
  console.log('Results on 0x17dc:', results);
}

main().catch(console.error);
