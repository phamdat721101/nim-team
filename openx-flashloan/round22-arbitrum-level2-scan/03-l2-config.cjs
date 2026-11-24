// Step 3: build Level-2 capture config (pinned code hash + tick-bitmap words) for key V3 pools,
// then `l2-follow` journals the block-pinned evidence and `l2-inspect` emits depth facts.
const { v, client, RPC } = require('./lib.cjs');
const o = require('./out-01-discover.json');
const fs = require('fs');

const PICK = [
  ['WETH/USDT', 'pancake', 100], ['WETH/USDT', 'uni', 500], ['WETH/USDT', 'pancake', 500],
  ['WETH/USDC', 'uni', 100], ['WETH/USDC', 'pancake', 100], ['WETH/USDC', 'uni', 500], ['WETH/USDC', 'pancake', 500],
  ['USDC/USDT', 'uni', 100], ['USDC/USDT', 'pancake', 100],
  ['GHO/USDC', 'uni', 500], ['GHO/USDT', 'uni', 500],
  ['WETH/rETH', 'uni', 500], ['WETH/rETH', 'uni', 3000],
  ['tBTC/WETH', 'uni', 500], ['tBTC/WETH', 'uni', 3000],
  ['PYUSD/USDC', 'uni', 500], ['PYUSD/USDC', 'uni', 3000],
  ['WETH/ETHx', 'pancake', 100], ['cbETH/WETH', 'uni', 3000], ['ZRO/WETH', 'uni', 3000],
];
const RANGE_TICKS = 600; // ~±6% price

(async () => {
  const block = (await client.getBlockNumber()) - 3n;
  const pools = [];
  const index = [];
  for (const [pair, venue, fee] of PICK) {
    const p = o.pools.find((x) => [x.token0, x.token1].join('/') === pair && x.venue === venue && x.fee === fee);
    if (!p) { console.log('missing', pair, venue, fee); continue; }
    const code = await client.getCode({ address: p.address, blockNumber: block });
    const sp = p.tickSpacing;
    const lowerTick = Math.floor((p.tick - RANGE_TICKS) / sp) * sp;
    const upperTick = Math.ceil((p.tick + RANGE_TICKS) / sp) * sp;
    const w0 = Math.floor(Math.floor(lowerTick / sp) / 256), w1 = Math.floor(Math.floor(upperTick / sp) / 256);
    const words = []; for (let w = w0; w <= w1; w++) words.push(w);
    pools.push({ protocol: 'uniswap-v3', address: v.getAddress(p.address), expectedCodeHash: v.keccak256(code), adapterRevision: `${venue}-v3-r22`, bitmapWordPositions: words, lowerTick, upperTick });
    index.push({ pair, venue, fee, address: p.address.toLowerCase(), poolId: `arbitrum:42161:${p.address.toLowerCase()}` });
  }
  const capture = { rpcUrl: RPC, sourceId: 'r22-arbitrum', generation: 'g1', cursor: '0', blockNumber: block.toString(), pools, allowanceOwners: ['0xb1aac2079c52fd31e038ec348505a0f55859d60f'], routers: ['0xe592427a0aece92de3edee1f18e0157c05861564', '0x1b81d678ffb9c0263b24a97847620c99d213eb14'] };
  fs.mkdirSync(__dirname + '/l2', { recursive: true });
  fs.writeFileSync(__dirname + '/l2/follow.json', JSON.stringify({ schemaVersion: '1.0', journalPath: __dirname + '/l2/raw-0001.jsonl', outputPath: __dirname + '/l2/frames-0001.jsonl', source: { kind: 'arbitrum', capture } }, null, 2));
  fs.writeFileSync(__dirname + '/l2/pool-index.json', JSON.stringify(index, null, 2));
  console.log(`l2 config: ${pools.length} pools @ block ${block}`);
})().catch((e) => { console.error(e.shortMessage || e); process.exit(1); });
