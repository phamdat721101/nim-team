// Read-only: quotes exact round trips on Robinhood Chain Uniswap v4 via the official V4Quoter (eth_call only, nothing signed).
// Usage: npx tsx roundtrip.mts [iterations=6] [intervalSec=30]  → JSONL on stdout
import { createPublicClient, http, parseAbi, parseUnits, formatUnits } from '../../../../../scripts/node_modules/viem/_esm/index.js';
import fs from 'node:fs';
const c = createPublicClient({ transport: http('https://rpc.mainnet.chain.robinhood.com') });
const QUOTER = '0x8dc178efb8111bb0973dd9d722ebeff267c98f94'; // developers.uniswap.org v4 deployments, chain 4663
const abi = parseAbi(['struct PathKey { address intermediateCurrency; uint24 fee; int24 tickSpacing; address hooks; bytes hookData; }',
  'struct QEI { address exactCurrency; PathKey[] path; uint128 exactAmount; }',
  'function quoteExactInput(QEI params) returns (uint256 amountOut, uint256 gasEstimate)']);
const ev = '../../../../robinhood/2026-11-12-tokenized-stock-flashloan-ground-truth/evidence/';
const toks = JSON.parse(fs.readFileSync(new URL(ev+'stock-tokens.json', import.meta.url),'utf8'));
const list = Array.isArray(toks) ? toks : toks.tokens;
const A: Record<string,string> = { USDG:'0x5fc5360d0400a0fd4f2af552add042d716f1d168' };
for (const t of list) A[t.symbol] ??= t.address.toLowerCase();
const inv = JSON.parse(fs.readFileSync(new URL(ev+'stock-inventory-keyed.json', import.meta.url),'utf8')).data.pools.filter((p:any)=>p.pool_key);
const pools = (x:string,y:string) => inv.filter((p:any)=>{const s=new Set([p.pool_key.currency0,p.pool_key.currency1].map((a:string)=>a.toLowerCase()));return s.has(A[x])&&s.has(A[y]);})
  .map((p:any)=>({fee:p.pool_key.fee,tickSpacing:p.pool_key.tickSpacing,hooks:p.pool_key.hooks,tvl:Number(p.liquidity_usd)}));
const hop = (to:string,p:any)=>({intermediateCurrency:A[to],fee:p.fee,tickSpacing:p.tickSpacing,hooks:p.hooks,hookData:'0x'});
const tag = (p:any)=>`${p.fee===8388608?'dyn':p.fee}${p.hooks.startsWith('0x0000000000')?'':'h'}`;
async function quote(path:any[], usd:number){ try{ const amt=parseUnits(String(usd),6);
  const r = await c.simulateContract({address:QUOTER,abi,functionName:'quoteExactInput',args:[{exactCurrency:A.USDG,path,exactAmount:amt}]});
  return Number(formatUnits(r.result[0],6)) - usd; } catch(e:any){ return null; } }
const routes: {name:string,path:any[]}[] = [];
for (const s of ['SPY','MSTR','NVDA','GOOGL','AAPL','TSLA','COIN']) { const ps = pools(s,'USDG');
  for (const a of ps) for (const b of ps) if (a!==b) routes.push({name:`${s} ${tag(a)}→${tag(b)}`,path:[hop(s,a),hop('USDG',b)]}); }
const spyBest = pools('SPY','USDG').filter((p:any)=>p.fee===500)[0];
for (const s of ['NVDA','GOOGL','AAPL','TSLA']) { const xs=pools(s,'SPY')[0], xu=pools(s,'USDG').filter((p:any)=>p.fee===3000)[0]; if(!xs||!xu) continue;
  routes.push({name:`tri USDG→SPY→${s}→USDG`,path:[hop('SPY',spyBest),hop(s,xs),hop('USDG',xu)]});
  routes.push({name:`tri USDG→${s}→SPY→USDG`,path:[hop(s,xu),hop('SPY',xs),hop('USDG',spyBest)]}); }
const qqq = pools('QQQ','SPY')[0]; if (qqq && pools('QQQ','USDG').length) { /* no v4 QQQ/USDG leg in inventory */ }
const N = Number(process.argv[2]??6), IV = Number(process.argv[3]??30);
console.error(`routes=${routes.length}`, routes.map(r=>r.name).join(' | '));
for (let i=0;i<N;i++){ const block = await c.getBlockNumber(); const t=new Date().toISOString();
  for (const usd of [100,1000,5000]) { const res = await Promise.all(routes.map(r=>quote(r.path,usd)));
    routes.forEach((r,j)=>console.log(JSON.stringify({t,block:Number(block),usd,route:r.name,pnl:res[j]===null?null:+res[j]!.toFixed(4),bps:res[j]===null?null:+(res[j]!/usd*1e4).toFixed(2)}))); }
  if (i<N-1) await new Promise(r=>setTimeout(r,IV*1000)); }
