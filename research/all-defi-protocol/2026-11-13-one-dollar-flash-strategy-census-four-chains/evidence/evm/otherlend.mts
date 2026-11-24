// Topic-only scan (any emitter) for liquidation events of Compound-v2 forks (Moonwell), Euler v2, Fluid, Dolomite, Morpho Blue, Aave-forks
import { keccak256, toHex, parseAbi } from 'viem';
import { writeFileSync } from 'fs';
import { client, errors, j } from './lib.mts';
const SIGS: Record<string, string> = {
  compV2_LiquidateBorrow: 'LiquidateBorrow(address,address,uint256,address,uint256)',
  eulerV2_Liquidate: 'Liquidate(address,address,address,uint256,uint256)',
  fluid_LogLiquidate: 'LogLiquidate(address,uint256,uint256,address)',
  morpho_Liquidate: 'Liquidate(bytes32,address,address,uint256,uint256,uint256,uint256,uint256)',
  aaveFork_LiquidationCall: 'LiquidationCall(address,address,address,uint256,uint256,address,bool)',
  dolomite_LogLiquidate: 'LogLiquidate(address,uint256,address,uint256,uint256,uint256,((bool,uint256),(bool,int128)),((bool,uint256),(bool,int128)),((bool,uint256),(bool,int128)),((bool,uint256),(bool,int128)))',
};
const topics = Object.fromEntries(Object.entries(SIGS).map(([k, s]) => [keccak256(toHex(s)), k]));
const A = parseAbi(['function comptroller() view returns (address)', 'function symbol() view returns (string)']);
const span = { base: 1800n, arb: 14400n };
const out: any = { sigs: SIGS };
for (const k of ['base', 'arb'] as const) {
  const c = client(k); const head = await c.getBlockNumber();
  const L: any[] = []; const step = k === 'arb' ? 3600n : 300n;
  for (let s = head - span[k]; s <= head; s += step) { const e = s + step - 1n > head ? head : s + step - 1n;
    for (let att = 0; att < 5; att++) {
    try { const r: any[] = await c.request({ method: 'eth_getLogs', params: [{ fromBlock: toHex(s), toBlock: toHex(e), topics: [Object.keys(topics)] }] } as any);
      L.push(...r.map(x => ({ ...x, blockNumber: BigInt(x.blockNumber), transactionIndex: Number(x.transactionIndex) }))); break; }
    catch (err: any) { errors.push({ k, from: s.toString(), att, msg: String(err.shortMessage).slice(0, 120) }); await new Promise(r => setTimeout(r, 1500)); } } }
  const groups: Record<string, any> = {};
  for (const l of L) {
    const key = topics[l.topics[0]] + '@' + l.address;
    (groups[key] ??= { kind: topics[l.topics[0]], emitter: l.address, n: 0, txs: new Set<string>(), sample: [] as string[] }).n++;
    groups[key].txs.add(l.transactionHash); if (groups[key].sample.length < 3) groups[key].sample.push(l.transactionHash);
  }
  for (const g of Object.values(groups)) {
    g.txCount = g.txs.size; delete g.txs;
    if (g.kind === 'compV2_LiquidateBorrow') { try { g.comptroller = await c.readContract({ address: g.emitter, abi: A, functionName: 'comptroller' }); g.symbol = await c.readContract({ address: g.emitter, abi: A, functionName: 'symbol' }); } catch {} }
  }
  out[k] = { head, from: head - span[k], total: L.length, groups: Object.values(groups) };
  console.log(k, 'head', head, 'logs', L.length); for (const g of Object.values(groups)) console.log('  ', g.kind, g.emitter, g.symbol ?? '', g.comptroller ?? '', 'n', g.n, 'tx', g.txCount, g.sample[0]);
}
out.transportErrors = errors;
writeFileSync('otherlend.json', j(out));
