import { createPublicClient, http, keccak256 } from '/Users/phamdat/.flashloan-agent/flashloan-skill/node_modules/viem/_esm/index.js';
const c = createPublicClient({ transport: http('https://robinhood.api.pocket.network', { timeout: 15000, retryCount: 1 }) });
const PM = '0x8366a39cc670b4001a1121b8f6a443a643e40951', PIN = '0xbd3881180b547f5fe817545743cfb4343e96b1bc6640dcd70c106b0066e95626';
const has = async n => { const code = await c.getCode({ address: PM, blockNumber: n }); return !!code && code !== '0x'; };
let hi = 1009186n, lo = 1000n, calls = 0;


while (hi - lo > 1n) { const mid = (lo + hi) / 2n; (await has(mid)) ? hi = mid : lo = mid; calls++; }
const code = await c.getCode({ address: PM, blockNumber: hi }); calls++;
console.log(JSON.stringify({ deployBlock: String(hi), codeHashAtDeploy: keccak256(code), matchesPin: keccak256(code) === PIN, rpcCalls: calls }));
