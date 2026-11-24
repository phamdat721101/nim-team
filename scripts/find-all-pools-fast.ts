import { createPublicClient, http, getAddress, parseAbi, formatUnits, parseUnits } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

const UNI_FACTORY = getAddress('0x1F98431c8aD98523631AE4a59f267346ea31F984');
const PANCAKE_FACTORY = getAddress('0x0BFbCF9fa4f9C56B0F40a671Ad40E0805A091865');
const CAMELOT_FACTORY = getAddress('0x1a3c9B1d2F0529D97f2afC5136Cc23e58f1FD35B');

const FACTORY_ABI = parseAbi([
  'function getPool(address, address, uint24) external view returns (address)'
]);

const CAMELOT_FACTORY_ABI = parseAbi([
  'function poolByPair(address, address) external view returns (address)'
]);

const POOL_ABI = parseAbi([
  'function liquidity() external view returns (uint128)'
]);

const UNI_QUOTER = getAddress('0x61fFE014bA17989E743c5F6cB21bF9697530B21e');
const PANCAKE_QUOTER = getAddress('0xB048Bbc1Ee6b733FFfCFb9e9CeF7375518e25997');
const CAMELOT_QUOTER = getAddress('0x0Fc73040b26E9bC8514fA028D998E73A254Fa76E');

const QUOTER_ABI = parseAbi([
  'function quoteExactInputSingle((address tokenIn, address tokenOut, uint256 amountIn, uint24 fee, uint160 sqrtPriceLimitX96)) external returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)'
]);

const CAMELOT_QUOTER_ABI = parseAbi([
  'function quoteExactInputSingle(address tokenIn, address tokenOut, uint256 amountIn, uint160 limitSqrtPrice) external returns (uint256 amountOut, uint16 fee)'
]);

const USDC = { symbol: 'USDC', address: getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831'), decimals: 6 };

const TOKENS: Record<string, { symbol: string; address: `0x${string}`; decimals: number }> = {
  USDCe:  { symbol: 'USDCe',  address: getAddress('0xFF970A61A04b1cA14834A43f5dE4533eBDDB5CC8'), decimals: 6 },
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
};

async function getPoolInfo(factory: `0x${string}`, isCamelot: boolean, t0: `0x${string}`, t1: `0x${string}`, fee: number) {
  try {
    let pool: `0x${string}`;
    if (isCamelot) {
      pool = await client.readContract({ address: factory, abi: CAMELOT_FACTORY_ABI, functionName: 'poolByPair', args: [t0, t1] });
    } else {
      pool = await client.readContract({ address: factory, abi: FACTORY_ABI, functionName: 'getPool', args: [t0, t1, fee] });
    }
    if (!pool || pool === '0x0000000000000000000000000000000000000000') return null;
    const liq = await client.readContract({ address: pool, abi: POOL_ABI, functionName: 'liquidity' });
    if (liq > 0n) return { pool, liq };
  } catch {}
  return null;
}

async function main() {
  console.log('=== PHASE 1: DISCOVERING ACTIVE POOLS AGAINST USDC ===\n');

  for (const [sym, t] of Object.entries(TOKENS)) {
    const uni100 = await getPoolInfo(UNI_FACTORY, false, USDC.address, t.address, 100);
    const uni500 = await getPoolInfo(UNI_FACTORY, false, USDC.address, t.address, 500);
    const uni3000 = await getPoolInfo(UNI_FACTORY, false, USDC.address, t.address, 3000);
    const pan100 = await getPoolInfo(PANCAKE_FACTORY, false, USDC.address, t.address, 100);
    const pan500 = await getPoolInfo(PANCAKE_FACTORY, false, USDC.address, t.address, 500);
    const pan2500 = await getPoolInfo(PANCAKE_FACTORY, false, USDC.address, t.address, 2500);
    const cam = await getPoolInfo(CAMELOT_FACTORY, true, USDC.address, t.address, 0);

    const poolsFound = [];
    if (uni100) poolsFound.push(`Uni(100): ${uni100.liq}`);
    if (uni500) poolsFound.push(`Uni(500): ${uni500.liq}`);
    if (uni3000) poolsFound.push(`Uni(3000): ${uni3000.liq}`);
    if (pan100) poolsFound.push(`Pan(100): ${pan100.liq}`);
    if (pan500) poolsFound.push(`Pan(500): ${pan500.liq}`);
    if (pan2500) poolsFound.push(`Pan(2500): ${pan2500.liq}`);
    if (cam) poolsFound.push(`Camelot: ${cam.liq}`);

    if (poolsFound.length > 0) {
      console.log(`[${sym.padEnd(6)}] Active pools (${poolsFound.length}): ${poolsFound.join(', ')}`);
    }
  }

  console.log('\n=== PHASE 2: DISCOVERING INTERMEDIATE POOLS (NON-USDC) ===\n');
  const activeKeys = ['USDCe', 'DAI', 'USDe', 'FRAX', 'crvUSD', 'LINK', 'PENDLE', 'GMX'];
  for (let i = 0; i < activeKeys.length; i++) {
    for (let j = i + 1; j < activeKeys.length; j++) {
      const symA = activeKeys[i];
      const symB = activeKeys[j];
      const tA = TOKENS[symA];
      const tB = TOKENS[symB];

      const u500 = await getPoolInfo(UNI_FACTORY, false, tA.address, tB.address, 500);
      const u100 = await getPoolInfo(UNI_FACTORY, false, tA.address, tB.address, 100);
      const p500 = await getPoolInfo(PANCAKE_FACTORY, false, tA.address, tB.address, 500);
      const cam = await getPoolInfo(CAMELOT_FACTORY, true, tA.address, tB.address, 0);

      const found = [];
      if (u100) found.push(`Uni(100): ${u100.liq}`);
      if (u500) found.push(`Uni(500): ${u500.liq}`);
      if (p500) found.push(`Pan(500): ${p500.liq}`);
      if (cam) found.push(`Camelot: ${cam.liq}`);

      if (found.length > 0) {
        console.log(`[${symA} <-> ${symB}] Found: ${found.join(', ')}`);
      }
    }
  }
}

main().catch(console.error);
