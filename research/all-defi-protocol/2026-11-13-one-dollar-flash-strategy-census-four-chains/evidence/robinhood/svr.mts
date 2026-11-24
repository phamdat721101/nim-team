import { createPublicClient, http, keccak256, toHex } from 'viem';
const c = createPublicClient({ transport: http('https://arb1.arbitrum.io/rpc') });
const r = await c.getTransactionReceipt({ hash: process.argv[2] as any }); const tx = await c.getTransaction({ hash: process.argv[2] as any });
const svr = keccak256(toHex('SecondaryRoundIdUpdated(uint32)')); console.log('topic', svr);
console.log('status', r.status, 'idx', r.transactionIndex, 'from', tx.from, 'to', tx.to, 'value', tx.value, 'logs', r.logs.length);
for (const l of r.logs) console.log(l.logIndex, l.address, l.topics[0].slice(0, 12), l.topics[0] === svr ? '<-- SecondaryRoundIdUpdated' : '');
