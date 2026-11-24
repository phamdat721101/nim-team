import { createPublicClient, http, getAddress, parseAbi, parseUnits, formatUnits } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

// Quoters
const UNI_QUOTER_V2 = getAddress('0x61fFE014bA17989E743c5F6cB21bF9697530B21e');
const PANCAKE_QUOTER_V2 = getAddress('0xB048Bbc1Ee6b733FFfCFb9e9CeF7375518e25997');

const QUOTER_V2_ABI = parseAbi([
  'function quoteExactInputSingle((address tokenIn, address tokenOut, uint256 amountIn, uint24 fee, uint160 sqrtPriceLimitX96)) external returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)'
]);

const POOL_ABI = parseAbi([
  'function liquidity() external view returns (uint128)',
  'function slot0() external view returns (uint160 sqrtPriceX96, int24 tick, uint16, uint16, uint16, uint8, bool)',
  'function token0() external view returns (address)',
  'function token1() external view returns (address)'
]);

const UNI_FACTORY = getAddress('0x1F98431c8aD98523631AE4a59f267346ea31F984');
const PANCAKE_FACTORY = getAddress('0x0BFbCF9fa4f9C56B0F40a671Ad40E0805A091865');
const FACTORY_ABI = parseAbi(['function getPool(address, address, uint24) external view returns (address)']);

const TOKENS = {
  WETH: getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1'),
  USDC: getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831'),
  USDT: getAddress('0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9'),
  ARB: getAddress('0x912CE59144191C1204E64559FE8253a0e49E6548'),
  LINK: getAddress('0xf97f4df75117a78c1A5a0DBb814Af92458539FB4'),
  GMX: getAddress('0xfc5A1A6EB076a2C7aD06eD22C90d7E710E35ad0a'),
  PENDLE: getAddress('0x0c880f6761F1af8d9Aa9C466984b80DAb9a8c9e8'),
  MAGIC: getAddress('0x539bdE0d7Dbd336b79148AA742883198BBF60342'),
  RDNT: getAddress('0x3082CC23568eA640225c2467653dB90e9250AaA0')
};

interface TestPair {
  base: 'USDC' | 'WETH' | 'USDT';
  target: keyof typeof TOKENS;
  uniFee: number;
  pancakeFee: number;
}

const PAIRS: TestPair[] = [
  // ARB pairs
  { base: 'USDC', target: 'ARB', uniFee: 500, pancakeFee: 500 },
  { base: 'USDC', target: 'ARB', uniFee: 500, pancakeFee: 100 },
  { base: 'WETH', target: 'ARB', uniFee: 500, pancakeFee: 500 },
  { base: 'WETH', target: 'ARB', uniFee: 500, pancakeFee: 100 },
  { base: 'USDT', target: 'ARB', uniFee: 500, pancakeFee: 500 },
  // LINK pairs
  { base: 'USDC', target: 'LINK', uniFee: 500, pancakeFee: 500 },
  { base: 'WETH', target: 'LINK', uniFee: 3000, pancakeFee: 500 },
  { base: 'WETH', target: 'LINK', uniFee: 500, pancakeFee: 500 },
  // GMX pairs
  { base: 'WETH', target: 'GMX', uniFee: 3000, pancakeFee: 3000 },
  { base: 'USDC', target: 'GMX', uniFee: 3000, pancakeFee: 3000 },
  // PENDLE pairs
  { base: 'WETH', target: 'PENDLE', uniFee: 3000, pancakeFee: 2500 },
  { base: 'WETH', target: 'PENDLE', uniFee: 500, pancakeFee: 500 },
  // MAGIC pairs
  { base: 'WETH', target: 'MAGIC', uniFee: 3000, pancakeFee: 2500 },
  { base: 'WETH', target: 'MAGIC', uniFee: 500, pancakeFee: 500 }
];

async function quote(quoter: `0x${string}`, tokenIn: `0x${string}`, tokenOut: `0x${string}`, fee: number, amountIn: bigint): Promise<bigint | null> {
  try {
    const res = await client.simulateContract({
      address: quoter,
      abi: QUOTER_V2_ABI,
      functionName: 'quoteExactInputSingle',
      args: [{ tokenIn, tokenOut, amountIn, fee, sqrtPriceLimitX96: 0n }]
    });
    return res.result[0];
  } catch {
    return null;
  }
}

async function analyzePair(p: TestPair) {
  const baseAddr = TOKENS[p.base];
  const targetAddr = TOKENS[p.target];
  const baseDec = p.base === 'WETH' ? 18 : 6;

  // Check pool existence & liquidity
  const [uniPool, panPool] = await Promise.all([
    client.readContract({ address: UNI_FACTORY, abi: FACTORY_ABI, functionName: 'getPool', args: [baseAddr, targetAddr, p.uniFee] }),
    client.readContract({ address: PANCAKE_FACTORY, abi: FACTORY_ABI, functionName: 'getPool', args: [baseAddr, targetAddr, p.pancakeFee] })
  ]);

  if (uniPool === '0x0000000000000000000000000000000000000000' || panPool === '0x0000000000000000000000000000000000000000') {
    return;
  }

  const [uniLiq, panLiq] = await Promise.all([
    client.readContract({ address: uniPool, abi: POOL_ABI, functionName: 'liquidity' }).catch(() => 0n),
    client.readContract({ address: panPool, abi: POOL_ABI, functionName: 'liquidity' }).catch(() => 0n)
  ]);

  const testAmounts = p.base === 'WETH' ? ['0.02', '0.05', '0.1'] : ['50', '100', '250'];

  console.log(`\n================================================================`);
  console.log(`Pair: ${p.target} / ${p.base} (Uni ${p.uniFee / 100}bps vs Pancake ${p.pancakeFee / 100}bps)`);
  console.log(`Uni Pool:     ${uniPool} | Liq: ${uniLiq.toString()}`);
  console.log(`Pancake Pool: ${panPool} | Liq: ${panLiq.toString()}`);

  for (const amt of testAmounts) {
    const amountIn = parseUnits(amt, baseDec);

    // Direction 1: Buy Target on Uni -> Sell Target on Pancake
    const outTgtUni = await quote(UNI_QUOTER_V2, baseAddr, targetAddr, p.uniFee, amountIn);
    if (outTgtUni) {
      const outBasePan = await quote(PANCAKE_QUOTER_V2, targetAddr, baseAddr, p.pancakeFee, outTgtUni);
      if (outBasePan) {
        const net = outBasePan - amountIn;
        const bps = (Number(net) / Number(amountIn)) * 10000;
        const netHuman = formatUnits(net, baseDec);
        console.log(`  [Uni -> Pancake] Size: ${amt.padStart(5)} ${p.base} | Net: ${bps >= 0 ? '+' : ''}${bps.toFixed(1)} bps (${netHuman} ${p.base})`);
      }
    }

    // Direction 2: Buy Target on Pancake -> Sell Target on Uni
    const outTgtPan = await quote(PANCAKE_QUOTER_V2, baseAddr, targetAddr, p.pancakeFee, amountIn);
    if (outTgtPan) {
      const outBaseUni = await quote(UNI_QUOTER_V2, targetAddr, baseAddr, p.uniFee, outTgtPan);
      if (outBaseUni) {
        const net = outBaseUni - amountIn;
        const bps = (Number(net) / Number(amountIn)) * 10000;
        const netHuman = formatUnits(net, baseDec);
        console.log(`  [Pancake -> Uni] Size: ${amt.padStart(5)} ${p.base} | Net: ${bps >= 0 ? '+' : ''}${bps.toFixed(1)} bps (${netHuman} ${p.base})`);
      }
    }
  }
}

async function main() {
  console.log('Running Arbitrum Altcoin Liquidity & Round-Trip Quoting Analysis...\n');
  for (const p of PAIRS) {
    await analyzePair(p);
  }
  console.log('\nAnalysis Complete.');
}

main().catch(console.error);
