import { createPublicClient, http, parseUnits, formatUnits, getAddress, parseAbi } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

const TOKENS = {
  ARB: getAddress('0x912CE59144191C1204E64559FE8253a0e49E6548'),
  USDC: getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831')
};

// Pancake Quoter (Arbitrum One): 0xB048Bbc1Ee6b733FFfCFb9e9CeF7375518e25997
// Uni v3 Quoter V2: 0x61fFE014bA17989E743c5F6cB21bF9697530B21e
const UNI_QUOTER_V2 = getAddress('0x61fFE014bA17989E743c5F6cB21bF9697530B21e');
const PANCAKE_QUOTER = getAddress('0xB048Bbc1Ee6b733FFfCFb9e9CeF7375518e25997');

const QUOTER_ABI = parseAbi([
  'function quoteExactInputSingle((address tokenIn, address tokenOut, uint256 amountIn, uint24 fee, uint160 sqrtPriceLimitX96)) external returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)'
]);

async function testArbUsdc() {
  console.log('=== TESTING ROUTE: BUY ARB ON PANCAKE 100 -> SELL ARB ON UNI 500 ===');
  const sizesUsd = [25, 50, 100, 200, 300, 500, 1000];

  for (const size of sizesUsd) {
    const usdcIn = parseUnits(size.toString(), 6);
    try {
      // 1. Buy ARB on Pancake 100
      const q1 = await client.simulateContract({
        address: PANCAKE_QUOTER,
        abi: QUOTER_ABI,
        functionName: 'quoteExactInputSingle',
        args: [{
          tokenIn: TOKENS.USDC,
          tokenOut: TOKENS.ARB,
          amountIn: usdcIn,
          fee: 100,
          sqrtPriceLimitX96: 0n
        }]
      });
      const arbOut = q1.result[0];

      // 2. Sell ARB on Uni 500
      const q2 = await client.simulateContract({
        address: UNI_QUOTER_V2,
        abi: QUOTER_ABI,
        functionName: 'quoteExactInputSingle',
        args: [{
          tokenIn: TOKENS.ARB,
          tokenOut: TOKENS.USDC,
          amountIn: arbOut,
          fee: 500,
          sqrtPriceLimitX96: 0n
        }]
      });
      const usdcEnding = q2.result[0];

      const diffUsdc = Number(formatUnits(usdcEnding - usdcIn, 6));
      const bps = (diffUsdc / size) * 10000;
      const sign = diffUsdc >= 0 ? '+' : '';
      console.log(`Size $${size.toString().padStart(4)}: ARB Bought = ${formatUnits(arbOut, 18).slice(0, 8)} | USDC Out = ${formatUnits(usdcEnding, 6)} | Net: ${sign}$${diffUsdc.toFixed(4)} USD (${sign}${bps.toFixed(1)} bps)`);
    } catch (e: any) {
      console.log(`Size $${size} error:`, e.shortMessage || e.message);
    }
  }

  console.log('\n=== TESTING REVERSE: BUY ARB ON UNI 500 -> SELL ARB ON PANCAKE 100 ===');
  for (const size of sizesUsd) {
    const usdcIn = parseUnits(size.toString(), 6);
    try {
      // 1. Buy ARB on Uni 500
      const q1 = await client.simulateContract({
        address: UNI_QUOTER_V2,
        abi: QUOTER_ABI,
        functionName: 'quoteExactInputSingle',
        args: [{
          tokenIn: TOKENS.USDC,
          tokenOut: TOKENS.ARB,
          amountIn: usdcIn,
          fee: 500,
          sqrtPriceLimitX96: 0n
        }]
      });
      const arbOut = q1.result[0];

      // 2. Sell ARB on Pancake 100
      const q2 = await client.simulateContract({
        address: PANCAKE_QUOTER,
        abi: QUOTER_ABI,
        functionName: 'quoteExactInputSingle',
        args: [{
          tokenIn: TOKENS.ARB,
          tokenOut: TOKENS.USDC,
          amountIn: arbOut,
          fee: 100,
          sqrtPriceLimitX96: 0n
        }]
      });
      const usdcEnding = q2.result[0];

      const diffUsdc = Number(formatUnits(usdcEnding - usdcIn, 6));
      const bps = (diffUsdc / size) * 10000;
      const sign = diffUsdc >= 0 ? '+' : '';
      console.log(`Size $${size.toString().padStart(4)}: ARB Bought = ${formatUnits(arbOut, 18).slice(0, 8)} | USDC Out = ${formatUnits(usdcEnding, 6)} | Net: ${sign}$${diffUsdc.toFixed(4)} USD (${sign}${bps.toFixed(1)} bps)`);
    } catch (e: any) {
      console.log(`Size $${size} error:`, e.shortMessage || e.message);
    }
  }
}

testArbUsdc().catch(console.error);
