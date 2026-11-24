import { createPublicClient, http } from 'viem';
const arch = createPublicClient({ transport: http('https://robinhood.drpc.org', { retryCount: 6, retryDelay: 600 }) });
const HIMS = '0xccee82fe024c36fa15e1005ede3e9e4787e23d09';
let lo = 0n, hi = await arch.getBlockNumber();
while (hi - lo > 1n) { const m = (lo + hi) / 2n; const code = await arch.getCode({ address: HIMS, blockNumber: m }); if (code && code !== '0x') hi = m; else lo = m; }
console.log('created at', hi);
const blk = await arch.getBlock({ blockNumber: hi, includeTransactions: true });
for (const tx of blk.transactions as any[]) {
  const r = await arch.getTransactionReceipt({ hash: tx.hash });
  if (r.logs.some(l => l.address.toLowerCase() === HIMS) || r.contractAddress?.toLowerCase() === HIMS) {
    console.log(JSON.stringify({ hash: tx.hash, from: tx.from, to: tx.to, selector: tx.input.slice(0, 10), ts: blk.timestamp.toString(),
      logs: r.logs.map(l => ({ a: l.address, t0: l.topics[0], t1: l.topics[1], t2: l.topics[2] })) }, null, 1));
  }
}
