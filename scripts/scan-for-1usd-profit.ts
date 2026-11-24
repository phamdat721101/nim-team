import { createPublicClient, http, getAddress, parseAbi, parseUnits, formatUnits } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

const UNI_QUOTER = getAddress('0x61fFE014bA17989E743c5F6cB21bF9697530B21e');
const PAN_QUOTER = getAddress('0xB048Bbc1Ee6b733FFfCFb9e9CeF7375518e25997');
const CAM_QUOTER = getAddress('0x0Fc73040b26E9bC8514fA028D998E73A254Fa76E');

const QUOTER_ABI = parseAbi([
  'function quoteExactInputSingle((address tokenIn, address tokenOut, uint256 amountIn, uint24 fee, uint160 sqrtPriceLimitX96)) external returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)'
]);
const CAM_ABI = parseAbi([
  'function quoteExactInputSingle(address tokenIn, address tokenOut, uint256 amountIn, uint160 limitSqrtPrice) external returns (uint256 amountOut, uint16 fee)'
]);

const USDC   = getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831');
const WETH   = getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1');
const WBTC   = getAddress('0x2f2a2543B76A4166549F7aaB2e75Bef0aefC5B0f');
const USDT   = getAddress('0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9');
const ARB    = getAddress('0x912CE59144191C1204E64559FE8253a0e49E6548');
const wstETH = getAddress('0x5979D7b546E38E414F7E9822514be443A4800529');
const LINK   = getAddress('0xf97f4df75117a78c1A5a0DBb814Af92458539FB4');
const UNI    = getAddress('0xFa7F8980b0f1E64A2062791cc3b0871572f1f7f0');
const PENDLE = getAddress('0x0c880f6761F1af8d9Aa9C466984b80DAb9a8c9e8');
const GMX    = getAddress('0xfc5A1A6EB076a2C7aD06eD22C90d7E710E35ad0a');

async function q(venue: 'UNI'|'PAN'|'CAM', tIn: `0x${string}`, tOut: `0x${string}`, amt: bigint, fee: number = 500) {
  try {
    if (venue === 'UNI') {
      const res = await client.simulateContract({
        address: UNI_QUOTER, abi: QUOTER_ABI, functionName: 'quoteExactInputSingle',
        args: [{ tokenIn: tIn, tokenOut: tOut, amountIn: amt, fee, sqrtPriceLimitX96: 0n }]
      });
      return res.result[0];
    } else if (venue === 'PAN') {
      const res = await client.simulateContract({
        address: PAN_QUOTER, abi: QUOTER_ABI, functionName: 'quoteExactInputSingle',
        args: [{ tokenIn: tIn, tokenOut: tOut, amountIn: amt, fee, sqrtPriceLimitX96: 0n }]
      });
      return res.result[0];
    } else {
      const res = await client.simulateContract({
        address: CAM_QUOTER, abi: CAM_ABI, functionName: 'quoteExactInputSingle',
        args: [tIn, tOut, amt, 0n]
      });
      return res.result[0];
    }
  } catch { return null; }
}

async function main() {
  console.log('Scanning Arbitrum One for ANY route yielding >$1.00 net profit...\n');

  const targets: Array<[string, `0x${string}`]> = [
    ['WETH', WETH],
    ['WBTC', WBTC],
    ['USDT', USDT],
    ['ARB', ARB],
    ['wstETH', wstETH],
    ['LINK', LINK],
    ['UNI', UNI],
    ['PENDLE', PENDLE],
    ['GMX', GMX],
  ];

  const venues: Array<['UNI'|'PAN'|'CAM', number, string]> = [
    ['UNI', 100, 'Uni(1b)'],
    ['UNI', 500, 'Uni(5b)'],
    ['PAN', 100, 'Pan(1b)'],
    ['PAN', 500, 'Pan(5b)'],
    ['CAM', 0,   'Camelot'],
  ];

  let bestProfit = -Infinity;
  let bestRoute = '';
  let foundCount = 0;

  for (const [name, addr] of targets) {
    for (const v1 of venues) {
      for (const v2 of venues) {
        if (v1[2] === v2[2]) continue;

        for (const sizeUsd of [10000, 2000, 500, 100, 10, 1]) {
          const inAmt = parseUnits(sizeUsd.toString(), 6);
          const out1 = await q(v1[0], USDC, addr, inAmt, v1[1]);
          if (!out1) continue;
          const out2 = await q(v2[0], addr, USDC, out1, v2[1]);
          if (!out2) continue;

          const net = Number(formatUnits(out2, 6)) - sizeUsd;
          if (net > bestProfit) {
            bestProfit = net;
            bestRoute = `$${sizeUsd} USDC -> ${name} (${v1[2]}) -> USDC (${v2[2]}): Net = $${net.toFixed(4)}`;
          }
          if (net > 1.0) {
            foundCount++;
            console.log(`🔥 [PROFIT > $1.00] $${sizeUsd} USDC -> ${name} (${v1[2]}) -> USDC (${v2[2]}): Net = +$${net.toFixed(4)}`);
          }
        }
      }
    }
  }

  console.log('\n--- Scan Summary ---');
  console.log('Routes with >$1.00 profit found:', foundCount);
  console.log('Best route overall:', bestRoute);
  console.log('Best profit overall: $' + bestProfit.toFixed(4));
}

main().catch(console.error);
