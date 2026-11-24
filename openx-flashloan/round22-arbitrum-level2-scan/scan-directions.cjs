const { client, T, EXECUTOR, MORPHO, A, quote, v } = require('./lib.cjs');
const { privateKeyToAccount } = require('/Users/phamdat/.flashloan-agent/flashloan-skill/node_modules/viem/accounts');
const fs = require('fs');

async function scanAllDirections() {
  const block = await client.getBlockNumber();
  console.log('Scanning all venue directions at block:', block.toString());

  const venues = [
    { name: 'uni-100', venue: 'uni', fee: 100, vEnum: 2 },
    { name: 'uni-500', venue: 'uni', fee: 500, vEnum: 2 },
    { name: 'pancake-100', venue: 'pancake', fee: 100, vEnum: 0 },
    { name: 'pancake-500', venue: 'pancake', fee: 500, vEnum: 0 },
    { name: 'camelot', venue: 'camelot', fee: 0, vEnum: 1 }
  ];

  const pairs = [
    { name: 'WETH/USDT', flash: T.WETH, target: T.USDT, amounts: ['0.0001', '0.0005', '0.001', '0.005', '0.01', '0.05', '0.1'] },
    { name: 'WETH/USDC', flash: T.WETH, target: T.USDC, amounts: ['0.0001', '0.0005', '0.001', '0.005', '0.01', '0.05', '0.1'] },
    { name: 'USDT/USDC', flash: T.USDT, target: T.USDC, amounts: ['1', '5', '10', '50', '100', '500'] },
    { name: 'WETH/cbETH', flash: T.WETH, target: T.cbETH, amounts: ['0.0001', '0.0005', '0.001', '0.01'] },
    { name: 'WETH/rETH', flash: T.WETH, target: T.rETH, amounts: ['0.0001', '0.0005', '0.001', '0.01'] },
    { name: 'WETH/ZRO', flash: T.WETH, target: T.ZRO, amounts: ['0.0001', '0.0005', '0.001', '0.01'] },
    { name: 'USDT/GHO', flash: T.USDT, target: T.GHO, amounts: ['1', '10', '50'] },
    { name: 'USDC/GHO', flash: T.USDC, target: T.GHO, amounts: ['1', '10', '50'] }
  ];

  const profitable = [];

  for (const pair of pairs) {
    for (const v1 of venues) {
      for (const v2 of venues) {
        if (v1.name === v2.name) continue;
        for (const amtStr of pair.amounts) {
          const dec = pair.name.startsWith('WETH') ? 18 : 6;
          const amtIn = v.parseUnits(amtStr, dec);
          try {
            const out1 = await quote(v1.venue, pair.flash, pair.target, v1.fee, amtIn, block);
            if (!out1 || out1 === 0n) continue;
            const out2 = await quote(v2.venue, pair.target, pair.flash, v2.fee, out1, block);
            if (!out2 || out2 === 0n) continue;

            const diff = out2 - amtIn;
            if (diff > 0n) {
              const bps = (Number(diff) * 10000 / Number(amtIn)).toFixed(2);
              console.log(`[PROFITABLE!] ${pair.name} (${amtStr}) ${v1.name} -> ${v2.name}: Net = +${v.formatUnits(diff, dec)} (+${bps} bps)`);
              profitable.push({ pair: pair.name, flash: pair.flash, target: pair.target, amtStr, amtIn, v1, v2, diff, bps });
            }
          } catch {}
        }
      }
    }
  }

  console.log(`Total profitable candidates found: ${profitable.length}`);
  fs.writeFileSync(__dirname + '/profitable-candidates.json', JSON.stringify(profitable, (_, x) => typeof x === 'bigint' ? x.toString() : x, 2));
}

scanAllDirections().catch(console.error);
