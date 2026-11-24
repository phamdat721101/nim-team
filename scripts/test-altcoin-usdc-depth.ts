import { createPublicClient, http, getAddress, parseAbi, formatUnits, parseUnits } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });
const UNI_QUOTER = getAddress('0x61fFE014bA17989E743c5F6cB21bF9697530B21e');
const CAM_QUOTER = getAddress('0x0Fc73040b26E9bC8514fA028D998E73A254Fa76E');
const PAN_QUOTER = getAddress('0xB048Bbc1Ee6b733FFfCFb9e9CeF7375518e25997');

const QUOTER_ABI = parseAbi([
  'function quoteExactInputSingle((address tokenIn, address tokenOut, uint256 amountIn, uint24 fee, uint160 sqrtPriceLimitX96)) external returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)'
]);
const CAM_ABI = parseAbi([
  'function quoteExactInputSingle(address tokenIn, address tokenOut, uint256 amountIn, uint160 limitSqrtPrice) external returns (uint256 amountOut, uint16 fee)'
]);

const USDC = getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831');
const TOKENS: Record<string, string> = {
  LINK: '0xf97f4df75117a78c1A5a0DBb814Af92458539FB4',
  GMX: '0xfc5A1A6EB076a2C7aD06eD22C90d7E710E35ad0a',
  MAGIC: '0x539bde0d7dbd336b79148aa742883198bbf60342',
  UNI: '0xFa7F8980b0f1E64A2062791cc3b0871572f1f7f0',
  AAVE: '0xba5DdD1f9d7F570dc94a51479a000E3BCE967196',
};

async function test(sym: string, addr: string, amt: number) {
  const inAmt = parseUnits(amt.toString(), 6);
  for (const fee of [500, 3000]) {
    try {
      const q = await client.simulateContract({
        address: UNI_QUOTER, abi: QUOTER_ABI, functionName: 'quoteExactInputSingle',
        args: [{ tokenIn: USDC, tokenOut: getAddress(addr), amountIn: inAmt, fee, sqrtPriceLimitX96: 0n }]
      });
      console.log(`USDC -> ${sym} ($${amt}) Uni(${fee}): ${formatUnits(q.result[0], 18)}`);
    } catch {}
  }
  try {
    const q = await client.simulateContract({
      address: CAM_QUOTER, abi: CAM_ABI, functionName: 'quoteExactInputSingle',
      args: [USDC, getAddress(addr), inAmt, 0n]
    });
    console.log(`USDC -> ${sym} ($${amt}) Camelot: ${formatUnits(q.result[0], 18)}`);
  } catch {}
}

async function main() {
  for (const [sym, addr] of Object.entries(TOKENS)) {
    console.log(`\n--- ${sym} ---`);
    await test(sym, addr, 5000);
    await test(sym, addr, 20000);
  }
}
main().catch(console.error);
