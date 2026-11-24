/**
 * Engine lane map: classify every oracle in logs/borrower-registry.json (Base, Robinhood)
 * and write logs/oracle-lanes.json so lanes can route markets (svr / push / fixed /
 * exchange-rate / custom, plus primary-backup wrappers). Read-only, public RPCs.
 *   npx tsx engine-lane-map.ts
 */
import * as fs from 'node:fs';
import { createPublicClient, http, type Address, type PublicClient } from 'viem';
import { base, robinhood } from 'viem/chains';
import { OracleClassifier } from './lib/oracle-classifier.js';
const reg = JSON.parse(fs.readFileSync('logs/borrower-registry.json', 'utf-8')) as any[];
const chains: Array<[number, string, PublicClient]> = [
  [8453, 'Base', createPublicClient({ chain: base, transport: http('https://base-rpc.publicnode.com') }) as PublicClient],
  [4663, 'Robinhood', createPublicClient({ chain: robinhood, transport: http('https://rpc.mainnet.chain.robinhood.com') }) as PublicClient],
];
const out: any = {};
for (const [id, name, client] of chains) {
  const rows = reg.filter(r => r.chainId === id && (r.lastDebtUsd ?? 0) > 10 && r.oracleAddress);
  const cls = await new OracleClassifier(client).classifyAll(rows.map(r => r.oracleAddress as Address));
  const agg: Record<string, { n: number; debt: number; near: number; nearDebt: number; wrapped: number }> = {};
  for (const r of rows) {
    const c = cls.get(r.oracleAddress.toLowerCase());
    const k = (c?.class ?? 'unknown') + (c?.wrapper ? '+wrapper' : '');
    agg[k] ??= { n: 0, debt: 0, near: 0, nearDebt: 0, wrapped: 0 };
    agg[k].n++; agg[k].debt += r.lastDebtUsd;
    if ((r.lastUpdatedHf ?? 9) < 1.05) { agg[k].near++; agg[k].nearDebt += r.lastDebtUsd; }
  }
  console.log(`== ${name}: ${rows.length} active positions, ${cls.size} oracles`);
  for (const [k, v] of Object.entries(agg).sort((a, b) => b[1].debt - a[1].debt))
    console.log(`   ${k.padEnd(22)} positions ${String(v.n).padStart(4)} debt $${Math.round(v.debt).toLocaleString().padStart(13)} | HF<1.05: ${v.near} ($${Math.round(v.nearDebt).toLocaleString()})`);
  out[name] = { agg, oracles: Object.fromEntries(Array.from(cls.entries()).map(([k, v]) => [k, { class: v.class, svr: v.svrDelivered, wrapper: !!v.wrapper }])) };
}
fs.writeFileSync('logs/oracle-lanes.json', JSON.stringify({ generatedAt: new Date().toISOString(), ...out }, null, 1));
console.log('wrote logs/oracle-lanes.json');
