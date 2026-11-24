/**
 * test-triangular-and-multisplit.ts
 *
 * Scans triangular and multi-split arbitrage routes on Arbitrum One
 * testing swap sizes >= $1,000 USD (up to $118k / 95% allocation)
 * across fresh tokens: WBTC, DAI, GMX, PENDLE, MAGIC, USDe.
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
  WETH: { address: getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1'), decimals: 18 },
  USDC: { address: getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831'), decimals: 6 },
  USDT: { address: getAddress('0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9'), decimals: 6 },
  WBTC: { address: getAddress('0x2f2a2543B76A4166549F7aaB2e75Bef0aefC5B0f'), decimals: 8 },
  DAI:  { address: getAddress('0xDA10009cBd5D07dd0CeCc66161FC93D7c9000da1'), decimals: 18 },
  GMX:  { address: getAddress('0xfc5A1A6EB076a2C7aD06eD22C90d7E710E35ad0a'), decimals: 18 },
  PENDLE: { address: getAddress('0x0c880f6761F1af8d9Aa9C466984b80DAb9a8c9e8'), decimals: 18 },
  MAGIC: { address: getAddress('0x539bdE0d7Dbd336b79148AA742883198BBF60342'), decimals: 18 },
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

async function runTriangularScan() {
  console.log('='.repeat(80));
  console.log('   ROUND 35: SCANNING TRIANGULAR & MULTI-SPLIT ROUTES (SIZES >= $1,000 USD)     ');
  console.log('='.repeat(80));

  const testAmountsUsd = [1000, 2000, 5000, 10000, 50000, 105000];

  // Candidates for intermediate tokens:
  const intermediates = ['WBTC', 'DAI', 'GMX', 'PENDLE', 'MAGIC', 'USDe'] as const;

  console.log('\n[TEST 1: TRIANGULAR ROUTES: WETH -> INTERMEDIATE -> USDC -> WETH]');
  for (const sym of intermediates) {
    const tokenB = TOKENS[sym];
    console.log(`\n--- Route: WETH -> ${sym} -> USDC -> WETH ---`);
    for (const usd of testAmountsUsd) {
      const wethIn = parseUnits((usd / 2630.0).toFixed(6), 18);
      // Try Uniswap -> Camelot -> PancakeSwap
      try {
        const out1 = await quoteHop(Venue.UNI, TOKENS.WETH, tokenB, wethIn, 500);
        const out2 = await quoteHop(Venue.CAMELOT, tokenB, TOKENS.USDC, out1, 0);
        const out3 = await quoteHop(Venue.PANCAKE, TOKENS.USDC, TOKENS.WETH, out2, 500);
        const netWeth = Number(formatUnits(out3, 18)) - Number(formatUnits(wethIn, 18));
        const netUsd = netWeth * 2630.0;
        console.log(`  Size: $${usd.toLocaleString()} | Uni500 -> Camelot -> Pan500 | Out: $${(Number(formatUnits(out3, 18)) * 2630).toFixed(2)} | Net: $${netUsd.toFixed(2)} (${netUsd > 0 ? 'PROFIT' : 'LOSS'})`);
      } catch (err: any) {
        console.log(`  Size: $${usd.toLocaleString()} | Uni -> Camelot -> Pan | Failed/No pool: ${err.shortMessage || err.message}`);
      }

      // Try PancakeSwap -> Uniswap -> Camelot
      try {
        const out1 = await quoteHop(Venue.PANCAKE, TOKENS.WETH, tokenB, wethIn, 500);
        const out2 = await quoteHop(Venue.UNI, tokenB, TOKENS.USDC, out1, 500);
        const out3 = await quoteHop(Venue.CAMELOT, TOKENS.USDC, TOKENS.WETH, out2, 0);
        const netWeth = Number(formatUnits(out3, 18)) - Number(formatUnits(wethIn, 18));
        const netUsd = netWeth * 2630.0;
        console.log(`  Size: $${usd.toLocaleString()} | Pan500 -> Uni500 -> Camelot | Out: $${(Number(formatUnits(out3, 18)) * 2630).toFixed(2)} | Net: $${netUsd.toFixed(2)} (${netUsd > 0 ? 'PROFIT' : 'LOSS'})`);
      } catch (err: any) {
        // quiet
      }
    }
  }

  console.log('\n[TEST 2: DIRECT MULTI-SPLIT WITH SIZES >= $1,000 USD]');
  for (const sym of ['WBTC', 'DAI', 'GMX', 'PENDLE', 'MAGIC'] as const) {
    const target = TOKENS[sym];
    console.log(`\n--- Direct Pair: WETH <-> ${sym} ---`);
    for (const usd of [1000, 2000, 5000, 10000, 50000, 105000]) {
      const wethIn = parseUnits((usd / 2630.0).toFixed(6), 18);
      // Buy Pan, Sell Uni
      try {
        const targetOut = await quoteHop(Venue.PANCAKE, TOKENS.WETH, target, wethIn, 500);
        const wethBack = await quoteHop(Venue.UNI, target, TOKENS.WETH, targetOut, 500);
        const diff = Number(formatUnits(wethBack, 18)) - Number(formatUnits(wethIn, 18));
        const diffUsd = diff * 2630.0;
        console.log(`  Size: $${usd.toLocaleString()} | Pan500 -> Uni500 | Out: $${(usd + diffUsd).toFixed(2)} | Net: $${diffUsd.toFixed(2)}`);
      } catch {}
      // Buy Uni, Sell Camelot
      try {
        const targetOut = await quoteHop(Venue.UNI, TOKENS.WETH, target, wethIn, 500);
        const wethBack = await quoteHop(Venue.CAMELOT, target, TOKENS.WETH, targetOut, 0);
        const diff = Number(formatUnits(wethBack, 18)) - Number(formatUnits(wethIn, 18));
        const diffUsd = diff * 2630.0;
        console.log(`  Size: $${usd.toLocaleString()} | Uni500 -> Camelot | Out: $${(usd + diffUsd).toFixed(2)} | Net: $${diffUsd.toFixed(2)}`);
      } catch {}
      // Buy Camelot, Sell Uni
      try {
        const targetOut = await quoteHop(Venue.CAMELOT, TOKENS.WETH, target, wethIn, 0);
        const wethBack = await quoteHop(Venue.UNI, target, TOKENS.WETH, targetOut, 500);
        const diff = Number(formatUnits(wethBack, 18)) - Number(formatUnits(wethIn, 18));
        const diffUsd = diff * 2630.0;
        console.log(`  Size: $${usd.toLocaleString()} | Camelot -> Uni500 | Out: $${(usd + diffUsd).toFixed(2)} | Net: $${diffUsd.toFixed(2)}`);
      } catch {}
    }
  }
}

runTriangularScan().catch(err => {
  console.error('Scan error:', err);
  process.exit(1);
});
