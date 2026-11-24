import { initBaseOperatorContext } from './lib/live-config.js';
import { parseAbi } from 'viem';

const ERC20_ABI = parseAbi(['function balanceOf(address) view returns (uint256)']);
const USDC = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913';
const MORPHO = '0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb';

async function main() {
  const ctx = await initBaseOperatorContext();
  const bal = await ctx.publicClient.readContract({
    address: USDC,
    abi: ERC20_ABI,
    functionName: 'balanceOf',
    args: [MORPHO]
  });
  console.log('Morpho Blue USDC Balance on Base:', bal.toString(), `($${Number(bal)/1e6})`);
}

main().catch(console.error);
