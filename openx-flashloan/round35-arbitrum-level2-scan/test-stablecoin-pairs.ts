/**
 * test-stablecoin-pairs.ts
 *
 * Tests stablecoin pairs on Arbitrum One: USDC, USDT, DAI, USDe
 * with low fee tiers (100 = 1 bp, 500 = 5 bps) for sizes >= $1,000 USD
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

const TOKENS = {
  USDC: { address: getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831'), decimals: 6 },
  USDT: { address: getAddress('0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9'), decimals: 6 },
  DAI:  { address: getAddress('0xDA10009cBd5D07dd0CeCc66161FC93D7c9000da1'), decimals: 18 },
  USDe: { address: getAddress('0x5d3a1Ff2b6BAb83b63cd9AD0787074081a52ef34'), decimals: 18 }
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
  fee: number = 100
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
    // Camelot
    const q = await client.simulateContract({
      address: CAMELOT_QUOTER,
      abi: CAMELOT_QUOTER_ABI,
      functionName: 'quoteExactInputSingle',
      args: [tokenIn.address, tokenOut.address, amountIn, 0n]
    });
    return q.result[0];
  }
}

async function runStableScan() {
  console.log('='.repeat(80));
  console.log('   STABLECOIN PAIRS SCAN: USDC <-> USDT, USDC <-> DAI, USDC <-> USDe            ');
  console.log('='.repeat(80));

  const testAmountsUsd = [1000, 2000, 5000, 10000, 50000, 105000];

  const pairs = [
    { name: 'USDC <-> USDT', base: TOKENS.USDC, quote: TOKENS.USDT, fees: [100, 500] },
    { name: 'USDC <-> DAI', base: TOKENS.USDC, quote: TOKENS.DAI, fees: [100, 500] },
    { name: 'USDT <-> DAI', base: TOKENS.USDT, quote: TOKENS.DAI, fees: [100, 500] },
    { name: 'USDC <-> USDe', base: TOKENS.USDC, quote: TOKENS.USDe, fees: [100, 500] }
  ];

  for (const p of pairs) {
    console.log(`\n--- Pair: ${p.name} ---`);
    for (const fee of p.fees) {
      for (const usd of testAmountsUsd) {
        const amtIn = parseUnits(usd.toString(), p.base.decimals);
        // Uni (fee) -> Pancake (fee)
        try {
          const out1 = await quoteHop(Venue.UNI, p.base, p.quote, amtIn, fee);
          const back = await quoteHop(Venue.PANCAKE, p.quote, p.base, out1, fee);
          const diff = Number(formatUnits(back, p.base.decimals)) - usd;
          if (diff > 0) {
            console.log(`🎉 PROFITABLE! Uni(${fee}) -> Pancake(${fee}) | In: $${usd} | Out: $${(usd + diff).toFixed(2)} | Net: +$${diff.toFixed(2)}`);
          } else if (usd <= 2000) {
            console.log(`  Uni(${fee}) -> Pancake(${fee}) | In: $${usd} | Out: $${(usd + diff).toFixed(2)} | Net: $${diff.toFixed(2)}`);
          }
        } catch {}

        // Pancake (fee) -> Uni (fee)
        try {
          const out1 = await quoteHop(Venue.PANCAKE, p.base, p.quote, amtIn, fee);
          const back = await quoteHop(Venue.UNI, p.quote, p.base, out1, fee);
          const diff = Number(formatUnits(back, p.base.decimals)) - usd;
          if (diff > 0) {
            console.log(`🎉 PROFITABLE! Pancake(${fee}) -> Uni(${fee}) | In: $${usd} | Out: $${(usd + diff).toFixed(2)} | Net: +$${diff.toFixed(2)}`);
          } else if (usd <= 2000) {
            console.log(`  Pancake(${fee}) -> Uni(${fee}) | In: $${usd} | Out: $${(usd + diff).toFixed(2)} | Net: $${diff.toFixed(2)}`);
          }
        } catch {}

        // Uni (fee) -> Camelot
        try {
          const out1 = await quoteHop(Venue.UNI, p.base, p.quote, amtIn, fee);
          const back = await quoteHop(Venue.CAMELOT, p.quote, p.base, out1, 0);
          const diff = Number(formatUnits(back, p.base.decimals)) - usd;
          if (diff > 0) {
            console.log(`🎉 PROFITABLE! Uni(${fee}) -> Camelot | In: $${usd} | Out: $${(usd + diff).toFixed(2)} | Net: +$${diff.toFixed(2)}`);
          } else if (usd <= 2000) {
            console.log(`  Uni(${fee}) -> Camelot | In: $${usd} | Out: $${(usd + diff).toFixed(2)} | Net: $${diff.toFixed(2)}`);
          }
        } catch {}

        // Camelot -> Uni (fee)
        try {
          const out1 = await quoteHop(Venue.CAMELOT, p.base, p.quote, amtIn, 0);
          const back = await quoteHop(Venue.UNI, p.quote, p.base, out1, fee);
          const diff = Number(formatUnits(back, p.base.decimals)) - usd;
          if (diff > 0) {
            console.log(`🎉 PROFITABLE! Camelot -> Uni(${fee}) | In: $${usd} | Out: $${(usd + diff).toFixed(2)} | Net: +$${diff.toFixed(2)}`);
          } else if (usd <= 2000) {
            console.log(`  Camelot -> Uni(${fee}) | In: $${usd} | Out: $${(usd + diff).toFixed(2)} | Net: $${diff.toFixed(2)}`);
          }
        } catch {}
      }
    }
  }
}

runStableScan().catch(err => {
  console.error('Stable scan error:', err);
  process.exit(1);
});
