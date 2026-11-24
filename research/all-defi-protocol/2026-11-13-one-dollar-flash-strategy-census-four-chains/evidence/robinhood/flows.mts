import { createPublicClient, http, parseAbi, formatUnits } from 'viem';
const c = createPublicClient({ transport: http('https://rpc.mainnet.chain.robinhood.com') });
const r = await c.getTransactionReceipt({ hash: process.argv[2] as any });
const T = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef'; const A = parseAbi(['function symbol() view returns (string)', 'function decimals() view returns (uint8)']);
const net: Record<string, Record<string, bigint>> = {}; const meta: Record<string, [string, number]> = {};
for (const l of r.logs) if (l.topics[0] === T && l.topics.length === 3) { const f = '0x' + l.topics[1]!.slice(26), t = '0x' + l.topics[2]!.slice(26), v = BigInt(l.data);
  if (!meta[l.address]) meta[l.address] = [await c.readContract({ address: l.address, abi: A, functionName: 'symbol' }), Number(await c.readContract({ address: l.address, abi: A, functionName: 'decimals' }))];
  const s = meta[l.address][0]; (net[t] ??= {})[s] = (net[t][s] ?? 0n) + v; (net[f] ??= {})[s] = (net[f][s] ?? 0n) - v; }
const dec = Object.fromEntries(Object.values(meta)); 
for (const [a, m] of Object.entries(net)) { const nz = Object.entries(m).filter(([, v]) => v !== 0n).map(([s, v]) => `${s}=${formatUnits(v, dec[s])}`); if (nz.length) console.log(a, nz.join(' ')); }
