import { initBaseOperatorContext } from './lib/live-config.js';
import { parseAbi } from 'viem';

async function main() {
  const ctx = await initBaseOperatorContext();
  const oracle = '0x77f59C5C09e7ABEF6991B456170930324FE36222';
  const abi = parseAbi(['function price() view returns (uint256)']);
  const p = await ctx.publicClient.readContract({ address: oracle, abi, functionName: 'price' });
  console.log('Oracle price wei:', p.toString());
  console.log('Price scaled:', Number(p) / 1e36);
}

main().catch(console.error);
