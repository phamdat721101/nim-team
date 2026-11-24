// Exact in-range concentrated-liquidity arbitrage between SPY/USDG v4 pools, replayed from Swap logs.
// currency0 = SPY (18 dec), currency1 = USDG (6 dec). Uses each pool's last sqrtPriceX96, liquidity, fee from its Swap event.
import { createPublicClient, http, parseAbiItem } from 'viem';
const c = createPublicClient({ transport: http('https://rpc.mainnet.chain.robinhood.com', { retryCount: 6, retryDelay: 700 }) });
const PM = '0x8366a39cc670b4001a1121b8f6a443a643e40951';
const ids: Record<string, string> = { '0xe1ae6a4c6ccc9f037389a8d50a4f577bde1a9fe01d85d88ecbbd39955ce53288': '1bp', '0xe5923c8a8be481ec89a2ca784a2bbfa4235de6d88f92260fd66b660c4babf907': '5bp',
  '0xfe2a80bb5618fd14984b92ca6d45bf5ba67443ddb1435e28b2e48df2fc1526cd': '30bp', '0x8674c1c5544f3c9563565b5d4bd5916701d90b3559b072acf7cef5b4fc5b8dcd': 'dyn' };
const [fromIso, toIso] = process.argv.slice(2); const tA = Date.parse(fromIso) / 1000, tB = Date.parse(toIso) / 1000;
const head = await c.getBlock(); const hb = head.number, ht = Number(head.timestamp);
async function blockAt(t: number) { let g = hb - BigInt(Math.floor((ht - t) / 0.108)); if (g > hb) g = hb;
  for (let i = 0; i < 8; i++) { const b = await c.getBlock({ blockNumber: g }); const d = Number(b.timestamp) - t; if (Math.abs(d) <= 1) break; g -= BigInt(Math.round(d / 0.108)); if (g > hb) g = hb; } return g; }
const fromB = await blockAt(tA), toB = tB >= ht ? hb : await blockAt(tB);
const ev = parseAbiItem('event Swap(bytes32 indexed id, address indexed sender, int128 amount0, int128 amount1, uint160 sqrtPriceX96, uint128 liquidity, int24 tick, uint24 fee)');
const logs: any[] = []; for (let b = fromB; b <= toB; b += 30000n) { const e = b + 29999n > toB ? toB : b + 29999n; logs.push(...await c.getLogs({ address: PM, event: ev, args: { id: Object.keys(ids) as any }, fromBlock: b, toBlock: e })); }
type S = { sq: number; L: number; f: number };   // sqrtP in raw units (sqrt(token1raw/token0raw)), L raw, fee fraction
const st: Record<string, S> = {};
// buy SPY on pool a with dy raw USDG (gross); returns raw SPY out
const buy0 = (s: S, dy: number) => { const y = dy * (1 - s.f); const sq1 = s.sq + y / s.L; return s.L * (1 / s.sq - 1 / sq1); };
const sell0 = (s: S, dx: number) => { const x = dx * (1 - s.f); const inv1 = 1 / s.sq + x / s.L; return s.L * (s.sq - 1 / inv1); };
function best(a: S, b: S) { // buy on a, sell on b ; golden search over USDG in (raw, 6 dec) up to $50k
  const pr = (y: number) => sell0(b, buy0(a, y)) - y; let lo = 0, hi = 50_000e6; const g = 0.618;
  for (let i = 0; i < 80; i++) { const m1 = hi - g * (hi - lo), m2 = lo + g * (hi - lo); if (pr(m1) < pr(m2)) lo = m1; else hi = m2; }
  const y = (lo + hi) / 2; return { y: y / 1e6, p: pr(y) / 1e6 }; }
const GAS = 0.013; let win = 0, sumP = 0, maxP = 0, linFalse = 0, linAlerts = 0; const top: any[] = []; const byBucket: Record<string, any> = {};
const span = Number(toB - fromB) || 1; const tOf = (bn: bigint) => tA + Number(bn - fromB) / span * (Math.min(tB, ht) - tA);
let lastKey = ''; 
for (const l of logs) { const k = ids[l.args.id.toLowerCase()]; st[k] = { sq: Number(l.args.sqrtPriceX96) / 2 ** 96, L: Number(l.args.liquidity), f: Number(l.args.fee) / 1e6 };
  const t = tOf(l.blockNumber); const bk = new Date(Math.floor(t / 1800) * 1800e3).toISOString().slice(11, 16); const B = byBucket[bk] ??= { swaps: 0, win: 0, sum: 0, max: 0 }; B.swaps++;
  // engine-style linear check (1bp vs 5bp, 1bp vs dyn) at fixed $3k
  for (const o of ['5bp', 'dyn']) if (st['1bp'] && st[o]) { const pa = st['1bp'].sq ** 2, pb = st[o].sq ** 2; const net = Math.abs(Math.log(pa / pb)) * 1e4 - (st['1bp'].f + st[o].f) * 1e4; if (net > 0 && 3000 * net / 1e4 > 0.05) { linAlerts++; const r = Math.max(best(st['1bp'], st[o]).p, best(st[o], st['1bp']).p); if (r <= GAS) linFalse++; } }
  let bestHere = { p: -1, y: 0, pair: '' };
  const ks = Object.keys(st); for (const a of ks) for (const b of ks) if (a !== b) { const r = best(st[a], st[b]); if (r.p > bestHere.p) bestHere = { ...r, pair: `${a}->${b}` }; }
  if (bestHere.p > GAS) { win++; sumP += bestHere.p - GAS; maxP = Math.max(maxP, bestHere.p); B.win++; B.sum += bestHere.p - GAS; B.max = Math.max(B.max, bestHere.p); top.push({ t: new Date(t * 1000).toISOString().slice(11, 19), blk: String(l.blockNumber), ...bestHere }); }
}
console.log(`${fromIso}→${toIso} blocks ${fromB}-${toB} swaps=${logs.length}`);
console.log(`exact windows (profit > gas $${GAS})=${win}  sum net=$${sumP.toFixed(2)}  max gross=$${maxP.toFixed(2)}`);
console.log(`engine-style linear $3k alerts=${linAlerts}  of which exact profit <= gas: ${linFalse}`);
for (const [k, B] of Object.entries(byBucket).sort()) console.log(` ${k} swaps=${String(B.swaps).padStart(5)} windows=${String(B.win).padStart(4)} net=$${B.sum.toFixed(2).padStart(7)} max=$${B.max.toFixed(2)}`);
top.sort((a, b) => b.p - a.p); console.log('top:'); for (const x of top.slice(0, 8)) console.log(' ', JSON.stringify({ ...x, p: +x.p.toFixed(3), y: Math.round(x.y) }));
