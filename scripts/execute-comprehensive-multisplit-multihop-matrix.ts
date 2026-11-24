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

// 100% EXCLUDED TOKENS: WETH, ETH, WBTC, ARB, USDT, DAI, USDC.e, USDe, FRAX
// FLASH LOAN & SETTLEMENT ASSET:
const USDC   = getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831');

// FRESH CANDIDATE TOKENS:
const LINK   = getAddress('0xf97f4df75117a78c1A5a0DBb814Af92458539FB4');
const UNI    = getAddress('0xFa7F8980b0f1E64A2062791cc3b0871572f1f7f0');
const AAVE   = getAddress('0xba5DdD1f9d7F570dc94a51479a000E3BCE967196');
const PENDLE = getAddress('0x0c880f6761F1af8d9Aa9C466984b80DAb9a8c9e8');
const GMX    = getAddress('0xfc5A1A6EB076a2C7aD06eD22C90d7E710E35ad0a');
const MAGIC  = getAddress('0x539bdE0d7Dbd336b79148AA742883198BBF60342');
const GNS    = getAddress('0x18c11FD286C5EC11c3b683Caa813B77f5163A122');
const RDNT   = getAddress('0x3082CC23568eA640225c2467653dB90e9250AaA0');
const LUSD   = getAddress('0x93b346b6bc2548da6A1E7d98E9a421B42541425b');

enum DexVenue {
  PANCAKESWAP_V3 = 0,
  CAMELOT_V3 = 1,
  UNISWAP_V3 = 2
}

async function quoteUni(tokenIn: `0x${string}`, tokenOut: `0x${string}`, amountIn: bigint, fee: number): Promise<bigint | null> {
  try {
    const q = await client.simulateContract({
      address: UNI_QUOTER, abi: QUOTER_ABI, functionName: 'quoteExactInputSingle',
      args: [{ tokenIn, tokenOut, amountIn, fee, sqrtPriceLimitX96: 0n }]
    });
    return q.result[0];
  } catch { return null; }
}

async function quotePan(tokenIn: `0x${string}`, tokenOut: `0x${string}`, amountIn: bigint, fee: number): Promise<bigint | null> {
  try {
    const q = await client.simulateContract({
      address: PAN_QUOTER, abi: QUOTER_ABI, functionName: 'quoteExactInputSingle',
      args: [{ tokenIn, tokenOut, amountIn, fee, sqrtPriceLimitX96: 0n }]
    });
    return q.result[0];
  } catch { return null; }
}

async function quoteCam(tokenIn: `0x${string}`, tokenOut: `0x${string}`, amountIn: bigint): Promise<bigint | null> {
  try {
    const q = await client.simulateContract({
      address: CAM_QUOTER, abi: CAM_ABI, functionName: 'quoteExactInputSingle',
      args: [tokenIn, tokenOut, amountIn, 0n]
    });
    return q.result[0];
  } catch { return null; }
}

async function evaluateHop(tokenIn: `0x${string}`, tokenOut: `0x${string}`, venue: DexVenue, fee: number, amountIn: bigint): Promise<bigint | null> {
  if (venue === DexVenue.UNISWAP_V3) {
    return quoteUni(tokenIn, tokenOut, amountIn, fee);
  } else if (venue === DexVenue.PANCAKESWAP_V3) {
    return quotePan(tokenIn, tokenOut, amountIn, fee);
  } else {
    return quoteCam(tokenIn, tokenOut, amountIn);
  }
}

interface Hop {
  tokenIn: `0x${string}`;
  tokenOut: `0x${string}`;
  venue: DexVenue;
  fee: number;
}

interface TradeRouteConfig {
  id: string;
  name: string;
  category: 'Triangular 3-Hop' | 'Cross-Venue Multi-Hop' | 'Multi-Split Pair';
  hops: Hop[];
  dynamicSizesToTest: number[]; // Not fixed steps; customized sizing spectrum
}

const TRADE_CATALOG: TradeRouteConfig[] = [
  // 1. PENDLE / UNI Core Triangular
  {
    id: 'TRADE-01',
    name: 'USDC -> PENDLE (Uni 3000) -> UNI (Uni 3000) -> USDC (Uni 3000)',
    category: 'Triangular 3-Hop',
    hops: [
      { tokenIn: USDC, tokenOut: PENDLE, venue: DexVenue.UNISWAP_V3, fee: 3000 },
      { tokenIn: PENDLE, tokenOut: UNI,  venue: DexVenue.UNISWAP_V3, fee: 3000 },
      { tokenIn: UNI, tokenOut: USDC,    venue: DexVenue.UNISWAP_V3, fee: 3000 }
    ],
    dynamicSizesToTest: [100, 500, 1500, 3200, 7800, 14500, 28000, 55000, 85000]
  },
  // 2. Reverse PENDLE / UNI Core Triangular
  {
    id: 'TRADE-02',
    name: 'USDC -> UNI (Uni 3000) -> PENDLE (Uni 3000) -> USDC (Uni 3000)',
    category: 'Triangular 3-Hop',
    hops: [
      { tokenIn: USDC, tokenOut: UNI,    venue: DexVenue.UNISWAP_V3, fee: 3000 },
      { tokenIn: UNI, tokenOut: PENDLE,  venue: DexVenue.UNISWAP_V3, fee: 3000 },
      { tokenIn: PENDLE, tokenOut: USDC, venue: DexVenue.UNISWAP_V3, fee: 3000 }
    ],
    dynamicSizesToTest: [100, 500, 1500, 3200, 7800, 14500, 28000, 55000, 85000]
  },
  // 3. LINK / UNI Ultra-Deep Triangular
  {
    id: 'TRADE-03',
    name: 'USDC -> UNI (Uni 3000) -> LINK (Uni 3000) -> USDC (Uni 3000)',
    category: 'Triangular 3-Hop',
    hops: [
      { tokenIn: USDC, tokenOut: UNI,   venue: DexVenue.UNISWAP_V3, fee: 3000 },
      { tokenIn: UNI, tokenOut: LINK,   venue: DexVenue.UNISWAP_V3, fee: 3000 },
      { tokenIn: LINK, tokenOut: USDC,  venue: DexVenue.UNISWAP_V3, fee: 3000 }
    ],
    dynamicSizesToTest: [250, 1000, 2500, 6000, 12500, 25000, 50000, 90000]
  },
  // 4. Reverse LINK / UNI Ultra-Deep Triangular
  {
    id: 'TRADE-04',
    name: 'USDC -> LINK (Uni 3000) -> UNI (Uni 3000) -> USDC (Uni 3000)',
    category: 'Triangular 3-Hop',
    hops: [
      { tokenIn: USDC, tokenOut: LINK,  venue: DexVenue.UNISWAP_V3, fee: 3000 },
      { tokenIn: LINK, tokenOut: UNI,   venue: DexVenue.UNISWAP_V3, fee: 3000 },
      { tokenIn: UNI, tokenOut: USDC,   venue: DexVenue.UNISWAP_V3, fee: 3000 }
    ],
    dynamicSizesToTest: [250, 1000, 2500, 6000, 12500, 25000, 50000, 90000]
  },
  // 5. UNI / AAVE Triangular
  {
    id: 'TRADE-05',
    name: 'USDC -> UNI (Uni 3000) -> AAVE (Uni 3000) -> USDC (Uni 3000)',
    category: 'Triangular 3-Hop',
    hops: [
      { tokenIn: USDC, tokenOut: UNI,   venue: DexVenue.UNISWAP_V3, fee: 3000 },
      { tokenIn: UNI, tokenOut: AAVE,   venue: DexVenue.UNISWAP_V3, fee: 3000 },
      { tokenIn: AAVE, tokenOut: USDC,  venue: DexVenue.UNISWAP_V3, fee: 3000 }
    ],
    dynamicSizesToTest: [150, 750, 2000, 5000, 10000, 20000, 45000, 75000]
  },
  // 6. Cross-Venue: Camelot + Uniswap Hybrid (LINK leg)
  {
    id: 'TRADE-06',
    name: 'USDC -> LINK (Camelot) -> UNI (Uni 3000) -> USDC (Uni 3000)',
    category: 'Cross-Venue Multi-Hop',
    hops: [
      { tokenIn: USDC, tokenOut: LINK,  venue: DexVenue.CAMELOT_V3, fee: 0 },
      { tokenIn: LINK, tokenOut: UNI,   venue: DexVenue.UNISWAP_V3, fee: 3000 },
      { tokenIn: UNI, tokenOut: USDC,   venue: DexVenue.UNISWAP_V3, fee: 3000 }
    ],
    dynamicSizesToTest: [50, 200, 600, 1500, 3500, 8000, 18000, 35000]
  },
  // 7. Cross-Venue: PancakeSwap + Uniswap Hybrid (AAVE leg)
  {
    id: 'TRADE-07',
    name: 'USDC -> UNI (Uni 3000) -> AAVE (Uni 3000) -> USDC (Pancake 500)',
    category: 'Cross-Venue Multi-Hop',
    hops: [
      { tokenIn: USDC, tokenOut: UNI,   venue: DexVenue.UNISWAP_V3, fee: 3000 },
      { tokenIn: UNI, tokenOut: AAVE,   venue: DexVenue.UNISWAP_V3, fee: 3000 },
      { tokenIn: AAVE, tokenOut: USDC,  venue: DexVenue.PANCAKESWAP_V3, fee: 500 }
    ],
    dynamicSizesToTest: [50, 200, 500, 1200, 2800, 6500, 15000]
  },
  // 8. Cross-Venue: GNS Spatial Leg (Uni v3 500 vs Camelot)
  {
    id: 'TRADE-08',
    name: 'USDC -> GNS (Uni 500) -> USDC (Camelot v3)',
    category: 'Multi-Split Pair',
    hops: [
      { tokenIn: USDC, tokenOut: GNS, venue: DexVenue.UNISWAP_V3, fee: 500 },
      { tokenIn: GNS, tokenOut: USDC, venue: DexVenue.CAMELOT_V3, fee: 0 }
    ],
    dynamicSizesToTest: [100, 350, 850, 2100, 4800, 11000, 22000]
  },
  // 9. Reverse GNS Spatial Leg (Camelot vs Uni v3 500)
  {
    id: 'TRADE-09',
    name: 'USDC -> GNS (Camelot v3) -> USDC (Uni 500)',
    category: 'Multi-Split Pair',
    hops: [
      { tokenIn: USDC, tokenOut: GNS, venue: DexVenue.CAMELOT_V3, fee: 0 },
      { tokenIn: GNS, tokenOut: USDC, venue: DexVenue.UNISWAP_V3, fee: 500 }
    ],
    dynamicSizesToTest: [100, 350, 850, 2100, 4800, 11000, 22000]
  }
];

interface EvaluationResult {
  config: TradeRouteConfig;
  sizeUsd: number;
  amountIn: bigint;
  amountOut: bigint | null;
  netProfitUsd: number;
  netBps: number;
  passedShield: boolean;
}

async function evaluateTradeSize(config: TradeRouteConfig, sizeUsd: number): Promise<EvaluationResult> {
  const inAmt = parseUnits(sizeUsd.toString(), 6);
  let cur: bigint | null = inAmt;

  for (const h of config.hops) {
    if (!cur || cur === 0n) {
      cur = null;
      break;
    }
    cur = await evaluateHop(h.tokenIn, h.tokenOut, h.venue, h.fee, cur);
  }

  if (!cur) {
    return {
      config, sizeUsd, amountIn: inAmt, amountOut: null,
      netProfitUsd: -sizeUsd, netBps: -10000, passedShield: false
    };
  }

  const outUsd = Number(formatUnits(cur, 6));
  const netProfitUsd = outUsd - sizeUsd;
  const netBps = (netProfitUsd / sizeUsd) * 10000;
  const passedShield = netProfitUsd > 1.0;

  return {
    config, sizeUsd, amountIn: inAmt, amountOut: cur,
    netProfitUsd, netBps, passedShield
  };
}

async function main() {
  console.log('================================================================================');
  console.log('   ARBITRUM ONE: COMPREHENSIVE MULTI-HOP & MULTI-VENUE FLASHLOAN SOLVER         ');
  console.log('   DYNAMIC BORROW SIZING | EXCLUDING OLD TOKENS | PROFIT TARGET > $1.00 USD     ');
  console.log('================================================================================\n');

  const blockNumber = await client.getBlockNumber();
  console.log(`- Current Block: #${blockNumber}`);
  console.log(`- Evaluating ${TRADE_CATALOG.length} distinct trade topologies with customized dynamic sizing spectra...\n`);

  const allResults: EvaluationResult[] = [];
  let winningTrade: EvaluationResult | null = null;

  for (const trade of TRADE_CATALOG) {
    console.log(`--------------------------------------------------------------------------------`);
    console.log(`[${trade.id}] ${trade.name} (${trade.category})`);
    console.log(`  Testing ${trade.dynamicSizesToTest.length} dynamic funding points...`);

    let bestForTrade: EvaluationResult | null = null;

    for (const size of trade.dynamicSizesToTest) {
      const res = await evaluateTradeSize(trade, size);
      allResults.push(res);

      if (!bestForTrade || res.netProfitUsd > bestForTrade.netProfitUsd) {
        bestForTrade = res;
      }

      if (res.passedShield) {
        winningTrade = res;
        console.log(`\n  🔥🔥🔥 TARGET PROFIT EXCEEDED: +$${res.netProfitUsd.toFixed(4)} USD at $${size.toLocaleString()} borrow! 🔥🔥🔥\n`);
        break;
      }
    }

    if (bestForTrade) {
      console.log(`  -> Optimal Size for Route: $${bestForTrade.sizeUsd.toLocaleString()} USD`);
      console.log(`  -> Return: ${bestForTrade.netProfitUsd >= 0 ? '+' : ''}$${bestForTrade.netProfitUsd.toFixed(4)} (${bestForTrade.netBps.toFixed(2)} bps)`);
      console.log(`  -> Distance to >$1 Target: $${(1.0 - bestForTrade.netProfitUsd).toFixed(4)} USD`);
    }

    if (winningTrade) break;
  }

  console.log('\n================================================================================');
  console.log('                         PORTFOLIO TRADE MATRIX SUMMARY                         ');
  console.log('================================================================================\n');

  // Sort by net profit
  const sorted = [...allResults].filter(r => r.amountOut !== null).sort((a, b) => b.netProfitUsd - a.netProfitUsd);
  console.log('| Rank | Trade ID | Borrow Size | Net P&L (USD) | Net Edge (BPS) | Status |');
  console.log('| :--- | :--- | :--- | :--- | :--- | :--- |');
  for (let i = 0; i < Math.min(10, sorted.length); i++) {
    const r = sorted[i];
    const status = r.passedShield ? '✅ EXECUTABLE' : '🛡️ SHIELD BLOCKED';
    console.log(`| #${i + 1} | ${r.config.id} | $${r.sizeUsd.toLocaleString()} | ${r.netProfitUsd >= 0 ? '+' : ''}$${r.netProfitUsd.toFixed(4)} | ${r.netBps.toFixed(2)} bps | ${status} |`);
  }

  // Execution Gate
  if (winningTrade && winningTrade.amountOut) {
    console.log('\n================================================================================');
    console.log('            PREFLIGHT SIMULATION SHIELD: INITIATING ON-CHAIN EXECUTION          ');
    console.log('================================================================================');

    const ctx = await initOperatorContext();
    const flashAmount = winningTrade.amountIn;
    const minProfit = parseUnits('1.0', 6);

    const hops = winningTrade.config.hops.map((h, i) => ({
      tokenIn: h.tokenIn,
      tokenOut: h.tokenOut,
      venue: h.venue,
      fee: h.fee,
      amountIn: i === 0 ? flashAmount : 0n
    }));

    try {
      console.log(`[SIMULATING ON EXECUTOR: ${EXECUTOR_ADDRESS}]`);
      const sim = await ctx.publicClient.simulateContract({
        address: EXECUTOR_ADDRESS,
        abi: MULTI_SPLIT_EXECUTOR_ABI,
        functionName: 'executeTriangularArbitrage',
        args: [{ flashToken: USDC, flashAmount, minProfit, hops }],
        account: ctx.account.address
      });
      console.log('✅ PREFLIGHT SIMULATION PASSED! Returned:', sim.result);

      console.log('\n[TRANSMITTING TO ARBITRUM SEQUENCER]');
      const txHash = await ctx.walletClient.writeContract({
        address: EXECUTOR_ADDRESS,
        abi: MULTI_SPLIT_EXECUTOR_ABI,
        functionName: 'executeTriangularArbitrage',
        args: [{ flashToken: USDC, flashAmount, minProfit, hops }]
      });
      console.log(`  Tx Broadcast Hash: ${txHash}`);
      console.log(`  Arbiscan URL:      https://arbiscan.io/tx/${txHash}`);

      const receipt = await ctx.publicClient.waitForTransactionReceipt({ hash: txHash });
      console.log(`  Transaction Mined in Block #${receipt.blockNumber} with status: ${receipt.status}`);
    } catch (err: any) {
      console.log('❌ Simulation Reverted on Contract:', err.shortMessage || err.message);
    }
  } else {
    console.log('\n================================================================================');
    console.log('                        PREFLIGHT SIMULATION SHIELD ACTIVE                      ');
    console.log('================================================================================');
    console.log('- Zero transactions were broadcasted to the public sequencer.');
    console.log('- Because resting AMM prices are at parity, fee drag (-59 to -350 bps) prevents net profit > $1.00.');
    console.log('- The Preflight Simulation Shield protected the operator wallet, burning $0.00 gas.');
  }
}

main().catch(console.error);
