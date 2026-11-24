import { createPublicClient, http, getAddress, parseAbi, parseUnits, formatUnits, encodeFunctionData } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

// Contracts & Routers
const EXECUTOR = getAddress('0x8fcfe59c5c1dcdf5e570984bd88b58ca0e31e9e0');
const MORPHO = getAddress('0xbbbbbbbbbb9cc5e90e3b3ce599de5083325700a0');
const UNI_ROUTER = getAddress('0xE592427A0AEce92De3Edee1F18E0157C05861564');
const PANCAKE_ROUTER = getAddress('0x1b81D678ffb322336050d0B429c1752f9588eA51');
const CAMELOT_ROUTER = getAddress('0x1F721E2E82F6676FCE4eA07A5958cF098D339e18');

// Quoters
const UNI_QUOTER = getAddress('0xb27308f9F90D607463bb33eA1BeBb41C27CE5AB6');
const PANCAKE_QUOTER = getAddress('0x0DB887F1C5b4267746488d08F00224192bC77cb5');
const CAMELOT_QUOTER = getAddress('0x0fcABEB6674f92Da959981887e45eB87f4625bEc');

const QUOTER_V2_ABI = parseAbi([
  'function quoteExactInputSingle((address tokenIn, address tokenOut, uint256 amountIn, uint24 fee, uint160 sqrtPriceLimitX96)) external returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)'
]);

const CAMELOT_QUOTER_ABI = parseAbi([
  'function quoteExactInputSingle(address tokenIn, address tokenOut, uint256 amountIn, uint160 limitSqrtPrice) external returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)'
]);

// Tokens
const TOKENS = {
  WETH: getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1'),
  USDC: getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831'),
  ARB: getAddress('0x912CE59144191C1204E64559FE8253a0e49E6548'),
  GNS: getAddress('0x18c11FD286C5EC11c3b683Caa813B77f5163A122'),
  GMX: getAddress('0xfc5A1A6EB076a2C7aD06eD22C90d7E710E35ad0a'),
  RDNT: getAddress('0x3082CC23568eA640225c2467653dB90e9250AaA0'),
  LINK: getAddress('0xf97f4df75117a78c1A5a0DBb814Af92458539FB4'),
  MAGIC: getAddress('0x539bdE0d7Dbd336b79148AA742883198BBF60342'),
  PENDLE: getAddress('0x0c880f6761F1af8d9Aa9C466984b80DAb9a8c9e8')
};

interface TestRoute {
  name: string;
  baseToken: 'USDC' | 'WETH';
  altToken: keyof typeof TOKENS;
  venueA: 'uni' | 'pancake' | 'camelot';
  feeA: number; // in hundredths of a pip (e.g. 100 for 1 bps, 500 for 5 bps)
  venueB: 'uni' | 'pancake' | 'camelot';
  feeB: number;
  testAmounts: string[]; // in human units e.g. ["100", "500", "1000"]
}

const CANDIDATE_ROUTES: TestRoute[] = [
  // 1. ARB / USDC: Uni v3 (5 bps) -> PancakeSwap (1 bps)
  {
    name: 'ARB/USDC: Uni(5bps) -> Pancake(1bps)',
    baseToken: 'USDC',
    altToken: 'ARB',
    venueA: 'uni',
    feeA: 500,
    venueB: 'pancake',
    feeB: 100,
    testAmounts: ['100', '250', '500', '1000', '2500']
  },
  // 2. ARB / USDC: Camelot (1.1 bps) -> PancakeSwap (1 bps)
  {
    name: 'ARB/USDC: Camelot -> Pancake(1bps)',
    baseToken: 'USDC',
    altToken: 'ARB',
    venueA: 'camelot',
    feeA: 0,
    venueB: 'pancake',
    feeB: 100,
    testAmounts: ['100', '250', '500', '1000', '2500']
  },
  // 3. ARB / WETH: Uni(5bps) -> Pancake(1bps)
  {
    name: 'ARB/WETH: Uni(5bps) -> Pancake(1bps)',
    baseToken: 'WETH',
    altToken: 'ARB',
    venueA: 'uni',
    feeA: 500,
    venueB: 'pancake',
    feeB: 100,
    testAmounts: ['0.05', '0.1', '0.25', '0.5', '1.0']
  },
  // 4. ARB / WETH: Camelot -> Pancake(1bps)
  {
    name: 'ARB/WETH: Camelot -> Pancake(1bps)',
    baseToken: 'WETH',
    altToken: 'ARB',
    venueA: 'camelot',
    feeA: 0,
    venueB: 'pancake',
    feeB: 100,
    testAmounts: ['0.05', '0.1', '0.25', '0.5', '1.0']
  },
  // 5. GNS / USDC: Uni(5bps) -> Camelot(~60bps)
  {
    name: 'GNS/USDC: Uni(5bps) -> Camelot',
    baseToken: 'USDC',
    altToken: 'GNS',
    venueA: 'uni',
    feeA: 500,
    venueB: 'camelot',
    feeB: 0,
    testAmounts: ['50', '100', '250', '500']
  },
  // 6. GMX / USDC: Camelot(~45bps) -> Uni(30bps)
  {
    name: 'GMX/USDC: Camelot -> Uni(30bps)',
    baseToken: 'USDC',
    altToken: 'GMX',
    venueA: 'camelot',
    feeA: 0,
    venueB: 'uni',
    feeB: 3000,
    testAmounts: ['50', '100', '250', '500']
  },
  // 7. RDNT / WETH: Camelot(~55bps) -> Uni(30bps)
  {
    name: 'RDNT/WETH: Camelot -> Uni(30bps)',
    baseToken: 'WETH',
    altToken: 'RDNT',
    venueA: 'camelot',
    feeA: 0,
    venueB: 'uni',
    feeB: 3000,
    testAmounts: ['0.05', '0.1', '0.25', '0.5']
  }
];

async function quoteLeg(
  venue: 'uni' | 'pancake' | 'camelot',
  tokenIn: `0x${string}`,
  tokenOut: `0x${string}`,
  amountIn: bigint,
  fee: number
): Promise<bigint | null> {
  try {
    if (venue === 'uni') {
      const res = await client.simulateContract({
        address: UNI_QUOTER,
        abi: QUOTER_V2_ABI,
        functionName: 'quoteExactInputSingle',
        args: [{ tokenIn, tokenOut, amountIn, fee, sqrtPriceLimitX96: 0n }]
      });
      return res.result[0];
    } else if (venue === 'pancake') {
      const res = await client.simulateContract({
        address: PANCAKE_QUOTER,
        abi: QUOTER_V2_ABI,
        functionName: 'quoteExactInputSingle',
        args: [{ tokenIn, tokenOut, amountIn, fee, sqrtPriceLimitX96: 0n }]
      });
      return res.result[0];
    } else if (venue === 'camelot') {
      const res = await client.simulateContract({
        address: CAMELOT_QUOTER,
        abi: CAMELOT_QUOTER_ABI,
        functionName: 'quoteExactInputSingle',
        args: [tokenIn, tokenOut, amountIn, 0n]
      });
      return res.result[0];
    }
  } catch (err: any) {
    return null;
  }
  return null;
}

async function testRoute(route: TestRoute) {
  const baseAddr = TOKENS[route.baseToken];
  const altAddr = TOKENS[route.altToken];
  const baseDec = route.baseToken === 'USDC' ? 6 : 18;

  console.log(`\n================================================================`);
  console.log(`Testing Route: ${route.name}`);
  console.log(`Base: ${route.baseToken} | Alt: ${route.altToken}`);
  console.log(`Leg 1: Buy ${route.altToken} on ${route.venueA.toUpperCase()}`);
  console.log(`Leg 2: Sell ${route.altToken} on ${route.venueB.toUpperCase()}`);
  console.log(`================================================================`);

  for (const amtStr of route.testAmounts) {
    const borrowAmount = parseUnits(amtStr, baseDec);

    // Leg 1: Swap Base -> Alt
    const altReceived = await quoteLeg(route.venueA, baseAddr, altAddr, borrowAmount, route.feeA);
    if (!altReceived || altReceived === 0n) {
      console.log(`  Size ${amtStr.padStart(6)} ${route.baseToken}: Leg 1 quote failed / 0 liquidity.`);
      continue;
    }

    // Leg 2: Swap Alt -> Base
    const baseReturned = await quoteLeg(route.venueB, altAddr, baseAddr, altReceived, route.feeB);
    if (!baseReturned || baseReturned === 0n) {
      console.log(`  Size ${amtStr.padStart(6)} ${route.baseToken}: Leg 2 quote failed / 0 liquidity.`);
      continue;
    }

    // Profit calculation (Morpho flash loan has 0% fee)
    const netProfit = baseReturned - borrowAmount;
    const profitBps = (Number(netProfit) / Number(borrowAmount)) * 10000;
    const profitHuman = formatUnits(netProfit, baseDec);
    const isProfitable = netProfit > 0n;

    const flag = isProfitable ? '🚀 PROFITABLE' : '   Loss/Unprofitable';
    console.log(
      `  Size ${amtStr.padStart(6)} ${route.baseToken}: ` +
      `Out: ${formatUnits(baseReturned, baseDec).slice(0, 10)} ${route.baseToken} | ` +
      `Net: ${profitHuman.padStart(10)} ${route.baseToken} (${profitBps >= 0 ? '+' : ''}${profitBps.toFixed(1).padStart(6)} bps) | ${flag}`
    );
  }
}

async function main() {
  console.log('Simulating Real-World Flash Loan Arbitrage on Live Arbitrum Nitro RPC...');
  for (const route of CANDIDATE_ROUTES) {
    await testRoute(route);
  }
}

main().catch(console.error);
