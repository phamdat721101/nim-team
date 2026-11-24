import { createPublicClient, http, parseAbi, parseAbiItem, formatUnits } from 'viem';
const c = createPublicClient({ transport: http('https://base-rpc.publicnode.com', { retryCount: 3 }) });
const pool = process.argv[2] as `0x${string}`;
const P = parseAbi(['function token0() view returns (address)', 'function token1() view returns (address)', 'function getReserves() view returns (uint256,uint256,uint256)', 'function balanceOf(address) view returns (uint256)']);
const T = parseAbi(['function balanceOf(address) view returns (uint256)', 'function decimals() view returns (uint8)', 'function symbol() view returns (string)']);
const [t0, t1, r] = await Promise.all([c.readContract({ address: pool, abi: P, functionName: 'token0' }), c.readContract({ address: pool, abi: P, functionName: 'token1' }), c.readContract({ address: pool, abi: P, functionName: 'getReserves' })]);
for (const [i, t] of [t0, t1].entries()) { const [b, d, s] = await Promise.all([c.readContract({ address: t, abi: T, functionName: 'balanceOf', args: [pool] }), c.readContract({ address: t, abi: T, functionName: 'decimals' }), c.readContract({ address: t, abi: T, functionName: 'symbol' })]);
  console.log(s, 'balance', formatUnits(b, d), 'reserve', formatUnits(r[i], d), 'excess', formatUnits(b - r[i], d)); }
console.log('reserve last-update timestamp', new Date(Number(r[2]) * 1000).toISOString(), 'now', new Date().toISOString());
// find the most recent Sync and the token transfers into the pool after it (bounded: last ~12h in 2k-block pages, newest first)
const head = await c.getBlockNumber(); const sync = parseAbiItem('event Sync(uint256 reserve0, uint256 reserve1)'); const tr = parseAbiItem('event Transfer(address indexed from, address indexed to, uint256 value)');
let lastSync: bigint | null = null;
for (let to = head; to > head - 21_600n && lastSync === null; to -= 2_000n) { const l = await c.getLogs({ address: pool, event: sync, fromBlock: to - 1_999n, toBlock: to }); if (l.length) lastSync = l.at(-1)!.blockNumber; }
console.log('last Sync block', lastSync, 'head', head, 'blocks since', lastSync ? head - lastSync : 'none in ~12h');
if (lastSync) for (const t of [t0, t1]) { const l = await c.getLogs({ address: t, event: tr, args: { to: pool }, fromBlock: lastSync, toBlock: head }); console.log('transfers into pool after last Sync:', t.slice(0, 10), l.map(x => ({ from: x.args.from, value: x.args.value!.toString(), block: x.blockNumber.toString(), tx: x.transactionHash }))); }
