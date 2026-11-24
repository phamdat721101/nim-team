import { createPublicClient, http, getAddress, parseAbi } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({
  chain: arbitrum,
  transport: http('https://arb1.arbitrum.io/rpc', { batch: true })
});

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

async function main() {
  console.log(`[FAST SCANNER] Preparing multicall queries across ${TOKENS.length} tokens...`);
  
  interface QueryItem {
    venue: 'Uniswap v3' | 'PancakeSwap v3' | 'Camelot v3';
    tA: string;
    tB: string;
    fee: number;
    call: any;
  }

  const queries: QueryItem[] = [];

  for (let i = 0; i < TOKENS.length; i++) {
    for (let j = i + 1; j < TOKENS.length; j++) {
      const tA = TOKENS[i];
      const tB = TOKENS[j];

      // Uniswap v3
      for (const fee of UNI_FEES) {
        queries.push({
          venue: 'Uniswap v3',
          tA: tA.symbol,
          tB: tB.symbol,
          fee,
          call: {
            address: UNI_FACTORY,
            abi: FACTORY_ABI,
            functionName: 'getPool',
            args: [tA.address, tB.address, fee]
          }
        });
      }

      // PancakeSwap v3
      for (const fee of PAN_FEES) {
        queries.push({
          venue: 'PancakeSwap v3',
          tA: tA.symbol,
          tB: tB.symbol,
          fee,
          call: {
            address: PANCAKE_FACTORY,
            abi: FACTORY_ABI,
            functionName: 'getPool',
            args: [tA.address, tB.address, fee]
          }
        });
      }

      // Camelot v3
      queries.push({
        venue: 'Camelot v3',
        tA: tA.symbol,
        tB: tB.symbol,
        fee: 0,
        call: {
          address: CAMELOT_FACTORY,
          abi: CAMELOT_FACTORY_ABI,
          functionName: 'poolByPair',
          args: [tA.address, tB.address]
        }
      });
    }
  }

  console.log(`Total factory getPool checks: ${queries.length}. Executing multicall in chunks of 50...`);
  const CHUNK_SIZE = 50;
  const results: any[] = [];
  for (let i = 0; i < queries.length; i += CHUNK_SIZE) {
    const chunk = queries.slice(i, i + CHUNK_SIZE);
    try {
      const resChunk = await client.multicall({
        contracts: chunk.map(q => q.call),
        allowFailure: true
      });
      results.push(...resChunk);
    } catch (err) {
      console.log(`Chunk ${i / CHUNK_SIZE} failed:`, err);
      results.push(...chunk.map(() => ({ status: 'failure' })));
    }
  }

  const foundPools: Array<{ venue: string; tA: string; tB: string; fee: number; pool: `0x${string}` }> = [];

  const successCount = results.filter(r => r.status === 'success').length;
  const failureCount = results.filter(r => r.status === 'failure').length;
  console.log(`Multicall results: ${successCount} successes, ${failureCount} failures.`);
  if (failureCount > 0) {
    console.log('Sample failure:', results.find(r => r.status === 'failure'));
  }

  for (let idx = 0; idx < results.length; idx++) {
    const res = results[idx];
    if (res.status === 'success' && res.result && (res.result as string).toLowerCase() !== '0x0000000000000000000000000000000000000000') {
      foundPools.push({
        venue: queries[idx].venue,
        tA: queries[idx].tA,
        tB: queries[idx].tB,
        fee: queries[idx].fee,
        pool: res.result as `0x${string}`
      });
    }
  }

  console.log(`Found ${foundPools.length} pool addresses on-chain. Checking liquidity via multicall...`);

  const liqResults = await client.multicall({
    contracts: foundPools.map(p => ({
      address: p.pool,
      abi: POOL_ABI,
      functionName: 'liquidity'
    })),
    allowFailure: true
  });

  const activePoolsWithLiq: Array<{ venue: string; tA: string; tB: string; fee: number; pool: `0x${string}`; liquidity: bigint }> = [];

  for (let i = 0; i < liqResults.length; i++) {
    const lRes = liqResults[i];
    if (lRes.status === 'success' && lRes.result && (lRes.result as bigint) > 0n) {
      activePoolsWithLiq.push({
        ...foundPools[i],
        liquidity: lRes.result as bigint
      });
    }
  }

  console.log(`\n================ ACTIVE POOLS WITH LIQUIDITY (${activePoolsWithLiq.length}) ================`);
  for (const p of activePoolsWithLiq) {
    console.log(`[${p.venue}] ${p.tA} <-> ${p.tB} (Fee: ${p.fee}) | Liq: ${p.liquidity.toString()} | ${p.pool}`);
  }

  console.log(`\n================ NON-USDC INTERMEDIATE POOLS ================`);
  const nonUsdc = activePoolsWithLiq.filter(p => p.tA !== 'USDC' && p.tB !== 'USDC');
  for (const p of nonUsdc) {
    console.log(`⭐ ${p.tA} <-> ${p.tB} on ${p.venue} (Fee: ${p.fee}) | Liq: ${p.liquidity.toString()}`);
  }
}

main().catch(console.error);
