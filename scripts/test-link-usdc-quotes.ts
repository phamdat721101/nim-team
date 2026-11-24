import { createPublicClient, http, getAddress, parseAbi, parseUnits, formatUnits } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({
  chain: arbitrum,
  transport: http('https://arb1.arbitrum.io/rpc')
});

const CAMELOT_ROUTER = getAddress('0x1F721E2E82F6676FCE4eA07A5958cF098D339e18');
const UNI_QUOTER = getAddress('0x61fFE014bA17989E743c5F6cB21bF9697530B21e');

const CAMELOT_ROUTER_ABI = parseAbi([
  'function exactInputSingle((address tokenIn, address tokenOut, address recipient, uint256 deadline, uint256 amountIn, uint256 amountOutMinimum, uint160 limitSqrtPrice)) external returns (uint256 amountOut)'
]);

const UNI_QUOTER_ABI = parseAbi([
  'function quoteExactInputSingle((address tokenIn, address tokenOut, uint256 amountIn, uint24 fee, uint160 sqrtPriceLimitX96)) external returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)'
]);

const TOKENS = {
  USDC: getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831'),
  LINK: getAddress('0xf97f4df75117a78c1A5a0DBb814Af92458539FB4')
};

async function testQuotes() {
  console.log('Testing exact quotes on Camelot vs Uniswap for LINK / USDC...');
  const amounts = [50, 100, 250];

  for (const amt of amounts) {
    const usdcIn = parseUnits(amt.toString(), 6);

    // Direction 1: Buy LINK on Camelot -> Sell LINK on Uniswap
    try {
      // We simulate Camelot swap by checking contract call
      console.log(`\n--- Testing $${amt} USDC ---`);
      const qUni = await client.simulateContract({
        address: UNI_QUOTER,
        abi: UNI_QUOTER_ABI,
        functionName: 'quoteExactInputSingle',
        args: [{ tokenIn: TOKENS.USDC, tokenOut: TOKENS.LINK, amountIn: usdcIn, fee: 3000, sqrtPriceLimitX96: 0n }]
      });
      console.log(`Uni gives: ${formatUnits(qUni.result[0], 18)} LINK`);

      const qUniSell = await client.simulateContract({
        address: UNI_QUOTER,
        abi: UNI_QUOTER_ABI,
        functionName: 'quoteExactInputSingle',
        args: [{ tokenIn: TOKENS.LINK, tokenOut: TOKENS.USDC, amountIn: qUni.result[0], fee: 3000, sqrtPriceLimitX96: 0n }]
      });
      console.log(`Uni sell gives: ${formatUnits(qUniSell.result[0], 6)} USDC`);
    } catch (e: any) {
      console.log('Error:', e.shortMessage || e.message);
    }
  }
}

testQuotes().catch(console.error);
