import { createPublicClient, http, parseUnits, formatUnits, getAddress, parseAbi } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });
const UNI_QUOTER = getAddress('0x61fFE014bA17989E743c5F6cB21bF9697530B21e');
const UNI_QUOTER_ABI = parseAbi([
  'function quoteExactInputSingle((address tokenIn, address tokenOut, uint256 amountIn, uint24 fee, uint160 sqrtPriceLimitX96)) external returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)'
]);

const USDC = getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831');
const WETH = getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1');
const WBTC = getAddress('0x2f2a2543B76A4166549F7aaB2e75Bef0aefC5B0f');
const tBTC = getAddress('0x6c84a8f1c29108F47a79964b5Fe888D4f4D0dE40');

async function quote(tIn: `0x${string}`, tOut: `0x${string}`, amt: bigint, fee: number): Promise<bigint> {
  const q = await client.simulateContract({
    address: UNI_QUOTER, abi: UNI_QUOTER_ABI, functionName: 'quoteExactInputSingle',
    args: [{ tokenIn: tIn, tokenOut: tOut, amountIn: amt, fee, sqrtPriceLimitX96: 0n }]
  });
  return q.result[0];
}

async function testCurve() {
  const sizes = [50, 150, 450, 1200, 2600, 5800, 12500, 25000, 50000, 85000];
  console.log('================================================================================');
  console.log('tBTC 4-HOP CONTINUOUS FUNDING CURVE: USDC -> WBTC (500) -> tBTC (100) -> WETH (500) -> USDC (500)');
  console.log('================================================================================\n');
  for (const s of sizes) {
    const inAmt = parseUnits(s.toString(), 6);
    try {
      const h1 = await quote(USDC, WBTC, inAmt, 500);
      const h2 = await quote(WBTC, tBTC, h1, 100);
      const h3 = await quote(tBTC, WETH, h2, 500);
      const h4 = await quote(WETH, USDC, h3, 500);
      const diff = Number(formatUnits(h4 - inAmt, 6));
      const bps = (diff / s) * 10000;
      console.log(`Borrow: $${s.toString().padEnd(6)} | Output: ${Number(formatUnits(h4, 6)).toFixed(2).padEnd(9)} USDC | Net Diff: ${diff > 0 ? '+' : ''}${diff.toFixed(2).padEnd(7)} USDC | Net Edge: ${bps.toFixed(2)} bps`);
    } catch (e: any) {
      console.log(`Borrow: $${s.toString().padEnd(6)} | Reverted (Pool liquidity depth exhausted)`);
    }
  }
}

testCurve().catch(console.error);
