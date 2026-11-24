import { createPublicClient, http, parseAbi, encodeFunctionData, decodeFunctionData } from 'viem';
import { writeFileSync } from 'node:fs';
const RPC = 'https://rpc.mainnet.chain.robinhood.com';
const c = createPublicClient({ transport: http(RPC, { retryCount: 4 }) });
const VF = '0x68edc4948f60d21c4a7dcbb8ed4500ce6d0b153c';
const F = parseAbi(['function vaultCount() view returns (uint256)', 'function allVaults(uint256) view returns (address)']);
const V = parseAbi(['function pool() view returns (address)', 'function token0() view returns (address)', 'function token1() view returns (address)', 'function totalLiquidity() view returns (uint256)', 'function pendingRewards() view returns (uint256)', 'function feeBps() view returns (uint16)', 'function harvest()', 'function tickLower() view returns (int24)', 'function tickUpper() view returns (int24)']);
const T = parseAbi(['function symbol() view returns (string)']);
const DUMMY = '0x000000000000000000000000000000000000dEaD';
const n = Number(await c.readContract({ address: VF, abi: F, functionName: 'vaultCount' }));
console.log('vaultCount', n);
const rows: any[] = [];
for (let i = 0; i < n; i++) {
  const v = await c.readContract({ address: VF, abi: F, functionName: 'allVaults', args: [BigInt(i)] });
  const r = async (fn: any) => c.readContract({ address: v, abi: V, functionName: fn }).catch(() => null);
  const [pool, t0, t1, liq, pend, fee] = await Promise.all([r('pool'), r('token0'), r('token1'), r('totalLiquidity'), r('pendingRewards'), r('feeBps')]);
  const s0 = t0 ? await c.readContract({ address: t0 as any, abi: T, functionName: 'symbol' }).catch(() => '?') : '?';
  const s1 = t1 ? await c.readContract({ address: t1 as any, abi: T, functionName: 'symbol' }).catch(() => '?') : '?';
  // simulate harvest from a dummy caller with transfer tracing
  const body = { jsonrpc: '2.0', id: 1, method: 'eth_simulateV1', params: [{ blockStateCalls: [{ calls: [{ from: DUMMY, to: v, data: encodeFunctionData({ abi: V, functionName: 'harvest' }) }] }], traceTransfers: true, validation: false }, 'latest'] };
  const res: any = await fetch(RPC, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).then(x => x.json()).catch(() => null);
  const call = res?.result?.[0]?.calls?.[0];
  const toCaller = (call?.logs ?? []).filter((l: any) => l.topics?.[0] === '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef' && l.topics.length === 3 && ('0x' + l.topics[2].slice(26)).toLowerCase() === DUMMY.toLowerCase()).length;
  rows.push({ vault: v, pair: `${s0}/${s1}`, pool, liquidity: liq?.toString(), pendingRewards: pend?.toString(), feeBps: fee, harvestStatus: call?.status, harvestLogs: call?.logs?.length, transfersToCaller: toCaller, error: res?.error?.message ?? call?.error?.message });
  console.log(i, v.slice(0, 10), `${s0}/${s1}`, 'liq', liq?.toString(), 'pending', pend?.toString(), 'fee', fee, '| harvest from dummy:', call?.status ?? res?.error?.message, 'logs', call?.logs?.length, 'transfers to caller', toCaller);
}
writeFileSync('vaults.json', JSON.stringify(rows, null, 1));
