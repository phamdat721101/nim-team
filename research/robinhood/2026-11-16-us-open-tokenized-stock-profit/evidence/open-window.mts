import { createPublicClient, http, parseAbiItem } from 'viem';
const c = createPublicClient({ transport: http('https://rpc.mainnet.chain.robinhood.com', { retryCount: 6, retryDelay: 700 }) });
const ids: Record<string, string> = { '0xe1ae6a4c6ccc9f037389a8d50a4f577bde1a9fe01d85d88ecbbd39955ce53288': 'v4-1bp', '0xe5923c8a8be481ec89a2ca784a2bbfa4235de6d88f92260fd66b660c4babf907': 'v4-5bp',
  '0xfe2a80bb5618fd14984b92ca6d45bf5ba67443ddb1435e28b2e48df2fc1526cd': 'v4-30bp', '0x8674c1c5544f3c9563565b5d4bd5916701d90b3559b072acf7cef5b4fc5b8dcd': 'v4-dyn' };
const [fromIso, toIso] = process.argv.slice(2); const tA = Date.parse(fromIso) / 1000, tB = Date.parse(toIso) / 1000;
const head = await c.getBlock(); const hb = head.number, ht = Number(head.timestamp);
async function blockAt(t: number) { let lo = 0n, hi = hb; let guess = hb - BigInt(Math.floor((ht - t) / 0.108));
  // refine by local search
  for (let i = 0; i < 6; i++) { const b = await c.getBlock({ blockNumber: guess }); const d = Number(b.timestamp) - t; if (Math.abs(d) <= 1) break; guess -= BigInt(Math.round(d / 0.108)); } return guess; }
const fromB = await blockAt(tA), toB = await blockAt(tB);
const ev = parseAbiItem('event Swap(bytes32 indexed id, address indexed sender, int128 amount0, int128 amount1, uint160 sqrtPriceX96, uint128 liquidity, int24 tick, uint24 fee)');
const logs: any[] = []; for (let b = fromB; b <= toB; b += 30000n) { const e = b + 29999n > toB ? toB : b + 29999n; logs.push(...await c.getLogs({ address: '0x8366a39cc670b4001a1121b8f6a443a643e40951', event: ev, args: { id: Object.keys(ids) as any }, fromBlock: b, toBlock: e })); }
const span = Number(toB - fromB); const tOf = (bn: bigint) => tA + Number(bn - fromB) / span * (tB - tA);
const last: Record<string, { p: number; fee: number }> = {}; const B: Record<string, any> = {}; let first: number | null = null, lastP = 0;
for (const l of logs) { const k = ids[l.args.id.toLowerCase()]; const p = (Number(l.args.sqrtPriceX96) / 2 ** 96) ** 2 * 1e12; const t = tOf(l.blockNumber);
  const bucket = new Date(Math.floor(t / 600) * 600 * 1000).toISOString().slice(11, 16); const s = B[bucket] ??= { swaps: 0, vol: 0, win: 0, maxEx: -99, sumEx: 0 };
  last[k] = { p, fee: Number(l.args.fee) / 100 }; s.swaps++; s.vol += Math.abs(Number(l.args.amount1)) / 1e6; if (k === 'v4-1bp') { first ??= p; lastP = p; }
  const ks = Object.keys(last); for (const a of ks) for (const b of ks) if (a < b) { const e = Math.abs(Math.log(last[a].p / last[b].p)) * 1e4 - (last[a].fee + last[b].fee); if (e > s.maxEx) s.maxEx = e; if (e > 0) { s.win++; s.sumEx += e; } } }
console.log(`${fromIso}→${toIso} blocks ${fromB}-${toB} swaps=${logs.length} SPY 1bp px ${first?.toFixed(2)}→${lastP.toFixed(2)}`);
for (const [k, s] of Object.entries(B).sort()) console.log(` ${k} swaps=${String(s.swaps).padStart(4)} vol=$${Math.round(s.vol).toLocaleString().padStart(8)} windows=${String(s.win).padStart(3)} maxExcess=${s.maxEx.toFixed(2)}bps sumExcess=${s.sumEx.toFixed(1)}`);
