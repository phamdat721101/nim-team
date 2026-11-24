const { createPublicClient, http, parseAbiItem, getAddress, parseAbi } = require('viem');
const { arbitrum } = require('viem/chains');
const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

const POOL_MANAGER = getAddress('0x360e68faccca8ca495c1b759fd9eee466db9fb32');
const STATE_VIEW = getAddress('0x76fd297e2d437cd7f76d50f01afe6160f86e9990');
const INITIALIZE_EVENT = parseAbiItem('event Initialize(bytes32 indexed id, address indexed currency0, address indexed currency1, uint24 fee, int24 tickSpacing, address hooks, uint160 sqrtPriceX96, int24 tick)');
const STATE_VIEW_ABI = parseAbi(['function getLiquidity(bytes32 poolId) external view returns (uint128 liquidity)']);

async function main() {
  const latest = await client.getBlockNumber();
  const LOOKBACK = 20000000n;
  const CHUNK = 50000n;
  const ranges = [];
  for (let from = latest - LOOKBACK; from < latest; from += CHUNK) {
    const to = from + CHUNK > latest ? latest : from + CHUNK;
    ranges.push([from, to]);
  }
  let allPools = [];
  const BATCH = 10;
  for (let i = 0; i < ranges.length; i += BATCH) {
    const slice = ranges.slice(i, i + BATCH);
    const results = await Promise.allSettled(slice.map(([from, to]) =>
      client.getLogs({ address: POOL_MANAGER, event: INITIALIZE_EVENT, fromBlock: from, toBlock: to })
    ));
    results.forEach(r => { if (r.status === 'fulfilled') allPools.push(...r.value); });
  }
  console.error('TOTAL v4 pools:', allPools.length);

  // dedupe by pool id (a pool could re-emit if scanned across overlapping ranges, shouldn't happen but be safe)
  const seen = new Set();
  const uniquePools = allPools.filter(p => {
    if (seen.has(p.args.id)) return false;
    seen.add(p.args.id);
    return true;
  });
  console.error('Unique pools:', uniquePools.length);

  let withLiquidity = [];
  let checked = 0;
  const LIQ_BATCH = 50;
  for (let i = 0; i < uniquePools.length; i += LIQ_BATCH) {
    const slice = uniquePools.slice(i, i + LIQ_BATCH);
    const results = await Promise.allSettled(slice.map(p =>
      client.readContract({ address: STATE_VIEW, abi: STATE_VIEW_ABI, functionName: 'getLiquidity', args: [p.args.id] })
    ));
    results.forEach((r, idx) => {
      checked++;
      if (r.status === 'fulfilled' && r.value > 0n) {
        const p = slice[idx];
        withLiquidity.push({ id: p.args.id, c0: p.args.currency0, c1: p.args.currency1, fee: p.args.fee, tickSpacing: p.args.tickSpacing, hooks: p.args.hooks, liq: r.value.toString() });
      }
    });
    if (checked % 500 === 0) console.error('  checked', checked, '/', uniquePools.length, '-- found', withLiquidity.length, 'with liquidity so far');
  }
  console.error('FINAL: pools with liquidity > 0:', withLiquidity.length, '/', uniquePools.length);
  require('fs').writeFileSync('/tmp/v4_pools_with_liquidity.json', JSON.stringify(withLiquidity, null, 2));
  console.error('Written to /tmp/v4_pools_with_liquidity.json');
}

main().catch(e => { console.error('FATAL:', e); process.exit(1); });
