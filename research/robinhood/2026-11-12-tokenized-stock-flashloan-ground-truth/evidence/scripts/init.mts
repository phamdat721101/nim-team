import { createPublicClient, http, parseAbiItem } from 'viem';
const c = createPublicClient({ transport: http('https://rpc.mainnet.chain.robinhood.com', { retryCount: 8, retryDelay: 800 }) });
const ev = parseAbiItem('event Initialize(bytes32 indexed id, address indexed currency0, address indexed currency1, uint24 fee, int24 tickSpacing, address hooks, uint160 sqrtPriceX96, int24 tick)');
const ids = process.argv.slice(2) as `0x${string}`[]; const head = await c.getBlockNumber(); const t0 = Date.now();
for (const id of ids) { let found: any = null; const ranges: bigint[] = []; for (let f = 20_900_000n; f <= head; f += 1_000_000n) ranges.push(f);
  let i = 0; await Promise.all([0,1,2].map(async () => { while (i < ranges.length && !found) { const f = ranges[i++];
    const l = await c.getLogs({ address: '0x8366a39cc670b4001a1121b8f6a443a643e40951', event: ev, args: { id }, fromBlock: f, toBlock: f + 999_999n > head ? head : f + 999_999n });
    if (l.length) found = l[0]; } }));
  console.log(id.slice(0,10), found ? JSON.stringify({ ...found.args, sqrtPriceX96: found.args.sqrtPriceX96.toString(), block: found.blockNumber.toString() }) : 'NOT FOUND', Date.now()-t0, 'ms'); }
