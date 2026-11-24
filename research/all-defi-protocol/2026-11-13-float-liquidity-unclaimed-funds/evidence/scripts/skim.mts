import { createPublicClient, http, parseAbi } from 'viem';
import { writeFileSync } from 'node:fs';
const F = parseAbi(['function allPairsLength() view returns (uint256)', 'function allPairs(uint256) view returns (address)', 'function allPoolsLength() view returns (uint256)', 'function allPools(uint256) view returns (address)']);
const P = parseAbi(['function token0() view returns (address)', 'function token1() view returns (address)', 'function getReserves() view returns (uint256,uint256)']);
const E = parseAbi(['function balanceOf(address) view returns (uint256)']);
const PRICE: Record<string, [number, number]> = { // address -> [decimals, usd]
  '0x4200000000000000000000000000000000000006': [18, 1995], '0x833589fcd6edb6e08f4c7c32d4f71b54bda02913': [6, 1], '0xd9aaec86b65d86f6a7b5b1b0c42ffa531710b6ca': [6, 1], '0x50c5725949a6f0c72e6c4a641f24049a917db0cb': [18, 1], '0xcbb7c0000ab88b473b1f5afd9ef808440eed33bf': [8, 70381],
  '0x82af49447d8a07e3bd95bd0d56f35241523fbab1': [18, 1995], '0xaf88d065e77c8cc2239327c5edb3a432268e5831': [6, 1], '0xfd086bc7cd5c481dcc9c85ebe478a1c0b69fcbb9': [6, 1], '0xff970a61a04b1ca14834a43f5de4533ebddb5cc8': [6, 1], '0x2f2a2543b76a4166549f7aab2e75bef0aefc5b0f': [8, 70381], '0xda10009cbd5d07dd0cecc66161fc93d7c9000da1': [18, 1] };
const targets = [
  // ['base', 'https://base-rpc.publicnode.com', 'UniswapV2', '0x8909Dc15e40173Ff4699343b6eB8132c65e18eC6', 'pairs'],
  ['base', 'https://base-rpc.publicnode.com', 'Aerodrome', '0x420DD381b31aEf6683db6B902084cB0FFECe40Da', 'pools'],
  ['arbitrum', 'https://arb1.arbitrum.io/rpc', 'UniswapV2', '0xf1D7CC64Fb4452F05c498126312eBE29f30Fbcf9', 'pairs'],
  ['arbitrum', 'https://arb1.arbitrum.io/rpc', 'SushiV2', '0xc35DADB65012eC5796536bD9864eD8773aBc74C4', 'pairs'],
  ['arbitrum', 'https://arb1.arbitrum.io/rpc', 'CamelotV2', '0x6EcCab422D763aC031210895C81787E87B43A652', 'pairs'] ] as const;
const N = Number(process.argv[2] ?? 1500), out: any = {};
async function mc(c: any, contracts: any[]) { const r: any[] = []; for (let k = 0; k < contracts.length; k += 3000) r.push(...await c.multicall({ multicallAddress: '0xcA11bde05977b3631167028862bE2a173976CA11', contracts: contracts.slice(k, k + 3000), allowFailure: true })); return r; }
for (const [chain, rpc, name, fac, kind] of targets) {
  const c = createPublicClient({ transport: http(rpc, { retryCount: 3, retryDelay: 500 }), batch: { multicall: { batchSize: 2048 } } });
  const t0 = Date.now();
  try {
    const len = Number(await c.readContract({ address: fac as any, abi: F, functionName: kind === 'pairs' ? 'allPairsLength' : 'allPoolsLength' }));
    const cap = (process.argv[3] === 'full' && len <= 32000) ? len : Math.min(N, len); const idx = [...Array(cap).keys()]; // oldest-first (full factory when small)
    const pairs: string[] = []; for (let k = 0; k < idx.length; k += 3000) pairs.push(...(await c.multicall({ multicallAddress: '0xcA11bde05977b3631167028862bE2a173976CA11', contracts: idx.map(i => ({ address: fac as any, abi: F, functionName: kind === 'pairs' ? 'allPairs' : 'allPools', args: [BigInt(i)] })).slice(k, k + 3000), allowFailure: true })).map(r => r.result as string).filter(Boolean));
    const meta = await mc(c, pairs.flatMap(p => [{ address: p as any, abi: P, functionName: 'token0' }, { address: p as any, abi: P, functionName: 'token1' }, { address: p as any, abi: P, functionName: 'getReserves' }]));
    const rows: any[] = []; const balCalls: any[] = [];
    pairs.forEach((p, i) => { const t0r = meta[3 * i].result as string, t1r = meta[3 * i + 1].result as string, rv = meta[3 * i + 2].result as any; if (!t0r || !t1r || !rv) return;
      rows.push({ pair: p, t0: t0r.toLowerCase(), t1: t1r.toLowerCase(), r0: rv[0], r1: rv[1] }); balCalls.push({ address: t0r, abi: E, functionName: 'balanceOf', args: [p] }, { address: t1r, abi: E, functionName: 'balanceOf', args: [p] }); });
    const bals = await mc(c, balCalls);
    let usd = 0, withExcess = 0, unpricedExcess = 0; const top: any[] = [];
    rows.forEach((r, i) => { const b0 = bals[2 * i].result as bigint, b1 = bals[2 * i + 1].result as bigint; if (b0 === undefined || b1 === undefined) return;
      const e0 = b0 > r.r0 ? b0 - r.r0 : 0n, e1 = b1 > r.r1 ? b1 - r.r1 : 0n; if (e0 === 0n && e1 === 0n) return; withExcess++;
      let v = 0, priced = false; for (const [t, e] of [[r.t0, e0], [r.t1, e1]] as const) if (e > 0n) { const px = PRICE[t]; if (px) { v += Number(e) / 10 ** px[0] * px[1]; priced = true; } else unpricedExcess++; }
      usd += v; if (v > 0.01 || !priced) top.push({ pair: r.pair, t0: r.t0, t1: r.t1, excess0: e0.toString(), excess1: e1.toString(), usd: +v.toFixed(4) }); });
    top.sort((a, b) => b.usd - a.usd);
    out[`${chain}:${name}`] = { totalPairs: len, scanned: rows.length, withExcess, pricedExcessUsd: +usd.toFixed(2), unpricedExcessLegs: unpricedExcess, top: top.slice(0, 15), ms: Date.now() - t0 };
    console.log(chain, name, 'total', len, 'scanned', rows.length, 'withExcess', withExcess, 'pricedUSD', usd.toFixed(2), 'unpricedLegs', unpricedExcess, 'top', JSON.stringify(top.slice(0, 3).map(t => [t.pair.slice(0, 10), t.usd])), Date.now() - t0, 'ms');
  } catch (e: any) { console.log(chain, name, 'ERROR', String(e.shortMessage ?? e).slice(0, 140)); } }
writeFileSync('skim-full.json', JSON.stringify(out, (_, v) => typeof v === 'bigint' ? v.toString() : v, 1));
