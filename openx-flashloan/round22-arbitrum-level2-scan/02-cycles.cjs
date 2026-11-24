// Step 2: enumerate 2/3/4-hop cycles over deep pools from flash tokens; mid-price edge net of fees.
const o = require('./out-01-discover.json');
const fs = require('fs');
const MIN_DEPTH = Number(process.argv[2] || 50000);
const FLASH = ['WETH', 'USDC', 'USDT'];

const edges = []; // directed: from -> to with rate (mid * (1-fee))
for (const p of o.pools) {
  if (!(p.depthUsd >= MIN_DEPTH)) continue;
  const f = p.fee / 1e6;
  edges.push({ from: p.token0, to: p.token1, rate: p.price01 * (1 - f), pool: p });
  edges.push({ from: p.token1, to: p.token0, rate: (1 / p.price01) * (1 - f), pool: p });
}
const out = {};
for (const e of edges) (out[e.from] ||= []).push(e);

const cycles = [];
function dfs(start, node, path, rate, depth) {
  for (const e of out[node] || []) {
    if (path.some((x) => x.pool.address === e.pool.address)) continue;
    const r = rate * e.rate;
    if (e.to === start && path.length >= 1) cycles.push({ start, hops: [...path, e], edgeBps: (r - 1) * 1e4 });
    else if (depth < 3 && !path.some((x) => x.from === e.to) && e.to !== start) dfs(start, e.to, [...path, e], r, depth + 1);
  }
}
for (const s of FLASH) dfs(s, s, [], 1, 0);
cycles.sort((a, b) => b.edgeBps - a.edgeBps);
const fmt = (c) => `${c.start}: ` + c.hops.map((h) => `${h.from}->${h.to}[${h.pool.venue}-${h.pool.fee}]`).join(' ') + ` edge=${c.edgeBps.toFixed(3)}bps`;
console.log(`cycles=${cycles.length} (minDepth $${MIN_DEPTH})`);
for (const c of cycles.slice(0, 30)) console.log(' ', fmt(c));
fs.writeFileSync(__dirname + '/out-02-cycles.json', JSON.stringify(cycles.map((c) => ({ start: c.start, edgeBps: c.edgeBps, hops: c.hops.map((h) => ({ from: h.from, to: h.to, venue: h.pool.venue, fee: h.pool.fee, pool: h.pool.address, depthUsd: Math.round(h.pool.depthUsd) })) })), null, 2));
