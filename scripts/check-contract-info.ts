import { initBaseOperatorContext } from './lib/live-config.js';
import { BASE_FLASH_EXECUTOR_ABI } from './contracts/BaseFlashLoanLiquidationExecutorArtifact.js';

async function main() {
  const ctx = await initBaseOperatorContext();
  const contractAddr = '0x17dc4f7356be7460f0fa7e960a1cb15db5e8231f';
  console.log('Contract Address:', contractAddr);
  
  const bytecode = await ctx.publicClient.getBytecode({ address: contractAddr });
  console.log('Bytecode length:', bytecode ? bytecode.length : 0);

  try {
    const owner = await ctx.publicClient.readContract({
      address: contractAddr,
      abi: BASE_FLASH_EXECUTOR_ABI,
      functionName: 'owner'
    });
    console.log('Owner successfully returned:', owner);
  } catch (err: any) {
    console.log('Error reading owner:', err.shortMessage || err.message);
  }

  try {
    const treasury = await ctx.publicClient.readContract({
      address: contractAddr,
      abi: BASE_FLASH_EXECUTOR_ABI,
      functionName: 'treasury'
    });
    console.log('Treasury successfully returned:', treasury);
  } catch (err: any) {
    console.log('Error reading treasury:', err.shortMessage || err.message);
  }
}

main().catch(console.error);
