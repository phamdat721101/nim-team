/**
 * test-lrt-and-fresh-tokens.ts
 *
 * Tests fresh Liquid Restaking Tokens (weETH, ezETH, rsETH) and stables (crvUSD, FRAX)
 * across Uniswap v3, PancakeSwap v3, and Camelot v3 on Arbitrum One.
 */

import { createPublicClient, http, getAddress, parseAbi, formatUnits, parseUnits } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({
  chain: arbitrum,
  transport: http(process.env.ARBITRUM_RPC_URL || 'https://arb1.arbitrum.io/rpc')
});

const UNI_QUOTER = getAddress('0x61fFE014bA17989E743c5F6cB21bF9697530B21e');
const PANCAKE_QUOTER = getAddress('0xB048Bbc1Ee6b733FFfCFb9e9CeF7375518e25997');
const CAMELOT_QUOTER = getAddress('0x0Fc73040b26E9bC8514fA028D998E73A254Fa76E');

const QUOTER_ABI = parseAbi([
  'function quoteExactInputSingle((address tokenIn, address tokenOut, uint256 amountIn, uint24 fee, uint160 sqrtPriceLimitX96)) external returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)'
]);

const CAMELOT_QUOTER_ABI = parseAbi([
  'function quoteExactInputSingle(address tokenIn, address tokenOut, uint256 amountIn, uint160 limitSqrtPrice) external returns (uint256 amountOut, uint16 fee)'
]);

const WETH = { address: getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1'), decimals: 18 };

const FRESH_LRTS = {
  weETH: { address: getAddress('0x35751007a407ca6FEFfE80b3cB397736D2cf4dbe'), decimals: 18 },
  ezETH: { address: getAddress('0x2416092f143378750bb29b79eD961ab195CcEea5'), decimals: 18 },
  rsETH: { address: getAddress('0x4186BFC76E2E237523CBC30FD220FE055156b41F'), decimals: 18 },
  crvUSD: { address: getAddress('0x498bf2b1e120fed3ad3d42ea2165e9b73f99c1e5'), decimals: 18 },
  FRAX: { address: getAddress('0x17fc002b466eec40dae837fc4be5c67993ddbd6f'), decimals: 18 }
};

enum Venue {
  PANCAKE = 0,
  CAMELOT = 1,
  UNI = 2
}

async function quoteHop(
  venue: Venue,
  tokenIn: { address: `0x${string}`; decimals: number },
  tokenOut: { address: `0x${string}`; decimals: number },
  amountIn: bigint,
  fee: number = 500
): Promise<bigint> {
  if (venue === Venue.UNI) {
    const q = await client.simulateContract({
      address: UNI_QUOTER,
      abi: QUOTER_ABI,
      functionName: 'quoteExactInputSingle',
      args: [{ tokenIn: tokenIn.address, tokenOut: tokenOut.address, amountIn, fee, sqrtPriceLimitX96: 0n }]
    });
    return q.result[0];
  } else if (venue === Venue.PANCAKE) {
    const q = await client.simulateContract({
      address: PANCAKE_QUOTER,
      abi: QUOTER_ABI,
      functionName: 'quoteExactInputSingle',
      args: [{ tokenIn: tokenIn.address, tokenOut: tokenOut.address, amountIn, fee, sqrtPriceLimitX96: 0n }]
    });
    return q.result[0];
  } else {
    const q = await client.simulateContract({
      address: CAMELOT_QUOTER,
      abi: CAMELOT_QUOTER_ABI,
      functionName: 'quoteExactInputSingle',
      args: [tokenIn.address, tokenOut.address, amountIn, 0n]
    });
    return q.result[0];
  }
}

async function main() {
  console.log('='.repeat(80));
  console.log('   SCANNING FRESH LRT TOKENS: weETH, ezETH, rsETH, crvUSD, FRAX                ');
  console.log('='.repeat(80));

  for (const [sym, t] of Object.entries(FRESH_LRTS)) {
    console.log(`\n--- Target: ${sym} against WETH ---`);
    for (const usd of [1000, 2000, 5000, 10000, 45000]) {
      const inWeth = parseUnits((usd / 2630.0).toFixed(6), 18);

      // Uni -> Pancake
      for (const fee of [100, 500]) {
        try {
          const out1 = await quoteHop(Venue.UNI, WETH, t, inWeth, fee);
          const back = await quoteHop(Venue.PANCAKE, t, WETH, out1, fee);
          const diffWeth = Number(formatUnits(back, 18)) - Number(formatUnits(inWeth, 18));
          const diffUsd = diffWeth * 2630.0;
          if (diffUsd > 0) {
            console.log(`🎉 PROFITABLE! Uni(${fee}) -> Pancake(${fee}) | In: $${usd} | Out: $${(usd + diffUsd).toFixed(2)} | Net: +$${diffUsd.toFixed(2)}`);
          } else if (usd <= 2000) {
            console.log(`  Uni(${fee}) -> Pancake(${fee}) | In: $${usd} | Net: $${diffUsd.toFixed(2)}`);
          }
        } catch {}

        try {
          const out1 = await quoteHop(Venue.PANCAKE, WETH, t, inWeth, fee);
          const back = await quoteHop(Venue.UNI, t, WETH, out1, fee);
          const diffWeth = Number(formatUnits(back, 18)) - Number(formatUnits(inWeth, 18));
          const diffUsd = diffWeth * 2630.0;
          if (diffUsd > 0) {
            console.log(`🎉 PROFITABLE! Pancake(${fee}) -> Uni(${fee}) | In: $${usd} | Out: $${(usd + diffUsd).toFixed(2)} | Net: +$${diffUsd.toFixed(2)}`);
          } else if (usd <= 2000) {
            console.log(`  Pancake(${fee}) -> Uni(${fee}) | In: $${usd} | Net: $${diffUsd.toFixed(2)}`);
          }
        } catch {}
      }

      // Uni -> Camelot
      try {
        const out1 = await quoteHop(Venue.UNI, WETH, t, inWeth, 500);
        const back = await quoteHop(Venue.CAMELOT, t, WETH, out1, 0);
        const diffWeth = Number(formatUnits(back, 18)) - Number(formatUnits(inWeth, 18));
        const diffUsd = diffWeth * 2630.0;
        if (diffUsd > 0) {
          console.log(`🎉 PROFITABLE! Uni(500) -> Camelot | In: $${usd} | Out: $${(usd + diffUsd).toFixed(2)} | Net: +$${diffUsd.toFixed(2)}`);
        } else if (usd <= 2000) {
          console.log(`  Uni(500) -> Camelot | In: $${usd} | Net: $${diffUsd.toFixed(2)}`);
        }
      } catch {}

      // Camelot -> Uni
      try {
        const out1 = await quoteHop(Venue.CAMELOT, WETH, t, inWeth, 0);
        const back = await quoteHop(Venue.UNI, t, WETH, out1, 500);
        const diffWeth = Number(formatUnits(back, 18)) - Number(formatUnits(inWeth, 18));
        const diffUsd = diffWeth * 2630.0;
        if (diffUsd > 0) {
          console.log(`🎉 PROFITABLE! Camelot -> Uni(500) | In: $${usd} | Out: $${(usd + diffUsd).toFixed(2)} | Net: +$${diffUsd.toFixed(2)}`);
        } else if (usd <= 2000) {
          console.log(`  Camelot -> Uni(500) | In: $${usd} | Net: $${diffUsd.toFixed(2)}`);
        }
      } catch {}
    }
  }
}

main().catch(console.error);
