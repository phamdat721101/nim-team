import { createPublicClient, http, parseUnits, formatUnits, getAddress, parseAbi } from 'viem';
import { arbitrum } from 'viem/chains';

const RPC_URL = process.env.ARBITRUM_RPC_URL || 'https://arb1.arbitrum.io/rpc';
const client = createPublicClient({
  chain: arbitrum,
  transport: http(RPC_URL)
});

const PANCAKE_QUOTER = getAddress('0xB048Bbc1Ee6b733FFfCFb9e9CeF7375518e25997');
const CAMELOT_QUOTER = getAddress('0x0fcABEB6674f92Da959981887e45eB87f4625bEc');

const TOKENS = {
  USDC: getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831'),
  ARB: getAddress('0x912CE59144191C1204E64559FE8253a0e49E6548'),
  WETH: getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1'),
  weETH: getAddress('0x35751007a407ca6FEFfE80b3cB397736D2cf4dbe')
};

const PANCAKE_QUOTER_ABI = parseAbi([
  'function quoteExactInputSingle((address tokenIn, address tokenOut, uint256 amountIn, uint24 fee, uint160 sqrtPriceLimitX96)) external returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)'
]);

const CAMELOT_QUOTER_ABI = parseAbi([
  'function quoteExactInputSingle(address tokenIn, address tokenOut, uint256 amountIn, uint160 limitSqrtPrice) external returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)'
]);

async function diagnose() {
  console.log('Testing ARB / USDC: Buy on PancakeSwap 100 fee -> Sell on Camelot v3:');
  const amountsUsd = [500, 250, 100, 50, 25];

  for (const amt of amountsUsd) {
    const flashAmount = parseUnits(amt.toString(), 6); // USDC 6 dec
    try {
      // 1. Leg 1: Swap USDC -> ARB on PancakeSwap 100 (1 bps)
      const q1 = await client.simulateContract({
        address: PANCAKE_QUOTER,
        abi: PANCAKE_QUOTER_ABI,
        functionName: 'quoteExactInputSingle',
        args: [{
          tokenIn: TOKENS.USDC,
          tokenOut: TOKENS.ARB,
          amountIn: flashAmount,
          fee: 100,
          sqrtPriceLimitX96: 0n
        }]
      });
      const arbReceived = q1.result[0];

      // 2. Leg 2: Sell ARB -> USDC on Camelot v3
      const q2 = await client.simulateContract({
        address: CAMELOT_QUOTER,
        abi: CAMELOT_QUOTER_ABI,
        functionName: 'quoteExactInputSingle',
        args: [TOKENS.ARB, TOKENS.USDC, arbReceived, 0n]
      });
      const usdcEnding = q2.result[0];
      const netDiff = Number(formatUnits(usdcEnding - flashAmount, 6));
      const bps = (netDiff / amt) * 10000;
      console.log(`  Size $${amt}: Flash: ${amt} USDC | Leg 1 ARB: ${Number(formatUnits(arbReceived, 18)).toFixed(2)} | Leg 2 USDC: ${Number(formatUnits(usdcEnding, 6)).toFixed(4)} | Net: ${netDiff > 0 ? '+' : ''}${netDiff.toFixed(4)} USDC (${bps > 0 ? '+' : ''}${bps.toFixed(1)} bps)`);
    } catch (err: any) {
      console.log(`  Size $${amt} error:`, err.shortMessage || err.message);
    }
  }

  console.log('\nTesting reverse: Buy on Camelot v3 -> Sell on PancakeSwap 100 fee:');
  for (const amt of amountsUsd) {
    const flashAmount = parseUnits(amt.toString(), 6);
    try {
      // Leg 1: USDC -> ARB on Camelot
      const q1 = await client.simulateContract({
        address: CAMELOT_QUOTER,
        abi: CAMELOT_QUOTER_ABI,
        functionName: 'quoteExactInputSingle',
        args: [TOKENS.USDC, TOKENS.ARB, flashAmount, 0n]
      });
      const arbReceived = q1.result[0];

      // Leg 2: ARB -> USDC on PancakeSwap
      const q2 = await client.simulateContract({
        address: PANCAKE_QUOTER,
        abi: PANCAKE_QUOTER_ABI,
        functionName: 'quoteExactInputSingle',
        args: [{
          tokenIn: TOKENS.ARB,
          tokenOut: TOKENS.USDC,
          amountIn: arbReceived,
          fee: 100,
          sqrtPriceLimitX96: 0n
        }]
      });
      const usdcEnding = q2.result[0];
      const netDiff = Number(formatUnits(usdcEnding - flashAmount, 6));
      const bps = (netDiff / amt) * 10000;
      console.log(`  Size $${amt}: Flash: ${amt} USDC | Leg 1 ARB: ${Number(formatUnits(arbReceived, 18)).toFixed(2)} | Leg 2 USDC: ${Number(formatUnits(usdcEnding, 6)).toFixed(4)} | Net: ${netDiff > 0 ? '+' : ''}${netDiff.toFixed(4)} USDC (${bps > 0 ? '+' : ''}${bps.toFixed(1)} bps)`);
    } catch (err: any) {
      console.log(`  Size $${amt} error:`, err.shortMessage || err.message);
    }
  }
}

diagnose().catch(console.error);
