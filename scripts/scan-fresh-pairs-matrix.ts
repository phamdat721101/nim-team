import { createPublicClient, http, getAddress, parseAbi, formatUnits } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

const UNI_FACTORY = getAddress('0x1F98431c8aD98523631AE4a59f267346ea31F984');
const PANCAKE_FACTORY = getAddress('0x0BFbCF9fa4f9C56B0F40a671Ad40E0805A091865');
const CAMELOT_FACTORY = getAddress('0x1a3c9B1d2F0529D97f2afC5136Cc23e58f1FD35B');

const UNI_QUOTER = getAddress('0x61fFE014bA17989E743c5F6cB21bF9697530B21e');
const CAM_QUOTER = getAddress('0x0Fc73040b26E9bC8514fA028D998E73A254Fa76E');
const PAN_QUOTER = getAddress('0xB048Bbc1Ee6b733FFfCFb9e9CeF7375518e25997');

const FACTORY_ABI = parseAbi([
  'function getPool(address, address, uint24) external view returns (address)'
]);

const CAMELOT_FACTORY_ABI = parseAbi([
  'function poolByPair(address, address) external view returns (address)'
]);

const POOL_ABI = parseAbi([
  'function liquidity() external view returns (uint128)',
  'function slot0() external view returns (uint160 sqrtPriceX96, int24 tick, uint16 observationIndex, uint16 observationCardinality, uint16 observationCardinalityNext, uint8 feeProtocol, bool unlocked)'
]);

const CAMELOT_POOL_ABI = parseAbi([
  'function liquidity() external view returns (uint128)',
  'function globalState() external view returns (uint160 price, int24 tick, uint16 feeZto, uint16 feeOtz, uint16 timepointIndex, uint8 communityFeeToken0, uint8 communityFeeToken1, bool unlocked)'
]);

// EXCLUDED TOKENS: WETH, ETH, WBTC, ARB, USDT, DAI, USDC.e, USDe, FRAX
// FRESH CANDIDATE TOKENS:
const TOKENS = [
  { symbol: 'USDC', address: getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831'), decimals: 6 },
  { symbol: 'LINK', address: getAddress('0xf97f4df75117a78c1A5a0DBb814Af92458539FB4'), decimals: 18 },
  { symbol: 'UNI', address: getAddress('0xFa7F8980b0f1E64A2062791cc3b0871572f1f7f0'), decimals: 18 },
  { symbol: 'AAVE', address: getAddress('0xba5DdD1f9d7F570dc94a51479a000E3BCE967196'), decimals: 18 },
  { symbol: 'PENDLE', address: getAddress('0x0c880f6761F1af8d9Aa9C466984b80DAb9a8c9e8'), decimals: 18 },
  { symbol: 'GMX', address: getAddress('0xfc5A1A6EB076a2C7aD06eD22C90d7E710E35ad0a'), decimals: 18 },
  { symbol: 'MAGIC', address: getAddress('0x539bdE0d7Dbd336b79148AA742883198BBF60342'), decimals: 18 },
  { symbol: 'RDNT', address: getAddress('0x3082CC23568eA640225c2467653dB90e9250AaA0'), decimals: 18 },
  { symbol: 'GRAIL', address: getAddress('0x3d9907F9a368ad0a51Be60f7Da3b97cf940982D8'), decimals: 18 },
  { symbol: 'GNS', address: getAddress('0x18c11FD286C5EC11c3b683Caa813B77f5163A122'), decimals: 18 },
  { symbol: 'STG', address: getAddress('0x6694340fc020c5E6B96567843da2df01b2CE1eb6'), decimals: 18 },
  { symbol: 'crvUSD', address: getAddress('0x4988ac8e4F73B900EE5324D0DA5784f5B5237105'), decimals: 18 },
  { symbol: 'LUSD', address: getAddress('0x93b346b6bc2548da6A1E7d98E9a421B42541425b'), decimals: 18 }
];

const UNI_FEES = [100, 500, 3000, 10000];
const PAN_FEES = [100, 500, 2500, 10000];

interface PoolInfo {
  venue: 'Uniswap v3' | 'PancakeSwap v3' | 'Camelot v3';
  tokenA: string;
  tokenB: string;
  fee: number;
  poolAddress: `0x${string}`;
  liquidity: bigint;
}

async function scanAllPools() {
  console.log(`Scanning pools among ${TOKENS.length} fresh tokens across Uni v3, Pancake v3, and Camelot v3...\n`);
  const activePools: PoolInfo[] = [];

  for (let i = 0; i < TOKENS.length; i++) {
    for (let j = i + 1; j < TOKENS.length; j++) {
      const tA = TOKENS[i];
      const tB = TOKENS[j];

      // 1. Uniswap v3
      for (const fee of UNI_FEES) {
        try {
          const pool = await client.readContract({
            address: UNI_FACTORY,
            abi: FACTORY_ABI,
            functionName: 'getPool',
            args: [tA.address, tB.address, fee]
          });
          if (pool && pool !== '0x0000000000000000000000000000000000000000') {
            const liq = await client.readContract({
              address: pool,
              abi: POOL_ABI,
              functionName: 'liquidity'
            });
            if (liq > 0n) {
              activePools.push({
                venue: 'Uniswap v3',
                tokenA: tA.symbol,
                tokenB: tB.symbol,
                fee,
                poolAddress: pool,
                liquidity: liq
              });
            }
          }
        } catch {}
      }

      // 2. PancakeSwap v3
      for (const fee of PAN_FEES) {
        try {
          const pool = await client.readContract({
            address: PANCAKE_FACTORY,
            abi: FACTORY_ABI,
            functionName: 'getPool',
            args: [tA.address, tB.address, fee]
          });
          if (pool && pool !== '0x0000000000000000000000000000000000000000') {
            const liq = await client.readContract({
              address: pool,
              abi: POOL_ABI,
              functionName: 'liquidity'
            });
            if (liq > 0n) {
              activePools.push({
                venue: 'PancakeSwap v3',
                tokenA: tA.symbol,
                tokenB: tB.symbol,
                fee,
                poolAddress: pool,
                liquidity: liq
              });
            }
          }
        } catch {}
      }

      // 3. Camelot v3
      try {
        const pool = await client.readContract({
          address: CAMELOT_FACTORY,
          abi: CAMELOT_FACTORY_ABI,
          functionName: 'poolByPair',
          args: [tA.address, tB.address]
        });
        if (pool && pool !== '0x0000000000000000000000000000000000000000') {
          const liq = await client.readContract({
            address: pool,
            abi: CAMELOT_POOL_ABI,
            functionName: 'liquidity'
          });
          if (liq > 0n) {
            activePools.push({
              venue: 'Camelot v3',
              tokenA: tA.symbol,
              tokenB: tB.symbol,
              fee: 0,
              poolAddress: pool,
              liquidity: liq
            });
          }
        }
      } catch {}
    }
  }

  console.log(`Found ${activePools.length} active liquidity pools among fresh tokens:\n`);
  for (const p of activePools) {
    console.log(`  [${p.venue}] ${p.tokenA} <-> ${p.tokenB} | Fee: ${p.fee} | Liq: ${p.liquidity.toString()} | Addr: ${p.poolAddress}`);
  }

  // Highlight non-USDC intermediate pairs!
  const nonUsdcPools = activePools.filter(p => p.tokenA !== 'USDC' && p.tokenB !== 'USDC');
  console.log(`\n--- Non-USDC Intermediate Pools Found (${nonUsdcPools.length}) ---`);
  for (const p of nonUsdcPools) {
    console.log(`  ⭐ ${p.tokenA} <-> ${p.tokenB} on ${p.venue} (Fee: ${p.fee})`);
  }
}

scanAllPools().catch(console.error);
