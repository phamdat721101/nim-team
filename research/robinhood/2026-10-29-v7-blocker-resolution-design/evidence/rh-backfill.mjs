// One-time v4 Initialize backfill using the skill's own reader + serializer; output = .nim/v4-resolution-cache/4663.json
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { createPublicClient, http } from '/Users/phamdat/.flashloan-agent/flashloan-skill/node_modules/viem/_esm/index.js';
const { readV4Initialize, viemV4Reader, serializeInitializeCache } = await import(process.cwd() + '/dist/evm/v4-resolution.js');
const [invP, url, from] = process.argv.slice(2);
const ids = JSON.parse(readFileSync(invP)).pools.map(p => p.reference.providerPoolId.toLowerCase());
const mapping = JSON.parse(readFileSync('config/v4-managers.robinhood.json')), manager = mapping.managers[0].manager.toLowerCase();
const reader = viemV4Reader(createPublicClient({ transport: http(url, { retryCount: 1, timeout: 60000 }) }));
const head = await reader.block(), t0 = Date.now();
const found = await readV4Initialize(reader, manager, ids, { from: BigInt(from), to: head.number, pageSize: 100000n });
const facts = new Map([...found].map(([id, f]) => [`${manager}:${id}`, f]));
mkdirSync('.nim/v4-resolution-cache', { recursive: true });
writeFileSync('.nim/v4-resolution-cache/4663.json', JSON.stringify(serializeInitializeCache(mapping.chainId, facts), null, 2) + '\n');
console.log(JSON.stringify({ head: String(head.number), from, found: found.size, of: ids.length, ms: Date.now() - t0 }));
