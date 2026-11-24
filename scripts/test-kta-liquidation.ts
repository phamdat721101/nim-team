import { parseAbi } from 'viem';
import { initBaseOperatorContext } from './lib/live-config.js';

async function main() {
  const ctx = await initBaseOperatorContext();
  const poolAbi = parseAbi([
    'function getReserves() view returns (uint256 reserve0, uint256 reserve1, uint256 blockTimestampLast)',
    'function token0() view returns (address)',
    'function token1() view returns (address)'
  ]);
  const pool = '0xb7111ab69D5295A4496506C9fC34b6206d0989EB';
  const [res, t0, t1] = await Promise.all([
    ctx.publicClient.readContract({ address: pool, abi: poolAbi, functionName: 'getReserves' }),
    ctx.publicClient.readContract({ address: pool, abi: poolAbi, functionName: 'token0' }),
    ctx.publicClient.readContract({ address: pool, abi: poolAbi, functionName: 'token1' })
  ]);
  console.log('Token0:', t0, 'Reserve0:', res[0].toString());
  console.log('Token1:', t1, 'Reserve1:', res[1].toString());

  // Also check Stable pool 0x8358462C5805592c35E4143BC769B3383B5e768f
  const poolStable = '0x8358462C5805592c35E4143BC769B3383B5e768f';
  const [resS, t0S, t1S] = await Promise.all([
    ctx.publicClient.readContract({ address: poolStable, abi: poolAbi, functionName: 'getReserves' }),
    ctx.publicClient.readContract({ address: poolStable, abi: poolAbi, functionName: 'token0' }),
    ctx.publicClient.readContract({ address: poolStable, abi: poolAbi, functionName: 'token1' })
  ]);
  console.log('\nStable Pool:');
  console.log('Token0:', t0S, 'Reserve0:', resS[0].toString());
  console.log('Token1:', t1S, 'Reserve1:', resS[1].toString());
}

main().catch(console.error);
