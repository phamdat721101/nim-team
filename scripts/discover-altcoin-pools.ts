import { createPublicClient, http, getAddress, parseAbi, formatUnits } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

const UNI_FACTORY = getAddress('0x1F98431c8aD98523631AE4a59f267346ea31F984');
const PANCAKE_FACTORY = getAddress('0x0BFbCF9fa4f9C56B0F40a671Ad40E0805A091865');
const CAMELOT_FACTORY = getAddress('0x1a3c9B1d2F0529D97f2afC5136Cc23e58f1FD35B');

const FACTORY_ABI = parseAbi([
  'function getPool(address, address, uint24) external view returns (address)'
]);

const CAMELOT_FACTORY_ABI = parseAbi([
  'function poolByPair(address, address) external view returns (address)'
]);

const POOL_ABI = parseAbi([
  'function liquidity() external view returns (uint128)',
  'function slot0() external view returns (uint160 sqrtPriceX96, int24 tick, uint16 observationIndex, uint16 observationCardinality, uint16 observationCardinalityNext, uint8 feeProtocol, bool unlocked)',
  'function token0() external view returns (address)',
  'function token1() external view returns (address)',
  'function fee() external view returns (uint24)'
]);

const CAMELOT_POOL_ABI = parseAbi([
  'function liquidity() external view returns (uint128)',
  'function globalState() external view returns (uint160 price, int24 tick, uint16 feeZto, uint16 feeOtz, uint16 timepointIndex, uint8 communityFeeToken0, uint8 communityFeeToken1, bool unlocked)',
  'function token0() external view returns (address)',
  'function token1() external view returns (address)'
]);

const ERC20_ABI = parseAbi([
  'function symbol() external view returns (string)',
  'function decimals() external view returns (uint8)',
  'function name() external view returns (string)'
]);

const BASE_TOKENS = {
  WETH: getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1'),
  USDC: getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831')
};

// Prominent Arbitrum Altcoins (Verified On-Chain)
const CANDIDATE_ALTCOINS = [
  { symbol: 'ARB', address: '0x912CE59144191C1204E64559FE8253a0e49E6548' },
  { symbol: 'PENDLE', address: '0x0c880f6761F1af8d9Aa9C466984b80DAb9a8c9e8' },
  { symbol: 'GMX', address: '0xfc5A1A6EB076a2C7aD06eD22C90d7E710E35ad0a' },
  { symbol: 'MAGIC', address: '0x539bdE0d7Dbd336b79148AA742883198BBF60342' },
  { symbol: 'RDNT', address: '0x3082CC23568eA640225c2467653dB90e9250AaA0' },
  { symbol: 'GRAIL', address: '0x3d9907F9a368ad0a51Be60f7Da3b97cf940982D8' },
  { symbol: 'GNS', address: '0x18c11FD286C5EC11c3b683Caa813B77f5163A122' },
  { symbol: 'LINK', address: '0xf97f4df75117a78c1A5a0DBb814Af92458539FB4' },
  { symbol: 'STG', address: '0x6694340fc020c5E6B96567843da2df01b2CE1eb6' }
];


interface DiscoveredPool {
  venue: string;
  feeTier: number;
  poolAddress: `0x${string}`;
  token0: `0x${string}`;
  token1: `0x${string}`;
  tick: number;
  liquidity: bigint;
  priceAltInBase: number;
}

async function analyzeAltcoin(alt: { symbol: string; address: string }) {
  const altAddr = getAddress(alt.address);
  let decimals = 18;
  let name = alt.symbol;
  try {
    decimals = await client.readContract({ address: altAddr, abi: ERC20_ABI, functionName: 'decimals' });
    name = await client.readContract({ address: altAddr, abi: ERC20_ABI, functionName: 'name' });
  } catch (e: any) {
    console.log(`[!] Failed reading token info for ${alt.symbol}: ${e.message}`);
    return null;
  }

  console.log(`\n================================================================`);
  console.log(`Analyzing: ${name} (${alt.symbol}) - Decimals: ${decimals}`);
  console.log(`Address:   ${altAddr}`);
  console.log(`================================================================`);

  for (const [baseSymbol, baseAddr] of Object.entries(BASE_TOKENS)) {
    const pools: DiscoveredPool[] = [];

    // Min liquidity filter:
    // WETH pair (18-18): L >= 2e17 (~0.2 WETH virtual depth)
    // USDC pair (18-6): L >= 2e11 (~$200 USDC virtual depth)
    const minLiq = baseSymbol === 'USDC' ? 200_000_000_000n : 200_000_000_000_000_000n;

    // 1. Check Uniswap v3 fee tiers (500, 3000, 10000)
    for (const fee of [500, 3000, 10000]) {
      try {
        const p = await client.readContract({
          address: UNI_FACTORY,
          abi: FACTORY_ABI,
          functionName: 'getPool',
          args: [altAddr, baseAddr, fee]
        });
        if (p !== '0x0000000000000000000000000000000000000000') {
          const [s0, liq, t0, t1] = await Promise.all([
            client.readContract({ address: p, abi: POOL_ABI, functionName: 'slot0' }),
            client.readContract({ address: p, abi: POOL_ABI, functionName: 'liquidity' }),
            client.readContract({ address: p, abi: POOL_ABI, functionName: 'token0' }),
            client.readContract({ address: p, abi: POOL_ABI, functionName: 'token1' })
          ]);
          if (liq >= minLiq) {
            const tick = s0[1];
            const decDiff = t0.toLowerCase() === altAddr.toLowerCase() ? decimals - (baseSymbol === 'USDC' ? 6 : 18) : (baseSymbol === 'USDC' ? 6 : 18) - decimals;
            let priceInBase = Math.pow(1.0001, tick) * Math.pow(10, decDiff);
            if (t0.toLowerCase() !== altAddr.toLowerCase()) {
              priceInBase = 1 / priceInBase;
            }
            pools.push({
              venue: `Uniswap v3 (${fee / 100} bps)`,
              feeTier: fee / 100,
              poolAddress: p,
              token0: t0,
              token1: t1,
              tick,
              liquidity: liq,
              priceAltInBase: priceInBase
            });
          }
        }
      } catch (err: any) {}
    }

    // 2. Check PancakeSwap v3 fee tiers (100, 500, 2500, 3000)
    for (const fee of [100, 500, 2500, 3000]) {
      try {
        const p = await client.readContract({
          address: PANCAKE_FACTORY,
          abi: FACTORY_ABI,
          functionName: 'getPool',
          args: [altAddr, baseAddr, fee]
        });
        if (p !== '0x0000000000000000000000000000000000000000') {
          const [s0, liq, t0, t1] = await Promise.all([
            client.readContract({ address: p, abi: POOL_ABI, functionName: 'slot0' }),
            client.readContract({ address: p, abi: POOL_ABI, functionName: 'liquidity' }),
            client.readContract({ address: p, abi: POOL_ABI, functionName: 'token0' }),
            client.readContract({ address: p, abi: POOL_ABI, functionName: 'token1' })
          ]);
          if (liq >= minLiq) {
            const tick = s0[1];
            const decDiff = t0.toLowerCase() === altAddr.toLowerCase() ? decimals - (baseSymbol === 'USDC' ? 6 : 18) : (baseSymbol === 'USDC' ? 6 : 18) - decimals;
            let priceInBase = Math.pow(1.0001, tick) * Math.pow(10, decDiff);
            if (t0.toLowerCase() !== altAddr.toLowerCase()) {
              priceInBase = 1 / priceInBase;
            }
            pools.push({
              venue: `PancakeSwap (${fee / 100} bps)`,
              feeTier: fee / 100,
              poolAddress: p,
              token0: t0,
              token1: t1,
              tick,
              liquidity: liq,
              priceAltInBase: priceInBase
            });
          }
        }
      } catch (err: any) {}
    }

    // 3. Check Camelot v3 (Algebra)
    try {
      const p = await client.readContract({
        address: CAMELOT_FACTORY,
        abi: CAMELOT_FACTORY_ABI,
        functionName: 'poolByPair',
        args: [altAddr, baseAddr]
      });
      if (p !== '0x0000000000000000000000000000000000000000') {
        const [gs, liq, t0, t1] = await Promise.all([
          client.readContract({ address: p, abi: CAMELOT_POOL_ABI, functionName: 'globalState' }),
          client.readContract({ address: p, abi: CAMELOT_POOL_ABI, functionName: 'liquidity' }),
          client.readContract({ address: p, abi: CAMELOT_POOL_ABI, functionName: 'token0' }),
          client.readContract({ address: p, abi: CAMELOT_POOL_ABI, functionName: 'token1' })
        ]);
        if (liq >= minLiq) {
          const tick = gs[1];
          const feeBps = (gs[2] + gs[3]) / 2 / 100;
          const decDiff = t0.toLowerCase() === altAddr.toLowerCase() ? decimals - (baseSymbol === 'USDC' ? 6 : 18) : (baseSymbol === 'USDC' ? 6 : 18) - decimals;
          let priceInBase = Math.pow(1.0001, tick) * Math.pow(10, decDiff);
          if (t0.toLowerCase() !== altAddr.toLowerCase()) {
            priceInBase = 1 / priceInBase;
          }
          pools.push({
            venue: `Camelot v3 (~${feeBps.toFixed(1)} bps)`,
            feeTier: feeBps,
            poolAddress: p,
            token0: t0,
            token1: t1,
            tick,
            liquidity: liq,
            priceAltInBase: priceInBase
          });
        }
      }
    } catch (err: any) {}

    if (pools.length > 0) {
      console.log(`\n  Pair: ${alt.symbol} / ${baseSymbol} (${pools.length} active deep pools found)`);
      for (const p of pools) {
        console.log(`    - ${p.venue.padEnd(24)} | Price: ${p.priceAltInBase.toFixed(6)} ${baseSymbol} | Liq: ${p.liquidity.toString()} | Addr: ${p.poolAddress}`);
      }

      // If at least 2 pools exist, calculate cross-venue arbitrage spread
      if (pools.length >= 2) {
        for (let i = 0; i < pools.length; i++) {
          for (let j = i + 1; j < pools.length; j++) {
            const pA = pools[i];
            const pB = pools[j];
            const minP = Math.min(pA.priceAltInBase, pB.priceAltInBase);
            const diff = Math.abs(pA.priceAltInBase - pB.priceAltInBase);
            const rawSpreadBps = (diff / minP) * 10000;
            const roundTripFeeBps = pA.feeTier + pB.feeTier;
            const netSpreadBps = rawSpreadBps - roundTripFeeBps;
            const buyVenue = pA.priceAltInBase < pB.priceAltInBase ? pA.venue : pB.venue;
            const sellVenue = pA.priceAltInBase < pB.priceAltInBase ? pB.venue : pA.venue;
            const isViable = netSpreadBps > 0;

            console.log(`      ⚡ Spread (${pA.venue} vs ${pB.venue}):`);
            console.log(`         Raw: ${rawSpreadBps.toFixed(1)} bps | Fee Hurdle: ${roundTripFeeBps.toFixed(1)} bps | Net Edge: ${netSpreadBps >= 0 ? '+' : ''}${netSpreadBps.toFixed(1)} bps`);
            console.log(`         Route: Buy ${buyVenue} -> Sell ${sellVenue} | Viable: ${isViable ? '🔥 YES' : 'NO'}`);
          }
        }
      }
    }
  }
}

async function main() {
  console.log('Scanning Arbitrum One Altcoins across Uniswap v3, Camelot v3, and PancakeSwap v3...');
  for (const alt of CANDIDATE_ALTCOINS) {
    await analyzeAltcoin(alt);
  }
}

main().catch(console.error);
