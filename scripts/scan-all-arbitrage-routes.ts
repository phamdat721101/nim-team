import { createPublicClient, http, parseUnits, formatUnits, getAddress, parseAbi } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

const UNI_QUOTER_V2 = getAddress('0x61fFE014bA17989E743c5F6cB21bF9697530B21e');
const UNI_QUOTER_ABI = parseAbi([
  'function quoteExactInputSingle((address tokenIn, address tokenOut, uint256 amountIn, uint24 fee, uint160 sqrtPriceLimitX96)) external returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)'
]);

const CAMELOT_QUOTER = getAddress('0x0fcab616e82ab38e078ea0283e3ce4ebc8577777'); // Algebra quoter if available, or test via simulate
// Alternatively, Uni v3 Quoter and Pancake v3 Quoter:
const PANCAKE_QUOTER_V2 = getAddress('0xB048Bbc1Ee6b733FFfCFb9e9CeF7375518e25997');

const TOKENS = {
  USDC: getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831'),
  USDT: getAddress('0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9'),
  WETH: getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1'),
  ARB: getAddress('0x912CE59144191C1204E64559FE8253a0e49E6548'),
  WBTC: getAddress('0x2f2a2543B76A4166549F7aaB2e75Bef0aefC5B0f'),
  GMX: getAddress('0xfc5A1A6EB076a2C7aD06eD22C90d7E710E35ad0a'),
  LINK: getAddress('0xf97f4df75117a78c1A5a0DBb814Af92458539FB4'),
  weETH: getAddress('0x35751007a407ca6FEFfE80b3cB397736D2cf4dbe'),
  wstETH: getAddress('0x5979D7b546E38E414F7E9822514be443A4800529'),
  MAGIC: getAddress('0x539bdE0d7Dbd336b79148AA742883198BBF60342'),
  PENDLE: getAddress('0x0c880f6761F1af8d9Aa9C466984b80DAb9a8c9e8'),
  RDNT: getAddress('0x3082CC23568eA640225c2467653dB90e9250AaA0'),
  USDe: getAddress('0x5d3a1Ff2b6BAb83b63cd9AD0787074081a52ef34'),
  FRAX: getAddress('0x17FC308324f0FE9933985C33b792baa501406031'),
  DAI: getAddress('0xDA10009cBd5D07dd0CeCc6616156627515d53c31')
};

async function testRoute(name: string, tokenA: `0x${string}`, tokenB: `0x${string}`, amountIn: bigint, decA: number, decB: number, fee1: number, fee2: number) {
  try {
    // Leg 1: tokenA -> tokenB on Uni
    const q1 = await client.simulateContract({
      address: UNI_QUOTER_V2,
      abi: UNI_QUOTER_ABI,
      functionName: 'quoteExactInputSingle',
      args: [{ tokenIn: tokenA, tokenOut: tokenB, amountIn, fee: fee1, sqrtPriceLimitX96: 0n }]
    });
    const amountMid = q1.result[0];

    // Leg 2: tokenB -> tokenA on Pancake
    const q2 = await client.simulateContract({
      address: PANCAKE_QUOTER_V2,
      abi: UNI_QUOTER_ABI,
      functionName: 'quoteExactInputSingle',
      args: [{ tokenIn: tokenB, tokenOut: tokenA, amountIn: amountMid, fee: fee2, sqrtPriceLimitX96: 0n }]
    });
    const amountOut = q2.result[0];

    const diff = Number(amountOut) - Number(amountIn);
    const profitUsd = diff / Math.pow(10, decA) * (tokenA === TOKENS.WETH ? 2720 : tokenA === TOKENS.WBTC ? 65000 : 1);
    const bps = (diff / Number(amountIn)) * 10000;

    console.log(`[${name}] Uni(${fee1}) -> Pan(${fee2}): In=${formatUnits(amountIn, decA)} Out=${formatUnits(amountOut, decA)} | Profit: $${profitUsd.toFixed(6)} (${bps.toFixed(2)} bps) ${diff > 0 ? '🎉 PROFITABLE!' : ''}`);
    return diff > 0;
  } catch (err: any) {
    // ignore pools that don't exist
    return false;
  }
}

async function main() {
  console.log('--- Scanning Cross-DEX Quoter Routes for > 0 Profit ---');
  const pairs = [
    { name: 'USDC/USDT', a: TOKENS.USDC, b: TOKENS.USDT, decA: 6, decB: 6, amounts: [parseUnits('100', 6), parseUnits('500', 6), parseUnits('2000', 6)], fees: [[100, 100]] },
    { name: 'USDC/USDe', a: TOKENS.USDC, b: TOKENS.USDe, decA: 6, decB: 18, amounts: [parseUnits('100', 6), parseUnits('500', 6)], fees: [[100, 100]] },
    { name: 'WETH/USDC', a: TOKENS.WETH, b: TOKENS.USDC, decA: 18, decB: 6, amounts: [parseUnits('0.1', 18), parseUnits('0.5', 18), parseUnits('2.0', 18)], fees: [[500, 500], [100, 100], [500, 100], [100, 500]] },
    { name: 'ARB/USDC', a: TOKENS.USDC, b: TOKENS.ARB, decA: 6, decB: 18, amounts: [parseUnits('50', 6), parseUnits('200', 6)], fees: [[500, 500], [500, 100], [100, 500]] },
    { name: 'ARB/WETH', a: TOKENS.WETH, b: TOKENS.ARB, decA: 18, decB: 18, amounts: [parseUnits('0.05', 18), parseUnits('0.2', 18)], fees: [[500, 500], [500, 100]] },
    { name: 'WBTC/USDC', a: TOKENS.USDC, b: TOKENS.WBTC, decA: 6, decB: 8, amounts: [parseUnits('200', 6), parseUnits('1000', 6)], fees: [[500, 500]] },
    { name: 'wstETH/WETH', a: TOKENS.WETH, b: TOKENS.wstETH, decA: 18, decB: 18, amounts: [parseUnits('0.5', 18), parseUnits('2', 18)], fees: [[100, 100]] },
  ];

  for (const p of pairs) {
    for (const amt of p.amounts) {
      for (const [f1, f2] of p.fees) {
        // Forward: Uni -> Pan
        await testRoute(`${p.name} Fwd`, p.a, p.b, amt, p.decA, p.decB, f1, f2);
        // Reverse: Pan -> Uni
        await testRoute(`${p.name} Rev`, p.a, p.b, amt, p.decA, p.decB, f2, f1);
      }
    }
  }
}

main().catch(console.error);
