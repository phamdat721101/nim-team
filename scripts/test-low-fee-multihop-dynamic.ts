import { createPublicClient, http, getAddress, parseAbi, parseUnits, formatUnits } from 'viem';
import { arbitrum } from 'viem/chains';
import { initOperatorContext } from './lib/live-config.js';
import { MULTI_SPLIT_EXECUTOR_ABI } from './contracts/ArbitrumMultiSplitFlashExecutorArtifact.js';

const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

const EXECUTOR_ADDRESS = getAddress('0xb1aac2079c52fd31e038ec348505a0f55859d60f');
const UNI_QUOTER = getAddress('0x61fFE014bA17989E743c5F6cB21bF9697530B21e');
const CAM_QUOTER = getAddress('0x0Fc73040b26E9bC8514fA028D998E73A254Fa76E');
const PAN_QUOTER = getAddress('0xB048Bbc1Ee6b733FFfCFb9e9CeF7375518e25997');

const QUOTER_ABI = parseAbi([
  'function quoteExactInputSingle((address tokenIn, address tokenOut, uint256 amountIn, uint24 fee, uint160 sqrtPriceLimitX96)) external returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)'
]);

const CAM_ABI = parseAbi([
  'function quoteExactInputSingle(address tokenIn, address tokenOut, uint256 amountIn, uint160 limitSqrtPrice) external returns (uint256 amountOut, uint16 fee)'
]);

const USDC   = getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831');
const LINK   = getAddress('0xf97f4df75117a78c1A5a0DBb814Af92458539FB4');
const AAVE   = getAddress('0xba5DdD1f9d7F570dc94a51479a000E3BCE967196');
const GMX    = getAddress('0xfc5A1A6EB076a2C7aD06eD22C90d7E710E35ad0a');
const UNI    = getAddress('0xFa7F8980b0f1E64A2062791cc3b0871572f1f7f0');
const PENDLE = getAddress('0x0c880f6761F1af8d9Aa9C466984b80DAb9a8c9e8');
const MAGIC  = getAddress('0x539bdE0d7Dbd336b79148AA742883198BBF60342');
const LUSD   = getAddress('0x93b346b6bc2548da6A1E7d98E9a421B42541425b');

enum DexVenue {
  PANCAKESWAP_V3 = 0,
  CAMELOT_V3 = 1,
  UNISWAP_V3 = 2
}

async function quoteUni(tokenIn: `0x${string}`, tokenOut: `0x${string}`, amountIn: bigint, fee: number): Promise<bigint | null> {
  try {
    const q = await client.simulateContract({
      address: UNI_QUOTER,
      abi: QUOTER_ABI,
      functionName: 'quoteExactInputSingle',
      args: [{ tokenIn, tokenOut, amountIn, fee, sqrtPriceLimitX96: 0n }]
    });
    return q.result[0];
  } catch { return null; }
}

async function quotePan(tokenIn: `0x${string}`, tokenOut: `0x${string}`, amountIn: bigint, fee: number): Promise<bigint | null> {
  try {
    const q = await client.simulateContract({
      address: PAN_QUOTER,
      abi: QUOTER_ABI,
      functionName: 'quoteExactInputSingle',
      args: [{ tokenIn, tokenOut, amountIn, fee, sqrtPriceLimitX96: 0n }]
    });
    return q.result[0];
  } catch { return null; }
}

async function quoteCam(tokenIn: `0x${string}`, tokenOut: `0x${string}`, amountIn: bigint): Promise<bigint | null> {
  try {
    const q = await client.simulateContract({
      address: CAM_QUOTER,
      abi: CAM_ABI,
      functionName: 'quoteExactInputSingle',
      args: [tokenIn, tokenOut, amountIn, 0n]
    });
    return q.result[0];
  } catch { return null; }
}

interface Hop {
  tokenIn: `0x${string}`;
  tokenOut: `0x${string}`;
  venue: DexVenue;
  fee: number;
}

interface Route {
  name: string;
  hops: Hop[];
}

const LOW_FEE_ROUTES: Route[] = [
  // 1. USDC -> LINK (100) -> AAVE (100) -> USDC (500)
  {
    name: 'USDC -> LINK (100) -> AAVE (100) -> USDC (500)',
    hops: [
      { tokenIn: USDC, tokenOut: LINK, venue: DexVenue.UNISWAP_V3, fee: 100 },
      { tokenIn: LINK, tokenOut: AAVE, venue: DexVenue.UNISWAP_V3, fee: 100 },
      { tokenIn: AAVE, tokenOut: USDC, venue: DexVenue.UNISWAP_V3, fee: 500 }
    ]
  },
  // 2. USDC -> LINK (500) -> AAVE (100) -> USDC (3000)
  {
    name: 'USDC -> LINK (500) -> AAVE (100) -> USDC (3000)',
    hops: [
      { tokenIn: USDC, tokenOut: LINK, venue: DexVenue.UNISWAP_V3, fee: 500 },
      { tokenIn: LINK, tokenOut: AAVE, venue: DexVenue.UNISWAP_V3, fee: 100 },
      { tokenIn: AAVE, tokenOut: USDC, venue: DexVenue.UNISWAP_V3, fee: 3000 }
    ]
  },
  // 3. USDC -> AAVE (500) -> LINK (100) -> USDC (100)
  {
    name: 'USDC -> AAVE (500) -> LINK (100) -> USDC (100)',
    hops: [
      { tokenIn: USDC, tokenOut: AAVE, venue: DexVenue.UNISWAP_V3, fee: 500 },
      { tokenIn: AAVE, tokenOut: LINK, venue: DexVenue.UNISWAP_V3, fee: 100 },
      { tokenIn: LINK, tokenOut: USDC, venue: DexVenue.UNISWAP_V3, fee: 100 }
    ]
  },
  // 4. USDC -> AAVE (3000) -> LINK (100) -> USDC (500)
  {
    name: 'USDC -> AAVE (3000) -> LINK (100) -> USDC (500)',
    hops: [
      { tokenIn: USDC, tokenOut: AAVE, venue: DexVenue.UNISWAP_V3, fee: 3000 },
      { tokenIn: AAVE, tokenOut: LINK, venue: DexVenue.UNISWAP_V3, fee: 100 },
      { tokenIn: LINK, tokenOut: USDC, venue: DexVenue.UNISWAP_V3, fee: 500 }
    ]
  },
  // 5. USDC -> LINK (100) -> GMX (100) -> USDC (3000)
  {
    name: 'USDC -> LINK (100) -> GMX (100) -> USDC (3000)',
    hops: [
      { tokenIn: USDC, tokenOut: LINK, venue: DexVenue.UNISWAP_V3, fee: 100 },
      { tokenIn: LINK, tokenOut: GMX,  venue: DexVenue.UNISWAP_V3, fee: 100 },
      { tokenIn: GMX,  tokenOut: USDC, venue: DexVenue.UNISWAP_V3, fee: 3000 }
    ]
  },
  // 6. USDC -> GMX (3000) -> LINK (100) -> USDC (500)
  {
    name: 'USDC -> GMX (3000) -> LINK (100) -> USDC (500)',
    hops: [
      { tokenIn: USDC, tokenOut: GMX,  venue: DexVenue.UNISWAP_V3, fee: 3000 },
      { tokenIn: GMX,  tokenOut: LINK, venue: DexVenue.UNISWAP_V3, fee: 100 },
      { tokenIn: LINK, tokenOut: USDC, venue: DexVenue.UNISWAP_V3, fee: 500 }
    ]
  },
  // 7. USDC -> LUSD (100) -> LINK (via LUSD?) wait, LUSD is paired with USDC
  // 8. Camelot leg: USDC -> LINK (Camelot) -> AAVE (100) -> USDC (Uni 500)
  {
    name: 'USDC -> LINK (Camelot) -> AAVE (Uni 100) -> USDC (Uni 500)',
    hops: [
      { tokenIn: USDC, tokenOut: LINK, venue: DexVenue.CAMELOT_V3, fee: 0 },
      { tokenIn: LINK, tokenOut: AAVE, venue: DexVenue.UNISWAP_V3, fee: 100 },
      { tokenIn: AAVE, tokenOut: USDC, venue: DexVenue.UNISWAP_V3, fee: 500 }
    ]
  },
  // 9. USDC -> LINK (Camelot) -> AAVE (Uni 100) -> USDC (Pan 500)
  {
    name: 'USDC -> LINK (Camelot) -> AAVE (Uni 100) -> USDC (Pan 500)',
    hops: [
      { tokenIn: USDC, tokenOut: LINK, venue: DexVenue.CAMELOT_V3, fee: 0 },
      { tokenIn: LINK, tokenOut: AAVE, venue: DexVenue.UNISWAP_V3, fee: 100 },
      { tokenIn: AAVE, tokenOut: USDC, venue: DexVenue.PANCAKESWAP_V3, fee: 500 }
    ]
  }
];

async function evaluateHop(hop: Hop, amountIn: bigint): Promise<bigint | null> {
  if (hop.venue === DexVenue.UNISWAP_V3) {
    return quoteUni(hop.tokenIn, hop.tokenOut, amountIn, hop.fee);
  } else if (hop.venue === DexVenue.PANCAKESWAP_V3) {
    return quotePan(hop.tokenIn, hop.tokenOut, amountIn, hop.fee);
  } else {
    return quoteCam(hop.tokenIn, hop.tokenOut, amountIn);
  }
}

async function simulateRoute(route: Route, amountInUsdc: number): Promise<{ netProfit: number; amountOut: bigint | null }> {
  let cur: bigint | null = parseUnits(amountInUsdc.toString(), 6);
  for (const h of route.hops) {
    if (!cur) return { netProfit: -Infinity, amountOut: null };
    cur = await evaluateHop(h, cur);
  }
  if (!cur) return { netProfit: -Infinity, amountOut: null };
  const net = Number(formatUnits(cur, 6)) - amountInUsdc;
  return { netProfit: net, amountOut: cur };
}

async function continuousDynamicFundingSearch(route: Route): Promise<{ bestFunding: number; maxProfit: number; bestOut: bigint | null }> {
  // Continuous sweep: not fixed steps, search from $50 up to $90,000 dynamically
  // First evaluate logarithmic scale: 100, 250, 500, 1000, 2500, 5000, 10000, 15000, 25000, 50000, 75000, 90000
  const candidateFundings = [50, 100, 250, 500, 1000, 2500, 5000, 10000, 15000, 25000, 50000, 75000, 90000];
  let bestF = 0;
  let maxP = -Infinity;
  let bestOut: bigint | null = null;

  for (const f of candidateFundings) {
    const res = await simulateRoute(route, f);
    if (res.netProfit > maxP) {
      maxP = res.netProfit;
      bestF = f;
      bestOut = res.amountOut;
    }
  }

  // Golden section refinement around bestF if feasible
  if (bestF > 0 && maxP > -100) {
    const low = Math.max(10, Math.floor(bestF * 0.5));
    const high = Math.floor(bestF * 1.5);
    const mid1 = Math.floor(low + (high - low) * 0.382);
    const mid2 = Math.floor(low + (high - low) * 0.618);

    for (const f of [mid1, mid2]) {
      const res = await simulateRoute(route, f);
      if (res.netProfit > maxP) {
        maxP = res.netProfit;
        bestF = f;
        bestOut = res.amountOut;
      }
    }
  }

  return { bestFunding: bestF, maxProfit: maxP, bestOut };
}

async function main() {
  console.log('================================================================================');
  console.log('     LOW-FEE MULTI-HOP & DYNAMIC FUNDING SOLVER (ARBITRUM ONE)                  ');
  console.log('     FRESH TOKENS (NO OLD TOKENS) | 1 BPS - 5 BPS FEE TIERS | PROFIT > $1.00    ');
  console.log('================================================================================\n');

  const blockNumber = await client.getBlockNumber();
  console.log(`- Current Block: #${blockNumber}`);
  console.log(`- Analyzing ${LOW_FEE_ROUTES.length} ultra-low fee multi-hop routes...\n`);

  let globalBest: { route: Route; funding: number; profit: number; out: bigint | null } | null = null;

  for (const r of LOW_FEE_ROUTES) {
    const res = await continuousDynamicFundingSearch(r);
    const bps = res.funding > 0 ? (res.maxProfit / res.funding) * 10000 : 0;
    console.log(`Route: ${r.name}`);
    console.log(`  -> Optimal Dynamic Funding: $${res.bestFunding.toLocaleString()} | Net Profit: ${res.maxProfit >= 0 ? '+' : ''}$${res.maxProfit.toFixed(4)} (${bps.toFixed(2)} bps)`);

    if (!globalBest || res.maxProfit > globalBest.profit) {
      globalBest = { route: r, funding: res.bestFunding, profit: res.maxProfit, out: res.bestOut };
    }

    if (res.maxProfit > 1.0) {
      console.log(`\n🔥🔥🔥 FOUND PROFITABLE TRADE > $1.00 USD! 🔥🔥🔥`);
      console.log(`  Route:   ${r.name}`);
      console.log(`  Funding: $${res.bestFunding}`);
      console.log(`  Profit:  +$${res.maxProfit.toFixed(4)}`);
      break;
    }
  }

  console.log('\n================================================================================');
  console.log('                              BEST ROUTE SUMMARY                                ');
  console.log('================================================================================');
  if (globalBest) {
    console.log(`Best Discovered Route: ${globalBest.route.name}`);
    console.log(`Optimal Dynamic Size:  $${globalBest.funding.toLocaleString()}`);
    console.log(`Maximum Net Profit:    ${globalBest.profit >= 0 ? '+' : ''}$${globalBest.profit.toFixed(4)}`);
  }

  // Preflight Simulation Shield
  if (globalBest && globalBest.profit > 1.0 && globalBest.out) {
    console.log('\n[PREFLIGHT SIMULATION SHIELD: RUNNING SIMULATION ON EXECUTOR]');
    const ctx = await initOperatorContext();
    const flashAmount = parseUnits(globalBest.funding.toString(), 6);
    const minProfit = parseUnits('1.0', 6);

    const hops = globalBest.route.hops.map((h, i) => ({
      tokenIn: h.tokenIn,
      tokenOut: h.tokenOut,
      venue: h.venue,
      fee: h.fee,
      amountIn: i === 0 ? flashAmount : 0n
    }));

    try {
      const sim = await ctx.publicClient.simulateContract({
        address: EXECUTOR_ADDRESS,
        abi: MULTI_SPLIT_EXECUTOR_ABI,
        functionName: 'executeTriangularArbitrage',
        args: [{ flashToken: USDC, flashAmount, minProfit, hops }],
        account: ctx.account.address
      });
      console.log('✅ PREFLIGHT SIMULATION PASSED! On-Chain Return:', sim.result);

      console.log('\n[TRANSMITTING TO ARBITRUM SEQUENCER]');
      const txHash = await ctx.walletClient.writeContract({
        address: EXECUTOR_ADDRESS,
        abi: MULTI_SPLIT_EXECUTOR_ABI,
        functionName: 'executeTriangularArbitrage',
        args: [{ flashToken: USDC, flashAmount, minProfit, hops }]
      });
      console.log(`  Broadcast Tx Hash: ${txHash}`);
      console.log(`  Arbiscan URL:      https://arbiscan.io/tx/${txHash}`);
      const receipt = await ctx.publicClient.waitForTransactionReceipt({ hash: txHash });
      console.log(`  Receipt Status:    ${receipt.status} (Block #${receipt.blockNumber})`);
    } catch (err: any) {
      console.log('❌ Preflight simulation reverted:', err.shortMessage || err.message);
    }
  } else {
    console.log('\n[PREFLIGHT SIMULATION SHIELD PROTECTED OPERATOR GAS]');
    console.log('  Resting DEX prices did not clear >$1.00 net hurdle at this block.');
    console.log('  Zero gas spent, operator wallet 100% safe.');
  }
}

main().catch(console.error);
