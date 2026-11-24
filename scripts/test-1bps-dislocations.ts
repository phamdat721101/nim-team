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

const USDC = getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831');
const USDT = getAddress('0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9');
const WETH = getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1');

async function quoteUni(tIn: any, tOut: any, amt: bigint, fee: number) {
  try {
    const q = await client.simulateContract({
      address: UNI_QUOTER, abi: QUOTER_ABI, functionName: 'quoteExactInputSingle',
      args: [{ tokenIn: tIn, tokenOut: tOut, amountIn: amt, fee, sqrtPriceLimitX96: 0n }]
    });
    return q.result[0];
  } catch { return null; }
}

async function quotePan(tIn: any, tOut: any, amt: bigint, fee: number) {
  try {
    const q = await client.simulateContract({
      address: PAN_QUOTER, abi: QUOTER_ABI, functionName: 'quoteExactInputSingle',
      args: [{ tokenIn: tIn, tokenOut: tOut, amountIn: amt, fee, sqrtPriceLimitX96: 0n }]
    });
    return q.result[0];
  } catch { return null; }
}

async function quoteCam(tIn: any, tOut: any, amt: bigint) {
  try {
    const q = await client.simulateContract({
      address: CAM_QUOTER, abi: CAM_ABI, functionName: 'quoteExactInputSingle',
      args: [tIn, tOut, amt, 0n]
    });
    return q.result[0];
  } catch { return null; }
}

async function main() {
  console.log('Testing 1-bps pools for >$1.00 Arbitrage:');
  const sizes = [10000, 5000, 2000, 1000, 500, 100, 10];

  for (const s of sizes) {
    const inAmt = parseUnits(s.toString(), 6);

    // USDC -> USDT (Pan 1b) -> USDC (Uni 1b)
    const u1 = await quotePan(USDC, USDT, inAmt, 100);
    if (u1) {
      const back1 = await quoteUni(USDT, USDC, u1, 100);
      if (back1) {
        const net = Number(formatUnits(back1, 6)) - s;
        console.log(`Pan(1b) -> Uni(1b) [USDC/USDT] $${s}: Out = $${formatUnits(back1, 6)} | Net = ${net >= 0 ? '+' : ''}$${net.toFixed(4)}`);
      }
    }

    // USDC -> USDT (Uni 1b) -> USDC (Pan 1b)
    const u2 = await quoteUni(USDC, USDT, inAmt, 100);
    if (u2) {
      const back2 = await quotePan(USDT, USDC, u2, 100);
      if (back2) {
        const net = Number(formatUnits(back2, 6)) - s;
        console.log(`Uni(1b) -> Pan(1b) [USDC/USDT] $${s}: Out = $${formatUnits(back2, 6)} | Net = ${net >= 0 ? '+' : ''}$${net.toFixed(4)}`);
      }
    }

    // USDC -> WETH (Pan 1b) -> USDC (Uni 1b)
    const w1 = await quotePan(USDC, WETH, inAmt, 100);
    if (w1) {
      const backW1 = await quoteUni(WETH, USDC, w1, 100);
      if (backW1) {
        const net = Number(formatUnits(backW1, 6)) - s;
        console.log(`Pan(1b) -> Uni(1b) [USDC/WETH] $${s}: Out = $${formatUnits(backW1, 6)} | Net = ${net >= 0 ? '+' : ''}$${net.toFixed(4)}`);
      }
    }

    // USDC -> WETH (Uni 1b) -> USDC (Pan 1b)
    const w2 = await quoteUni(USDC, WETH, inAmt, 100);
    if (w2) {
      const backW2 = await quotePan(WETH, USDC, w2, 100);
      if (backW2) {
        const net = Number(formatUnits(backW2, 6)) - s;
        console.log(`Uni(1b) -> Pan(1b) [USDC/WETH] $${s}: Out = $${formatUnits(backW2, 6)} | Net = ${net >= 0 ? '+' : ''}$${net.toFixed(4)}`);
      }
    }
  }
}

main().catch(console.error);
