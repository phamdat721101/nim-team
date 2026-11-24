import { createPublicClient, http, getAddress, parseAbi, parseUnits, formatUnits } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

// Factories
const UNI_FACTORY = getAddress('0x1F98431c8aD98523631AE4a59f267346ea31F984');
const PANCAKE_FACTORY = getAddress('0x0BFbCF9fa4f9C56B0F40a671Ad40E0805A091865');
const CAMELOT_FACTORY = getAddress('0x1a3c9B1d2F0529D97f2afC5136Cc23e58f1FD35B');

// Quoters
const UNI_QUOTER_V2 = getAddress('0x61fFE014bA17989E743c5F6cB21bF9697530B21e');
const PANCAKE_QUOTER_V2 = getAddress('0xB048Bbc1Ee6b733FFfCFb9e9CeF7375518e25997');

// ABIs
const FACTORY_ABI = parseAbi(['function getPool(address, address, uint24) external view returns (address)']);
const CAMELOT_FACTORY_ABI = parseAbi(['function poolByPair(address, address) external view returns (address)']);

const POOL_ABI = parseAbi([
  'function liquidity() external view returns (uint128)',
  'function slot0() external view returns (uint160 sqrtPriceX96, int24 tick, uint16, uint16, uint16, uint8, bool)'
]);

const CAMELOT_POOL_ABI = parseAbi([
  'function liquidity() external view returns (uint128)',
  'function globalState() external view returns (uint160 price, int24 tick, uint16 feeZto, uint16 feeOtz, uint16 timepointIndex, uint8 communityFeeToken0, uint8 communityFeeToken1, bool unlocked)'
]);

const QUOTER_V2_ABI = parseAbi([
  'function quoteExactInputSingle((address tokenIn, address tokenOut, uint256 amountIn, uint24 fee, uint160 sqrtPriceLimitX96)) external returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)'
]);

const BASE_TOKENS = {
  WETH: getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1'),
  USDC: getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831')
};

// Universe of Arbitrum Small-Cap Tokens
const SMALL_CAPS = [
  { symbol: 'GRAIL', address: getAddress('0x3d9907F9a368ad0a51Be60f7Da3b97cf940982D8'), dec: 18 },
  { symbol: 'SPA', address: getAddress('0x55b0f52508F45d808776cfDE5Cd6061400EFEB57'), dec: 18 },
  { symbol: 'JONES', address: getAddress('0x10393c20975cF1DC41327103D5634a494c832ad7'), dec: 18 },
  { symbol: 'DPX', address: getAddress('0x6C2C06790b3E3E3c38e12Ee22dB8183A37e416f4'), dec: 18 },
  { symbol: 'PLS', address: getAddress('0x51318B7D00db7ACc4026C88c3952B66278B6A67F'), dec: 18 },
  { symbol: 'VELA', address: getAddress('0x0888800015c5266cb8280384fb08a00683409acb'), dec: 18 },
  { symbol: 'GNS', address: getAddress('0x18c11FD286C5EC11c3b683Caa813B77f5163A122'), dec: 18 },
  { symbol: 'RDNT', address: getAddress('0x3082CC23568eA640225c2467653dB90e9250AaA0'), dec: 18 },
  { symbol: 'STG', address: getAddress('0x6694340fc020c5E6B96567843da2df01b2CE1eb6'), dec: 18 },
  { symbol: 'PREMIA', address: getAddress('0x51EBaf946002441f1EbF6157952538b3466099f4'), dec: 18 },
  { symbol: 'L2DAO', address: getAddress('0x2ca5374c65367374cb7624d7324b898a9959d648'), dec: 18 }
];

interface DiscoveredVenue {
  dex: 'Uni' | 'Pancake' | 'Camelot';
  pool: `0x${string}`;
  fee: number;
  tick: number;
  liquidity: bigint;
}

async function discoverTokenVenues(token: typeof SMALL_CAPS[0], base: 'WETH' | 'USDC'): Promise<DiscoveredVenue[]> {
  const baseAddr = BASE_TOKENS[base];
  const checks: Promise<DiscoveredVenue | null>[] = [];

  // Uniswap fee tiers
  for (const fee of [500, 3000, 10000]) {
    checks.push((async () => {
      try {
        const pool = await client.readContract({ address: UNI_FACTORY, abi: FACTORY_ABI, functionName: 'getPool', args: [baseAddr, token.address, fee] });
        if (pool !== '0x0000000000000000000000000000000000000000') {
          const [liq, slot0] = await Promise.all([
            client.readContract({ address: pool, abi: POOL_ABI, functionName: 'liquidity' }),
            client.readContract({ address: pool, abi: POOL_ABI, functionName: 'slot0' })
          ]);
          if (liq > 1000000000n) {
            return { dex: 'Uni', pool, fee, tick: slot0[1], liquidity: liq };
          }
        }
      } catch {}
      return null;
    })());
  }

  // PancakeSwap fee tiers
  for (const fee of [100, 500, 2500, 10000]) {
    checks.push((async () => {
      try {
        const pool = await client.readContract({ address: PANCAKE_FACTORY, abi: FACTORY_ABI, functionName: 'getPool', args: [baseAddr, token.address, fee] });
        if (pool !== '0x0000000000000000000000000000000000000000') {
          const [liq, slot0] = await Promise.all([
            client.readContract({ address: pool, abi: POOL_ABI, functionName: 'liquidity' }),
            client.readContract({ address: pool, abi: POOL_ABI, functionName: 'slot0' })
          ]);
          if (liq > 1000000000n) {
            return { dex: 'Pancake', pool, fee, tick: slot0[1], liquidity: liq };
          }
        }
      } catch {}
      return null;
    })());
  }

  // Camelot pool
  checks.push((async () => {
    try {
      const pool = await client.readContract({ address: CAMELOT_FACTORY, abi: CAMELOT_FACTORY_ABI, functionName: 'poolByPair', args: [baseAddr, token.address] });
      if (pool !== '0x0000000000000000000000000000000000000000') {
        const [liq, state] = await Promise.all([
          client.readContract({ address: pool, abi: CAMELOT_POOL_ABI, functionName: 'liquidity' }),
          client.readContract({ address: pool, abi: CAMELOT_POOL_ABI, functionName: 'globalState' })
        ]);
        if (liq > 1000000000n) {
          return { dex: 'Camelot', pool, fee: state[2], tick: state[1], liquidity: liq };
        }
      }
    } catch {}
    return null;
  })());

  const results = await Promise.all(checks);
  return results.filter((r): r is DiscoveredVenue => r !== null);
}

async function quotePair(
  tokenIn: `0x${string}`,
  tokenOut: `0x${string}`,
  amountIn: bigint,
  vA: DiscoveredVenue,
  vB: DiscoveredVenue
) {
  if (vA.dex === 'Camelot' || vB.dex === 'Camelot') return null;
  const quoterA = vA.dex === 'Pancake' ? PANCAKE_QUOTER_V2 : UNI_QUOTER_V2;
  const quoterB = vB.dex === 'Pancake' ? PANCAKE_QUOTER_V2 : UNI_QUOTER_V2;

  try {
    const q1 = await client.simulateContract({
      address: quoterA,
      abi: QUOTER_V2_ABI,
      functionName: 'quoteExactInputSingle',
      args: [{ tokenIn, tokenOut, amountIn, fee: vA.fee, sqrtPriceLimitX96: 0n }]
    });
    const intermediate = q1.result[0];
    const q2 = await client.simulateContract({
      address: quoterB,
      abi: QUOTER_V2_ABI,
      functionName: 'quoteExactInputSingle',
      args: [{ tokenIn: tokenOut, tokenOut: tokenIn, amountIn: intermediate, fee: vB.fee, sqrtPriceLimitX96: 0n }]
    });
    return q2.result[0];
  } catch {
    return null;
  }
}

async function main() {
  console.log('================================================================');
  console.log('    ARBITRUM SMALL-CAP POOL DISCOVERY & REAL-TIME QUOTE RADAR   ');
  console.log('================================================================\n');

  const discoveryPromises = SMALL_CAPS.flatMap(token => [
    discoverTokenVenues(token, 'WETH').then(venues => ({ token, base: 'WETH' as const, venues })),
    discoverTokenVenues(token, 'USDC').then(venues => ({ token, base: 'USDC' as const, venues }))
  ]);

  const allPairs = await Promise.all(discoveryPromises);

  for (const { token, base, venues } of allPairs) {
    if (venues.length < 2) continue;

    console.log(`\n----------------------------------------------------------------`);
    console.log(`💎 [SMALL-CAP] ${token.symbol} / ${base} (${venues.length} active pools):`);
    for (const v of venues) {
      console.log(`   * ${v.dex.padEnd(8)} (fee: ${v.fee.toString().padStart(5)}) | Liq: ${v.liquidity.toString().padStart(22)} | Tick: ${v.tick.toString().padStart(8)} | ${v.pool}`);
    }

    // Evaluate Uni vs Pancake combinations
    const uniVenues = venues.filter(v => v.dex === 'Uni');
    const panVenues = venues.filter(v => v.dex === 'Pancake');

    for (const u of uniVenues) {
      for (const p of panVenues) {
        const tickDiff = Math.abs(u.tick - p.tick);
        const spreadBps = (Math.pow(1.0001, tickDiff) - 1) * 10000;
        const feeHurdle = (u.fee + p.fee) / 100;
        console.log(`   🔍 Spread: Uni(${u.fee}) vs Pancake(${p.fee}) | Tick Diff: ${tickDiff} ticks (~${spreadBps.toFixed(1)} bps) | Fee: ${feeHurdle} bps`);

        // Test micro-sizes
        const baseDec = base === 'WETH' ? 18 : 6;
        const testSizes = base === 'WETH' ? ['0.002', '0.005', '0.01'] : ['5', '10', '25'];

        for (const s of testSizes) {
          const amountIn = parseUnits(s, baseDec);
          // Uni -> Pancake
          const out1 = await quotePair(BASE_TOKENS[base], token.address, amountIn, u, p);
          if (out1) {
            const net = out1 - amountIn;
            const bps = (Number(net) / Number(amountIn)) * 10000;
            const tag = bps >= 0 ? '🚨 PROFITABLE!' : '';
            console.log(`      [Uni -> Pancake] Size: ${s.padStart(5)} ${base} | Net: ${bps >= 0 ? '+' : ''}${bps.toFixed(1)} bps ${tag}`);
          }
          // Pancake -> Uni
          const out2 = await quotePair(BASE_TOKENS[base], token.address, amountIn, p, u);
          if (out2) {
            const net = out2 - amountIn;
            const bps = (Number(net) / Number(amountIn)) * 10000;
            const tag = bps >= 0 ? '🚨 PROFITABLE!' : '';
            console.log(`      [Pancake -> Uni] Size: ${s.padStart(5)} ${base} | Net: ${bps >= 0 ? '+' : ''}${bps.toFixed(1)} bps ${tag}`);
          }
        }
      }
    }
  }

  console.log('\n================================================================');
  console.log('Small-Cap Scan & Quotation Complete.');
  console.log('================================================================\n');
}

main().catch(console.error);
