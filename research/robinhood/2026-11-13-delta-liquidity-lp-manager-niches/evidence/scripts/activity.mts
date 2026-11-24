import { createPublicClient, http, toHex } from 'viem';
import { writeFileSync } from 'node:fs';
const c = createPublicClient({ transport: http('https://rpc.mainnet.chain.robinhood.com', { retryCount: 4, retryDelay: 600 }) });
const C: Record<string, string> = {
  ladder_v9: '0x83551a233f6d7b3cb4defbf55abfd887c6811ce4', ladder_v8: '0xbcb96b15dc2246d242c879316c86e25e846ad5fb',
  rangeorder: '0x24f4a03352e9facd1005aa35a7822c83a140f7f7', vaultfactory: '0x68edc4948f60d21c4a7dcbb8ed4500ce6d0b153c',
  farmfactory: '0x2bda3feb985d812a5932fe59ed4d8627ba3a10d1', posbuilder: '0x6235cf6bd8419b34942f4eddb39c880bd96dd700',
};
const head = await c.getBlockNumber(); const from = head - 999_000n;
const b0 = await c.getBlock({ blockNumber: from }), b1 = await c.getBlock({ blockNumber: head });
const hrs = Number(b1.timestamp - b0.timestamp) / 3600;
const out: any = { head: head.toString(), from: from.toString(), hours: +hrs.toFixed(1), contracts: {} };
for (const [n, a] of Object.entries(C)) {
  try {
    const logs: any[] = await c.request({ method: 'eth_getLogs', params: [{ address: a, fromBlock: toHex(from), toBlock: toHex(head) }] }) as any[];
    const byTopic: Record<string, number> = {}; const txs = new Set<string>();
    for (const l of logs) { byTopic[l.topics[0]] = (byTopic[l.topics[0]] ?? 0) + 1; txs.add(l.transactionHash); }
    out.contracts[n] = { address: a, logs: logs.length, txs: txs.size, byTopic, sample: logs.slice(-3).map(l => ({ tx: l.transactionHash, topics: l.topics, data: l.data.slice(0, 260) })) };
    console.log(n, 'logs', logs.length, 'txs', txs.size, 'topics', JSON.stringify(byTopic));
  } catch (e: any) { console.log(n, 'ERROR', String(e.shortMessage ?? e).slice(0, 120)); }
}
console.log('window hours', out.hours);
writeFileSync('activity.json', JSON.stringify(out, null, 1));
