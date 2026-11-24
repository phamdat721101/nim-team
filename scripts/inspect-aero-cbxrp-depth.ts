import { initBaseOperatorContext } from './lib/live-config.js';
import { parseAbi, formatUnits } from 'viem';

async function main() {
  const ctx = await initBaseOperatorContext();
  const aeroFactory = '0x5e7BB104d84c7CB9B682AaC2F3d509f5F406809A'; // Slipstream Factory
  const factoryAbi = parseAbi(['function getPool(address tokenA, address tokenB, int24 tickSpacing) view returns (address)']);
  
  const tokenA = '0xcb585250f852C6c6bf90434AB21A00f02833a4af'; // cbXRP
  const tokenB = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913'; // USDC
  
  const poolAbi = parseAbi([
    'function liquidity() view returns (uint128)',
    'function slot0() view returns (uint160 sqrtPriceX96, int24 tick, uint16 observationIndex, uint16 observationCardinality, uint16 observationCardinalityNext, bool unlocked)'
  ]);

  console.log('Auditing Aerodrome Slipstream Pools for cbXRP / USDC...');
  for (const tickSpacing of [100, 200, 2000]) {
    const pool = await ctx.publicClient.readContract({
      address: aeroFactory,
      abi: factoryAbi,
      functionName: 'getPool',
      args: [tokenA, tokenB, tickSpacing]
    });

    if (pool !== '0x0000000000000000000000000000000000000000') {
      const liq = await ctx.publicClient.readContract({
        address: pool,
        abi: poolAbi,
        functionName: 'liquidity'
      });
      const slot0 = await ctx.publicClient.readContract({
        address: pool,
        abi: poolAbi,
        functionName: 'slot0'
      });
      console.log(`  • Pool tickSpacing ${tickSpacing}: ${pool} | Liquidity: ${liq.toString()} | Tick: ${slot0[1]}`);
    } else {
      console.log(`  • Pool tickSpacing ${tickSpacing}: None`);
    }
  }

  // Also check classic V2 Aerodrome pool
  const v2Factory = '0x420DD381b31aEf6683db6B902084cB0FFECe40Da';
  const v2FactoryAbi = parseAbi(['function getPool(address tokenA, address tokenB, bool stable) view returns (address)']);
  const v2Pool = await ctx.publicClient.readContract({
    address: v2Factory,
    abi: v2FactoryAbi,
    functionName: 'getPool',
    args: [tokenA, tokenB, false] // volatile pool
  });
  console.log(`  • Aerodrome Classic V2 (volatile): ${v2Pool}`);

  if (v2Pool !== '0x0000000000000000000000000000000000000000') {
    const v2Abi = parseAbi([
      'function getReserves() view returns (uint112 reserve0, uint112 reserve1, uint32 blockTimestampLast)',
      'function token0() view returns (address)'
    ]);
    const res = await ctx.publicClient.readContract({ address: v2Pool, abi: v2Abi, functionName: 'getReserves' });
    const t0 = await ctx.publicClient.readContract({ address: v2Pool, abi: v2Abi, functionName: 'token0' });
    const isT0Xrp = t0.toLowerCase() === tokenA.toLowerCase();
    const xrpReserve = isT0Xrp ? Number(res[0])/1e6 : Number(res[1])/1e6;
    const usdcReserve = isT0Xrp ? Number(res[1])/1e6 : Number(res[0])/1e6;
    console.log(`    --> V2 Reserves: ${Math.round(xrpReserve).toLocaleString()} cbXRP | $${Math.round(usdcReserve).toLocaleString()} USDC`);
  }

  // Check Uniswap v3 pools on Base
  const uniFactory = '0x33128a8fC17869897dcE68Ed026d694621f6FDfD';
  const uniFactoryAbi = parseAbi(['function getPool(address tokenA, address tokenB, uint24 fee) view returns (address)']);
  for (const fee of [500, 3000, 10000]) {
    const uniPool = await ctx.publicClient.readContract({
      address: uniFactory,
      abi: uniFactoryAbi,
      functionName: 'getPool',
      args: [tokenA, tokenB, fee]
    });
    console.log(`  • Uniswap v3 (fee ${fee}): ${uniPool}`);
  }
}

main().catch(console.error);
