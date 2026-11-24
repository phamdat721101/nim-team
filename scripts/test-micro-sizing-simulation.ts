/**
 * test-micro-sizing-simulation.ts
 *
 * Tests whether micro-sizing ($50, $75, $100, $150, $250) on pairs showing
 * wide raw spreads (+50 to +180 bps on GMX/USDC, GNS/USDC, ARB/USDC) can
 * overcome price impact and yield >= +$0.50 USD net cash profit!
 */

import {
  createPublicClient,
  http,
  getAddress,
  parseUnits,
  formatUnits,
  parseAbi
} from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({
  chain: arbitrum,
  transport: http('https://arb1.arbitrum.io/rpc')
});

const TOKENS = {
  USDC: getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831'),
  GMX: getAddress('0xfc5A1A6EB076a2C7aD06eD22C90d7E710E35ad0a'),
  GNS: getAddress('0x18c11FD286C5EC11c3b683Caa813B77f5163A122'),
  ARB: getAddress('0x912CE59144191C1204E64559FE8253a0e49E6548'),
  WETH: getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1')
};

const UNI_QUOTER_V2 = getAddress('0x61fFE014bA17989E743c5F6cB21bF9697530B21e');
const UNI_QUOTER_ABI = parseAbi([
  'function quoteExactInputSingle((address tokenIn, address tokenOut, uint256 amountIn, uint24 fee, uint160 sqrtPriceLimitX96)) external returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)'
]);

const CAMELOT_QUOTER = getAddress('0x0e3A2A1f2146d86A604adc220b4967A898D7Fe07');
const CAMELOT_QUOTER_ABI = parseAbi([
  'function quoteExactInputSingle(address tokenIn, address tokenOut, uint256 amountIn, uint160 limitSqrtPrice) external returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)'
]);

async function main() {
  console.log('========================================================================');
  console.log('   MICRO-SIZING LADDER SIMULATION AUDIT ($50 TO $350 USD)               ');
  console.log('========================================================================\n');

  const pairsToTest = [
    {
      name: 'GMX / USDC',
      flashToken: TOKENS.USDC,
      targetToken: TOKENS.GMX,
      flashDecimals: 6,
      targetDecimals: 18,
      uniFee: 3000
    },
    {
      name: 'GNS / USDC',
      flashToken: TOKENS.USDC,
      targetToken: TOKENS.GNS,
      flashDecimals: 6,
      targetDecimals: 18,
      uniFee: 500
    },
    {
      name: 'ARB / USDC',
      flashToken: TOKENS.USDC,
      targetToken: TOKENS.ARB,
      flashDecimals: 6,
      targetDecimals: 18,
      uniFee: 500
    }
  ];

  const microSizes = [35, 50, 75, 100, 150, 200, 350];

  for (const pair of pairsToTest) {
    console.log(`\n------------------------------------------------------------------------`);
    console.log(`Testing Pair: ${pair.name}`);
    console.log(`------------------------------------------------------------------------`);

    for (const sizeUsd of microSizes) {
      const amountInWei = parseUnits(sizeUsd.toString(), pair.flashDecimals);

      // Route 1: Buy on Uniswap v3 -> Sell on Camelot v3
      try {
        const uBuyQuote = await client.simulateContract({
          address: UNI_QUOTER_V2,
          abi: UNI_QUOTER_ABI,
          functionName: 'quoteExactInputSingle',
          args: [{
            tokenIn: pair.flashToken,
            tokenOut: pair.targetToken,
            amountIn: amountInWei,
            fee: pair.uniFee,
            sqrtPriceLimitX96: 0n
          }]
        });
        const targetTokensReceived = uBuyQuote.result[0];

        // Sell targetTokens on Camelot v3
        const cSellQuote = await client.simulateContract({
          address: CAMELOT_QUOTER,
          abi: CAMELOT_QUOTER_ABI,
          functionName: 'quoteExactInputSingle',
          args: [pair.targetToken, pair.flashToken, targetTokensReceived, 0n]
        });
        const returnedUsdc = Number(formatUnits(cSellQuote.result[0], pair.flashDecimals));
        const netProfit = returnedUsdc - sizeUsd;
        const sign = netProfit >= 0 ? '+' : '';
        console.log(`  [Uni -> Camelot] Size: $${sizeUsd.toString().padStart(3)} | Returned: $${returnedUsdc.toFixed(2)} | Net PnL: ${sign}$${netProfit.toFixed(3)} USD`);
      } catch (err: any) {
        console.log(`  [Uni -> Camelot] Size: $${sizeUsd.toString().padStart(3)} failed: ${err.shortMessage || err.message}`);
      }

      // Route 2: Buy on Camelot v3 -> Sell on Uniswap v3
      try {
        const cBuyQuote = await client.simulateContract({
          address: CAMELOT_QUOTER,
          abi: CAMELOT_QUOTER_ABI,
          functionName: 'quoteExactInputSingle',
          args: [pair.flashToken, pair.targetToken, amountInWei, 0n]
        });
        const targetTokensReceived = cBuyQuote.result[0];

        // Sell targetTokens on Uniswap v3
        const uSellQuote = await client.simulateContract({
          address: UNI_QUOTER_V2,
          abi: UNI_QUOTER_ABI,
          functionName: 'quoteExactInputSingle',
          args: [{
            tokenIn: pair.targetToken,
            tokenOut: pair.flashToken,
            amountIn: targetTokensReceived,
            fee: pair.uniFee,
            sqrtPriceLimitX96: 0n
          }]
        });
        const returnedUsdc = Number(formatUnits(uSellQuote.result[0], pair.flashDecimals));
        const netProfit = returnedUsdc - sizeUsd;
        const sign = netProfit >= 0 ? '+' : '';
        console.log(`  [Camelot -> Uni] Size: $${sizeUsd.toString().padStart(3)} | Returned: $${returnedUsdc.toFixed(2)} | Net PnL: ${sign}$${netProfit.toFixed(3)} USD`);
      } catch (err: any) {
        console.log(`  [Camelot -> Uni] Size: $${sizeUsd.toString().padStart(3)} failed: ${err.shortMessage || err.message}`);
      }
    }
  }

  console.log('\n========================================================================\n');
}

main().catch(console.error);
