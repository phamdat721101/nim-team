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

// FLASH ASSET:
const USDC = getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831');

// BRAND NEW CANDIDATE TOKENS (Strictly excluding ALL old channels: WETH, ETH, WBTC, ARB, USDT, DAI, USDC.e, USDe, FRAX, and previous session's LINK, UNI, AAVE, PENDLE, GMX, MAGIC, GNS):
const NEW_TOKENS = [
  { symbol: 'USDC', address: USDC, decimals: 6 },
  { symbol: 'RDNT', address: getAddress('0x3082CC23568eA640225c2467653dB90e9250AaA0'), decimals: 18 },
  { symbol: 'GRAIL', address: getAddress('0x3d9907F9a368ad0a51Be60f7Da3b97cf940982D8'), decimals: 18 },
  { symbol: 'STG', address: getAddress('0x6694340fc020c5E6B96567843da2df01b2CE1eb6'), decimals: 18 },
  { symbol: 'LUSD', address: getAddress('0x93b346b6bc2548da6A1E7d98E9a421B42541425b'), decimals: 18 },
  { symbol: 'crvUSD', address: getAddress('0x4988ac8e4F73B900EE5324D0DA5784f5B5237105'), decimals: 18 },
  { symbol: 'CRV', address: getAddress('0x11cDb42B0EB467a7f012670e30d71a17Edf33c30'), decimals: 18 },
  { symbol: 'COMP', address: getAddress('0x354A6dA3fcde098F8389cad84b0182725c6C91dE'), decimals: 18 },
  { symbol: 'SNX', address: getAddress('0x8700dAec35aF8Ff88c16BdF0418774CB3D7599B4'), decimals: 18 },
  { symbol: 'GRT', address: getAddress('0x9623063377AD1B27544C965cCd7342f7EA7e88C7'), decimals: 18 },
  { symbol: 'DPX', address: getAddress('0x6C2C06790b3E3E3c38e12Ee22dB8123071fa5B68'), decimals: 18 },
  { symbol: 'JONES', address: getAddress('0x10393c20975cF1DC4133ae1A0364905AA435c599'), decimals: 18 },
  { symbol: 'SPA', address: getAddress('0x5575552988A977950c06ac7DA60d0150fe0e6D78'), decimals: 18 },
  { symbol: 'MIM', address: getAddress('0xFEa7a67EB0BcB782eaaA1451215b59d495a82dA5'), decimals: 18 },
  { symbol: 'FXS', address: getAddress('0x9d2F299715D94d8A7E6F5eaa8E654E8c74a988A7'), decimals: 18 }
];

const UNI_FEES = [100, 500, 3000, 10000];
const PAN_FEES = [100, 500, 2500, 10000];

async function main() {
  console.log(`Scanning new candidate tokens (${NEW_TOKENS.length} tokens, excluding all prior round channels)...`);
  
  interface QueryItem {
    venue: string;
    tA: string;
    tB: string;
    fee: number;
    call: any;
  }

  const queries: QueryItem[] = [];

  for (let i = 0; i < NEW_TOKENS.length; i++) {
    for (let j = i + 1; j < NEW_TOKENS.length; j++) {
      const tA = NEW_TOKENS[i];
      const tB = NEW_TOKENS[j];

      // Uniswap v3
      for (const fee of UNI_FEES) {
        queries.push({
          venue: 'Uniswap v3',
          tA: tA.symbol,
          tB: tB.symbol,
          fee,
          call: {
            address: UNI_FACTORY, abi: FACTORY_ABI, functionName: 'getPool',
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
            address: PANCAKE_FACTORY, abi: FACTORY_ABI, functionName: 'getPool',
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
          address: CAMELOT_FACTORY, abi: CAMELOT_FACTORY_ABI, functionName: 'poolByPair',
          args: [tA.address, tB.address]
        }
      });
    }
  }

  console.log(`Executing ${queries.length} factory calls in chunks of 50...`);
  const CHUNK_SIZE = 50;
  const poolResults: any[] = [];
  for (let i = 0; i < queries.length; i += CHUNK_SIZE) {
    const chunk = queries.slice(i, i + CHUNK_SIZE);
    try {
      const res = await client.multicall({ contracts: chunk.map(q => q.call), allowFailure: true });
      poolResults.push(...res);
    } catch {
      poolResults.push(...chunk.map(() => ({ status: 'failure' })));
    }
  }

  const foundPools: Array<{ venue: string; tA: string; tB: string; fee: number; pool: `0x${string}` }> = [];
  for (let idx = 0; idx < poolResults.length; idx++) {
    const res = poolResults[idx];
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

  console.log(`Discovered ${foundPools.length} pool addresses on-chain. Checking liquidity...`);
  const liqResults: any[] = [];
  for (let i = 0; i < foundPools.length; i += CHUNK_SIZE) {
    const chunk = foundPools.slice(i, i + CHUNK_SIZE);
    try {
      const res = await client.multicall({
        contracts: chunk.map(p => ({ address: p.pool, abi: POOL_ABI, functionName: 'liquidity' })),
        allowFailure: true
      });
      liqResults.push(...res);
    } catch {
      liqResults.push(...chunk.map(() => ({ status: 'failure' })));
    }
  }

  const activePools: Array<{ venue: string; tA: string; tB: string; fee: number; pool: `0x${string}`; liq: bigint }> = [];
  for (let idx = 0; idx < liqResults.length; idx++) {
    const r = liqResults[idx];
    if (r.status === 'success' && r.result && (r.result as bigint) > 0n) {
      activePools.push({ ...foundPools[idx], liq: r.result as bigint });
    }
  }

  console.log(`\n================ ACTIVE NEW CHANNELS WITH LIQUIDITY (${activePools.length}) ================`);
  for (const p of activePools) {
    console.log(`[${p.venue}] ${p.tA} <-> ${p.tB} (Fee: ${p.fee}) | Liq: ${p.liq.toString()} | ${p.pool}`);
  }

  const nonUsdc = activePools.filter(p => p.tA !== 'USDC' && p.tB !== 'USDC');
  console.log(`\n================ NON-USDC NEW INTERMEDIATE PAIRS (${nonUsdc.length}) ================`);
  for (const p of nonUsdc) {
    console.log(`⭐ [${p.venue}] ${p.tA} <-> ${p.tB} (Fee: ${p.fee}) | Liq: ${p.liq.toString()}`);
  }
}

main().catch(console.error);
