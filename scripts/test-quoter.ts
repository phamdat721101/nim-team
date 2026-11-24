import { createPublicClient, http, parseUnits, formatUnits, getAddress, parseAbi } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({
  chain: arbitrum,
  transport: http('https://arb1.arbitrum.io/rpc')
});

const UNI_QUOTER_V2 = getAddress('0x61fFE014bA17989E743c5F6cB21bF9697530B21e');
const UNI_QUOTER_ABI = parseAbi([
  'function quoteExactInputSingle((address tokenIn, address tokenOut, uint256 amountIn, uint24 fee, uint160 sqrtPriceLimitX96)) external returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)'
]);

const TOKENS = {
  USDC: getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831'),
  WBTC: getAddress('0x2f2a2543B76A4166549F7aaB2e75Bef0aefC5B0f'),
  WETH: getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1'),
  weETH: getAddress('0x35751007a407ca6FEFfE80b3cB397736D2cf4dbe')
};

async function main() {
  console.log('Testing Uniswap v3 Quoter quotes...');

  // Test USDC -> WBTC 500 fee
  try {
    const amountIn = parseUnits('100', 6);
    const res = await client.simulateContract({
      address: UNI_QUOTER_V2,
      abi: UNI_QUOTER_ABI,
      functionName: 'quoteExactInputSingle',
      args: [
        {
          tokenIn: TOKENS.USDC,
          tokenOut: TOKENS.WBTC,
          amountIn,
          fee: 500,
          sqrtPriceLimitX96: 0n
        }
      ]
    });
    const wbtcOut = res.result[0];
    console.log(`100 USDC -> WBTC on Uni: ${formatUnits(wbtcOut, 8)} WBTC`);

    // Now quote WBTC -> USDC back on Uni
    const resBack = await client.simulateContract({
      address: UNI_QUOTER_V2,
      abi: UNI_QUOTER_ABI,
      functionName: 'quoteExactInputSingle',
      args: [
        {
          tokenIn: TOKENS.WBTC,
          tokenOut: TOKENS.USDC,
          amountIn: wbtcOut,
          fee: 500,
          sqrtPriceLimitX96: 0n
        }
      ]
    });
    console.log(`That WBTC -> USDC on Uni: ${formatUnits(resBack.result[0], 6)} USDC`);
  } catch (e: any) {
    console.log('Uni quote error:', e.message);
  }

  // Test WETH -> weETH
  try {
    const amountIn = parseUnits('0.1', 18);
    const res = await client.simulateContract({
      address: UNI_QUOTER_V2,
      abi: UNI_QUOTER_ABI,
      functionName: 'quoteExactInputSingle',
      args: [
        {
          tokenIn: TOKENS.WETH,
          tokenOut: TOKENS.weETH,
          amountIn,
          fee: 500,
          sqrtPriceLimitX96: 0n
        }
      ]
    });
    const weEthOut = res.result[0];
    console.log(`0.1 WETH -> weETH on Uni: ${formatUnits(weEthOut, 18)} weETH`);

    const resBack = await client.simulateContract({
      address: UNI_QUOTER_V2,
      abi: UNI_QUOTER_ABI,
      functionName: 'quoteExactInputSingle',
      args: [
        {
          tokenIn: TOKENS.weETH,
          tokenOut: TOKENS.WETH,
          amountIn: weEthOut,
          fee: 500,
          sqrtPriceLimitX96: 0n
        }
      ]
    });
    console.log(`That weETH -> WETH on Uni: ${formatUnits(resBack.result[0], 18)} WETH`);
  } catch (e: any) {
    console.log('weETH quote error:', e.message);
  }
}

main().catch(console.error);
