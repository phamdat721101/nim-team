import {
  createPublicClient,
  http,
  formatUnits,
  parseUnits,
  getAddress,
  parseAbi,
  slice
} from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({
  chain: arbitrum,
  transport: http('https://arb1.arbitrum.io/rpc')
});

// Canonical Token Addresses (Arbitrum One)
const TOKENS = {
  USDC: getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831'),
  USDT: getAddress('0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9'),
  WETH: getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1'),
  USDe: getAddress('0x5d3a1ff2b6bab83b63cd9ad0787074081a52ef34'),
  sUSDe: getAddress('0x211cc4dd073734da055fbf44a2b4667d5e5fe5d2'),
  USDai: getAddress('0x0A1a1A107E45b7Ced86833863f482BC5f4ed82EF'),
  sUSDai: getAddress('0x0B2b2B2076d95dda7817e785989fE353fe955ef9'),
  LUSD: getAddress('0x93b346b6BC2548dA6A1E7d98E9a421B42541425b')
};

// 1inch Spot Oracle
const ONEINCH_SPOT_ORACLE = getAddress('0x00000000000D6FFc74A8feb35aF5827bf57f6786');
const ORACLE_ABI = parseAbi([
  'function getRate(address srcToken, address dstToken, bool useWrappers) external view returns (uint256 weightedRate)'
]);

// Verified Active Stablecoin Pools
const STABLE_POOLS = [
  {
    name: 'USDe / USDC (Uniswap v3 100)',
    venue: 'Uniswap v3',
    pool: getAddress('0x3223859E24D5413947761Cb79D3094F21Be69bFA'),
    feeBps: 1.0,
    tokenA: TOKENS.USDe,
    tokenB: TOKENS.USDC,
    decA: 18,
    decB: 6
  },
  {
    name: 'USDe / USDC (PancakeSwap v3 100)',
    venue: 'PancakeSwap v3',
    pool: getAddress('0x1CAF100CD74792D4be6C64621C2E21c7830868c4'),
    feeBps: 1.0,
    tokenA: TOKENS.USDe,
    tokenB: TOKENS.USDC,
    decA: 18,
    decB: 6
  },
  {
    name: 'USDai / USDC (PancakeSwap v3 100)',
    venue: 'PancakeSwap v3',
    pool: getAddress('0xf9Ac8A16Df82e0D3B5B397CFFe8C0fABea0AEE66'),
    feeBps: 1.0,
    tokenA: TOKENS.USDai,
    tokenB: TOKENS.USDC,
    decA: 18,
    decB: 6
  }
];

// Pendle USDai Markets
const PENDLE_MARKETS = [
  {
    name: 'sUSDai-15OCT2026',
    address: getAddress('0xcbf629c8d396b1261f81f55175afa010e94787d8'),
    benchmarkApy: 11.0
  },
  {
    name: 'USDai-15OCT2026',
    address: getAddress('0xa8a0dea40174cfc30fea9e3a77f182ab33f46e25'),
    benchmarkApy: 10.0
  }
];

const PENDLE_MARKET_ABI = parseAbi([
  'function readState(address router) external view returns (int256 totalPt, int256 totalSy, int256 totalLp, address treasury, int256 scalarRoot, int256 expiry, int256 lnFeeRate, int256 reserveFeePercent, int256 lastLnImpliedRate)'
]);

async function fetchTick(pool: `0x${string}`): Promise<{ tick: number, liquidity: bigint }> {
  const [slot0Res, liqRes] = await Promise.all([
    client.call({ to: pool, data: '0x3850c7bd' }), // slot0()
    client.call({ to: pool, data: '0x1a686502' })  // liquidity()
  ]);
  const tickHex = slice(slot0Res.data!, 32, 64);
  const tick = Number(BigInt.asIntN(256, BigInt(tickHex)));
  const liquidity = BigInt(liqRes.data || '0x0');
  return { tick, liquidity };
}

async function analyzeAlternativeStablecoins() {
  console.log('================================================================================');
  console.log('    ALTERNATIVE STABLECOIN RADAR (USDe, USDai, sUSDe, sUSDai) — ARBITRUM ONE   ');
  console.log('================================================================================\n');

  // 1. Fetch 1inch Global Consensus Benchmarks
  console.log('[1. 1INCH GLOBAL SPOT BENCHMARKS (AGGREGATED CONSENSUS)]');
  const tokensToQuote = [
    { symbol: 'USDe', addr: TOKENS.USDe, dec: 18 },
    { symbol: 'sUSDe', addr: TOKENS.sUSDe, dec: 18 },
    { symbol: 'USDai', addr: TOKENS.USDai, dec: 18 },
    { symbol: 'sUSDai', addr: TOKENS.sUSDai, dec: 18 },
    { symbol: 'LUSD', addr: TOKENS.LUSD, dec: 18 }
  ];

  const oracleRates: Record<string, number> = {};

  for (const t of tokensToQuote) {
    try {
      const rawRate = await client.readContract({
        address: ONEINCH_SPOT_ORACLE,
        abi: ORACLE_ABI,
        functionName: 'getRate',
        args: [t.addr, TOKENS.USDC, false]
      });
      const scaleDecimals = 18 + 6 - t.dec;
      const rate = Number(formatUnits(rawRate, scaleDecimals));
      oracleRates[t.symbol] = rate;
      const pegSpread = (rate - 1.0) * 10000;
      console.log(
        `  - ${t.symbol.padEnd(8)}: $${rate.toFixed(5)} USDC | Peg Spread: ${pegSpread >= 0 ? '+' : ''}${pegSpread.toFixed(2)} bps`
      );
    } catch (e: any) {
      console.log(`  - ${t.symbol.padEnd(8)}: Query failed`);
    }
  }

  // 2. Multi-Venue Spot Ticks and Pool Divergence
  console.log('\n[2. MULTI-VENUE DEX SPOT TICKS & CONCENTRATED LIQUIDITY DEPTH]');
  const poolQuotes: Record<string, { price: number, liquidity: bigint, venue: string }> = {};

  for (const p of STABLE_POOLS) {
    try {
      const { tick, liquidity } = await fetchTick(p.pool);
      // Check token orientation
      const t0 = await client.readContract({
        address: p.pool,
        abi: parseAbi(['function token0() external view returns (address)']),
        functionName: 'token0'
      });
      const isToken0 = p.tokenA.toLowerCase() === (t0 as string).toLowerCase();
      const rawPrice = Math.pow(1.0001, tick) * Math.pow(10, p.decA - p.decB);
      const price = isToken0 ? rawPrice : (1 / rawPrice);

      poolQuotes[p.name] = { price, liquidity, venue: p.venue };
      const benchmark = oracleRates[p.tokenA === TOKENS.USDe ? 'USDe' : 'USDai'];
      const spreadVs1inch = benchmark ? ((price - benchmark) / benchmark) * 10000 : 0;

      console.log(`[${p.name}]`);
      console.log(`  - Spot Price:        $${price.toFixed(5)} USDC`);
      console.log(`  - Active Liquidity:  ${liquidity.toString()} (${Number(liquidity) > 1e16 ? '✅ Deep' : '⚠️ Thin'})`);
      console.log(`  - 1inch Divergence:  ${spreadVs1inch >= 0 ? '+' : ''}${spreadVs1inch.toFixed(2)} bps`);
      console.log('');
    } catch (e: any) {
      console.log(`[${p.name}] Query skipped: ${e.message?.slice(0, 50)}\n`);
    }
  }

  // 3. Direct Cross-Venue Spatial Arbitrage (USDe on Uni v3 vs Pancake v3)
  console.log('================================================================================');
  console.log('       3. SPATIAL ARBITRAGE OPPORTUNITY: USDe / USDC                            ');
  console.log('================================================================================');
  const uniUSDe = poolQuotes['USDe / USDC (Uniswap v3 100)'];
  const pancakeUSDe = poolQuotes['USDe / USDC (PancakeSwap v3 100)'];

  if (uniUSDe && pancakeUSDe) {
    const rawSpreadBps = Math.abs((uniUSDe.price - pancakeUSDe.price) / Math.min(uniUSDe.price, pancakeUSDe.price)) * 10000;
    const feeFrictionBps = 1.0 + 1.0; // 1 bps on Uni + 1 bps on Pancake = 2.0 bps total!
    const netEdgeBps = rawSpreadBps - feeFrictionBps;

    console.log(`  - Uniswap v3 100 Spot Price:    $${uniUSDe.price.toFixed(5)} USDC`);
    console.log(`  - PancakeSwap v3 100 Spot Price: $${pancakeUSDe.price.toFixed(5)} USDC`);
    console.log(`  - Gross Cross-Venue Spread:     ${rawSpreadBps.toFixed(2)} bps`);
    console.log(`  - Total Fee Friction (2 pools):  ${feeFrictionBps.toFixed(1)} bps`);
    console.log(`  - Net Estimated Edge:           ${netEdgeBps >= 0 ? '+' : ''}${netEdgeBps.toFixed(2)} bps`);

    if (netEdgeBps > 0) {
      const buyVenue = uniUSDe.price < pancakeUSDe.price ? 'Uniswap v3' : 'PancakeSwap v3';
      const sellVenue = uniUSDe.price < pancakeUSDe.price ? 'PancakeSwap v3' : 'Uniswap v3';
      console.log(`  - 🚨 ACTIONABLE ROUTE: Buy ${buyVenue} -> Sell ${sellVenue}!`);
    } else {
      console.log(`  - Current Status: Venues are closely aligned within fee friction (${rawSpreadBps.toFixed(2)} bps < ${feeFrictionBps.toFixed(1)} bps).`);
    }
  }

  // 4. Pendle Yield-Token Arbitrage on USDai & sUSDai
  console.log('\n================================================================================');
  console.log('       4. PENDLE RATE BASIS OPPORTUNITIES (USDai / sUSDai)                     ');
  console.log('================================================================================');
  for (const m of PENDLE_MARKETS) {
    try {
      const state = await client.readContract({
        address: m.address,
        abi: PENDLE_MARKET_ABI,
        functionName: 'readState',
        args: ['0x888888888889758F76e7103c6CbF23ABbF58F946']
      });
      const lastLnRate = Number(state[8]) / 1e18;
      const impliedApy = (Math.exp(lastLnRate) - 1) * 100;
      const rateSpreadBps = (impliedApy - m.benchmarkApy) * 100;

      console.log(`[${m.name}]`);
      console.log(`  - Implied APY:      ${impliedApy.toFixed(2)}% (Benchmark: ${m.benchmarkApy.toFixed(2)}%)`);
      console.log(`  - Rate Spread:      ${rateSpreadBps >= 0 ? '+' : ''}${rateSpreadBps.toFixed(0)} bps`);
      if (rateSpreadBps > 50) {
        console.log(`  - 🚨 BUY_PT_DISCOUNT: PT trading below fair yield curve (+$${(rateSpreadBps / 100).toFixed(2)}% excess yield)`);
      } else if (rateSpreadBps < -50) {
        console.log(`  - 🚨 BUY_YT_UNDERVALUED: YT trading at substantial discount to staking reward rate`);
      } else {
        console.log(`  - Status:           Fairly priced on yield curve`);
      }
      console.log('');
    } catch (e: any) {
      console.log(`[${m.name}] Failed: ${e.message?.slice(0, 40)}\n`);
    }
  }

  console.log('================================================================================');
  console.log('       5. WHY ALTERNATIVE STABLECOINS PROVIDE SUPERIOR FLASH SIGNALS           ');
  console.log('================================================================================');
  console.log(`
1. VOLATILITY & NATURAL DRIFT:
   - USDC/USDT is anchored by institutional market makers within 0.5 bps.
   - USDe & USDai fluctuate +/- 10-40 bps due to perpetual funding rate shifts, staking demand, and mint/redeem delays.

2. ULTRA-LOW FEE FRICTION:
   - Uniswap v3 & PancakeSwap v3 both feature fee tier 100 (0.01% = 1.0 bps fee).
   - Total round-trip execution friction is only 2.0 bps. Any divergence > 2 bps is net profit!

3. ZERO-FEE FLASH LOAN LEVERAGE:
   - Balancer v2 Vault (0xBA12...F2C8) and Morpho Blue both offer 0 bps flash borrow fees on Arbitrum One.
   - A $100,000 flash loan costs $0.00. A 10 bps spread yields $80.00 clean profit in 1 atomic block.
`);
}

analyzeAlternativeStablecoins().catch(console.error);
