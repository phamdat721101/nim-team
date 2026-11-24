// Read-only: NAVI getLendingState (gRPC devInspect via SDK) for discovered borrowers across all 13 markets.
import { getLendingState } from '@naviprotocol/lending';
import * as fs from 'node:fs';
const dir=new URL('.',import.meta.url).pathname;
const addrs:string[]=JSON.parse(fs.readFileSync(dir+'navi-addrs.json','utf8'));
const M=['main','ember','rwa','sui-eco','sui-usdc','wbtc-usdc','xbtc-usdc','vsui-usdc','vsui-sui','hasui-sui','high-usdc','eearn-usdc','hbtc-usdc'];
const out:Record<string,any>={}; const errs:Record<string,string>={}; const t0=Date.now(); let i=0;
const to=<T>(p:Promise<T>,ms:number)=>Promise.race([p,new Promise<T>((_,r)=>setTimeout(()=>r(new Error('timeout')),ms))]);
async function worker(){ while(i<addrs.length && Date.now()-t0<210000){ const a=addrs[i++];
  for(let k=0;k<2;k++){ try{ const s:any=await to(getLendingState(a,{markets:M} as any),20000); out[a]=s.map((x:any)=>({m:x.market,id:x.assetId,s:x.supplyBalance,b:x.borrowBalance})); delete errs[a]; break;}catch(e:any){errs[a]=String(e?.message||e).slice(0,120);} } } }
await Promise.all(Array.from({length:12},worker));
fs.writeFileSync(dir+'navi-states.json',JSON.stringify({queried_at:new Date().toISOString(),n_addrs:addrs.length,n_ok:Object.keys(out).length,n_err:Object.keys(errs).length,elapsed_s:(Date.now()-t0)/1000,errs,states:out}));
console.log('ok',Object.keys(out).length,'err',Object.keys(errs).length,'of',addrs.length,(Date.now()-t0)/1000);
