// Read-only: fee + mid price for deep Base WETH/USDC pools; pairwise gap vs fee hurdle at a given block.
import { createPublicClient, http, parseAbi } from '/Users/phamdat/.flashloan-agent/flashloan-skill/node_modules/viem/_esm/index.js';
const url = process.argv[2], blockArg = process.argv[3];
const c = createPublicClient({ transport: http(url, { timeout: 30000, retryCount: 1 }), batch: { multicall: true } });
const W = '0x4200000000000000000000000000000000000006';
const pools = [['uni-v3','0x6c561b446416e1a00e8e93e221854d6ea4171372'],['uni-v3','0xd0b53d9277642d899df5c87a3966a349a798f224'],['aero-cl','0x4a7af46bc8abc00048c6c7920a1488daf568366c'],
 ['aero','0xb2cc224c1c9fee385f8ad6a55b4d94e92359dc59'],['pancake-v3','0x72ab388e2e2f6facef59e3c3fa2c4e29011c2d38'],['aero','0x3fe04a59ebd38cf06080a6f60a98d124eb59392a'],
 ['aero-cl','0x2a430bebd2082d8e05d56d64dede8944279bbc24'],['aero-classic','0xcdac0d6c6c59727a65f871236188350531885c43'],['pancake-v3','0xb775272e537cc670c65dc852908ad47015244eaf'],
 ['uni-v2','0x88a43bbdf9d098eec7bceda4e2494615dfd9bb9c'],['uni-v3','0x0b1c2dcbbfa744ebd3fc17ff1a96a1e1eb4b2d69'],['uni-v3','0xb4cb800910b228ed3d0834cf79d697127bbb00e5']];
const aeroAbi = parseAbi(['function slot0() view returns(uint160,int24,uint16,uint16,uint16,bool)']);
const abi = parseAbi(['function token0() view returns(address)','function fee() view returns(uint24)','function slot0() view returns(uint160,int24,uint16,uint16,uint16,uint8,bool)',
 'function getReserves() view returns(uint256,uint256,uint256)','function stable() view returns(bool)','function factory() view returns(address)','function getFee(address,bool) view returns(uint256)']);
const blockNumber = blockArg ? BigInt(blockArg) : await c.getBlockNumber();
const rd = (address, functionName, args = []) => c.readContract({ address, abi, functionName, args, blockNumber }).catch(() => null);
const out = [];
for (const [kind, a] of pools) {
  const t0 = (await rd(a, 'token0'))?.toLowerCase(); let price = null, feeBps = null;
  const s0 = (await rd(a, 'slot0')) ?? (await c.readContract({ address: a, abi: aeroAbi, functionName: 'slot0', blockNumber }).catch(() => null));
  if (s0) { // concentrated: sqrtPriceX96 = sqrt(token1/token0) raw
    const p = (Number(s0[0]) / 2 ** 96) ** 2; const raw = t0 === W ? p : 1 / p; price = raw * 1e12; // USDC per WETH
    const f = await rd(a, 'fee'); feeBps = f === null ? null : Number(f) / 100; // pips -> bps
  } else {
    const r = await rd(a, 'getReserves');
    if (r) { const [r0, r1] = [Number(r[0]), Number(r[1])]; price = (t0 === W ? r1 / r0 : r0 / r1) * 1e12;
      const st = await rd(a, 'stable'); if (st !== null) { const fac = await rd(a, 'factory'); const f = fac && await rd(fac, 'getFee', [a, st]); feeBps = f === null || f === undefined ? null : Number(f) / 1; } else feeBps = 30; }
  }
  out.push({ kind, a, feeBps, price });
}
const ok = out.filter(o => o.price && o.feeBps !== null);
let best = null; const pairs = [];
for (let i = 0; i < ok.length; i++) for (let j = i + 1; j < ok.length; j++) {
  const [x, y] = [ok[i], ok[j]], gap = Math.abs(x.price - y.price) / Math.min(x.price, y.price) * 1e4, hurdle = x.feeBps + y.feeBps;
  const p = { a: `${x.kind}:${x.a.slice(0,8)}(${x.feeBps})`, b: `${y.kind}:${y.a.slice(0,8)}(${y.feeBps})`, gapBps: +gap.toFixed(3), hurdleBps: +hurdle.toFixed(2), edgeBps: +(gap - hurdle).toFixed(3) };
  pairs.push(p); if (!best || p.edgeBps > best.edgeBps) best = p;
}
console.log(JSON.stringify({ block: String(blockNumber), pools: out.map(o => ({ k: o.kind, a: o.a.slice(0, 10), feeBps: o.feeBps, price: o.price && +o.price.toFixed(4) })), best, top: pairs.sort((p, q) => q.edgeBps - p.edgeBps).slice(0, 5) }));
