// Read-only: for the top SPY v4 gap windows in spy-1h-us-open.json, re-quote the exact round trip at that block
// (archive eth_call via pocket) and measure how many blocks each gap stays open. Nothing signed.
import { createPublicClient, http, parseAbi, parseAbiItem, parseUnits, formatUnits } from '../../../../../scripts/node_modules/viem/_esm/index.js';
import fs from 'node:fs';
const arch = createPublicClient({ transport: http('https://robinhood.api.pocket.network', { retryCount: 3, retryDelay: 500 }) });
const off = createPublicClient({ transport: http('https://rpc.mainnet.chain.robinhood.com', { retryCount: 4, retryDelay: 500 }) });
const QUOTER = '0x8dc178efb8111bb0973dd9d722ebeff267c98f94', PM = '0x8366a39cc670b4001a1121b8f6a443a643e40951';
const USDG = '0x5fc5360d0400a0fd4f2af552add042d716f1d168', SPY = '0x117cc2133c37b721f49de2a7a74833232b3b4c0c';
const abi = parseAbi(['struct PathKey { address intermediateCurrency; uint24 fee; int24 tickSpacing; address hooks; bytes hookData; }',
  'struct QEI { address exactCurrency; PathKey[] path; uint128 exactAmount; }', 'function quoteExactInput(QEI params) returns (uint256 amountOut, uint256 gasEstimate)']);
const P: Record<string, any> = { 'v4-1bp': { fee: 100, tickSpacing: 1, hooks: '0x0000000000000000000000000000000000000000', id: '0xe1ae6a4c6ccc9f037389a8d50a4f577bde1a9fe01d85d88ecbbd39955ce53288' },
  'v4-5bp': { fee: 500, tickSpacing: 5, hooks: '0x0000000000000000000000000000000000000000', id: '0xe5923c8a8be481ec89a2ca784a2bbfa4235de6d88f92260fd66b660c4babf907' },
  'v4-dyn': { fee: 8388608, tickSpacing: 10, hooks: '', id: '0x8674c1c5544f3c9563565b5d4bd5916701d90b3559b072acf7cef5b4fc5b8dcd' } };
const inv = JSON.parse(fs.readFileSync(new URL('../../../../robinhood/2026-11-12-tokenized-stock-flashloan-ground-truth/evidence/stock-inventory-keyed.json', import.meta.url), 'utf8')).data.pools;
P['v4-dyn'].hooks = inv.find((p: any) => p.pool_key?.fee === 8388608 && p.pool_key.currency0.toLowerCase() === SPY).pool_key.hooks;
const hop = (to: string, k: string) => ({ intermediateCurrency: to, fee: P[k].fee, tickSpacing: P[k].tickSpacing, hooks: P[k].hooks, hookData: '0x' });
async function rt(a: string, b: string, usd: number, blockNumber: bigint) { try {
  const r = await arch.simulateContract({ address: QUOTER, abi, functionName: 'quoteExactInput', blockNumber,
    args: [{ exactCurrency: USDG, path: [hop(SPY, a), hop(USDG, b)], exactAmount: parseUnits(String(usd), 6) }] });
  return Number(formatUnits(r.result[0], 6)) - usd; } catch { return null; } }
const ex = JSON.parse(fs.readFileSync(new URL('spy-1h-us-open.json', import.meta.url), 'utf8')).ex as any[];
const head = await off.getBlockNumber();
const logs = await off.getLogs({ address: PM, event: parseAbiItem('event Swap(bytes32 indexed id, address indexed sender, int128 amount0, int128 amount1, uint160 sqrtPriceX96, uint128 liquidity, int24 tick, uint24 fee)'),
  args: { id: Object.values(P).map(p => p.id) as any }, fromBlock: head - 36_500n, toBlock: head });
const byBlock = new Map<string, any>(); for (const e of ex.sort((x, y) => y.excessBps - x.excessBps)) if (!byBlock.has(e.block + e.pair)) byBlock.set(e.block + e.pair, e);
const top = [...byBlock.values()].slice(0, 12); const out: any[] = [];
for (const w of top) { const B = BigInt(w.block); const [a, b] = w.pair.split('|');
  const ids = new Set([P[a].id, P[b].id]);
  const next = logs.find(l => l.blockNumber > B && ids.has(l.args.id!.toLowerCase()));
  const best: any = { pnl: -1e9 };
  for (const [x, y] of [[a, b], [b, a]]) for (const usd of [100, 250, 500, 1000, 2500]) { const p = await rt(x, y, usd, B); if (p !== null && p > best.pnl) Object.assign(best, { pnl: +p.toFixed(4), usd, route: `${x}→${y}` }); }
  out.push({ block: w.block, pair: w.pair, excessBps: w.excessBps, triggerUsd: w.triggerUsd, bestRoundTrip: best,
    nextSwapBlock: next ? Number(next.blockNumber) : null, openBlocks: next ? Number(next.blockNumber - B) : null, closer: next?.args.sender });
  console.log(JSON.stringify(out.at(-1))); }
fs.writeFileSync(new URL('window-capture.json', import.meta.url), JSON.stringify(out, null, 1));
