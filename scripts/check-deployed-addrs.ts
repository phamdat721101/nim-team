import { initBaseOperatorContext } from './lib/live-config.js';
import { BASE_FLASH_EXECUTOR_ABI } from './contracts/BaseFlashLoanLiquidationExecutorArtifact.js';

async function main() {
  const ctx = await initBaseOperatorContext();
  const testAddrs = [
    '0x68c850bb0d8dc5be5584aca725dfaca00d7f384a',
    '0x17dc4f7356be7460f0fa7e960a1cb15db5e8231f',
    '0xb1aac2079c52fd31e038ec348505a0f55859d60f'
  ];
  for (const addr of testAddrs) {
    const code = await ctx.publicClient.getBytecode({ address: addr as any });
    console.log(`Address ${addr} bytecode length: ${code ? code.length : 0}`);
    if (code && code.length > 2) {
      try {
        const owner = await ctx.publicClient.readContract({
          address: addr as any,
          abi: BASE_FLASH_EXECUTOR_ABI,
          functionName: 'owner'
        });
        console.log(`  -> Owner: ${owner}`);
      } catch (e: any) {
        console.log(`  -> Owner call failed: ${e.shortMessage || e.message}`);
      }
    }
  }
}
main().catch(console.error);
