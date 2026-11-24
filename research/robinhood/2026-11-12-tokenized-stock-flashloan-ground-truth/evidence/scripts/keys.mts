import { keccak256, encodeAbiParameters } from 'viem';
const H='0xccee82fe024c36fa15e1005ede3e9e4787e23d09', U='0x5fc5360d0400a0fd4f2af552add042d716f1d168', X='0x117cc2133c37b721f49de2a7a74833232b3b4c0c', E='0x0000000000000000000000000000000000000000';
const ids: Record<string,[string,string]> = { '0x68d4f28f1432e0ad714658853edb2e6b0b1ac4060355ff3d169fea656b1d1c52':[H,U], '0x67983c0d78cea3a8b4a5cc283feeeefd278a8ae5c6504b983b0c72bde13d1c0c':[H,X], '0x16dce5f6a91bd93c2f5f05866dbb780afbe47d2776ea8dcdbb758efff57248a7':[H,U], '0xa7b26f2f7d0fdddbbe626845948f92eb006ff7df732ffc40d59d560453db8c2a':[H,U], '0xf0bd1330172e5940016ca9c2853fc8a8815dc0823f92855c406c5259734d8216':[H,E] };
const fees=[1,5,10,25,30,50,80,100,250,300,400,500,1000,1500,2000,2500,3000,5000,6000,10000,20000,30000,0x800000,0];
const ts=[1,2,4,5,8,10,20,30,50,60,100,120,200];
for (const [id,[a,b]] of Object.entries(ids)) { const [c0,c1]=a<b?[a,b]:[b,a]; let hit=null;
  for (const f of fees) for (const t of ts) { const k=keccak256(encodeAbiParameters([{type:'address'},{type:'address'},{type:'uint24'},{type:'int24'},{type:'address'}],[c0 as any,c1 as any,f,t,E])); if (k===id) hit={c0,c1,fee:f,tickSpacing:t,hooks:E}; }
  console.log(id.slice(0,10), JSON.stringify(hit)); }
