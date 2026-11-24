import { keccak256, encodeAbiParameters } from 'viem';
import { readFileSync, writeFileSync } from 'node:fs';
const inv = JSON.parse(readFileSync('delta-token-inventory.json', 'utf8'));
const E = '0x0000000000000000000000000000000000000000';
const HOOKS = [E, '0x5eb87f69be00df39981622fd60a8de4b7837e080', '0xa0e8fbff13e24af2b5e61a72800e08a161bde080'];
const fees = [1, 5, 10, 25, 30, 50, 80, 100, 200, 250, 300, 350, 400, 500, 1000, 1500, 2000, 2100, 2400, 2500, 3000, 5000, 6000, 9000, 10000, 20000, 30000, 50000, 0x800000];
const ts = [1, 2, 4, 5, 8, 10, 20, 30, 50, 60, 90, 100, 120, 200];
let ok = 0, miss = 0;
for (const p of inv.data.pools) {
  if (p.reference.kind !== 'provider_opaque') continue;
  const id = p.reference.providerPoolId.toLowerCase(); const [a, b] = p.asset_ids; const [c0, c1] = a < b ? [a, b] : [b, a];
  let key: any = null;
  for (const h of HOOKS) for (const f of fees) for (const t of ts) if (!key && keccak256(encodeAbiParameters([{ type: 'address' }, { type: 'address' }, { type: 'uint24' }, { type: 'int24' }, { type: 'address' }], [c0 as any, c1 as any, f, t, h as any])) === id) key = { currency0: c0, currency1: c1, fee: f, tickSpacing: t, hooks: h };
  if (key) { p.pool_key = key; ok++; } else miss++;
}
writeFileSync('delta-token-inventory-keyed.json', JSON.stringify(inv));
console.log('v4 keys resolved', ok, 'unresolved', miss);
