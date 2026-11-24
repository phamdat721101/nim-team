import { createPublicClient, http } from 'viem';
const OP = '0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a';
const chains: [string, string][] = [
  
  ['base', 'https://base.drpc.org'],
  ['arbitrum', 'https://arbitrum.drpc.org'],
];
for (const [name, rpc] of chains) {
  const c = createPublicClient({ transport: http(rpc, { retryCount: 4, retryDelay: 500 }) });
  try {
    const head = await c.getBlockNumber();
    const n = await c.getTransactionCount({ address: OP, blockNumber: head });
    let lo = 0n, hi = head; // find first block where nonce == n (i.e. the block containing the last tx)
    while (hi - lo > 1n) { const m = (lo + hi) / 2n; const k = await c.getTransactionCount({ address: OP, blockNumber: m }); if (k >= n) hi = m; else lo = m; }
    const b = await c.getBlock({ blockNumber: hi });
    console.log(name, 'nonce', n, 'last tx in block', hi.toString(), 'at', new Date(Number(b.timestamp) * 1000).toISOString(), 'age h', ((Date.now() / 1000 - Number(b.timestamp)) / 3600).toFixed(1));
  } catch (e: any) { console.log(name, 'ERROR', String(e.shortMessage ?? e).slice(0, 120)); }
}
