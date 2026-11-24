import { getLendingPositions } from '@naviprotocol/lending';
const p:any[]=await getLendingPositions(process.argv[2]);
for(const x of p){ const k=x.type; const v=x[k]||{}; console.log(k, x.market, v.token?.symbol, v.valueUSD, JSON.stringify(Object.fromEntries(Object.entries(v).filter(([kk])=>!['pool','token'].includes(kk)))).slice(0,400)); }
