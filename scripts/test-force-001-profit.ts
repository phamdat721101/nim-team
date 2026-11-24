/**
 * test-force-001-profit.ts
 *
 * Scans low-friction pools (1-bps fee tier, StableSwaps, and micro-volatility pairs)
 * to search for any route where Ending Balance >= Starting Balance + 0.01 USD!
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
  USDT: getAddress('0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9'),
  WETH: getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1'),
  ARB: getAddress('0x912CE59144191C1204E64559FE8253a0e49E6548'),
  USDe: getAddress('0x5d3a1Ff2b6BAb83b63cd9AD0787074081a52ef34')
};

const UNI_QUOTER_V2 = getAddress('0x61fFE014bA17989E743c5F6cB21bF9697530B21e');
const UNI_QUOTER_ABI = parseAbi([
  'function quoteExactInputSingle((address tokenIn, address tokenOut, uint256 amountIn, uint24 fee, uint160 sqrtPriceLimitX96)) external returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)'
]);

async function main() {
  console.log('========================================================================');
  console.log('   SCANNING FOR FLASH LOAN ROUTE YIELDING >= +$0.01 USD NET TOKENS     ');
  console.log('========================================================================\n');

  const testRoutes = [
    // 1-bps pools (Fee: 100 = 0.01%)
    { inToken: TOKENS.USDC, outToken: TOKENS.USDT, inSym: 'USDC', outSym: 'USDT', inDec: 6, outDec: 6, fee: 100 },
    { inToken: TOKENS.USDT, outToken: TOKENS.USDC, inSym: 'USDT', outSym: 'USDC', inDec: 6, outDec: 6, fee: 100 },
    { inToken: TOKENS.USDC, outToken: TOKENS.USDe, inSym: 'USDC', outSym: 'USDe', inDec: 6, outDec: 18, fee: 100 },
    { inToken: TOKENS.USDe, outToken: TOKENS.USDC, inSym: 'USDe', outSym: 'USDC', inDec: 18, outDec: 6, fee: 100 },
    // 5-bps pools
    { inToken: TOKENS.USDC, outToken: TOKENS.WETH, inSym: 'USDC', outSym: 'WETH', inDec: 6, outDec: 18, fee: 500 },
    { inToken: TOKENS.WETH, outToken: TOKENS.USDC, inSym: 'WETH', outSym: 'USDC', inDec: 18, outDec: 6, fee: 500 }
  ];

  const testSizesUsd = [10, 25, 50, 100, 250, 500, 1000];

  for (const r of testRoutes) {
    console.log(`\nEvaluating: ${r.inSym} -> ${r.outSym} -> ${r.inSym} (Fee: ${r.fee / 100} bps)`);

    for (const sizeUsd of testSizesUsd) {
      try {
        let inAmountWei: bigint;
        if (r.inDec === 18) {
          inAmountWei = parseUnits((sizeUsd / 2720).toFixed(8), 18);
        } else {
          inAmountWei = parseUnits(sizeUsd.toString(), r.inDec);
        }

        // Leg 1
        const leg1 = await client.simulateContract({
          address: UNI_QUOTER_V2,
          abi: UNI_QUOTER_ABI,
          functionName: 'quoteExactInputSingle',
          args: [{
            tokenIn: r.inToken,
            tokenOut: r.outToken,
            amountIn: inAmountWei,
            fee: r.fee,
            sqrtPriceLimitX96: 0n
          }]
        });
        const outAmount = leg1.result[0];

        // Leg 2
        const leg2 = await client.simulateContract({
          address: UNI_QUOTER_V2,
          abi: UNI_QUOTER_ABI,
          functionName: 'quoteExactInputSingle',
          args: [{
            tokenIn: r.outToken,
            tokenOut: r.inToken,
            amountIn: outAmount,
            fee: r.fee,
            sqrtPriceLimitX96: 0n
          }]
        });
        const returnedAmount = leg2.result[0];

        let returnedUsd: number;
        let actualInUsd: number;
        if (r.inDec === 18) {
          returnedUsd = Number(formatUnits(returnedAmount, 18)) * 2720;
          actualInUsd = Number(formatUnits(inAmountWei, 18)) * 2720;
        } else {
          returnedUsd = Number(formatUnits(returnedAmount, r.inDec));
          actualInUsd = Number(formatUnits(inAmountWei, r.inDec));
        }

        const netProfitUsd = returnedUsd - actualInUsd;
        const sign = netProfitUsd >= 0 ? '+' : '';
        const tag = netProfitUsd >= 0.01 ? '🎯 TARGET HIT (>= +$0.01)!' : (netProfitUsd >= 0 ? '⚠️ BREAKEVEN' : 'LOSS');

        console.log(`  Size: $${sizeUsd.toString().padStart(4)} | Out: $${returnedUsd.toFixed(4)} | Net: ${sign}$${netProfitUsd.toFixed(4)} USD [${tag}]`);
      } catch (err: any) {
        console.log(`  Size: $${sizeUsd} quote error: ${err.shortMessage || err.message}`);
      }
    }
  }

  console.log('\n========================================================================\n');
}

main().catch(console.error);
