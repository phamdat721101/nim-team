import { createPublicClient, http, getAddress, parseAbi, formatUnits, parseUnits } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

const UNI_QUOTER = getAddress('0x61fFE014bA17989E743c5F6cB21bF9697530B21e');
const PANCAKE_QUOTER = getAddress('0xB048Bbc1Ee6b733FFfCFb9e9CeF7375518e25997');

const QUOTER_ABI = parseAbi([
  'function quoteExactInputSingle((address tokenIn, address tokenOut, uint256 amountIn, uint24 fee, uint160 sqrtPriceLimitX96)) external returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)'
]);

const USDT = { address: getAddress('0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9'), decimals: 6 };

const TOKENS: Array<{ symbol: string; address: `0x${string}`; decimals: number; uniFee: number; panFee: number }> = [
  { symbol: 'WBTC',   address: getAddress('0x2f2a2543B76A4166549F7aaB2e75Bef0aefC5B0f'), decimals: 8,  uniFee: 500,  panFee: 500 },
  { symbol: 'LINK',   address: getAddress('0xf97f4df75117a78c1A5a0DBb814Af92458539FB4'), decimals: 18, uniFee: 3000, panFee: 500 },
  { symbol: 'PENDLE', address: getAddress('0x0c880f6761F1af8d9Aa9C466984b80DAb9a8c9e8'), decimals: 18, uniFee: 3000, panFee: 500 },
  { symbol: 'AAVE',   address: getAddress('0xba5DdD1f9d7F570dc94a51479a000E3BCE967196'), decimals: 18, uniFee: 3000, panFee: 500 }
];

async function test(t: typeof TOKENS[number], sizeUsdt: number) {
  const amtIn = parseUnits(sizeUsdt.toString(), USDT.decimals);

  // Direction A: USDT -> Token (Pancake) -> USDT (Uni)
  try {
    const q1 = await client.simulateContract({
      address: PANCAKE_QUOTER, abi: QUOTER_ABI, functionName: 'quoteExactInputSingle',
      args: [{ tokenIn: USDT.address, tokenOut: t.address, amountIn: amtIn, fee: t.panFee, sqrtPriceLimitX96: 0n }]
    });
    const targetOut = q1.result[0];

    const q2 = await client.simulateContract({
      address: UNI_QUOTER, abi: QUOTER_ABI, functionName: 'quoteExactInputSingle',
      args: [{ tokenIn: t.address, tokenOut: USDT.address, amountIn: targetOut, fee: t.uniFee, sqrtPriceLimitX96: 0n }]
    });
    const usdtBack = q2.result[0];
    const diff = Number(formatUnits(usdtBack, USDT.decimals)) - sizeUsdt;
    const bps = (diff / sizeUsdt) * 10000;
    console.log(`[${t.symbol}/USDT] Pan -> Uni | In: $${sizeUsdt.toString().padEnd(5)} -> Out: $${formatUnits(usdtBack, 6)} | Net: ${diff >= 0 ? '+' : ''}$${diff.toFixed(2)} (${bps.toFixed(1)} bps) ${diff > 0 ? '🎉 PROFIT!' : ''}`);
  } catch (e: any) {
    console.log(`[${t.symbol}/USDT] Pan -> Uni | In: $${sizeUsdt} -> Revert`);
  }

  // Direction B: USDT -> Token (Uni) -> USDT (Pancake)
  try {
    const q1 = await client.simulateContract({
      address: UNI_QUOTER, abi: QUOTER_ABI, functionName: 'quoteExactInputSingle',
      args: [{ tokenIn: USDT.address, tokenOut: t.address, amountIn: amtIn, fee: t.uniFee, sqrtPriceLimitX96: 0n }]
    });
    const targetOut = q1.result[0];

    const q2 = await client.simulateContract({
      address: PANCAKE_QUOTER, abi: QUOTER_ABI, functionName: 'quoteExactInputSingle',
      args: [{ tokenIn: t.address, tokenOut: USDT.address, amountIn: targetOut, fee: t.panFee, sqrtPriceLimitX96: 0n }]
    });
    const usdtBack = q2.result[0];
    const diff = Number(formatUnits(usdtBack, USDT.decimals)) - sizeUsdt;
    const bps = (diff / sizeUsdt) * 10000;
    console.log(`[${t.symbol}/USDT] Uni -> Pan | In: $${sizeUsdt.toString().padEnd(5)} -> Out: $${formatUnits(usdtBack, 6)} | Net: ${diff >= 0 ? '+' : ''}$${diff.toFixed(2)} (${bps.toFixed(1)} bps) ${diff > 0 ? '🎉 PROFIT!' : ''}`);
  } catch (e: any) {
    console.log(`[${t.symbol}/USDT] Uni -> Pan | In: $${sizeUsdt} -> Revert`);
  }
}

async function main() {
  console.log('================================================================================');
  console.log('    TESTING 4 DISCOVERED NON-ETH & NON-ARB ALTCOINS (WBTC, LINK, PENDLE, AAVE)   ');
  console.log('================================================================================\n');

  for (const t of TOKENS) {
    console.log(`\n--- Sizing Analysis for ${t.symbol} / USDT (Uni fee: ${t.uniFee}, Pan fee: ${t.panFee}) ---`);
    for (const size of [50, 200, 1000, 5000]) {
      await test(t, size);
    }
  }
}

main().catch(console.error);
