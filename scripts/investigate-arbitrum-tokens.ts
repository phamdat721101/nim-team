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

// Non-ETH, Non-ARB Base Tokens (Stablecoins)
const BASES = {
  USDT: { address: getAddress('0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9'), decimals: 6 },
  DAI:  { address: getAddress('0xDA10009cBd5D07dd0CeCc6616156627515d53c31'), decimals: 18 }
};

// Target Tokens (Non-ETH, Non-ARB)
const TARGET_TOKENS: Array<{ symbol: string; address: `0x${string}`; decimals: number }> = [
  { symbol: 'WBTC',   address: getAddress('0x2f2a2543B76A4166549F7aaB2e75Bef0aefC5B0f'), decimals: 8 },
  { symbol: 'LINK',   address: getAddress('0xf97f4df75117a78c1A5a0DBb814Af92458539FB4'), decimals: 18 },
  { symbol: 'GMX',    address: getAddress('0xfc5A1A6EB076a2C7aD06eD22C90d7E710E35ad0a'), decimals: 18 },
  { symbol: 'PENDLE', address: getAddress('0x0c880f6761F1af8d9Aa9C466984b80DAb9a8c9e8'), decimals: 18 },
  { symbol: 'MAGIC',  address: getAddress('0x539bdE0d7Dbd336b79148AA742883198BBF60342'), decimals: 18 },
  { symbol: 'RDNT',   address: getAddress('0x3082CC23568eA640225c2467653dB90e9250AaA0'), decimals: 18 },
  { symbol: 'UNI',    address: getAddress('0xFa7F8980b0f1E64A2062791cc3b0871572f1f7f0'), decimals: 18 },
  { symbol: 'AAVE',   address: getAddress('0xba5DdD1f9d7F570dc94a51479a000E3BCE967196'), decimals: 18 },
  { symbol: 'LDO',    address: getAddress('0x13Ad51ed4F1B7e9Dc168d8a00cB3f4dDD85EfA60'), decimals: 18 },
  { symbol: 'FRAX',   address: getAddress('0x17FC308324f0FE9933985C33b792baa501406031'), decimals: 18 },
  { symbol: 'USDe',   address: getAddress('0x5d3a1Ff2b6BAb83b63cd9AD0787074081a52ef34'), decimals: 18 }
];

async function checkPoolLiquidity(factory: `0x${string}`, isCamelot: boolean, t0: `0x${string}`, t1: `0x${string}`, fee: number): Promise<{ pool: `0x${string}` | null; liq: bigint }> {
  try {
    let pool: `0x${string}`;
    if (isCamelot) {
      pool = await client.readContract({ address: factory, abi: CAMELOT_FACTORY_ABI, functionName: 'poolByPair', args: [t0, t1] });
    } else {
      pool = await client.readContract({ address: factory, abi: FACTORY_ABI, functionName: 'getPool', args: [t0, t1, fee] });
    }
    if (!pool || pool === '0x0000000000000000000000000000000000000000') return { pool: null, liq: 0n };
    const liq = await client.readContract({ address: pool, abi: POOL_ABI, functionName: 'liquidity' });
    return { pool, liq };
  } catch {
    return { pool: null, liq: 0n };
  }
}

async function testArbitrage(
  baseSym: string,
  targetSym: string,
  baseToken: { address: `0x${string}`; decimals: number },
  targetToken: { address: `0x${string}`; decimals: number },
  amountInUnits: number
) {
  const amtIn = parseUnits(amountInUnits.toString(), baseToken.decimals);

  // Permutation 1: Pancake (fee 500) -> Uni (fee 500)
  try {
    const q1 = await client.simulateContract({
      address: PANCAKE_QUOTER, abi: QUOTER_ABI, functionName: 'quoteExactInputSingle',
      args: [{ tokenIn: baseToken.address, tokenOut: targetToken.address, amountIn: amtIn, fee: 500, sqrtPriceLimitX96: 0n }]
    });
    const targetOut = q1.result[0];

    const q2 = await client.simulateContract({
      address: UNI_QUOTER, abi: QUOTER_ABI, functionName: 'quoteExactInputSingle',
      args: [{ tokenIn: targetToken.address, tokenOut: baseToken.address, amountIn: targetOut, fee: 500, sqrtPriceLimitX96: 0n }]
    });
    const baseBack = q2.result[0];
    const diff = Number(formatUnits(baseBack, baseToken.decimals)) - amountInUnits;
    if (diff > 0) {
      console.log(`🎉 [PROFITABLE!] ${targetSym}/${baseSym} | Pancake(500) -> Uni(500) | In: $${amountInUnits} -> Out: $${(amountInUnits + diff).toFixed(2)} | Profit: +$${diff.toFixed(2)}`);
    }
  } catch {}

  // Permutation 2: Uni (fee 500) -> Pancake (fee 500)
  try {
    const q1 = await client.simulateContract({
      address: UNI_QUOTER, abi: QUOTER_ABI, functionName: 'quoteExactInputSingle',
      args: [{ tokenIn: baseToken.address, tokenOut: targetToken.address, amountIn: amtIn, fee: 500, sqrtPriceLimitX96: 0n }]
    });
    const targetOut = q1.result[0];

    const q2 = await client.simulateContract({
      address: PANCAKE_QUOTER, abi: QUOTER_ABI, functionName: 'quoteExactInputSingle',
      args: [{ tokenIn: targetToken.address, tokenOut: baseToken.address, amountIn: targetOut, fee: 500, sqrtPriceLimitX96: 0n }]
    });
    const baseBack = q2.result[0];
    const diff = Number(formatUnits(baseBack, baseToken.decimals)) - amountInUnits;
    if (diff > 0) {
      console.log(`🎉 [PROFITABLE!] ${targetSym}/${baseSym} | Uni(500) -> Pancake(500) | In: $${amountInUnits} -> Out: $${(amountInUnits + diff).toFixed(2)} | Profit: +$${diff.toFixed(2)}`);
    }
  } catch {}

  // Permutation 3: Pancake (fee 500) -> Camelot
  try {
    const q1 = await client.simulateContract({
      address: PANCAKE_QUOTER, abi: QUOTER_ABI, functionName: 'quoteExactInputSingle',
      args: [{ tokenIn: baseToken.address, tokenOut: targetToken.address, amountIn: amtIn, fee: 500, sqrtPriceLimitX96: 0n }]
    });
    const targetOut = q1.result[0];

    const q2 = await client.simulateContract({
      address: CAMELOT_QUOTER, abi: CAMELOT_QUOTER_ABI, functionName: 'quoteExactInputSingle',
      args: [targetToken.address, baseToken.address, targetOut, 0n]
    });
    const baseBack = q2.result[0];
    const diff = Number(formatUnits(baseBack, baseToken.decimals)) - amountInUnits;
    if (diff > 0) {
      console.log(`🎉 [PROFITABLE!] ${targetSym}/${baseSym} | Pancake(500) -> Camelot | In: $${amountInUnits} -> Out: $${(amountInUnits + diff).toFixed(2)} | Profit: +$${diff.toFixed(2)}`);
    }
  } catch {}
}

async function main() {
  console.log('================================================================================');
  console.log('  EXHAUSTIVE DISCOVERY: NON-ETH & NON-ARB TOKENS ACROSS ARBITRUM ONE POOLS     ');
  console.log('================================================================================\n');

  console.log('--- 1. AUDITING LIQUIDITY POOLS FOR CANDIDATE TOKENS ---');
  for (const t of TARGET_TOKENS) {
    for (const [baseSym, b] of Object.entries(BASES)) {
      const u500 = await checkPoolLiquidity(UNI_FACTORY, false, b.address, t.address, 500);
      const u3000 = await checkPoolLiquidity(UNI_FACTORY, false, b.address, t.address, 3000);
      const p500 = await checkPoolLiquidity(PANCAKE_FACTORY, false, b.address, t.address, 500);
      const cPool = await checkPoolLiquidity(CAMELOT_FACTORY, true, b.address, t.address, 0);

      const hasPools = (u500.pool || u3000.pool) && (p500.pool || cPool.pool);
      if (hasPools) {
        console.log(`✅ [FOUND ACTIVE POOLS] ${t.symbol} / ${baseSym}:`);
        if (u500.pool) console.log(`   - Uni v3 (500):    ${u500.pool} (L=${u500.liq})`);
        if (u3000.pool) console.log(`   - Uni v3 (3000):   ${u3000.pool} (L=${u3000.liq})`);
        if (p500.pool) console.log(`   - Pancake v3 (500): ${p500.pool} (L=${p500.liq})`);
        if (cPool.pool) console.log(`   - Camelot v3:      ${cPool.pool} (L=${cPool.liq})`);
      }
    }
  }

  console.log('\n--- 2. SCANNING FOR DISLOCATIONS ACROSS TEST SIZES ($100, $500, $2000, $10000) ---');
  for (const t of TARGET_TOKENS) {
    for (const [baseSym, b] of Object.entries(BASES)) {
      for (const size of [100, 500, 2000, 10000]) {
        await testArbitrage(baseSym, t.symbol, b, t, size);
      }
    }
  }

  console.log('\nInvestigation and scan completed.');
}

main().catch(console.error);
