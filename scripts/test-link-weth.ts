import { createPublicClient, http, getAddress, parseAbi, parseUnits, formatUnits } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({
  chain: arbitrum,
  transport: http('https://arb1.arbitrum.io/rpc')
});

const UNI_QUOTER = getAddress('0x61fFE014bA17989E743c5F6cB21bF9697530B21e');
const QUOTER_ABI = parseAbi([
  'function quoteExactInputSingle((address tokenIn, address tokenOut, uint256 amountIn, uint24 fee, uint160 sqrtPriceLimitX96)) external returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)'
]);

const CAMELOT_ROUTER = getAddress('0x1F721E2E82F6676FCE4eA07A5958cF098D339e18');
const CAMELOT_ROUTER_ABI = parseAbi([
  'function exactInputSingle((address tokenIn, address tokenOut, address recipient, uint256 deadline, uint256 amountIn, uint256 amountOutMinimum, uint160 limitSqrtPrice)) external returns (uint256 amountOut)'
]);

const TOKENS = {
  WETH: getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1'),
  LINK: getAddress('0xf97f4df75117a78c1A5a0DBb814Af92458539FB4')
};

async function testLink() {
  console.log('Testing LINK / WETH quotes on Uniswap v3 (5 bps & 30 bps)...');
  const wethIn = parseUnits('0.02', 18); // ~$52 USD

  const [q500, q3000] = await Promise.all([
    client.simulateContract({
      address: UNI_QUOTER,
      abi: QUOTER_ABI,
      functionName: 'quoteExactInputSingle',
      args: [{ tokenIn: TOKENS.WETH, tokenOut: TOKENS.LINK, amountIn: wethIn, fee: 500, sqrtPriceLimitX96: 0n }]
    }),
    client.simulateContract({
      address: UNI_QUOTER,
      abi: QUOTER_ABI,
      functionName: 'quoteExactInputSingle',
      args: [{ tokenIn: TOKENS.WETH, tokenOut: TOKENS.LINK, amountIn: wethIn, fee: 3000, sqrtPriceLimitX96: 0n }]
    })
  ]);

  console.log(`Uni 5 bps:  0.02 WETH -> ${formatUnits(q500.result[0], 18)} LINK`);
  console.log(`Uni 30 bps: 0.02 WETH -> ${formatUnits(q3000.result[0], 18)} LINK`);

  // Reverse: LINK -> WETH
  const linkIn = q500.result[0];
  const qBack = await client.simulateContract({
    address: UNI_QUOTER,
    abi: QUOTER_ABI,
    functionName: 'quoteExactInputSingle',
    args: [{ tokenIn: TOKENS.LINK, tokenOut: TOKENS.WETH, amountIn: linkIn, fee: 500, sqrtPriceLimitX96: 0n }]
  });
  console.log(`Sell back Uni 5 bps: ${formatUnits(qBack.result[0], 18)} WETH (diff: ${formatUnits(qBack.result[0] - wethIn, 18)})`);
}

testLink().catch(console.error);
