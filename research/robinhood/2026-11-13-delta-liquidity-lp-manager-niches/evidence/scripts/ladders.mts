import { createPublicClient, http, toHex, parseAbi, decodeFunctionData } from 'viem';
import { writeFileSync } from 'node:fs';
const c = createPublicClient({ transport: http('https://rpc.mainnet.chain.robinhood.com', { retryCount: 4 }) });
const L = '0x83551a233f6d7b3cb4defbf55abfd887c6811ce4';
const ABI = parseAbi([
  'function openV4((address,address,uint24,int24,address),(int24,int24,uint256,uint128,uint128)[],uint256)',
  'function openV3(address,(int24,int24,uint256,uint256,uint256,uint256)[],uint160,uint160,uint256)',
  'function collectV4Batch(uint256[],bytes[],uint256)', 'function closeV4Batch(uint256[],uint128[],uint128[],bytes[],bytes[],uint256)',
  'function decreaseV4Batch(uint256[],uint128[],uint128[],uint128[],bytes[],bytes[],uint256)', 'function collectV3Batch(uint256[],uint256)',
  'function closeV3Batch(uint256[],uint256[],uint256[],uint256)', 'function claim(address)', 'function topUpV4(uint256[],uint256[],uint128[],uint128[],uint256,bytes[],bytes[])',
]);
const T = parseAbi(['function symbol() view returns (string)']);
const sym = async (a: string) => a === '0x0000000000000000000000000000000000000000' ? 'ETH' : c.readContract({ address: a as any, abi: T, functionName: 'symbol' }).catch(() => a.slice(0, 8));
const head = await c.getBlockNumber();
const logs: any[] = await c.request({ method: 'eth_getLogs', params: [{ address: L, fromBlock: toHex(head - 999_000n), toBlock: toHex(head) }] }) as any[];
const txs = [...new Set(logs.map(l => l.transactionHash))];
const rows: any[] = [];
for (const h of txs) {
  const tx = await c.getTransaction({ hash: h as any });
  let fn = tx.input.slice(0, 10), detail: any = {};
  try {
    const d = decodeFunctionData({ abi: ABI, data: tx.input }); fn = d.functionName;
    if (fn === 'openV4') { const [k, rungs] = d.args as any; detail = { pair: `${await sym(k[0])}/${await sym(k[1])}`, fee: k[2], tickSpacing: k[3], hooks: k[4], rungs: rungs.length, tickLo: rungs[0]?.[0], tickHi: rungs.at(-1)?.[1] }; }
    if (fn === 'openV3') { const [pool, rungs] = d.args as any; detail = { pool, rungs: rungs.length }; }
    if (fn.endsWith('Batch')) detail = { positions: (d.args as any)[0].length };
  } catch { /* unknown selector */ }
  rows.push({ tx: h, block: Number(tx.blockNumber), from: tx.from, value: tx.value.toString(), fn, ...detail });
  console.log(Number(tx.blockNumber), tx.from.slice(0, 10), fn, JSON.stringify(detail));
}
writeFileSync('ladders.json', JSON.stringify(rows, (_, v) => typeof v === 'bigint' ? v.toString() : v, 1));
