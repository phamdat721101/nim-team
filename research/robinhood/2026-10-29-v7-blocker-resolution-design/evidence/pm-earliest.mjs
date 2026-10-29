import { createPublicClient, http, parseAbi } from '/Users/phamdat/.flashloan-agent/flashloan-skill/node_modules/viem/_esm/index.js';
import { v4PoolStateSlot } from '/Users/phamdat/.flashloan-agent/flashloan-skill/dist/evm/v4-resolution.js';
import { readFileSync } from 'node:fs';
const c = createPublicClient({ transport: http('https://robinhood.api.pocket.network', { timeout: 30000, retryCount: 1 }) });
const PM = '0x8366a39cc670b4001a1121b8f6a443a643e40951', abi = parseAbi(['function extsload(bytes32[]) view returns (bytes32[])']);
const ids = JSON.parse(readFileSync('/Users/phamdat/biz-team/bd-team/.nim/robinhood-mcp-skill-round-20261029.json', 'utf8')).inventory.data.pools.map(p => p.reference.providerPoolId.toLowerCase());
const slots = ids.map(id => v4PoolStateSlot(id));
let calls = 0;
const inited = async n => { calls++; const v = await c.readContract({ address: PM, abi, functionName: 'extsload', args: [slots], blockNumber: n }); return v.map(x => (BigInt(x) & ((1n << 160n) - 1n)) !== 0n); };
const head = await c.getBlockNumber(), now = await inited(head);
let lo = 9070n, hi = head; // invariant: none initialized at lo, some initialized at hi
while (hi - lo > 1n) { const mid = (lo + hi) / 2n; (await inited(mid)).some(Boolean) ? hi = mid : lo = mid; }
console.log(JSON.stringify({ head: String(head), initializedNow: now.filter(Boolean).length, of: ids.length, earliestInitBlock: String(hi), safeFromBlock: String(lo), spanBlocks: String(head - lo), windows1M: Number((head - lo) / 1000000n) + 1, rpcCalls: calls }));
