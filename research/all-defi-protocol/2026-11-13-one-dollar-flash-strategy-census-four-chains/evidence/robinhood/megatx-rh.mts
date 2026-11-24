import { createPublicClient, http, parseAbi, formatUnits } from 'viem';
const c = createPublicClient({ transport: http('https://rpc.mainnet.chain.robinhood.com') });
const h = process.argv[2] as `0x${string}`;
const [tx, r] = await Promise.all([c.getTransaction({ hash: h }), c.getTransactionReceipt({ hash: h })]);
console.log('block', r.blockNumber, 'idx', r.transactionIndex, 'from', tx.from, 'to', tx.to, 'gasUsed', r.gasUsed, 'effGwei', Number(r.effectiveGasPrice) / 1e9, 'l2FeeETH', Number(r.gasUsed * r.effectiveGasPrice) / 1e18, 'l1FeeETH', Number((r as any).l1Fee ?? 0n) / 1e18);
const T = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef'; const A = parseAbi(['function symbol() view returns (string)', 'function decimals() view returns (uint8)']);
const me = [tx.from.toLowerCase(), tx.to!.toLowerCase(), '0x6dda328e07455f833ab75acfe0f115f858a1c7da']; const net: Record<string, bigint> = {};
for (const l of r.logs) if (l.topics[0] === T && l.topics.length === 3) { const f = '0x' + l.topics[1]!.slice(26), t = '0x' + l.topics[2]!.slice(26), v = BigInt(l.data);
  if (me.includes(t)) net[l.address] = (net[l.address] ?? 0n) + v; if (me.includes(f)) net[l.address] = (net[l.address] ?? 0n) - v; }
for (const [tok, v] of Object.entries(net)) { const [s, d] = await Promise.all([c.readContract({ address: tok as any, abi: A, functionName: 'symbol' }), c.readContract({ address: tok as any, abi: A, functionName: 'decimals' })]); if (v !== 0n) console.log('net to liquidator', s, formatUnits(v, d)); }
console.log('logs', r.logs.length);
