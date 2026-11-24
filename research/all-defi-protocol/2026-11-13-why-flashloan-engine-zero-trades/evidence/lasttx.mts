import { createPublicClient, http } from 'viem';
const OP = '0xc75aaebd1f395cfc9e7c7f291ea32d5c9d4c270a';
const c = createPublicClient({ transport: http('https://base.drpc.org', { retryCount: 4 }) });
for (const bn of [55949445n]) {
  const b = await c.getBlock({ blockNumber: bn, includeTransactions: true });
  for (const t of b.transactions as any[]) if (t.from.toLowerCase() === OP) { const r = await c.getTransactionReceipt({ hash: t.hash }); console.log('base', t.hash, 'nonce', t.nonce, 'to', t.to, 'sel', t.input.slice(0, 10), 'status', r.status, 'gasUsed', r.gasUsed, 'feeETH', Number(r.gasUsed * r.effectiveGasPrice) / 1e18, 'logs', r.logs.length); }
}
const a = createPublicClient({ transport: http('https://arbitrum.llamarpc.com', { retryCount: 4 }) });
try { const head = await a.getBlockNumber(); const n = await a.getTransactionCount({ address: OP as any, blockNumber: head }); let lo = 0n, hi = head;
  while (hi - lo > 1n) { const m = (lo + hi) / 2n; const k = await a.getTransactionCount({ address: OP as any, blockNumber: m }); if (k >= n) hi = m; else lo = m; }
  const blk = await a.getBlock({ blockNumber: hi }); console.log('arbitrum nonce', n, 'last tx block', hi, new Date(Number(blk.timestamp) * 1000).toISOString(), 'age h', ((Date.now() / 1000 - Number(blk.timestamp)) / 3600).toFixed(1));
} catch (e: any) { console.log('arbitrum ERROR', String(e.shortMessage ?? e).slice(0, 100)); }
