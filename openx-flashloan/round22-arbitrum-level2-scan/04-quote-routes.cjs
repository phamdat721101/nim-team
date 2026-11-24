// Step 4: exact (tick-crossing) quotes for candidate split + multi-hop routes at dynamic
// borrow sizes > $100k. Enforces: >=95% of borrow swapped, every swap >=18% of funding.
// Liquid-math next-state prediction per hop: token1-in  sqrtP' = sqrtP + dy/L ;
// token0-in  1/sqrtP' = 1/sqrtP + dx/L  (single-range), compared to the exact quoter result.
const { v, client, T, quote, json } = require('./lib.cjs');
const o = require('./out-01-discover.json');
const fs = require('fs');

const ethUsd = o.ethUsd;
const USD = { WETH: ethUsd, USDC: 1, USDT: 1 };
const pool = (a, b, venue, fee) => o.pools.find((p) => ((p.token0 === a && p.token1 === b) || (p.token0 === b && p.token1 === a)) && p.venue === venue && (venue === 'camelot' || p.fee === fee));

// hop = { from, to, legs: [[venue, fee, share]] }  share=null => depth-weighted with 18% floor
const H = (from, to, ...legs) => ({ from, to, legs });
const ROUTES = [
  { id: 'R1', flash: 'WETH', hops: [H('WETH', 'USDC', ['uni', 500]), H('USDC', 'USDT', ['uni', 100]), H('USDT', 'WETH', ['uni', 500])] },
  { id: 'R2', flash: 'WETH', hops: [H('WETH', 'USDT', ['uni', 500]), H('USDT', 'USDC', ['uni', 100]), H('USDC', 'WETH', ['uni', 500])] },
  { id: 'R3', flash: 'USDC', hops: [H('USDC', 'USDT', ['uni', 100]), H('USDT', 'WETH', ['uni', 500]), H('WETH', 'USDC', ['uni', 500])] },
  { id: 'R4', flash: 'USDC', hops: [H('USDC', 'WETH', ['uni', 500]), H('WETH', 'USDT', ['uni', 500]), H('USDT', 'USDC', ['uni', 100, 0.8], ['pancake', 100, 0.2])] },
  { id: 'R5', flash: 'USDT', hops: [H('USDT', 'USDC', ['uni', 100, 0.8], ['pancake', 100, 0.2]), H('USDC', 'WETH', ['uni', 500]), H('WETH', 'USDT', ['uni', 500])] },
  { id: 'R6', flash: 'USDT', hops: [H('USDT', 'WETH', ['uni', 500]), H('WETH', 'USDC', ['uni', 500]), H('USDC', 'USDT', ['uni', 100])] },
  { id: 'R7', flash: 'USDC', hops: [H('USDC', 'USDT', ['uni', 100, 0.8], ['pancake', 100, 0.2]), H('USDT', 'USDC', ['camelot', 0])] },
  { id: 'R8', flash: 'WETH', hops: [H('WETH', 'USDT', ['camelot', 0, 0.2], ['uni', 500, 0.8]), H('USDT', 'WETH', ['pancake', 100, 0.2], ['uni', 500, 0.8])] },
  // Fresh-asset expansion (GHO, tBTC, rETH, ZRO, PYUSD, cbETH)
  { id: 'F1', flash: 'USDC', hops: [H('USDC', 'GHO', ['uni', 500]), H('GHO', 'USDT', ['uni', 500]), H('USDT', 'USDC', ['uni', 100])] },
  { id: 'F2', flash: 'USDT', hops: [H('USDT', 'GHO', ['uni', 500]), H('GHO', 'USDC', ['uni', 500]), H('USDC', 'USDT', ['uni', 100])] },
  { id: 'F3', flash: 'WETH', hops: [H('WETH', 'tBTC', ['uni', 500, 0.8], ['uni', 3000, 0.2]), H('tBTC', 'WETH', ['uni', 500])] },
  { id: 'F4', flash: 'WETH', hops: [H('WETH', 'rETH', ['uni', 500, 0.8], ['uni', 3000, 0.2]), H('rETH', 'WETH', ['uni', 500])] },
  { id: 'F5', flash: 'WETH', hops: [H('WETH', 'ZRO', ['uni', 3000]), H('ZRO', 'WETH', ['camelot', 0])] },
  { id: 'F6', flash: 'USDC', hops: [H('USDC', 'PYUSD', ['uni', 500, 0.8], ['uni', 3000, 0.2]), H('PYUSD', 'USDC', ['uni', 500])] },
  { id: 'F7', flash: 'WETH', hops: [H('WETH', 'cbETH', ['uni', 3000]), H('cbETH', 'WETH', ['uni', 3000])] },
];

// Dynamic (non-fixed) borrow sizes: per route, sizes derived from Morpho liquidity + block entropy, all > $100k.
function sizesFor(flash, block) {
  const cap = Math.min(Number(o.morphoFlashLiquidity[flash]) * USD[flash] * 0.9, 240000);
  const seed = Number(block % 997n) / 997;
  const out = [];
  for (const k of [0, 1, 2, 3]) out.push(100500 + (cap - 100500) * ((k + seed) / 4) ** 1.6);
  return out.map((usd) => ({ usd, atoms: v.parseUnits((usd / USD[flash]).toFixed(o.decimals[flash] === 6 ? 6 : 8), o.decimals[flash]) }));
}

function predictSqrtA