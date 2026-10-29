import { createPublicClient, http, parseAbiItem } from '/Users/phamdat/.flashloan-agent/flashloan-skill/node_modules/viem/_esm/index.js';
import { readFileSync } from 'node:fs';
const url = process.argv[2], from = BigInt(process.argv[3]);
const c = createPublicClient({ transport: http(url, { timeout: 60000, retryCount: 0 }) });
const ev = parseAbiItem('event Initialize(bytes32 indexed id,address indexed currency0,address indexed currency1,uint24 fee,int24 tickSpacing,address hooks,uint160 sqrtPriceX96,int24 tick)');
const ids = JSON.parse(readFileSync('/Users/phamdat/biz-team/bd-team/.nim/robinhood-mcp-skill-round-20261029.json', 'utf8')).inventory.data.pools.map(p => p.reference.providerPoolId.toLowerCase());
const head = await c.getBlockNumber(), t0 = Date.now();
try {
  const L = await c.getLogs({ address: '0x8366a39cc670b4001a1121b8f6a443a643e40951', event: ev, args: { id: ids }, fromBlock: from, toBlock: head, strict: true });
  const b = L.map(l => l.blockNumber).sort((x, y) => (x < y ? -1 : 1)), Z = '0x0000000000000000000000000000000000000000';
  console.log(JSON.stringify({ url, span: String(head - from), found: L.length, of: ids.length, minBlock: String(b[0]), maxBlock: String(b.at(-1)), native: L.filter(l => l.args.currency0 === Z).length, hooked: L.filter(l => l.args.hooks !== Z).length, dynamicFee: L.filter(l => (l.args.fee & 0x800000) !== 0).length, ms: Date.now() - t0 }));
} catch (e) { console.log(url, 'ERR', String(e.details ?? e.shortMessage).slice(0, 160)); }
