// Step 1: discover pools (Uni v3 / Pancake v3 / Camelot Algebra) for fresh assets x bases,
// capture block-pinned price/tick/liquidity, and rank cross-pool dislocations net of fees.
const { v, client, T, UNI_FACTORY, PAN_FACTORY, CAMELOT_FACTORY, MORPHO, EXECUTOR, A, json } = require('./lib.cjs');
const fs = require('fs');

const BASES = ['WETH', 'USDC', 'USDT'];
const SUBJECTS = Object.keys(T).filter((k) => !BASES.includes(k));
const FEES = { uni: [100, 500, 3000, 10000], pancake: [100, 500, 2500, 10000] };
const ZERO = '0x0000000000000000000000000000000000000000';

(async () => {
  const block = (await client.getBlockNumber()) - 3n; // headroom for lagging fallback nodes
  const decimals = {};
  for (const [k, a] of Object.entries(T)) {
    try { decimals[k] = await client.readContract({ address: a, abi: A.erc20, functionName: 'decimals', blockNumber: block }); }
    catch (e) { console.log(`  drop ${k}: decimals() failed (${e.shortMessage})`); if (!BASES.includes(k)) SUBJECTS.splice(SUBJECTS.indexOf(k), 1); }
  }

  // Pairs: subject x base, plus base x base (bases are flash tokens, routes may traverse them).
  const pairs = [];
  for (const s of SUBJECTS) for (const b of BASES) pairs.push([s, b]);
  pairs.push(['WETH', 'USDC'], ['WETH', 'USDT'], ['USDC', 'USDT']);

  const pools = [];
  await Promise.all(pairs.map(async ([x, y]) => {
    const jobs = [];
    for (const [venue, fees] of Object.entries(FEES)) for (const fee of fees) {
      jobs.push(client.readContract({ address: venue === 'uni' ? UNI_FACTORY : PAN_FACTORY, abi: A.v3factory, functionName: 'getPool', args: [T[x], T[y], fee], blockNumber: block }).then((p) => ({ venue, fee, p })).catch(() => null));
    }
    jobs.push(client.readContract({ address: CAMELOT_FACTORY, abi: A.algFactory, functionName: 'poolByPair', args: [T[x], T[y]], blockNumber: block }).then((p) => ({ venue: 'camelot', fee: 0, p })).catch(() => null));
    for (const r of await Promise.all(jobs)) if (r && r.p !== ZERO) pools.push({ a: x, b: y, venue: r.venue, fee: r.fee, address: r.p });
  }));

  // State capture.
  await Promise.all(pools.map(async (p) => {
    try {
      const alg = p.venue === 'camelot';
      const [st, L, t0, ts] = await Promise.all([
        client.readContract({ address: p.address, abi: alg ? A.algPool : A.v3pool, functionName: alg ? 'globalState' : 'slot0', blockNumber: block }),
        client.readContract({ address: p.address, abi: A.v3pool, functionName: 'liquidity', blockNumber: block }),
        client.readContract({ address: p.address, abi: A.v3pool, functionName: 'token0', blockNumber: block }),
        client.readContract({ address: p.address, abi: A.v3pool, functionName: 'tickSpacing', blockNumber: block }),
      ]);
      p.sqrtPriceX96 = st[0]; p.tick = st[1]; p.liquidity = L; p.tickSpacing = ts;
      if (alg) p.fee = Number(st[2]); // Algebra dynamic fee in hundredths of bip (1e-6)
      p.token0 = v.getAddress(t0) === v.getAddress(T[p.a]) ? p.a : p.b;
      p.token1 = p.token0 === p.a ? p.b : p.a;
      // Price of token0 in token1 (human units)
      const raw = (Number(st[0]) / 2 ** 96) ** 2;
      p.price01 = raw * 10 ** (decimals[p.token0] - decimals[p.token1]);
      // In-range virtual reserve of token1 (human): y = L * sqrtP ; token0: x = L / sqrtP
      const sp = Number(st[0]) / 2 ** 96;
      p.virt1 = (Number(L) * sp) / 10 ** decimals[p.token1];
      p.virt0 = Number(L) / sp / 10 ** decimals[p.token0];
    } catch (e) { p.error = e.shortMessage || e.message; }
  }));

  const live = pools.filter((p) => !p.error && p.liquidity > 0n);
  // Rough USD marks from deepest base pools.
  const ethUsd = live.filter((p) => p.a === 'WETH' && p.b === 'USDC').sort((x, y) => Number(y.liquidity - x.liquidity))[0]?.price01;
  const usd = { USDC: 1, USDT: 1, WETH: ethUsd };
  const usdOf = (sym, amt) => (usd[sym] ? amt * usd[sym] : null);
  for (const p of live) {
    const mark = usd[p.token1];
    p.depthUsd = mark ? 2 * p.virt1 * mark : (usd[p.token0] ? 2 * p.virt0 * usd[p.token0] : null); // 2*virtual reserve ~ L*sqrtP*2 (active-range only)
  }

  // Dislocations: same unordered pair, two different pools, spread vs fee hurdle.
  const groups = {};
  for (const p of live) (groups[[p.token0, p.token1].join('/')] ||= []).push(p);
  const disloc = [];
  for (const [pair, ps] of Object.entries(groups)) for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
    const [x, y] = [ps[i], ps[j]];
    const spreadBps = (Math.abs(x.price01 - y.price01) / Math.min(x.price01, y.price01)) * 1e4;
    const hurdleBps = (x.fee + y.fee) / 100;
    disloc.push({ pair, poolA: `${x.venue}-${x.fee}`, poolB: `${y.venue}-${y.fee}`, spreadBps: +spreadBps.toFixed(3), hurdleBps, edgeBps: +(spreadBps - hurdleBps).toFixed(3), depthA: x.depthUsd && Math.round(x.depthUsd), depthB: y.depthUsd && Math.round(y.depthUsd) });
  }
  disloc.sort((a, b) => b.edgeBps - a.edgeBps);

  const morpho = {};
  for (const b of BASES) morpho[b] = v.formatUnits(await client.readContract({ address: T[b], abi: A.erc20, functionName: 'balanceOf', args: [MORPHO], blockNumber: block }), decimals[b]);
  const op = '0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a';
  const owner = await client.readContract({ address: EXECUTOR, abi: A.executor, functionName: 'owner' });
  const opEth = v.formatEther(await client.getBalance({ address: op, blockNumber: block }));
  const gasPrice = await client.getGasPrice();

  const out = { block, ethUsd, gasPriceGwei: v.formatUnits(gasPrice, 9), morphoFlashLiquidity: morpho, executorOwner: owner, operatorEth: opEth, decimals, poolsFound: pools.length, poolsLive: live.length, pools: live.map(({ virt0, virt1, ...p }) => p), deadOrFailed: pools.filter((p) => p.error || p.liquidity === 0n).map((p) => ({ pair: `${p.a}/${p.b}`, venue: p.venue, fee: p.fee, error: p.error })), dislocations: disloc };
  fs.writeFileSync(__dirname + '/out-01-discover.json', json(out));
  console.log(`block=${block} ethUsd=${ethUsd?.toFixed(2)} gas=${out.gasPriceGwei}gwei pools found=${pools.length} live=${live.length}`);
  console.log('morpho', morpho, 'owner', owner, 'opETH', opEth);
  console.log('Top dislocations (edge = spread - fee hurdle):');
  for (const d of disloc.slice(0, 25)) console.log(`  ${d.pair.padEnd(12)} ${d.poolA.padEnd(13)} vs ${d.poolB.padEnd(13)} spread=${d.spreadBps}bps hurdle=${d.hurdleBps} edge=${d.edgeBps} depthUSD=${d.depthA}/${d.depthB}`);
})().catch((e) => { console.error(e); process.exit(1); });
