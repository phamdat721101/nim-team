import { createPublicClient, http } from '../../../../../scripts/node_modules/viem/_esm/index.js';
const c = createPublicClient({ transport: http('https://rpc.mainnet.chain.robinhood.com') });
const q='0x0caefeaa418d65ef03a19646d128ced8f3e4977f';
const code = await c.getCode({address:q}); console.log('code bytes', (code?.length??2)/2-1);
// try poolManager() selector 0xdc4c90d3
for (const [n,s] of [['poolManager','0xdc4c90d3'],['msgSender','0xd737d0c7']]) { try { console.log(n, await c.call({to:q,data:s as any})); } catch(e:any){ console.log(n,'ERR',e.shortMessage);} }
console.log('block', await c.getBlockNumber());
