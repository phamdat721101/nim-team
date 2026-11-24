import { createPublicClient, http, getAddress, parseAbi, parseUnits, formatUnits } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

const UNI_QUOTER = getAddress('0x61fFE014bA17989E743c5F6cB21bF9697530B21e');
const CAM_QUOTER = getAddress('0x0Fc73040b26E9bC8514fA028D998E73A254Fa76E');
const PAN_QUOTER = getAddress('0xB048Bbc1Ee6b733FFfCFb9e9CeF7375518e25997');

const QUOTER_ABI = parseAbi([
  'function quoteExactInputSingle((address tokenIn, address tokenOut, uint256 amountIn, uint24 fee, uint160 sqrtPriceLimitX96)) external returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)'
]);
const CAM_ABI = parseAbi([
  'function quoteExactInputSingle(address tokenIn, address tokenOut, uint256 amountIn, uint160 limitSqrtPrice) external returns (uint256 amountOut, uint16 fee)'
]);

const USDC  = getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831');
const LINK  = getAddress('0xf97f4df75117a78c1A5a0DBb814Af92458539FB4');
const GMX   = getAddress('0xfc5A1A6EB076a2C7aD06eD22C90d7E710E35ad0a');
const UNI   = getAddress('0xFa7F8980b0f1E64A2062791cc3b0871572f1f7f0');
const AAVE  = getAddress('0xba5DdD1f9d7F570dc94a51479a000E3BCE967196');
const MAGIC = getAddress('0x539bde0d7dbd336b79148aa742883198bbf60342');

async function quoteUni(tokenIn: `0x${string}`, tokenOut: `0x${string}`, amountIn: bigint, fee: number): Promise<bigint | null> {
  try {
    const q = await client.simulateContract({
      address: UNI_QUOTER,
      abi: QUOTER_ABI,
      functionName: 'quoteExactInputSingle',
      args: [{ tokenIn, tokenOut, amountIn, fee, sqrtPriceLimitX96: 0n }]
    });
    return q.result[0];
  } catch {
    return null;
  }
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
  } catch {
    return null;
  }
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
  } catch {
    return null;
  }
}

async function testRoute(name: string, hop1: (amt: bigint) => Promise<bigint | null>, hop2: (amt: bigint) => Promise<bigint | null>, hop3: (amt: bigint) => Promise<bigint | null>, sizes: number[]) {
  console.log(`\n================================================================`);
  console.log(`Evaluating Route: ${name}`);
  console.log(`================================================================`);
  for (const s of sizes) {
    const inAmt = parseUnits(s.toString(), 6);
    const out1 = await hop1(inAmt);
    if (!out1) {
      console.log(`  Size $${s.toLocaleString()}: Hop 1 failed (insufficient liquidity)`);
      continue;
    }
    const out2 = await hop2(out1);
    if (!out2) {
      console.log(`  Size $${s.toLocaleString()}: Hop 2 failed (insufficient liquidity)`);
      continue;
    }
    const out3 = await hop3(out2);
    if (!out3) {
      console.log(`  Size $${s.toLocaleString()}: Hop 3 failed (insufficient liquidity)`);
      continue;
    }

    const netUsd = Number(formatUnits(out3, 6)) - s;
    const bps = (netUsd / s) * 10000;
    console.log(`  Size $${s.toLocaleString().padStart(6)}: Out = $${formatUnits(out3, 6).padStart(10)} | Net = ${netUsd >= 0 ? '+' : ''}$${netUsd.toFixed(4).padStart(8)} (${bps.toFixed(2)} bps)`);
  }
}

async function main() {
  const sizes = [50000, 10000, 1000, 100, 10, 1];

  // Route 1: USDC -> LINK (Uni 500) -> GMX (Uni 3000) -> USDC (Uni 3000)
  await testRoute(
    'USDC -> LINK (Uni 500) -> GMX (Uni 3000) -> USDC (Uni 3000)',
    (amt) => quoteUni(USDC, LINK, amt, 500),
    (amt) => quoteUni(LINK, GMX, amt, 3000),
    (amt) => quoteUni(GMX, USDC, amt, 3000),
    sizes
  );

  // Route 2: USDC -> GMX (Uni 3000) -> LINK (Uni 3000) -> USDC (Uni 500)
  await testRoute(
    'USDC -> GMX (Uni 3000) -> LINK (Uni 3000) -> USDC (Uni 500)',
    (amt) => quoteUni(USDC, GMX, amt, 3000),
    (amt) => quoteUni(GMX, LINK, amt, 3000),
    (amt) => quoteUni(LINK, USDC, amt, 500),
    sizes
  );

  // Route 3: USDC -> UNI (Uni 3000) -> AAVE (Uni 3000) -> USDC (Uni 3000)
  await testRoute(
    'USDC -> UNI (Uni 3000) -> AAVE (Uni 3000) -> USDC (Uni 3000)',
    (amt) => quoteUni(USDC, UNI, amt, 3000),
    (amt) => quoteUni(UNI, AAVE, amt, 3000),
    (amt) => quoteUni(AAVE, USDC, amt, 3000),
    sizes
  );

  // Route 4: USDC -> AAVE (Uni 3000) -> UNI (Uni 3000) -> USDC (Uni 3000)
  await testRoute(
    'USDC -> AAVE (Uni 3000) -> UNI (Uni 3000) -> USDC (Uni 3000)',
    (amt) => quoteUni(USDC, AAVE, amt, 3000),
    (amt) => quoteUni(AAVE, UNI, amt, 3000),
    (amt) => quoteUni(UNI, USDC, amt, 3000),
    sizes
  );

  // Route 5: USDC -> GMX (Uni 3000) -> MAGIC (Uni 10000) -> USDC (Uni 3000)
  await testRoute(
    'USDC -> GMX (Uni 3000) -> MAGIC (Uni 10000) -> USDC (Uni 3000)',
    (amt) => quoteUni(USDC, GMX, amt, 3000),
    (amt) => quoteUni(GMX, MAGIC, amt, 10000),
    (amt) => quoteUni(MAGIC, USDC, amt, 3000),
    sizes
  );
}

main().catch(console.error);
