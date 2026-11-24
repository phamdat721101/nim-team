import { createPublicClient, http, parseAbiItem, keccak256, encodeAbiParameters } from 'viem';
import { readFileSync, writeFileSync } from 'node:fs';
const c = createPublicClient({ transport: http('https://rpc.mainnet.chain.robinhood.com', { retryCount: 8, retryDelay: 800 }) });
const inv = JSON.parse(readFileSync('stock-inventory.json', 'utf8')); const E = '0x0000000000000000000000000000000000000000';
const HOOKS = [E, '0x5eb87f69be00df39981622fd60a8de4b7837e080'];
const fees = [1,5,10,25,30,50,80,100,250,300,400,500,1000,1500,2000,2500,3000,5000,6000,9000,10000,20000,30000,0x800000,0], ts = [1,2,4,5,8,10,20,30,50,60,90,100,120,200];
const ev = parseAbiItem('event Initialize(bytes32 indexed id, address indexed currency0, address indexed currency1, uint24 fee, int24 tickSpacing, address hooks, uint160 sqrtPriceX96, int24 tick)');
const head = await c.getBlockNumber(); let brute = 0, logs = 0, miss = 0; const t0 = Date.now();
for (const p of inv.data.pools) { if (p.reference.kind !== 'provider_opaque') continue; const id = p.reference.providerPoolId.toLowerCase();
  const [a, b] = p.asset_ids; const [c0, c1] = a < b ? [a, b] : [b, a]; let key: any = null;
  for (const h of HOOKS) for (const f of fees) for (const t of ts) if (!key && keccak256(encodeAbiParameters([{type:'address'},{type:'address'},{type:'uint24'},{type:'int24'},{type:'address'}], [c0, c1, f, t, h])) === id) key = { currency0: c0, currency1: c1, fee: f, tickSpacing: t, hooks: h };
  if (key) brute++; else {
    for (let f = 0n; f <= head && !key; f += 1_000_000n) { const l = await c.getLogs({ address: '0x8366a39cc670b4001a1121b8f6a443a643e40951', event: ev, args: { id: id as any }, fromBlock: f, toBlock: f + 999_999n > head ? head : f + 999_999n });
      if (l.length) key = { currency0: l[0].args.currency0!.toLowerCase(), currency1: l[0].args.currency1!.toLowerCase(), fee: l[0].args.fee, tickSpacing: l[0].args.tickSpacing, hooks: l[0].args.hooks!.toLowerCase() }; }
    if (key) logs++; else miss++; }
  if (key) p.pool_key = key; }
writeFileSync('stock-inventory-keyed.json', JSON.stringify(inv));
const v4 = inv.data.pools.filter((p: any) => p.pool_key);
console.log({ brute, logs, miss, ms: Date.now() - t0 });
const cnt: Record<string, number> = {}; for (const p of v4) { const k = `fee=${p.pool_key.fee} hook=${p.pool_key.hooks === E ? 'none' : p.pool_key.hooks.slice(0, 8)}`; cnt[k] = (cnt[k] ?? 0) + 1; } console.log(cnt);
