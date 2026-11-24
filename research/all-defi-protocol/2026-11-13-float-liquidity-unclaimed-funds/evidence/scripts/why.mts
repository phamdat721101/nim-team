import { createPublicClient, http, parseAbi, encodeFunctionData, formatUnits } from 'viem';
import { readFileSync, writeFileSync } from 'node:fs';
const c = createPublicClient({ transport: http('https://base-rpc.publicnode.com', { retryCount: 3 }) });
const d = JSON.parse(readFileSync('skim-full.json', 'utf8'))['base:Aerodrome'];
const T = parseAbi(['function symbol() view returns (string)', 'function decimals() view returns (uint8)', 'function balanceOf(address) view returns (uint256)']);
const P = parseAbi(['function skim(address)', 'function getReserves() view returns (uint256,uint256,uint256)', 'function stable() view returns (bool)', 'function poolFees() view returns (address)']);
const DUMMY = '0x000000000000000000000000000000000000dEaD';
const rows: any[] = [];
for (const t of d.top.slice(0, 12)) {
  const sym = async (a: string) => c.readContract({ address: a as any, abi: T, functionName: 'symbol' }).catch(() => '?');
  const [s0, s1, stable] = await Promise.all([sym(t.t0), sym(t.t1), c.readContract({ address: t.pair, abi: P, functionName: 'stable' }).catch(() => null)]);
  let skimOk = 'ok'; try { await c.call({ to: t.pair, data: encodeFunctionData({ abi: P, functionName: 'skim', args: [DUMMY] }), account: DUMMY }); } catch (e: any) { skimOk = 'REVERT ' + String(e.shortMessage ?? e).slice(0, 60); }
  const gas = await c.estimateGas({ to: t.pair, data: encodeFunctionData({ abi: P, functionName: 'skim', args: [DUMMY] }), account: DUMMY }).catch(() => null);
  const gp = await c.getGasPrice();
  rows.push({ pair: t.pair, pairName: `${s0}/${s1}`, stable, usd: t.usd, excess0: t.excess0, excess1: t.excess1, skim: skimOk, gas: gas?.toString(), gasUsd: gas ? +(Number(gas * gp) / 1e18 * 1995).toFixed(5) : null });
  console.log(t.pair.slice(0, 10), `${s0}/${s1}`, 'stable', stable, '$', t.usd, 'skim', skimOk, 'gas$', rows.at(-1).gasUsd);
}
writeFileSync('why-aero.json', JSON.stringify(rows, null, 1));
