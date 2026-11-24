import { createPublicClient, http, parseAbiItem, parseAbi } from 'viem';
import { writeFileSync } from 'node:fs';
const c = createPublicClient({ transport: http('https://rpc.mainnet.chain.robinhood.com', { retryCount: 6, retryDelay: 700 }) });
const PM = '0x8366a39cc670b4001a1121b8f6a443a643e40951', V4ID = '0x68d4f28f1432e0ad714658853edb2e6b0b1ac4060355ff3d169fea656b1d1c52';
const V3U = '0xc8c90d3a1c1a24967e773ac2ad0d456ba3e31f64', V3W = '0xd10e6245961d697d975963682ece9979e9917fbc';
const head = await c.getBlockNumber(); const now = await c.getBlock({ blockNumber: head });
const back = await c.getBlock({ blockNumber: head - 36_000n }); const bps = 36000 / Number(now.timestamp - back.timestamp);
const from = head - BigInt(Math.round(3600 * bps)); const t0 = Date.now();
const P = parseAbi(['function fee() view returns (uint24)','function token0() view returns (address)']);
const [f3u, f3w, t0u, t0w] = await Promise.all([c.readContract({address:V3U,abi:P,functionName:'fee'}), c.readContract({address:V3W,abi:P,functionName:'fee'}), c.readContract({address:V3U,abi:P,functionName:'token0'}), c.readContract({address:V3W,abi:P,functionName:'token0'})]);
const v4 = await c.getLogs({ address: PM, event: parseAbiItem('event Swap(bytes32 indexed id, address indexed sender, int128 amount0, int128 amount1, uint160 sqrtPriceX96, uint128 liquidity, int24 tick, uint24 fee)'), args: { id: V4ID }, fromBlock: from, toBlock: head });
const v3ev = parseAbiItem('event Swap(address indexed sender, address indexed recipient, int256 amount0, int256 amount1, uint160 sqrtPriceX96, uint128 liquidity, int24 tick)');
const [u3, w3] = await Promise.all([c.getLogs({ address: V3U, event: v3ev, fromBlock: from, toBlock: head }), c.getLogs({ address: V3W, event: v3ev, fromBlock: from, toBlock: head })]);
// price of HIMS in quote units (decimals HIMS 18, USDG 6, WETH 18)
const px = (sq: bigint, himsIs0: boolean, dq: number) => { const r = (Number(sq) / 2 ** 96) ** 2; const p1per0 = r * 10 ** (18 - dq); return himsIs0 ? p1per0 * 1 : 1 / (r * 10 ** (dq - 18)); };
const H = '0xccee82fe024c36fa15e1005ede3e9e4787e23d09';
const ev = [...v4.map(l => ({ v: 'v4u', b: l.blockNumber, p: px(l.args.sqrtPriceX96!, false, 6), usd: Math.abs(Number(l.args.amount0!)) / 1e6 })),
  ...u3.map(l => ({ v: 'v3u', b: l.blockNumber, p: px(l.args.sqrtPriceX96!, t0u.toLowerCase() === H, 6), usd: Math.abs(Number(t0u.toLowerCase() === H ? l.args.amount1! : l.args.amount0!)) / 1e6 })),
  ...w3.map(l => ({ v: 'v3w', b: l.blockNumber, p: px(l.args.sqrtPriceX96!, t0w.toLowerCase() === H, 18), usd: 0 }))].sort((a, b) => Number(a.b - b.b));
console.log(JSON.stringify({ head: head.toString(), from: from.toString(), blocksPerSec: +bps.toFixed(2), fees: { v4u: 9000, v3u: f3u, v3w: f3w }, swaps: { v4u: v4.length, v3u: u3.length, v3w: w3.length }, ms: Date.now() - t0 }));
// spread series between v4u and v3u (both USDG-quoted): after each event, last known prices
let last: Record<string, number> = {}; const band = (9000 + Number(f3u)) / 1e4; const out: any[] = []; let maxGap = 0;
for (const e of ev) { last[e.v] = e.p; if (last.v4u && last.v3u) { const gap = Math.abs(Math.log(last.v4u / last.v3u)) * 1e4; maxGap = Math.max(maxGap, gap); out.push({ b: e.b.toString(), v: e.v, v4u: +last.v4u.toFixed(4), v3u: +last.v3u.toFixed(4), gapBps: +gap.toFixed(1), overBand: gap > band, usd: +e.usd.toFixed(0) }); } }
console.log('feeBandBps', band, 'maxGapBps', maxGap.toFixed(1), 'eventsOverBand', out.filter(o => o.overBand).length);
console.log(out.slice(-12).map(o => JSON.stringify(o)).join('\n'));
writeFileSync('hims-1h-swaps.json', JSON.stringify({ ev: ev.map(e => ({ ...e, b: e.b.toString() })), out }, null, 1));
