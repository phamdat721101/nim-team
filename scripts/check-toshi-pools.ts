import { initBaseOperatorContext } from './lib/live-config.js';
import { parseAbi } from 'viem';

const FACTORY_ABI = parseAbi([
  'function getPool(address tokenA, address tokenB, bool stable) view returns (address)',
  'function getPool(address tokenA, address tokenB, uint24 fee) view returns (address)'
]);

const UNI_FACTORY = '0x33128a8fC17869897dcE68Ed026d694621f6FDfD';
const AERO_FACTORY = '0x420DD381b31aEf6683db6B902084cB0FFECe40Da';
const TOSHI = '0xAC1Bd2486aAf3B5C0fc3Fd868558b082a531B2B4';
const USDC = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913';

async function main() {
  const ctx = await initBaseOperatorContext();
  
  // Uni v3
  for (const fee of [100, 500, 3000, 10000]) {
    try {
      const p = await ctx.publicClient.readContract({
        address: UNI_FACTORY,
        abi: parseAbi(['function getPool(address, address, uint24) view returns (address)']),
        functionName: 'getPool',
        args: [TOSHI, USDC, fee]
      });
      console.log(`Uni V3 pool fee ${fee}: ${p}`);
    } catch (e: any) {
      console.log(`Uni V3 fee ${fee} error:`, e.message);
    }
  }

  // Aero
  for (const stable of [false, true]) {
    try {
      const p = await ctx.publicClient.readContract({
        address: AERO_FACTORY,
        abi: parseAbi(['function getPool(address, address, bool) view returns (address)']),
        functionName: 'getPool',
        args: [TOSHI, USDC, stable]
      });
      console.log(`Aero pool stable=${stable}: ${p}`);
    } catch (e: any) {
      console.log(`Aero pool stable=${stable} error:`, e.message);
    }
  }
}

main().catch(console.error);
