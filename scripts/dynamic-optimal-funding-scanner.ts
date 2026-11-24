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
const UNI    = getAddress('0xFa7F8980b0f1E64A2062791cc3b0871572f1f7f0');
const AAVE   = getAddress('0xba5DdD1f9d7F570dc94a51479a000E3BCE967196');
const PENDLE = getAddress('0x0c880f6761F1af8d9Aa9C466984b80DAb9a8c9e8');
const GMX    = getAddress('0xfc5A1A6EB076a2C7aD06eD22C90d7E710E35ad0a');
const MAGIC  = getAddress('0x539bde0d7dbd336b79148aa742883198bbf60342');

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

interface RouteCandidate {
  name: string;
  hops: Array<{
    tokenIn: `0x${string}`;
    tokenOut: `0x${string}`;
    venue: DexVenue;
    fee: number;
  }>;
}

const CANDIDATE_ROUTES: RouteCandidate[] = [
  {
    name: 'USDC -> LINK (500) -> UNI (3000) -> USDC (3000)',
    hops: [
      { tokenIn: USDC, tokenOut: LINK, venue: DexVenue.UNISWAP_V3, fee: 500 },
      { tokenIn: LINK, tokenOut: UNI,  venue: DexVenue.UNISWAP_V3, fee: 3000 },
      { tokenIn: UNI,  tokenOut: USDC, venue: DexVenue.UNISWAP_V3, fee: 3000 }
    ]
  },
  {
    name: 'USDC -> UNI (3000) -> LINK (3000) -> USDC (500)',
    hops: [
      { tokenIn: USDC, tokenOut: UNI,  venue: DexVenue.UNISWAP_V3, fee: 3000 },
      { tokenIn: UNI,  tokenOut: LINK, venue: DexVenue.UNISWAP_V3, fee: 3000 },
      { tokenIn: LINK, tokenOut: USDC, venue: DexVenue.UNISWAP_V3, fee: 500 }
    ]
  },
  {
    name: 'USDC -> UNI (3000) -> AAVE (3000) -> USDC (3000)',
    hops: [
      { tokenIn: USDC, tokenOut: UNI,  venue: DexVenue.UNISWAP_V3, fee: 3000 },
      { tokenIn: UNI,  tokenOut: AAVE, venue: DexVenue.UNISWAP_V3, fee: 3000 },
      { tokenIn: AAVE, tokenOut: USDC, venue: DexVenue.UNISWAP_V3, fee: 3000 }
    ]
  },
  {
    name: 'USDC -> AAVE (3000) -> UNI (3000) -> USDC (3000)',
    hops: [
      { tokenIn: USDC, tokenOut: AAVE, venue: DexVenue.UNISWAP_V3, fee: 3000 },
      { tokenIn: AAVE, tokenOut: UNI,  venue: DexVenue.UNISWAP_V3, fee: 3000 },
      { tokenIn: UNI,  tokenOut: USDC, venue: DexVenue.UNISWAP_V3, fee: 3000 }
    ]
  },
  {
    name: 'USDC -> PENDLE (3000) -> UNI (3000) -> USDC (3000)',
    hops: [
      { tokenIn: USDC,   tokenOut: PENDLE, venue: DexVenue.UNISWAP_V3, fee: 3000 },
      { tokenIn: PENDLE, tokenOut: UNI,    venue: DexVenue.UNISWAP_V3, fee: 3000 },
      { tokenIn: UNI,    tokenOut: USDC,   venue: DexVenue.UNISWAP_V3, fee: 3000 }
    ]
  },
  {
    name: 'USDC -> UNI (3000) -> PENDLE (3000) -> USDC (3000)',
    hops: [
      { tokenIn: USDC, tokenOut: UNI,    venue: DexVenue.UNISWAP_V3, fee: 3000 },
      { tokenIn: UNI,  tokenOut: PENDLE, venue: DexVenue.UNISWAP_V3, fee: 3000 },
      { tokenIn: PENDLE, tokenOut: USDC, venue: DexVenue.UNISWAP_V3, fee: 3000 }
    ]
  }
];

async function evaluateHop(hop: RouteCandidate['hops'][0], amountIn: bigint): Promise<bigint | null> {
  if (hop.venue === DexVenue.UNISWAP_V3) {
    return quoteUni(hop.tokenIn, hop.tokenOut, amountIn, hop.fee);
  } else if (hop.venue === DexVenue.PANCAKESWAP_V3) {
    return quotePan(hop.tokenIn, hop.tokenOut, amountIn, hop.fee);
  } else {
    return quoteCam(hop.tokenIn, hop.tokenOut, amountIn);
  }
}

async function findOptimalFundingForRoute(route: RouteCandidate) {
  // Dynamic funding search grid from $10 to $50,000 to find the optimal borrow size
  const sweepSizes = [15000, 10000, 5000, 2500, 1000, 500, 250, 100, 50, 25, 10];
  let bestSize = 0;
  let maxProfitUsd = -Infinity;
  let bestOut = 0n;

  for (const s of sweepSizes) {
    const inAmt = parseUnits(s.toString(), 6);
    let curAmt: bigint | null = inAmt;

    for (const hop of route.hops) {
      if (!curAmt) break;
      curAmt = await evaluateHop(hop, curAmt);
    }

    if (curAmt) {
      const net = Number(formatUnits(curAmt, 6)) - s;
      if (net > maxProfitUsd) {
        maxProfitUsd = net;
        bestSize = s;
        bestOut = curAmt;
      }
    }
  }

  return { route, bestSize, maxProfitUsd, bestOut };
}

async function main() {
  console.log('================================================================================');
  console.log('     ARBITRUM ONE: DYNAMIC OPTIMAL BORROW FUNDING & MULTI-HOP SOLVER            ');
  console.log('     TARGET: PROFIT > $1.00 USD | FRESH TOKENS ONLY | NON-USDC INTERMEDIATE     ');
  console.log('================================================================================\n');

  const blockNumber = await client.getBlockNumber();
  console.log(`- Current Arbitrum Block: #${blockNumber}`);
  console.log(`- Scanning ${CANDIDATE_ROUTES.length} non-USDC intermediate multi-hop paths...\n`);

  let globalBest: { route: RouteCandidate; bestSize: number; maxProfitUsd: number; bestOut: bigint } | null = null;

  for (const route of CANDIDATE_ROUTES) {
    const res = await findOptimalFundingForRoute(route);
    const bps = res.bestSize > 0 ? (res.maxProfitUsd / res.bestSize) * 10000 : 0;
    console.log(`Route: ${res.route.name}`);
    console.log(`  -> Optimal Funding: $${res.bestSize.toLocaleString()} | Net Profit: ${res.maxProfitUsd >= 0 ? '+' : ''}$${res.maxProfitUsd.toFixed(4)} (${bps.toFixed(2)} bps)`);

    if (!globalBest || res.maxProfitUsd > globalBest.maxProfitUsd) {
      globalBest = res;
    }

    if (res.maxProfitUsd > 1.0) {
      console.log(`\n🔥🔥🔥 DETECTED OPPORTUNITY WITH PROFIT > $1.00 USD! 🔥🔥🔥`);
      console.log(`  Route:  ${res.route.name}`);
      console.log(`  Size:   $${res.bestSize}`);
      console.log(`  Profit: +$${res.maxProfitUsd.toFixed(4)}`);
      break;
    }
  }

  console.log('\n================================================================================');
  console.log('                          OPTIMAL SOLVER SUMMARY                                ');
  console.log('================================================================================');
  if (globalBest) {
    console.log(`Best Overall Route:   ${globalBest.route.name}`);
    console.log(`Optimal Dynamic Size: $${globalBest.bestSize}`);
    console.log(`Maximum Net Profit:   ${globalBest.maxProfitUsd >= 0 ? '+' : ''}$${globalBest.maxProfitUsd.toFixed(4)}`);
    console.log(`Distance to $1 Floor: $${(1.0 - globalBest.maxProfitUsd).toFixed(4)}`);
  }

  // Preflight Simulation Verification on the Best Discovered Route
  if (globalBest && globalBest.maxProfitUsd > 1.0) {
    console.log('\n[PREFLIGHT SIMULATION SHIELD: VERIFYING PROFIT > $1.00]');
    const ctx = await initOperatorContext();
    const flashAmount = parseUnits(globalBest.bestSize.toString(), 6);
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
      console.log('✅ PREFLIGHT SIMULATION PASSED! Return:', sim.result);

      console.log('\n[TRANSMITTING TO SEQUENCER]');
      const txHash = await ctx.walletClient.writeContract({
        address: EXECUTOR_ADDRESS,
        abi: MULTI_SPLIT_EXECUTOR_ABI,
        functionName: 'executeTriangularArbitrage',
        args: [{ flashToken: USDC, flashAmount, minProfit, hops }]
      });
      console.log(`  Broadcast Tx Hash: ${txHash}`);
      console.log(`  Arbiscan URL:      https://arbiscan.io/tx/${txHash}`);
      const receipt = await ctx.publicClient.waitForTransactionReceipt({ hash: txHash });
      console.log(`  Execution Status:  ${receipt.status}`);
    } catch (err: any) {
      console.log('❌ Preflight simulation reverted:', err.shortMessage || err.message);
    }
  } else {
    console.log('\n[PREFLIGHT SIMULATION SHIELD ACTIVE]');
    console.log('  No route cleared the >$1.00 net profit hurdle at this block.');
    console.log('  Simulation shield prevented submitting an unviable transaction, preserving operator gas.');
  }
}

main().catch(console.error);
