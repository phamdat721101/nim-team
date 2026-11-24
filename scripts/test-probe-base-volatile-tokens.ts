import { createPublicClient, http, parseAbi, parseUnits, formatUnits } from 'viem';
import { base } from 'viem/chains';

const client = createPublicClient({ chain: base, transport: http('https://mainnet.base.org') });

// Tokens on Base
const USDC = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913' as const;
const WETH = '0x4200000000000000000000000000000000000006' as const;
const AERO = '0x940181a94A35A4569E4529A3CDfB74e38FD98631' as const;
const VIRTUAL = '0x0b3e328455c4059EEb9e3f84b5543F74E24e7E1b' as const;
const DEGEN = '0x4ed4E862860beD51a9570b96d89aF5E1B0Efefed' as const;
const BRETT = '0x532f27101965dd16442E59d40670FaF5eBB142E4' as const;

const UNI_QUOTER = '0x3d4e44Eb1374240CE5F1B871ab261CD16335B76a' as const;
const quoterAbi = parseAbi([
  'function quoteExactInputSingle((address tokenIn, address tokenOut, uint256 amountIn, uint24 fee, uint160 sqrtPriceLimitX96)) external returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)'
]);

async function probePair(name: string, token: `0x${string}`, decimals: number) {
  console.log(`\n--- PROBING ${name} ACROSS UNISWAP V3 FEE TIERS (3000 / 0.3% vs 10000 / 1.0%) ---`);
  const amountInUsdc = parseUnits('1000', 6); // $1,000 test tranche

  try {
    // 1. Buy token with 1000 USDC on fee tier 3000
    const q3000 = await client.simulateContract({
      address: UNI_QUOTER,
      abi: quoterAbi,
      functionName: 'quoteExactInputSingle',
      args: [{ tokenIn: USDC, tokenOut: token, amountIn: amountInUsdc, fee: 3000, sqrtPriceLimitX96: 0n }]
    });
    const tokensBought3000 = (q3000.result as any)[0];
    const price3000 = 1000 / Number(formatUnits(tokensBought3000, decimals));

    // 2. Buy token with 1000 USDC on fee tier 10000 (1%)
    let price10000 = 0;
    let tokensBought10000 = 0n;
    try {
      const q10000 = await client.simulateContract({
        address: UNI_QUOTER,
        abi: quoterAbi,
        functionName: 'quoteExactInputSingle',
        args: [{ tokenIn: USDC, tokenOut: token, amountIn: amountInUsdc, fee: 10000, sqrtPriceLimitX96: 0n }]
      });
      tokensBought10000 = (q10000.result as any)[0];
      price10000 = 1000 / Number(formatUnits(tokensBought10000, decimals));
    } catch {}

    console.log(`  Tier 3000 (0.3%): Price = $${price3000.toFixed(5)} USD | Output: ${formatUnits(tokensBought3000, decimals)} tokens`);
    if (price10000 > 0) {
      console.log(`  Tier 10000 (1.0%): Price = $${price10000.toFixed(5)} USD | Output: ${formatUnits(tokensBought10000, decimals)} tokens`);
      const spreadBps = Math.abs(price3000 - price10000) / price3000 * 10000;
      console.log(`  Inter-Tier Dislocation: ${spreadBps.toFixed(1)} bps`);

      // Test round trip: Buy on cheaper -> sell on more expensive
      if (price3000 < price10000) {
        // Buy on 3000, sell on 10000
        const sellRes = await client.simulateContract({
          address: UNI_QUOTER,
          abi: quoterAbi,
          functionName: 'quoteExactInputSingle',
          args: [{ tokenIn: token, tokenOut: USDC, amountIn: tokensBought3000, fee: 10000, sqrtPriceLimitX96: 0n }]
        });
        const usdcBack = Number(formatUnits((sellRes.result as any)[0], 6));
        const pnl = usdcBack - 1000;
        console.log(`  Round-Trip (Buy 3000 -> Sell 10000): In $1,000 -> Out $${usdcBack.toFixed(2)} | Net PnL: ${pnl >= 0 ? '+' : ''}$${pnl.toFixed(2)} USD`);
      } else {
        // Buy on 10000, sell on 3000
        const sellRes = await client.simulateContract({
          address: UNI_QUOTER,
          abi: quoterAbi,
          functionName: 'quoteExactInputSingle',
          args: [{ tokenIn: token, tokenOut: USDC, amountIn: tokensBought10000, fee: 3000, sqrtPriceLimitX96: 0n }]
        });
        const usdcBack = Number(formatUnits((sellRes.result as any)[0], 6));
        const pnl = usdcBack - 1000;
        console.log(`  Round-Trip (Buy 10000 -> Sell 3000): In $1,000 -> Out $${usdcBack.toFixed(2)} | Net PnL: ${pnl >= 0 ? '+' : ''}$${pnl.toFixed(2)} USD`);
      }
    }
  } catch (err: any) {
    console.log(`  -> Quote error: ${err.shortMessage || err.message}`);
  }
}

async function main() {
  console.log('================================================================================');
  console.log('       PROBING REAL ON-CHAIN SPREADS ON BASE VOLATILE TOKENS                   ');
  console.log('================================================================================');

  await probePair('AERO / USDC', AERO, 18);
  await probePair('VIRTUAL / USDC', VIRTUAL, 18);
  await probePair('DEGEN / USDC', DEGEN, 18);
  await probePair('BRETT / USDC', BRETT, 18);
}

main().catch(console.error);
