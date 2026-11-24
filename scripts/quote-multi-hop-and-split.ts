import { createPublicClient, http, getAddress, parseAbi, formatUnits, parseUnits } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

const UNI_QUOTER = getAddress('0x61fFE014bA17989E743c5F6cB21bF9697530B21e');
const PANCAKE_QUOTER = getAddress('0xB048Bbc1Ee6b733FFfCFb9e9CeF7375518e25997');
const CAMELOT_QUOTER = getAddress('0x0Fc73040b26E9bC8514fA028D998E73A254Fa76E');

const QUOTER_ABI = parseAbi([
  'function quoteExactInputSingle((address tokenIn, address tokenOut, uint256 amountIn, uint24 fee, uint160 sqrtPriceLimitX96)) external returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)'
]);

const CAMELOT_QUOTER_ABI = parseAbi([
  'function quoteExactInputSingle(address tokenIn, address tokenOut, uint256 amountIn, uint160 limitSqrtPrice) external returns (uint256 amountOut, uint16 fee)'
]);

const USDC = getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831'); // Native
const USDCe = getAddress('0xFF970A61A04b1cA14834A43f5dE4533eBDDB5CC8'); // Bridged
const DAI = getAddress('0xDA10009cBd5D07dd0CeCc66161FC93D7c9000da1');
const USDe = getAddress('0x5d3a1Ff2b6BAb83b63cd9AD0787074081a52ef34');
const FRAX = getAddress('0x17fc002b466eec40dae837fc4be5c67993ddbd6f');
const LINK = getAddress('0xf97f4df75117a78c1A5a0DBb814Af92458539FB4');
const GMX = getAddress('0xfc5A1A6EB076a2C7aD06eD22C90d7E710E35ad0a');
const AAVE = getAddress('0xba5DdD1f9d7F570dc94a51479a000E3BCE967196');

type Venue = 'UNI' | 'PANCAKE' | 'CAMELOT';

async function quote(venue: Venue, tokenIn: `0x${string}`, tokenOut: `0x${string}`, amountIn: bigint, fee: number = 0): Promise<bigint | null> {
  try {
    if (venue === 'UNI') {
      const q = await client.simulateContract({
        address: UNI_QUOTER, abi: QUOTER_ABI, functionName: 'quoteExactInputSingle',
        args: [{ tokenIn, tokenOut, amountIn, fee, sqrtPriceLimitX96: 0n }]
      });
      return q.result[0];
    } else if (venue === 'PANCAKE') {
      const q = await client.simulateContract({
        address: PANCAKE_QUOTER, abi: QUOTER_ABI, functionName: 'quoteExactInputSingle',
        args: [{ tokenIn, tokenOut, amountIn, fee, sqrtPriceLimitX96: 0n }]
      });
      return q.result[0];
    } else if (venue === 'CAMELOT') {
      const q = await client.simulateContract({
        address: CAMELOT_QUOTER, abi: CAMELOT_QUOTER_ABI, functionName: 'quoteExactInputSingle',
        args: [tokenIn, tokenOut, amountIn, 0n]
      });
      return q.result[0];
    }
  } catch {}
  return null;
}

async function testRoute2Leg(
  name: string,
  tokenIn: `0x${string}`,
  targetToken: `0x${string}`,
  v1: Venue, f1: number,
  v2: Venue, f2: number,
  amtIn: bigint,
  inDec: number, outDec: number
) {
  const intermediate = await quote(v1, tokenIn, targetToken, amtIn, f1);
  if (!intermediate) return;
  const back = await quote(v2, targetToken, tokenIn, intermediate, f2);
  if (!back) return;

  const inF = Number(formatUnits(amtIn, inDec));
  const outF = Number(formatUnits(back, inDec));
  const profit = outF - inF;
  const bps = (profit / inF) * 10000;
  console.log(`[2-LEG] ${name} | In: $${inF.toFixed(0)} -> Out: $${outF.toFixed(2)} | Net: ${profit >= 0 ? '+' : ''}$${profit.toFixed(2)} (${bps.toFixed(1)} bps) ${profit > 0 ? '🔥 PROFIT!' : ''}`);
}

async function testRoute3Leg(
  name: string,
  tokenStart: `0x${string}`,
  hop1: `0x${string}`,
  hop2: `0x${string}`,
  v1: Venue, f1: number,
  v2: Venue, f2: number,
  v3: Venue, f3: number,
  amtIn: bigint,
  inDec: number
) {
  const out1 = await quote(v1, tokenStart, hop1, amtIn, f1);
  if (!out1) return;
  const out2 = await quote(v2, hop1, hop2, out1, f2);
  if (!out2) return;
  const finalAmt = await quote(v3, hop2, tokenStart, out2, f3);
  if (!finalAmt) return;

  const inF = Number(formatUnits(amtIn, inDec));
  const outF = Number(formatUnits(finalAmt, inDec));
  const profit = outF - inF;
  const bps = (profit / inF) * 10000;
  console.log(`[3-LEG] ${name} | In: $${inF.toFixed(0)} -> Out: $${outF.toFixed(2)} | Net: ${profit >= 0 ? '+' : ''}$${profit.toFixed(2)} (${bps.toFixed(1)} bps) ${profit > 0 ? '🚀 TRIANGULAR PROFIT!' : ''}`);
}

async function main() {
  console.log('================================================================================');
  console.log('         QUOTER AUDIT: 50k & 100k USDC BORROW (NON-ETH/ARB NEW ASSETS)          ');
  console.log('================================================================================\n');

  for (const size of [50_000, 100_000]) {
    const amtIn = parseUnits(size.toString(), 6);
    console.log(`\n=================== SIZING: ${size} USDC ($${size.toLocaleString()} USD) ===================`);

    // 1. Direct Pair Arbitrage (USDC -> DAI -> USDC)
    await testRoute2Leg('USDC->DAI->USDC [Pan(100) -> Uni(100)]', USDC, DAI, 'PANCAKE', 100, 'UNI', 100, amtIn, 6, 18);
    await testRoute2Leg('USDC->DAI->USDC [Uni(100) -> Pan(100)]', USDC, DAI, 'UNI', 100, 'PANCAKE', 100, amtIn, 6, 18);
    await testRoute2Leg('USDC->DAI->USDC [Cam -> Uni(100)]', USDC, DAI, 'CAMELOT', 0, 'UNI', 100, amtIn, 6, 18);
    await testRoute2Leg('USDC->DAI->USDC [Uni(100) -> Cam]', USDC, DAI, 'UNI', 100, 'CAMELOT', 0, amtIn, 6, 18);
    await testRoute2Leg('USDC->DAI->USDC [Cam -> Pan(100)]', USDC, DAI, 'CAMELOT', 0, 'PANCAKE', 100, amtIn, 6, 18);
    await testRoute2Leg('USDC->DAI->USDC [Pan(100) -> Cam]', USDC, DAI, 'PANCAKE', 100, 'CAMELOT', 0, amtIn, 6, 18);

    // 2. Direct Pair Arbitrage (USDC -> USDe -> USDC)
    await testRoute2Leg('USDC->USDe->USDC [Pan(100) -> Uni(100)]', USDC, USDe, 'PANCAKE', 100, 'UNI', 100, amtIn, 6, 18);
    await testRoute2Leg('USDC->USDe->USDC [Uni(100) -> Pan(100)]', USDC, USDe, 'UNI', 100, 'PANCAKE', 100, amtIn, 6, 18);
    await testRoute2Leg('USDC->USDe->USDC [Cam -> Uni(100)]', USDC, USDe, 'CAMELOT', 0, 'UNI', 100, amtIn, 6, 18);
    await testRoute2Leg('USDC->USDe->USDC [Uni(100) -> Cam]', USDC, USDe, 'UNI', 100, 'CAMELOT', 0, amtIn, 6, 18);

    // 3. Direct Pair Arbitrage (USDC -> USDCe -> USDC)
    await testRoute2Leg('USDC->USDCe->USDC [Pan(100) -> Uni(100)]', USDC, USDCe, 'PANCAKE', 100, 'UNI', 100, amtIn, 6, 6);
    await testRoute2Leg('USDC->USDCe->USDC [Uni(100) -> Pan(100)]', USDC, USDCe, 'UNI', 100, 'PANCAKE', 100, amtIn, 6, 6);
    await testRoute2Leg('USDC->USDCe->USDC [Cam -> Uni(100)]', USDC, USDCe, 'CAMELOT', 0, 'UNI', 100, amtIn, 6, 6);
    await testRoute2Leg('USDC->USDCe->USDC [Uni(100) -> Cam]', USDC, USDCe, 'UNI', 100, 'CAMELOT', 0, amtIn, 6, 6);

    // 4. Direct Pair Arbitrage (USDC -> FRAX -> USDC)
    await testRoute2Leg('USDC->FRAX->USDC [Cam -> Uni(100)]', USDC, FRAX, 'CAMELOT', 0, 'UNI', 100, amtIn, 6, 18);
    await testRoute2Leg('USDC->FRAX->USDC [Uni(100) -> Cam]', USDC, FRAX, 'UNI', 100, 'CAMELOT', 0, amtIn, 6, 18);

    // 5. Direct Pair Arbitrage (USDC -> AAVE -> USDC)
    await testRoute2Leg('USDC->AAVE->USDC [Pan(500) -> Uni(500)]', USDC, AAVE, 'PANCAKE', 500, 'UNI', 500, amtIn, 6, 18);
    await testRoute2Leg('USDC->AAVE->USDC [Uni(500) -> Pan(500)]', USDC, AAVE, 'UNI', 500, 'PANCAKE', 500, amtIn, 6, 18);

    // 6. Triangular Multi-Hop (USDC -> USDCe -> DAI -> USDC)
    await testRoute3Leg('USDC->USDCe->DAI->USDC [Pan(100) -> Uni(100) -> Uni(100)]', USDC, USDCe, DAI, 'PANCAKE', 100, 'UNI', 100, 'UNI', 100, amtIn, 6);
    await testRoute3Leg('USDC->USDCe->DAI->USDC [Uni(100) -> Cam -> Uni(100)]', USDC, USDCe, DAI, 'UNI', 100, 'CAMELOT', 0, 'UNI', 100, amtIn, 6);
    await testRoute3Leg('USDC->USDCe->DAI->USDC [Uni(100) -> Uni(100) -> Pan(100)]', USDC, USDCe, DAI, 'UNI', 100, 'UNI', 100, 'PANCAKE', 100, amtIn, 6);
    await testRoute3Leg('USDC->DAI->USDCe->USDC [Uni(100) -> Uni(100) -> Pan(100)]', USDC, DAI, USDCe, 'UNI', 100, 'UNI', 100, 'PANCAKE', 100, amtIn, 6);
    await testRoute3Leg('USDC->DAI->USDCe->USDC [Pan(100) -> Cam -> Uni(100)]', USDC, DAI, USDCe, 'PANCAKE', 100, 'CAMELOT', 0, 'UNI', 100, amtIn, 6);

    // 7. Triangular Multi-Hop (USDC -> USDCe -> USDe -> USDC)
    await testRoute3Leg('USDC->USDCe->USDe->USDC [Uni(100) -> Cam -> Pan(100)]', USDC, USDCe, USDe, 'UNI', 100, 'CAMELOT', 0, 'PANCAKE', 100, amtIn, 6);
    await testRoute3Leg('USDC->USDCe->USDe->USDC [Pan(100) -> Cam -> Uni(100)]', USDC, USDCe, USDe, 'PANCAKE', 100, 'CAMELOT', 0, 'UNI', 100, amtIn, 6);

    // 8. Triangular Multi-Hop (USDC -> USDCe -> FRAX -> USDC)
    await testRoute3Leg('USDC->USDCe->FRAX->USDC [Pan(100) -> Uni(100) -> Cam]', USDC, USDCe, FRAX, 'PANCAKE', 100, 'UNI', 100, 'CAMELOT', 0, amtIn, 6);
    await testRoute3Leg('USDC->USDCe->FRAX->USDC [Uni(100) -> Uni(100) -> Cam]', USDC, USDCe, FRAX, 'UNI', 100, 'UNI', 100, 'CAMELOT', 0, amtIn, 6);
    await testRoute3Leg('USDC->FRAX->USDCe->USDC [Cam -> Uni(100) -> Uni(100)]', USDC, FRAX, USDCe, 'CAMELOT', 0, 'UNI', 100, 'UNI', 100, amtIn, 6);
  }
}

main().catch(console.error);
