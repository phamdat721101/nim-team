import { createPublicClient, http, getAddress, parseAbi, formatUnits, parseUnits } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

const UNI_FACTORY = getAddress('0x1F98431c8aD98523631AE4a59f267346ea31F984');
const PANCAKE_FACTORY = getAddress('0x0BFbCF9fa4f9C56B0F40a671Ad40E0805A091865');
const CAMELOT_FACTORY = getAddress('0x1a3c9B1d2F0529D97f2afC5136Cc23e58f1FD35B');

const UNI_QUOTER = getAddress('0x61fFE014bA17989E743c5F6cB21bF9697530B21e');
const PANCAKE_QUOTER = getAddress('0xB048Bbc1Ee6b733FFfCFb9e9CeF7375518e25997');
const CAMELOT_QUOTER = getAddress('0x0Fc73040b26E9bC8514fA028D998E73A254Fa76E');

const FACTORY_ABI = parseAbi([
  'function getPool(address, address, uint24) external view returns (address)'
]);

const CAMELOT_FACTORY_ABI = parseAbi([
  'function poolByPair(address, address) external view returns (address)'
]);

const POOL_ABI = parseAbi([
  'function liquidity() external view returns (uint128)'
]);

const QUOTER_ABI = parseAbi([
  'function quoteExactInputSingle((address tokenIn, address tokenOut, uint256 amountIn, uint24 fee, uint160 sqrtPriceLimitX96)) external returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)'
]);

const CAMELOT_QUOTER_ABI = parseAbi([
  'function quoteExactInputSingle(address tokenIn, address tokenOut, uint256 amountIn, uint160 limitSqrtPrice) external returns (uint256 amountOut, uint16 fee)'
]);

const USDC = { symbol: 'USDC', address: getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831'), decimals: 6 };

const CANDIDATE_TOKENS: Record<string, { symbol: string; address: `0x${string}`; decimals: number }> = {
  DAI:    { symbol: 'DAI',    address: getAddress('0xDA10009cBd5D07dd0CeCc66161FC93D7c9000da1'), decimals: 18 },
  USDe:   { symbol: 'USDe',   address: getAddress('0x5d3a1Ff2b6BAb83b63cd9AD0787074081a52ef34'), decimals: 18 },
  FRAX:   { symbol: 'FRAX',   address: getAddress('0x17fc002b466eec40dae837fc4be5c67993ddbd6f'), decimals: 18 },
  crvUSD: { symbol: 'crvUSD', address: getAddress('0x498bf2b1e120fed3ad3d42ea2165e9b73f99c1e5'), decimals: 18 },
  MIM:    { symbol: 'MIM',    address: getAddress('0xfea7a6a0b346362bf88a9e4a88416b77a57d6c2a'), decimals: 18 },
  LUSD:   { symbol: 'LUSD',   address: getAddress('0x93b346b6bc2548da6a1e7d98e9a421b42541425b'), decimals: 18 },
  LINK:   { symbol: 'LINK',   address: getAddress('0xf97f4df75117a78c1A5a0DBb814Af92458539FB4'), decimals: 18 },
  PENDLE: { symbol: 'PENDLE', address: getAddress('0x0c880f6761F1af8d9Aa9C466984b80DAb9a8c9e8'), decimals: 18 },
  GMX:    { symbol: 'GMX',    address: getAddress('0xfc5A1A6EB076a2C7aD06eD22C90d7E710E35ad0a'), decimals: 18 },
  MAGIC:  { symbol: 'MAGIC',  address: getAddress('0x539bde0d7dbd336b79148aa742883198bbf60342'), decimals: 18 },
  RDNT:   { symbol: 'RDNT',   address: getAddress('0x3082cc23568ea640225c2467653db90e9250aaa0'), decimals: 18 },
  UNI:    { symbol: 'UNI',    address: getAddress('0xFa7F8980b0f1E64A2062791cc3b0871572f1f7f0'), decimals: 18 },
  AAVE:   { symbol: 'AAVE',   address: getAddress('0xba5DdD1f9d7F570dc94a51479a000E3BCE967196'), decimals: 18 },
  LDO:    { symbol: 'LDO',    address: getAddress('0x13Ad51ed4F1B7e9Dc168d8a00cB3f4dDD85EfA60'), decimals: 18 },
  CRV:    { symbol: 'CRV',    address: getAddress('0x11cdb42b0eb46d95f990bedd4695a6e3fa034978'), decimals: 18 },
  STG:    { symbol: 'STG',    address: getAddress('0x6694340fc020c5e6b96567843da2df01b2ce1eb6'), decimals: 18 },
  GRAIL:  { symbol: 'GRAIL',  address: getAddress('0x3d9907f9a368ad0a51be60f7da3b97cf940982d8'), decimals: 18 },
  USDCe:  { symbol: 'USDCe',  address: getAddress('0xFF970A61A04b1cA14834A43f5dE4533eBDDB5CC8'), decimals: 6 }
};

type Venue = 'UNI' | 'PANCAKE' | 'CAMELOT';

async function quoteHop(
  venue: Venue,
  tokenIn: `0x${string}`,
  tokenOut: `0x${string}`,
  amountIn: bigint,
  fee: number
): Promise<bigint | null> {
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
  } catch {
    return null;
  }
  return null;
}

async function main() {
  console.log('================================================================================');
  console.log('  EXHAUSTIVE QUOTER SCAN: 50,000 USDC BORROW -> MULTI-HOP & SPLIT NON-ETH/ARB   ');
  console.log('================================================================================\n');

  const BORROW_USDC = 50_000;
  const amtIn = parseUnits(BORROW_USDC.toString(), USDC.decimals);
  console.log(`Input Borrow: ${BORROW_USDC} USDC ($50k USD)\n`);

  const venues: Venue[] = ['UNI', 'PANCAKE', 'CAMELOT'];
  const uniFees = [100, 500, 3000];
  const panFees = [100, 500, 2500];

  // 1. Direct Pair Arbitrage (USDC -> Token -> USDC) across split venues
  console.log('--- 1. SCANNING DIRECT PAIRS (USDC -> Token -> USDC across DEX venues) ---');
  for (const [key, token] of Object.entries(CANDIDATE_TOKENS)) {
    // Buy on Venue 1, Sell on Venue 2
    for (const vBuy of venues) {
      for (const vSell of venues) {
        if (vBuy === vSell) continue;
        const buyFees = vBuy === 'UNI' ? uniFees : vBuy === 'PANCAKE' ? panFees : [0];
        const sellFees = vSell === 'UNI' ? uniFees : vSell === 'PANCAKE' ? panFees : [0];

        for (const fBuy of buyFees) {
          for (const fSell of sellFees) {
            const outIntermediate = await quoteHop(vBuy, USDC.address, token.address, amtIn, fBuy);
            if (!outIntermediate || outIntermediate === 0n) continue;

            const finalUSDC = await quoteHop(vSell, token.address, USDC.address, outIntermediate, fSell);
            if (!finalUSDC) continue;

            const netProfit = Number(formatUnits(finalUSDC, USDC.decimals)) - BORROW_USDC;
            if (netProfit > 10) {
              console.log(`🔥 [PROFITABLE!] USDC -> ${key} (${vBuy} f=${fBuy}) -> USDC (${vSell} f=${fSell})`);
              console.log(`   In: $${BORROW_USDC} -> Out: $${formatUnits(finalUSDC, 6)} | Net: +$${netProfit.toFixed(2)}`);
            }
          }
        }
      }
    }
  }

  // 2. Triangular Multi-Hop Arbitrage (USDC -> Token A -> Token B -> USDC)
  console.log('\n--- 2. SCANNING MULTI-HOP TRIANGULAR ROUTES (USDC -> Token A -> Token B -> USDC) ---');
  const tokensList = Object.values(CANDIDATE_TOKENS);
  
  // Test intermediate pairs where Token A and Token B are stablecoins or major alts
  const stableKeys = ['DAI', 'USDe', 'FRAX', 'crvUSD', 'USDCe', 'LINK', 'PENDLE'];
  
  for (const symA of stableKeys) {
    for (const symB of stableKeys) {
      if (symA === symB) continue;
      const tA = CANDIDATE_TOKENS[symA];
      const tB = CANDIDATE_TOKENS[symB];

      // Hop 1: USDC -> tA
      for (const v1 of ['UNI', 'PANCAKE'] as Venue[]) {
        const f1List = v1 === 'UNI' ? [100, 500] : [100, 500];
        for (const f1 of f1List) {
          const outA = await quoteHop(v1, USDC.address, tA.address, amtIn, f1);
          if (!outA || outA === 0n) continue;

          // Hop 2: tA -> tB (Intermediate leg, completely outside USDC!)
          for (const v2 of ['UNI', 'PANCAKE', 'CAMELOT'] as Venue[]) {
            const f2List = v2 === 'UNI' ? [100, 500, 3000] : v2 === 'PANCAKE' ? [100, 500] : [0];
            for (const f2 of f2List) {
              const outB = await quoteHop(v2, tA.address, tB.address, outA, f2);
              if (!outB || outB === 0n) continue;

              // Hop 3: tB -> USDC
              for (const v3 of ['UNI', 'PANCAKE', 'CAMELOT'] as Venue[]) {
                const f3List = v3 === 'UNI' ? [100, 500] : v3 === 'PANCAKE' ? [100, 500] : [0];
                for (const f3 of f3List) {
                  const finalUSDC = await quoteHop(v3, tB.address, USDC.address, outB, f3);
                  if (!finalUSDC) continue;

                  const netProfit = Number(formatUnits(finalUSDC, USDC.decimals)) - BORROW_USDC;
                  if (netProfit > 50) {
                    console.log(`🚀 [TRIANGULAR PROFIT!] USDC -> ${symA} (${v1} ${f1}) -> ${symB} (${v2} ${f2}) -> USDC (${v3} ${f3})`);
                    console.log(`   In: $${BORROW_USDC} -> Out: $${formatUnits(finalUSDC, 6)} | Net: +$${netProfit.toFixed(2)}`);
                  }
                }
              }
            }
          }
        }
      }
    }
  }

  console.log('\nScan completed.');
}

main().catch(console.error);
