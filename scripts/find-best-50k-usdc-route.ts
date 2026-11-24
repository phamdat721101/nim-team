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
const USDCe = getAddress('0xFF970A61A04b1cA14834A43f5dE4533eBDDB5CC8');
const DAI = getAddress('0xDA10009cBd5D07dd0CeCc66161FC93D7c9000da1');
const USDe = getAddress('0x5d3a1Ff2b6BAb83b63cd9AD0787074081a52ef34');
const FRAX = getAddress('0x17fc002b466eec40dae837fc4be5c67993ddbd6f');
const LINK = getAddress('0xf97f4df75117a78c1A5a0DBb814Af92458539FB4');
const GMX = getAddress('0xfc5A1A6EB076a2C7aD06eD22C90d7E710E35ad0a');

interface Step {
  venue: 'UNI' | 'PANCAKE' | 'CAMELOT';
  fee: number;
}

async function quoteStep(venue: 'UNI' | 'PANCAKE' | 'CAMELOT', tokenIn: `0x${string}`, tokenOut: `0x${string}`, amountIn: bigint, fee: number = 0): Promise<bigint | null> {
  try {
    if (venue === 'UNI') {
      const q = await client.simulateContract({
        address: UNI_QUOTER, abi: QUOTER_ABI, functionName: 'quoteExactInputSingle',
        args: [{ tokenIn, tokenOut, amountIn, fee, sqrtPriceLimitX96: 0n }]
      });
      return q.result[0];
    } else if (venue === 'PANCAKE') {
      const q = await client.simulateContract({
        address: PAN_QUOTER, abi: QUOTER_ABI, functionName: 'quoteExactInputSingle',
        args: [{ tokenIn, tokenOut, amountIn, fee, sqrtPriceLimitX96: 0n }]
      });
      return q.result[0];
    } else if (venue === 'CAMELOT') {
      const q = await client.simulateContract({
        address: CAM_QUOTER, abi: CAM_ABI, functionName: 'quoteExactInputSingle',
        args: [tokenIn, tokenOut, amountIn, 0n]
      });
      return q.result[0];
    }
  } catch {}
  return null;
}

async function main() {
  console.log('Searching best routes for 50,000 USDC borrow across non-ETH/non-ARB assets...\n');

  const amt50k = parseUnits('50000', 6);

  // Candidate intermediate chains:
  // Chain 1: USDC -> DAI -> USDCe -> USDC
  // Chain 2: USDC -> USDCe -> DAI -> USDC
  // Chain 3: USDC -> USDe -> USDCe -> USDC
  // Chain 4: USDC -> USDCe -> USDe -> USDC
  // Chain 5: USDC -> DAI -> USDe -> USDC

  const chains: Array<{ name: string; t1: `0x${string}`; t2: `0x${string}`; v1: Step[]; v2: Step[]; v3: Step[] }> = [
    {
      name: 'USDC -> DAI -> USDCe -> USDC',
      t1: DAI, t2: USDCe,
      v1: [{ venue: 'CAMELOT', fee: 0 }, { venue: 'UNI', fee: 100 }],
      v2: [{ venue: 'UNI', fee: 100 }],
      v3: [{ venue: 'CAMELOT', fee: 0 }, { venue: 'UNI', fee: 100 }]
    },
    {
      name: 'USDC -> USDCe -> DAI -> USDC',
      t1: USDCe, t2: DAI,
      v1: [{ venue: 'CAMELOT', fee: 0 }, { venue: 'UNI', fee: 100 }],
      v2: [{ venue: 'UNI', fee: 100 }],
      v3: [{ venue: 'CAMELOT', fee: 0 }, { venue: 'UNI', fee: 100 }]
    },
    {
      name: 'USDC -> USDCe -> USDe -> USDC',
      t1: USDCe, t2: USDe,
      v1: [{ venue: 'CAMELOT', fee: 0 }, { venue: 'UNI', fee: 100 }],
      v2: [{ venue: 'CAMELOT', fee: 0 }],
      v3: [{ venue: 'PANCAKE', fee: 100 }, { venue: 'UNI', fee: 100 }]
    }
  ];

  for (const c of chains) {
    for (const s1 of c.v1) {
      for (const s2 of c.v2) {
        for (const s3 of c.v3) {
          const out1 = await quoteStep(s1.venue, USDC, c.t1, amt50k, s1.fee);
          if (!out1) continue;
          const out2 = await quoteStep(s2.venue, c.t1, c.t2, out1, s2.fee);
          if (!out2) continue;
          const out3 = await quoteStep(s3.venue, c.t2, USDC, out2, s3.fee);
          if (!out3) continue;

          const net = Number(formatUnits(out3, 6)) - 50000;
          console.log(`Route: ${c.name} [${s1.venue}(${s1.fee}) -> ${s2.venue}(${s2.fee}) -> ${s3.venue}(${s3.fee})]`);
          console.log(`  Out: $${formatUnits(out3, 6)} | Net: ${net >= 0 ? '+' : ''}$${net.toFixed(2)}`);
        }
      }
    }
  }
}

main().catch(console.error);
