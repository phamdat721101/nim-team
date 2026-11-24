import { createPublicClient, http, getAddress, parseAbi, parseUnits, formatUnits } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({
  chain: arbitrum,
  transport: http('https://arb1.arbitrum.io/rpc')
});

const PANCAKE_QUOTER = getAddress('0xB048Bbc1Ee6b733FFfCFb9e9CeF7375518e25997');
const UNI_QUOTER_V2 = getAddress('0x61fFE014bA17989E743c5F6cB21bF9697530B21e');

const UNI_QUOTER_ABI = parseAbi([
  'function quoteExactInputSingle((address tokenIn, address tokenOut, uint256 amountIn, uint24 fee, uint160 sqrtPriceLimitX96)) external returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)'
]);

const PANCAKE_QUOTER_ABI = parseAbi([
  'function quoteExactInputSingle((address tokenIn, address tokenOut, uint256 amountIn, uint24 fee, uint160 sqrtPriceLimitX96)) external returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)'
]);

const TOKENS = {
  USDC: getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831'),
  WETH: getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1'),
  DAI:  getAddress('0xDA10009cBd5D07dd0CeCc66161FC93D7c9000da1'),
  WBTC: getAddress('0x2f2a2543B76A4166549F7aaB2e75Bef0aefC5B0f'),
  wstETH: getAddress('0x5979D7b546E38E414F7E9822514be443A4800529')
};

async function testQuotes() {
  console.log('Testing cross-venue quotes for NEW tokens: DAI, WBTC, wstETH...');

  // 1. DAI: Swap 50 USDC -> DAI on Uniswap v3 (1 bps) vs PancakeSwap v3 (1 bps)
  const usdcAmt = parseUnits('50', 6);
  
  try {
    const qUniDai = await client.simulateContract({
      address: UNI_QUOTER_V2,
      abi: UNI_QUOTER_ABI,
      functionName: 'quoteExactInputSingle',
      args: [{ tokenIn: TOKENS.USDC, tokenOut: TOKENS.DAI, amountIn: usdcAmt, fee: 100, sqrtPriceLimitX96: 0n }]
    });
    console.log(`Uni DAI received for $50 USDC: ${formatUnits(qUniDai.result[0], 18)} DAI`);

    const qPanDai = await client.simulateContract({
      address: PANCAKE_QUOTER,
      abi: PANCAKE_QUOTER_ABI,
      functionName: 'quoteExactInputSingle',
      args: [{ tokenIn: TOKENS.USDC, tokenOut: TOKENS.DAI, amountIn: usdcAmt, fee: 100, sqrtPriceLimitX96: 0n }]
    });
    console.log(`Pan DAI received for $50 USDC: ${formatUnits(qPanDai.result[0], 18)} DAI`);

    // Reverse: DAI -> USDC
    const daiAmt = qUniDai.result[0];
    const qUniBack = await client.simulateContract({
      address: UNI_QUOTER_V2,
      abi: UNI_QUOTER_ABI,
      functionName: 'quoteExactInputSingle',
      args: [{ tokenIn: TOKENS.DAI, tokenOut: TOKENS.USDC, amountIn: daiAmt, fee: 100, sqrtPriceLimitX96: 0n }]
    });
    console.log(`Sell Uni DAI -> Uni USDC: ${formatUnits(qUniBack.result[0], 6)} USDC`);

    const qPanBack = await client.simulateContract({
      address: PANCAKE_QUOTER,
      abi: PANCAKE_QUOTER_ABI,
      functionName: 'quoteExactInputSingle',
      args: [{ tokenIn: TOKENS.DAI, tokenOut: TOKENS.USDC, amountIn: daiAmt, fee: 100, sqrtPriceLimitX96: 0n }]
    });
    console.log(`Sell Uni DAI -> Pan USDC: ${formatUnits(qPanBack.result[0], 6)} USDC`);

  } catch (e: any) {
    console.log('Error testing DAI:', e.shortMessage || e.message);
  }

  // 2. wstETH / WETH cross-DEX:
  try {
    const wethAmt = parseUnits('0.02', 18); // ~$50 USD
    const qUniWst = await client.simulateContract({
      address: UNI_QUOTER_V2,
      abi: UNI_QUOTER_ABI,
      functionName: 'quoteExactInputSingle',
      args: [{ tokenIn: TOKENS.WETH, tokenOut: TOKENS.wstETH, amountIn: wethAmt, fee: 100, sqrtPriceLimitX96: 0n }]
    });
    console.log(`\nUni wstETH for 0.02 WETH: ${formatUnits(qUniWst.result[0], 18)} wstETH`);

    const qPanWst = await client.simulateContract({
      address: PANCAKE_QUOTER,
      abi: PANCAKE_QUOTER_ABI,
      functionName: 'quoteExactInputSingle',
      args: [{ tokenIn: TOKENS.WETH, tokenOut: TOKENS.wstETH, amountIn: wethAmt, fee: 100, sqrtPriceLimitX96: 0n }]
    });
    console.log(`Pan wstETH for 0.02 WETH: ${formatUnits(qPanWst.result[0], 18)} wstETH`);

    // Reverse:
    const wstAmt = qPanWst.result[0];
    const qUniBackWeth = await client.simulateContract({
      address: UNI_QUOTER_V2,
      abi: UNI_QUOTER_ABI,
      functionName: 'quoteExactInputSingle',
      args: [{ tokenIn: TOKENS.wstETH, tokenOut: TOKENS.WETH, amountIn: wstAmt, fee: 100, sqrtPriceLimitX96: 0n }]
    });
    console.log(`Sell Pan wstETH -> Uni WETH: ${formatUnits(qUniBackWeth.result[0], 18)} WETH (diff: ${formatUnits(qUniBackWeth.result[0] - wethAmt, 18)})`);
  } catch (e: any) {
    console.log('Error testing wstETH:', e.shortMessage || e.message);
  }
}

testQuotes().catch(console.error);
