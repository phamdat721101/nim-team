import { createPublicClient, http, getAddress, parseAbi, formatUnits, parseUnits } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

const UNI_QUOTER = getAddress('0x61fFE014bA17989E743c5F6cB21bF9697530B21e');
const PAN_QUOTER = getAddress('0xB048Bbc1Ee6b733FFfCFb9e9CeF7375518e25997');
const CAM_QUOTER = getAddress('0x0Fc73040b26E9bC8514fA028D998E73A254Fa76E');

const QUOTER_ABI = parseAbi([
  'function quoteExactInputSingle((address tokenIn, address tokenOut, uint24 fee, uint256 amountIn, uint160 sqrtPriceLimitX96)) external returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)',
  'function quoteExactInputSingle((address tokenIn, address tokenOut, uint256 amountIn, uint24 fee, uint160 sqrtPriceLimitX96)) external returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)'
]);
const CAM_ABI = parseAbi([
  'function quoteExactInputSingle(address tokenIn, address tokenOut, uint256 amountIn, uint160 limitSqrtPrice) external returns (uint256 amountOut, uint16 fee)'
]);

const USDC = getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831');

const CANDIDATES: Record<string, { addr: `0x${string}`; dec: number }> = {
  DAI:    { addr: getAddress('0xDA10009cBd5D07dd0CeCc66161FC93D7c9000da1'), dec: 18 },
  USDCe:  { addr: getAddress('0xFF970A61A04b1cA14834A43f5dE4533eBDDB5CC8'), dec: 6 },
  USDe:   { addr: getAddress('0x5d3a1Ff2b6BAb83b63cd9AD0787074081a52ef34'), dec: 18 },
  FRAX:   { addr: getAddress('0x17fc002b466eec40dae837fc4be5c67993ddbd6f'), dec: 18 },
  LINK:   { addr: getAddress('0xf97f4df75117a78c1A5a0DBb814Af92458539FB4'), dec: 18 },
  GMX:    { addr: getAddress('0xfc5A1A6EB076a2C7aD06eD22C90d7E710E35ad0a'), dec: 18 },
  UNI:    { addr: getAddress('0xFa7F8980b0f1E64A2062791cc3b0871572f1f7f0'), dec: 18 },
  AAVE:   { addr: getAddress('0xba5DdD1f9d7F570dc94a51479a000E3BCE967196'), dec: 18 },
  MAGIC:  { addr: getAddress('0x539bde0d7dbd336b79148aa742883198bbf60342'), dec: 18 },
  PENDLE: { addr: getAddress('0x0c880f6761F1af8d9Aa9C466984b80DAb9a8c9e8'), dec: 18 },
};

async function getQuote(venue: 'UNI' | 'PAN' | 'CAM', tIn: `0x${string}`, tOut: `0x${string}`, amt: bigint, fee: number = 0): Promise<bigint | null> {
  try {
    if (venue === 'UNI') {
      const q = await client.simulateContract({
        address: UNI_QUOTER, abi: QUOTER_ABI, functionName: 'quoteExactInputSingle',
        args: [{ tokenIn: tIn, tokenOut: tOut, amountIn: amt, fee, sqrtPriceLimitX96: 0n }]
      });
      return q.result[0];
    } else if (venue === 'PAN') {
      const q = await client.simulateContract({
        address: PAN_QUOTER, abi: QUOTER_ABI, functionName: 'quoteExactInputSingle',
        args: [{ tokenIn: tIn, tokenOut: tOut, amountIn: amt, fee, sqrtPriceLimitX96: 0n }]
      });
      return q.result[0];
    } else if (venue === 'CAM') {
      const q = await client.simulateContract({
        address: CAM_QUOTER, abi: CAM_ABI, functionName: 'quoteExactInputSingle',
        args: [tIn, tOut, amt, 0n]
      });
      return q.result[0];
    }
  } catch {}
  return null;
}

async function main() {
  console.log('Searching for positive spreads across candidate tokens...');

  const sizes = [100, 500, 1000, 5000];

  for (const [sym, t] of Object.entries(CANDIDATES)) {
    for (const sz of sizes) {
      const amtIn = parseUnits(sz.toString(), 6);

      // Venue pairs: (Pan, Cam), (Cam, Pan), (Uni, Cam), (Cam, Uni), (Uni, Pan), (Pan, Uni)
      const pairs: Array<{ v1: 'UNI'|'PAN'|'CAM'; f1: number; v2: 'UNI'|'PAN'|'CAM'; f2: number }> = [
        { v1: 'CAM', f1: 0, v2: 'UNI', f2: 100 },
        { v1: 'UNI', f1: 100, v2: 'CAM', f2: 0 },
        { v1: 'CAM', f1: 0, v2: 'PAN', f2: 100 },
        { v1: 'PAN', f1: 100, v2: 'CAM', f2: 0 },
        { v1: 'UNI', f1: 100, v2: 'PAN', f2: 100 },
        { v1: 'PAN', f1: 100, v2: 'UNI', f2: 100 },
        { v1: 'CAM', f1: 0, v2: 'UNI', f2: 500 },
        { v1: 'UNI', f1: 500, v2: 'CAM', f2: 0 },
      ];

      for (const p of pairs) {
        const intermediate = await getQuote(p.v1, USDC, t.addr, amtIn, p.f1);
        if (!intermediate || intermediate === 0n) continue;
        const back = await getQuote(p.v2, t.addr, USDC, intermediate, p.f2);
        if (!back || back === 0n) continue;

        const outF = Number(formatUnits(back, 6));
        const diff = outF - sz;
        if (diff > 0) {
          console.log(`🎉 PROFITABLE! ${sym} | ${p.v1}(${p.f1}) -> ${p.v2}(${p.f2}) | In: $${sz} -> Out: $${outF.toFixed(4)} | Net: +$${diff.toFixed(4)}`);
        }
      }
    }
  }
  console.log('Search finished.');
}

main().catch(console.error);
