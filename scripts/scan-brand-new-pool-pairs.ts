import { createPublicClient, http, getAddress, parseAbi } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc', { batch: true }) });

const UNI_FACTORY = getAddress('0x1F98431c8aD98523631AE4a59f267346ea31F984');
const PANCAKE_FACTORY = getAddress('0x0BFbCF9fa4f9C56B0F40a671Ad40E0805A091865');
const CAMELOT_FACTORY = getAddress('0x1a3c9B1d2F0529D97f2afC5136Cc23e58f1FD35B');

const FACTORY_ABI = parseAbi(['function getPool(address, address, uint24) external view returns (address)']);
const CAM_FACTORY_ABI = parseAbi(['function poolByPair(address, address) external view returns (address)']);
const POOL_ABI = parseAbi(['function liquidity() external view returns (uint128)']);

const USDC = getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831');
const WETH = getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1');
const WBTC = getAddress('0x2f2a2543B76A4166549F7aaB2e75Bef0aefC5B0f');

const NEW_TOKENS: Record<string, `0x${string}`> = {
  VSN: getAddress('0x6fBBbD8bFB1cd3986B1D05e7861a0f62F87DB74b'),
  tBTC: getAddress('0x6c84a8f1c29108F47a79964b5Fe888D4f4D0dE40'),
  APE: getAddress('0x7f9FBf9bDd3F4105C478b996B648FE6e828a1e98'),
  Cake: getAddress('0x1b896893dfc86bb67Cf57767298b9073D2c1bA2c'),
  XAI: getAddress('0x4Cb9a7AE498CEDcBb5EAe9f25736aE7d428C9D66'),
  SQD: getAddress('0x1337420dED5ADb9980CFc35f8f2B054ea86f8aB1'),
  NST: getAddress('0x88a269Df8fe7F53E590c561954C52FCCC8EC0cFB'),
  ANIME: getAddress('0x37a645648dF29205C6261289983FB04ECD70b4B3')
};

const UNI_FEES = [100, 500, 3000, 10000];
const PAN_FEES = [100, 500, 2500, 10000];

async function main() {
  console.log('Scanning all venues and fee tiers for Brand New Candidates...');

  interface Query {
    venue: string;
    token: string;
    pairWith: string;
    fee: number;
    call: any;
  }

  const queries: Query[] = [];

  for (const [sym, addr] of Object.entries(NEW_TOKENS)) {
    for (const [pairName, pairAddr] of [['USDC', USDC], ['WETH', WETH], ['WBTC', WBTC]] as const) {
      // Uni
      for (const fee of UNI_FEES) {
        queries.push({
          venue: 'Uniswap v3',
          token: sym,
          pairWith: pairName,
          fee,
          call: { address: UNI_FACTORY, abi: FACTORY_ABI, functionName: 'getPool', args: [addr, pairAddr, fee] }
        });
      }
      // Pancake
      for (const fee of PAN_FEES) {
        queries.push({
          venue: 'PancakeSwap v3',
          token: sym,
          pairWith: pairName,
          fee,
          call: { address: PANCAKE_FACTORY, abi: FACTORY_ABI, functionName: 'getPool', args: [addr, pairAddr, fee] }
        });
      }
      // Camelot
      queries.push({
        venue: 'Camelot v3',
        token: sym,
        pairWith: pairName,
        fee: 0,
        call: { address: CAMELOT_FACTORY, abi: CAM_FACTORY_ABI, functionName: 'poolByPair', args: [addr, pairAddr] }
      });
    }
  }

  const CHUNK_SIZE = 50;
  const poolResults: any[] = [];
  for (let i = 0; i < queries.length; i += CHUNK_SIZE) {
    const chunk = queries.slice(i, i + CHUNK_SIZE);
    const res = await client.multicall({ contracts: chunk.map(q => q.call), allowFailure: true });
    poolResults.push(...res);
  }

  const found: Array<Query & { pool: `0x${string}` }> = [];
  for (let i = 0; i < poolResults.length; i++) {
    const r = poolResults[i];
    if (r.status === 'success' && r.result && (r.result as string) !== '0x0000000000000000000000000000000000000000') {
      found.push({ ...queries[i], pool: r.result as `0x${string}` });
    }
  }

  console.log(`Discovered ${found.length} pools. Querying liquidity...`);
  const liqCalls = found.map(f => ({ address: f.pool, abi: POOL_ABI, functionName: 'liquidity' }));
  const liqRes: any[] = [];
  for (let i = 0; i < liqCalls.length; i += CHUNK_SIZE) {
    const chunk = liqCalls.slice(i, i + CHUNK_SIZE);
    const res = await client.multicall({ contracts: chunk, allowFailure: true });
    liqRes.push(...res);
  }

  console.log('\n================ VERIFIED ACTIVE POOLS WITH LIQUIDITY ================');
  for (let i = 0; i < found.length; i++) {
    const liq = liqRes[i].status === 'success' ? (liqRes[i].result as bigint) : 0n;
    if (liq > 0n) {
      console.log(`[${found[i].venue}] ${found[i].token} <-> ${found[i].pairWith} (Fee: ${found[i].fee}) | Liq: ${liq.toString()} | ${found[i].pool}`);
    }
  }
}

main().catch(console.error);
