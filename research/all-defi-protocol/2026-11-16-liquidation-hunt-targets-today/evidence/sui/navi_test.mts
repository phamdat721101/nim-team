import { getLendingState, getHealthFactor } from '@naviprotocol/lending';
const a=process.argv[2]||'0x5ee7b9f130b0d908e1bb911e7ffcc286ec188b009aa75c130064ef0a5f077925';
const M=['main','ember','rwa','sui-eco','sui-usdc','wbtc-usdc','xbtc-usdc','vsui-usdc','vsui-sui','hasui-sui','high-usdc','eearn-usdc','hbtc-usdc'];
let t=Date.now();
const s=await getLendingState(a,{markets:M} as any); console.log(Date.now()-t, JSON.stringify(s.map((x:any)=>({...x,pool:{id:x.pool?.id,market:x.pool?.market,sym:x.pool?.token?.symbol}}))).slice(0,2500));
t=Date.now(); const s2=await getLendingState(a,{markets:M} as any); console.log('2nd',Date.now()-t);
t=Date.now(); console.log('hf',await getHealthFactor(a),Date.now()-t);
