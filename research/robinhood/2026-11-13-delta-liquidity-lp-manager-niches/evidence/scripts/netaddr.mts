import { createPublicClient, http, parseAbi, decodeFunctionData } from 'viem';
import { readFileSync } from 'node:fs';
const c = createPublicClient({ transport: http('https://rpc.mainnet.chain.robinhood.com') });
const rows = JSON.parse(readFileSync('ladders.json', 'utf8')).filter((r: any) => r.fn === 'openV4');
const ABI = parseAbi(['function openV4((address,address,uint24,int24,address),(int24,int24,uint256,uint128,uint128)[],uint256)']);
for (const r of rows) { const tx = await c.getTransaction({ hash: r.tx }); const d = decodeFunctionData({ abi: ABI, data: tx.input }); const k: any = d.args[0]; console.log(r.pair, k[0], k[1], k[2], k[3]); }
