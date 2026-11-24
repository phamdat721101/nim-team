import { createPublicClient, http, parseAbiItem } from '../../../../../scripts/node_modules/viem/_esm/index.js';
import { writeFileSync } from 'node:fs';
const c = createPublicClient({ transport: http('https://rpc.mainnet.chain.robinhood.com', { retryCount: 6, retryDelay: 700 }) });
const ids: Record<string, string> = { '0xe1ae6a4c6ccc9f037389a8d50a4f577bde1a9fe01d85d88ecbbd39955ce53288': 'v4-1bp', '0xe5923c8a8be481ec89a2ca784a2bbfa4235de6d88f92260fd66b660c4babf907': 'v4-5bp',
  '0xfe2a80bb5618fd14984b92ca6d45bf5ba67443ddb1435e28b2e48df2fc1526cd': 'v4-30bp', '0x8674c1c5544f3c9563565b5d4bd5916701d90b3559b072acf7cef5b4fc5b8dcd': 'v4-dyn' };
const head = await c.getBlockNumber(); const from = head - 35_700n; const t0 = Date.now();
const logs = await c.getLogs({ address: '0x8366a39cc670b4001a1121b8f6a443a643e40951', event: parseAbiItem('event Swap(bytes32 indexed id, address indexed sender, int128 amount0, int128 amount1, uint160 sqrtPriceX96, uint128 liquidity, int24 tick, uint24 fee)'), args: { id: Object.keys(ids) as any }, fromBlock: from, toBlock: head });
const last: Record<string, { p: number; fee: number }> = {}; const cnt: Record<string, number> = {}; const vol: Record<string, number> = {};
let windows = 0, maxExcess = -1e9; const ex: any[] = [];
for (const l of logs) { const k = ids[l.args.id!.toLowerCase()]; const r = (Number(l.args.sqrtPriceX96) / 2 ** 96) ** 2 * 1e12; // SPY(c0,18) priced in USDG(c1,6)
  last[k] = { p: r, fee: Number(l.args.fee) / 100 }; cnt[k] = (cnt[k] ?? 0) + 1; vol[k] = (vol[k] ?? 0) + Math.abs(Number(l.args.amount1)) / 1e6;
  const ks = Object.keys(last); for (const a of ks) for (const b of ks) if (a < b) { const gap = Math.abs(Math.log(last[a].p / last[b].p)) * 1e4; const band = last[a].fee + last[b].fee; const e = gap - band;
    if (e > maxExcess) maxExcess = e; if (e > 0) { windows++; ex.push({ block: l.blockNumber.toString(), trigger: k, pair: `${a}|${b}`, gapBps: +gap.toFixed(2), bandBps: band, excessBps: +e.toFixed(2), triggerUsd: +(Math.abs(Number(l.args.amount1)) / 1e6).toFixed(0) }); } } }
console.log(JSON.stringify({ head: head.toString(), blocks: 35700, swaps: logs.length, cnt, volUsd: Object.fromEntries(Object.entries(vol).map(([k, v]) => [k, Math.round(v)])), positiveWindows: windows, maxExcessBps: +maxExcess.toFixed(2), ms: Date.now() - t0 }));
console.log(ex.sort((a, b) => b.excessBps - a.excessBps).slice(0, 10).map(e => JSON.stringify(e)).join('\n'));
writeFileSync(new URL('spy-1h-us-open.json', import.meta.url), JSON.stringify({ ex }, null, 1));
