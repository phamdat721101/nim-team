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

// --- RPC Client ---
const client = createPublicClient({
  chain: arbitrum,
  transport: http('https://arb1.arbitrum.io/rpc')
});

// --- Protocol Addresses (Arbitrum One) ---
const BALANCER_V2_VAULT = getAddress('0xBA12222222228d8Ba445958a75a0704d566BF2C8');
const ONEINCH_SPOT_ORACLE = getAddress('0x00000000000D6FFc74A8feb35aF5827bf57f6786');
const ONEINCH_ROUTER_V6 = getAddress('0x111111125421cA6dc452d289314280a0f8842A65');

// Tokens
const TOKENS = {
  USDC: getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831'),
  USDT: getAddress('0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9'),
  WETH: getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1'),
  ARB: getAddress('0x912CE59144191C1204E64559FE8253a0e49E6548'),
  WBTC: getAddress('0x2f2a2543B76A4166549F7aaB2e75Bef0aefC5B0f'),
  LINK: getAddress('0xf97f4df75117a78c1A5a0DBb814Af92458539FB4'),
  wstETH: getAddress('0x5979D7b546E38E414F7E9822514be443A4800529'),
  GMX: getAddress('0xfc5A1A6EB076a2C7aD06eD22C90d7E710E35ad0a')
};

// ABI Definitions
const ORACLE_ABI = parseAbi([
  'function getRate(address srcToken, address dstToken, bool useWrappers) external view returns (uint256 weightedRate)',
  'function getRateToEth(address srcToken, bool useSrcWrappers) external view returns (uint256 weightedRate)',
  'function connectors() external view returns (address[])',
  'function oracles() external view returns (address[])'
]);

const BALANCER_VAULT_ABI = parseAbi([
  'function getPoolTokens(bytes32 poolId) external view returns (address[] tokens, uint256[] balances, uint256 lastChangeBlock)'
]);

const ERC20_ABI = parseAbi([
  'function balanceOf(address account) external view returns (uint256)',
  'function decimals() external view returns (uint8)'
]);

async function fetchCamelotTick(client: any, pool: `0x${string}`): Promise<number> {
  const res = await client.call({ to: pool, data: '0xe76c01e4' });
  const tickHex = slice(res.data!, 32, 64);
  return Number(BigInt.asIntN(256, BigInt(tickHex)));
}

async function fetchUniTick(client: any, pool: `0x${string}`): Promise<number> {
  const res = await client.call({ to: pool, data: '0x3850c7bd' });
  const tickHex = slice(res.data!, 32, 64);
  return Number(BigInt.asIntN(256, BigInt(tickHex)));
}

// DEX Pool registry for cross-verification
const MONITORED_POOLS = [
  {
    name: 'WETH / USDC (Uniswap v3 500)',
    address: getAddress('0xC6962004f452bE9203591991D15f6b388e09E8D0'),
    type: 'uni_v3',
    tokenA: TOKENS.WETH,
    tokenB: TOKENS.USDC,
    decA: 18,
    decB: 6
  },
  {
    name: 'WETH / USDC (Camelot v3)',
    address: getAddress('0xb1026b8e7276e7ac75410f1fcbbe21796e8f7526'),
    type: 'camelot_v3',
    tokenA: TOKENS.WETH,
    tokenB: TOKENS.USDC,
    decA: 18,
    decB: 6
  },
  {
    name: 'USDC / USDT (Uniswap v3 100)',
    address: getAddress('0xbE3aD6a5669Dc0B8b12FeBC03608860C31E2eef6'),
    type: 'uni_v3',
    tokenA: TOKENS.USDC,
    tokenB: TOKENS.USDT,
    decA: 6,
    decB: 6
  },
  {
    name: 'USDC / USDT (Camelot v3)',
    address: getAddress('0xa17aFCAb059F3C6751F5B64347b5a503C3291868'),
    type: 'camelot_v3',
    tokenA: TOKENS.USDC,
    tokenB: TOKENS.USDT,
    decA: 6,
    decB: 6
  },
  {
    name: 'ARB / USDC (Uniswap v3 500)',
    address: getAddress('0xb0f6cA40411360c03d41C5fFc5F179b8403CdcF8'),
    type: 'uni_v3',
    tokenA: TOKENS.ARB,
    tokenB: TOKENS.USDC,
    decA: 18,
    decB: 6
  },
  {
    name: 'ARB / USDC (Camelot v3)',
    address: getAddress('0xfae2ae0a9f87fd35b5b0e24b47bac796a7eefea1'),
    type: 'camelot_v3',
    tokenA: TOKENS.ARB,
    tokenB: TOKENS.USDC,
    decA: 18,
    decB: 6
  },
  {
    name: 'WBTC / USDC (Uniswap v3 500)',
    address: getAddress('0x0E4831319A50228B9e450861297aB92dee15B44F'),
    type: 'uni_v3',
    tokenA: TOKENS.WBTC,
    tokenB: TOKENS.USDC,
    decA: 8,
    decB: 6
  }
];

function sqrtPriceX96ToPrice(sqrtPriceX96: bigint, dec0: number, dec1: number, invert: boolean = false): number {
  const numerator = Number(sqrtPriceX96) ** 2;
  const denominator = 2 ** 192;
  const rawRatio = numerator / denominator;
  const decimalAdjustment = 10 ** (dec0 - dec1);
  const price = rawRatio * decimalAdjustment;
  return invert ? (1 / price) : price;
}

async function analyzeBalancer() {
  console.log('================================================================================');
  console.log('       1. BALANCER V2 PROTOCOL INTEGRATION ANALYSIS (ARBITRUM ONE)             ');
  console.log('================================================================================');
  console.log(`Vault Address: ${BALANCER_V2_VAULT}`);

  const vaultBytecode = await client.getBytecode({ address: BALANCER_V2_VAULT });
  console.log(`- Bytecode verified: ${vaultBytecode ? 'YES' : 'NO'} (${vaultBytecode?.length ?? 0} bytes)`);

  // Query Vault Flash Liquidity Reserves
  console.log('\n[BALANCER V2 VAULT FLASH RESERVES]');
  const reserveTokens = [
    { symbol: 'WETH', addr: TOKENS.WETH, dec: 18 },
    { symbol: 'USDC', addr: TOKENS.USDC, dec: 6 },
    { symbol: 'USDT', addr: TOKENS.USDT, dec: 6 },
    { symbol: 'ARB', addr: TOKENS.ARB, dec: 18 },
    { symbol: 'wstETH', addr: TOKENS.wstETH, dec: 18 }
  ];

  for (const t of reserveTokens) {
    const bal = await client.readContract({
      address: t.addr,
      abi: ERC20_ABI,
      functionName: 'balanceOf',
      args: [BALANCER_V2_VAULT]
    });
    const amount = Number(formatUnits(bal, t.dec));
    console.log(`  - ${t.symbol.padEnd(8)}: ${amount.toLocaleString(undefined, { maximumFractionDigits: 4 })} (0 bps Flash Fee = $0.00 cost)`);
  }

  console.log('\n[BALANCER FLASH LOAN MECHANICS]');
  console.log('  - Function: flashLoan(address recipient, address[] tokens, uint256[] amounts, bytes userData)');
  console.log('  - Callback: IFlashLoanRecipient.receiveFlashLoan(tokens, amounts, feeAmounts, userData)');
  console.log('  - Key Edge: Balancer supports multi-token flash borrowing in a single call with 0 fee!');
}

async function analyzeOneInchOracle() {
  console.log('\n================================================================================');
  console.log('       2. 1INCH SPOT PRICE ORACLE & SIGNAL FEED ANALYSIS (ARBITRUM ONE)        ');
  console.log('================================================================================');
  console.log(`Spot Price Oracle: ${ONEINCH_SPOT_ORACLE}`);
  console.log(`Aggregation Router v6: ${ONEINCH_ROUTER_V6}`);

  // Query 1inch sub-oracles and connectors
  const connectors = await client.readContract({
    address: ONEINCH_SPOT_ORACLE,
    abi: ORACLE_ABI,
    functionName: 'connectors'
  });
  const subOracles = await client.readContract({
    address: ONEINCH_SPOT_ORACLE,
    abi: ORACLE_ABI,
    functionName: 'oracles'
  });
  console.log(`- Active Connectors: ${connectors.length} routing bridges`);
  console.log(`- Active DEX Oracles: ${subOracles.length} aggregated decentralized exchanges`);

  console.log('\n[1INCH AGGREGATED BENCHMARK SPOT PRICES (REAL-TIME)]');
  const pairs = [
    { name: 'WETH -> USDC', src: TOKENS.WETH, dst: TOKENS.USDC, decSrc: 18, decDst: 6, unit: 'USDC/ETH' },
    { name: 'USDC -> USDT', src: TOKENS.USDC, dst: TOKENS.USDT, decSrc: 6, decDst: 6, unit: 'USDT/USDC' },
    { name: 'ARB -> USDC',  src: TOKENS.ARB,  dst: TOKENS.USDC, decSrc: 18, decDst: 6, unit: 'USDC/ARB' },
    { name: 'WBTC -> USDC', src: TOKENS.WBTC, dst: TOKENS.USDC, decSrc: 8,  decDst: 6, unit: 'USDC/WBTC' },
    { name: 'wstETH -> WETH', src: TOKENS.wstETH, dst: TOKENS.WETH, decSrc: 18, decDst: 18, unit: 'WETH/wstETH' },
    { name: 'GMX -> USDC',  src: TOKENS.GMX,  dst: TOKENS.USDC, decSrc: 18, decDst: 6, unit: 'USDC/GMX' }
  ];

  const oracleRates: Record<string, number> = {};

  for (const p of pairs) {
    try {
      const rawRate = await client.readContract({
        address: ONEINCH_SPOT_ORACLE,
        abi: ORACLE_ABI,
        functionName: 'getRate',
        args: [p.src, p.dst, false]
      });
      // 1inch rates are scaled by 10^(18 + dstDecimals - srcDecimals)
      const scaleDecimals = 18 + p.decDst - p.decSrc;
      const rate = Number(formatUnits(rawRate, scaleDecimals));
      oracleRates[p.name] = rate;
      console.log(`  - ${p.name.padEnd(16)}: ${rate.toFixed(4)} ${p.unit}`);
    } catch (err: any) {
      console.log(`  - ${p.name.padEnd(16)}: Failed (${err.message?.slice(0, 40)})`);
    }
  }

  return oracleRates;
}

async function analyzePoolDislocations(oracleRates: Record<string, number>) {
  console.log('\n================================================================================');
  console.log('       3. CROSS-VENUE DISLOCATION & ARBITRAGE SIGNAL RADAR                      ');
  console.log('================================================================================');
  console.log('Comparing Single-Pool Spot Ticks against 1inch Consensus Benchmark:\n');

  for (const pool of MONITORED_POOLS) {
    try {
      let poolPrice = 0;
      let token0 = '';
      let token1 = '';

      let tick = 0;
      if (pool.type === 'uni_v3') {
        tick = await fetchUniTick(client, pool.address);
      } else if (pool.type === 'camelot_v3') {
        tick = await fetchCamelotTick(client, pool.address);
      }

      // Read token0 to verify orientation
      const t0 = await client.readContract({
        address: pool.address,
        abi: parseAbi(['function token0() external view returns (address)']),
        functionName: 'token0'
      });
      const isToken0 = pool.tokenA.toLowerCase() === (t0 as string).toLowerCase();
      const rawPrice = Math.pow(1.0001, tick) * Math.pow(10, pool.decA - pool.decB);
      poolPrice = isToken0 ? rawPrice : (1 / rawPrice);

      // Find matching 1inch oracle pair
      let oracleKey = '';
      if (pool.tokenA === TOKENS.WETH && pool.tokenB === TOKENS.USDC) oracleKey = 'WETH -> USDC';
      else if (pool.tokenA === TOKENS.USDC && pool.tokenB === TOKENS.USDT) oracleKey = 'USDC -> USDT';
      else if (pool.tokenA === TOKENS.ARB && pool.tokenB === TOKENS.USDC) oracleKey = 'ARB -> USDC';
      else if (pool.tokenA === TOKENS.WBTC && pool.tokenB === TOKENS.USDC) oracleKey = 'WBTC -> USDC';

      const oracleBenchmark = oracleRates[oracleKey];
      if (oracleBenchmark) {
        const spreadBps = ((poolPrice - oracleBenchmark) / oracleBenchmark) * 10000;
        const absSpreadBps = Math.abs(spreadBps);
        const signal = absSpreadBps > 15 ? '🚨 DIVERGENCE DETECTED' : 'FAIR VALUE';

        console.log(`[${pool.name}]`);
        console.log(`  - Pool Price:       ${poolPrice.toFixed(4)}`);
        console.log(`  - 1inch Benchmark:  ${oracleBenchmark.toFixed(4)}`);
        console.log(`  - Spread vs 1inch:  ${spreadBps >= 0 ? '+' : ''}${spreadBps.toFixed(2)} bps [${signal}]`);
        if (absSpreadBps > 15) {
          if (spreadBps > 0) {
            console.log(`  - Actionable Route: Buy via 1inch/Balancer at ${oracleBenchmark.toFixed(4)} -> Sell into Pool at ${poolPrice.toFixed(4)}`);
          } else {
            console.log(`  - Actionable Route: Buy in Pool at ${poolPrice.toFixed(4)} -> Sell via 1inch Router at ${oracleBenchmark.toFixed(4)}`);
          }
        }
        console.log('');
      }
    } catch (err: any) {
      console.log(`[${pool.name}] Query skipped: ${err.message?.slice(0, 50)}\n`);
    }
  }
}

async function main() {
  await analyzeBalancer();
  const oracleRates = await analyzeOneInchOracle();
  await analyzePoolDislocations(oracleRates);

  console.log('================================================================================');
  console.log('       4. ARCHITECTURAL INTEGRATION BLUEPRINT: BALANCER + 1INCH                ');
  console.log('================================================================================');
  console.log(`
1. ZERO-COST FLASH BORROWING (Balancer v2 Vault):
   - Replace or supplement Morpho Blue with Balancer v2 Vault (0xBA12...F2C8).
   - Cost: Exactly 0 bps ($0.00 fee) across WETH, USDC, USDT, ARB.
   - Benefit: Allows zero-cost multi-asset flash loans.

2. GLOBAL PRICE BENCHMARK & SIGNAL TRIGGER (1inch Spot Oracle):
   - Contract: 0x00000000000D6FFc74A8feb35aF5827bf57f6786.
   - Cost: $0.00 gas via eth_call on Arbitrum One Nitro RPC.
   - Benefit: Aggregates 7 on-chain DEX oracles; instantly flags when any single DEX pool lags the broader market.

3. ROUTE EXECUTION & UNIFIED ATOMIC SWAP (1inch Router v6):
   - Contract: 0x111111125421cA6dc452d289314280a0f8842A65.
   - Benefit: Execute atomic multi-hop swaps or liquidation unwinds across 30+ Arbitrum DEXes in 1 atomic block.
`);
}

main().catch(console.error);
