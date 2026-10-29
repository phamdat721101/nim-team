import { createPublicClient, http, parseAbiItem } from '/Users/phamdat/.flashloan-agent/flashloan-skill/node_modules/viem/_esm/index.js';
import { readFileSync } from 'node:fs';
const [url, from, size] = process.argv.slice(2);
const c = createPublicClient({ transport: http(url, { timeout: 60000, retryCount: 0 }) });
const ev = parseAbiItem('event Initialize(bytes32 indexed id,address indexed currency0,address indexed currency1,uint24 fee,int24 tickSpacing,address hooks,uint160 sqrtPriceX96,int24 tick)');
const ids = JSON.parse(readFileSync('rh-inventory.json')).pools.map(p => p.reference.providerPoolId.toLowerCase());
const f = BigInt(from), t0 = Date.now();
try { const L = await c.getLogs({ address: '0x8366a39cc670b4001a1121b8f6a443a643e40951', event: ev, args: { id: ids }, fromBlock: f, toBlock: f + BigInt(size) - 1n, strict: true }); console.log('OK', L.length, Date.now() - t0, 'ms'); }
catch (e) { console.log('ERR', Date.now() - t0, 'ms', String(e.details ?? e.shortMessage).slice(0, 200)); }
