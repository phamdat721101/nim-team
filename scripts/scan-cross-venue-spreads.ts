import { createPublicClient, http, getAddress, parseAbi, parseUnits, formatUnits } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({
  chain: arbitrum,
  transport: http('https://arb1.arbitrum.io/rpc')
});

const PANCAKE_QUOTER = getAddress('0xB048Bbc1Ee6b733FFfCFb9e9CeF7375518e25997');
const UNI_QUOTER_V2 = getAddress('0x61fFE014bA17989E743c5F6cB21bF9697530B21e');

const QUOTER_ABI = parseAbi([
  'function quoteExactInputSingle((address tokenIn, address tokenOut, uint256 amountIn, uint24 fee, uint160 sqrtPriceLimitX96)) external returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)'
]);

const TOKENS = {
  USDC: getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831'),
  USDT: getAddress('0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9'),
  DAI:  getAddress('0xDA10009cBd5D07dd0CeCc66161FC93D7c9000da1'),
  WETH: getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1'),
  WBTC: getAddress('0x2f2a2543B76A4166549F7aaB2e75Bef0aefC5B0f'),
  LINK: getAddress('0xf97f4df75117a78c1A5a0DBb814Af92458539FB4')
};

async function scanSpreads() {
  console.log('Scanning cross-venue arbitrage spreads between PancakeSwap v3 and Uniswap v3...');

  const routes = [
    { name: 'USDC -> DAI (Pan 1bp) -> USDC (Uni 1bp)', tokenIn: TOKENS.USDC, intermediate: TOKENS.DAI, buyVenue: 'Pan', sellVenue: 'Uni', buyFee: 100, sellFee: 100, inDec: 6, midDec: 18, outDec: 6 },
    { name: 'USDC -> DAI (Uni 1bp) -> USDC (Pan 1bp)', tokenIn: TOKENS.USDC, intermediate: TOKENS.DAI, buyVenue: 'Uni', sellVenue: 'Pan', buyFee: 100, sellFee: 100, inDec: 6, midDec: 18, outDec: 6 },
    { name: 'USDC -> WETH (Uni 5bp) -> USDC (Pan 5bp)', tokenIn: TOKENS.USDC, intermediate: TOKENS.WETH, buyVenue: 'Uni', sellVenue: 'Pan', buyFee: 500, sellFee: 500, inDec: 6, midDec: 18, outDec: 6 },
    { name: 'USDC -> WETH (Pan 5bp) -> USDC (Uni 5bp)', tokenIn: TOKENS.USDC, intermediate: TOKENS.WETH, buyVenue: 'Pan', sellVenue: 'Uni', buyFee: 500, sellFee: 500, inDec: 6, midDec: 18, outDec: 6 },
    { name: 'USDC -> WETH (Uni 1bp) -> USDC (Pan 1bp)', tokenIn: TOKENS.USDC, intermediate: TOKENS.WETH, buyVenue: 'Uni', sellVenue: 'Pan', buyFee: 100, sellFee: 100, inDec: 6, midDec: 18, outDec: 6 },
    { name: 'USDC -> WETH (Pan 1bp) -> USDC (Uni 1bp)', tokenIn: TOKENS.USDC, intermediate: TOKENS.WETH, buyVenue: 'Pan', sellVenue: 'Uni', buyFee: 100, sellFee: 100, inDec: 6, midDec: 18, outDec: 6 }
  ];

  for (const r of routes) {
    const amountIn = parseUnits('50', r.inDec);
    try {
      const buyQuoter = r.buyVenue === 'Pan' ? PANCAKE_QUOTER : UNI_QUOTER_V2;
      const sellQuoter = r.sellVenue === 'Pan' ? PANCAKE_QUOTER : UNI_QUOTER_V2;

      const q1 = await client.simulateContract({
        address: buyQuoter,
        abi: QUOTER_ABI,
        functionName: 'quoteExactInputSingle',
        args: [{ tokenIn: r.tokenIn, tokenOut: r.intermediate, amountIn, fee: r.buyFee, sqrtPriceLimitX96: 0n }]
      });
      const midAmt = q1.result[0];

      const q2 = await client.simulateContract({
        address: sellQuoter,
        abi: QUOTER_ABI,
        functionName: 'quoteExactInputSingle',
        args: [{ tokenIn: r.intermediate, tokenOut: r.tokenIn, amountIn: midAmt, fee: r.sellFee, sqrtPriceLimitX96: 0n }]
      });
      const outAmt = q2.result[0];

      const diff = Number(formatUnits(outAmt - amountIn, 6));
      console.log(`${r.name}: In=50.00 USDC -> Out=${Number(formatUnits(outAmt, 6)).toFixed(4)} USDC (Net: ${diff > 0 ? '+' : ''}${diff.toFixed(4)} USDC)`);
    } catch (e: any) {
      console.log(`${r.name}: error - ${e.shortMessage || e.message}`);
    }
  }
}

scanSpreads().catch(console.error);
