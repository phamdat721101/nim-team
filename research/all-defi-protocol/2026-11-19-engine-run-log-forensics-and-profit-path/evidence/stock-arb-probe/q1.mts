import { createPublicClient, http, keccak256, encodeAbiParameters, parseAbi } from '../../../../../scripts/node_modules/viem/_esm/index.js';
const c = createPublicClient({ transport: http('https://rpc.mainnet.chain.robinhood.com') });
const key = { currency0:'0x5fc5360d0400a0fd4f2af552add042d716f1d168', currency1:'', fee:500, tickSpacing:5, hooks:'0x0000000000000000000000000000000000000000' };
// find SPY addr from 11-12 inventory
import fs from 'node:fs';
const inv = JSON.parse(fs.readFileSync(new URL('../../../../robinhood/2026-11-12-tokenized-stock-flashloan-ground-truth/evidence/stock-inventory-keyed.json', import.meta.url),'utf8')).data.pools;
const p = inv.find((p:any)=>p.pool_key && p.pool_key.fee===500 && p.pool_key.tickSpacing===5 && Number(p.liquidity_usd)>1e6);
const k = p.pool_key; console.log(k);
const id = keccak256(encodeAbiParameters([{type:'address'},{type:'address'},{type:'uint24'},{type:'int24'},{type:'address'}],[k.currency0,k.currency1,k.fee,k.tickSpacing,k.hooks]));
console.log('id',id);
const abi = parseAbi(['function getSlot0(bytes32) view returns (uint160,int24,uint24,uint24)','function getLiquidity(bytes32) view returns (uint128)']);
for (const a of ['0x0caefeaa418d65ef03a19646d128ced8f3e4977f']) {
  try { console.log(a, await c.readContract({address:a as any,abi,functionName:'getSlot0',args:[id]}), await c.readContract({address:a as any,abi,functionName:'getLiquidity',args:[id]})); } catch(e:any){ console.log(a,'ERR',e.shortMessage); }
}
