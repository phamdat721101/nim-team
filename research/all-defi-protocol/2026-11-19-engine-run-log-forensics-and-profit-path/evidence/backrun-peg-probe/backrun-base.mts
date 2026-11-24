// Pattern 6 (backrun a large swap), read-only. Base WETH/USDC: Uni v3 5bp/30bp, Aero CL100, Aero vAMM.
// (a) last ~1h of swaps >= $25k: exact round trips (USDC->WETH on X, WETH->USDC on Y) quoted at the swap block and block+1.
// (b) live: every ~4 s for 90 s, best round trip at latest. Quotes via one multicall per state. Nothing signed.
import { createPublicClient, http, parseAbi, parseAbiItem } from '../../../../../scripts/node_modules/viem/_esm/index.js';
import fs from 'node:fs';
const RPC = process.env.BASE_RPC ?? 'https://base-rpc.publicnode.com';
const c = createPublicClient({ transport: http(RPC, { retryCount: 3, retryDelay: 600 }) });
const USDC = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913', WETH = '0x4200000000000000000000000000000000000006';
const UQ = '0x3d4e44Eb1374240CE5F1B871ab261CD16335B76a', AQ = '0x254cF9E1E6e233aa1AC962CB9B05b2cfeAaE15b0';
const P: Record<string, any> = { uni5: { a: '0xd0b53D9277642d899DF5C87A3966A349A798F224', kind: 'uni', fee: 500 }, uni30: { a: '0x6c561B446416E1A00E8E93E221854d6eA4171372', kind: 'uni', fee: 3000 },
  aeroCL: { a: '0xb2cc224c1c9feE385f8ad6a55b4d94E92359DC59', kind: 'cl', ts: 100 }, aeroV: { a: '0xcDAC0d6c6C59727a65F871236188350531885C43', kind: 'v2' } };
const uqAbi = parseAbi(['struct Q { address tokenIn; address tokenOut; uint256 amountIn; uint24 fee; uint160 sqrtPriceLimitX96; }', 'function quoteExactInputSingle(Q params) returns (uint256 amountOut, uint160, uint32, uint256)']);
const aqAbi = parseAbi(['struct Q { address tokenIn; address tokenOut; uint256 amountIn; int24 tickSpacing; uint160 sqrtPriceLimitX96; }', 'function quoteExactInputSingle(Q params) returns (uint256 amountOut, uint160, uint32, uint256)']);
const v2Abi = parseAbi(['function getAmountOut(uint256 amountIn, address tokenIn) view returns (uint256)']);
const leg = (k: string, tin: string, tout: string, amt: bigint) => { const p = P[k];
  if (p.kind === 'uni') return { address: UQ, abi: uqAbi, functionName: 'quoteExactInputSingle', args: [{ tokenIn: tin, tokenOut: tout, amountIn: amt, fee: p.fee, sqrtPriceLimitX96: 0n }] };
  if (p.kind === 'cl') return { address: AQ, abi: aqAbi, functionName: 'quoteExactInputSingle', args: [{ tokenIn: tin, tokenOut: tout, amountIn: amt, tickSpacing: p.ts, sqrtPriceLimitX96: 0n }] };
  return { address: p.a, abi: v2Abi, functionName: 'getAmountOut', args: [amt, tin] }; };
const out = (r: any) => r.status === 'success' ? BigInt(Array.isArray(r.result) ? r.result[0] : r.result) : null;
async function roundTrips(pairs: [string, string][], sizes: number[], blockNumber?: bigint) {
  const l1 = pairs.flatMap(([x]) => sizes.map(s => leg(x, USDC, WETH, BigInt(s) * 1_000_000n)));
  const r1 = await c.multicall({ contracts: l1 as any, allowFailure: true, blockNumber, multicallAddress: '0xcA11bde05977b3631167028862bE2a173976CA11' });
  const l2: any[] = []; let i = 0; for (const [, y] of pairs) for (const s of sizes) { const w = out(r1[i++]); l2.push(leg(y, WETH, USDC, w ?? 1n)); }
  const r2 = await c.multicall({ contracts: l2, allowFailure: true, blockNumber, multicallAddress: '0xcA11bde05977b3631167028862bE2a173976CA11' });
  const res: any[] = []; i = 0; for (const [x, y] of pairs) for (const s of sizes) { const a = out(r1[i]), b = out(r2[i]); i++;
    res.push({ route: `${x}->${y}`, usd: s, pnl: a && b ? Number(b) / 1e6 - s : null }); } return res; }
const best = (rs: any[]) => rs.filter(r => r.pnl !== null).sort((a, b) => b.pnl - a.pnl)[0];
const keys = Object.keys(P); const allPairs = keys.flatMap(x => keys.filter(y => y !== x).map(y => [x, y] as [string, string]));
// (a) historical
const head = await c.getBlockNumber(); const from = head - 1800n;
const v3Swap = parseAbiItem('event Swap(address indexed sender, address indexed recipient, int256 amount0, int256 amount1, uint160 sqrtPriceX96, uint128 liquidity, int24 tick)');
const v2Swap = parseAbiItem('event Swap(address indexed sender, address indexed to, uint256 amount0In, uint256 amount1In, uint256 amount0Out, uint256 amount1Out)');
const t0 = await c.readContract({ address: P.aeroV.a, abi: parseAbi(['function token0() view returns (address)']), functionName: 'token0' });
const v3logs = await c.getLogs({ address: [P.uni5.a, P.uni30.a, P.aeroCL.a], event: v3Swap, fromBlock: from, toBlock: head });
const v2logs = await c.getLogs({ address: P.aeroV.a, event: v2Swap, fromBlock: from, toBlock: head });
const name = (a: string) => keys.find(k => P[k].a.toLowerCase() === a.toLowerCase())!;
const swaps = [...v3logs.map(l => ({ pool: name(l.address), block: l.blockNumber, usd: Math.abs(Number(l.args.amount1)) / 1e6 })),
  ...v2logs.map(l => { const usdcIs0 = t0.toLowerCase() === USDC.toLowerCase(); const a = l.args as any; return { pool: 'aeroV', block: l.blockNumber, usd: Number(usdcIs0 ? a.amount0In + a.amount0Out : a.amount1In + a.amount1Out) / 1e6 }; })];
const vol: Record<string, number> = {}; for (const s of swaps) vol[s.pool] = (vol[s.pool] ?? 0) + s.usd;
const big = swaps.filter(s => s.usd >= 25_000).sort((a, b) => b.usd - a.usd).slice(0, 10);
console.log(JSON.stringify({ rpc: RPC.replace(/\/\/([^/]+).*/, '//$1'), head: Number(head), blocks: 1800, swaps: swaps.length, volUsd: Object.fromEntries(Object.entries(vol).map(([k, v]) => [k, Math.round(v)])), bigSwaps: swaps.filter(s => s.usd >= 25_000).length }));
const hist: any[] = [];
for (const s of big) { const pairs = allPairs.filter(([x, y]) => x === s.pool || y === s.pool);
  try { const at = best(await roundTrips(pairs, [1000, 5000, 25000], s.block)); const nx = best(await roundTrips(pairs, [1000, 5000, 25000], s.block + 1n));
    hist.push({ block: Number(s.block), pool: s.pool, swapUsd: Math.round(s.usd), bestAtBlock: at, bestNextBlock: nx }); console.log(JSON.stringify(hist.at(-1))); }
  catch (e: any) { console.log('hist ERR', s.block, e.shortMessage); } }
// (b) live
const live: any[] = []; const end = Date.now() + 90_000;
while (Date.now() < end) { const b = await c.getBlockNumber(); const rs = await roundTrips(allPairs, [1000, 5000, 25000], b);
  live.push({ block: Number(b), best: best(rs) }); await new Promise(r => setTimeout(r, 4000)); }
const lb = live.map(l => l.best).filter(Boolean).sort((a, b) => b.pnl - a.pnl);
console.log(JSON.stringify({ liveRounds: live.length, positive: lb.filter(x => x.pnl > 0).length, top: lb.slice(0, 3) }));
fs.writeFileSync(new URL('backrun-base.json', import.meta.url), JSON.stringify({ hist, live }, null, 1));
