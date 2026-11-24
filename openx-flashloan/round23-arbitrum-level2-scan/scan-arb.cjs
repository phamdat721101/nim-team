const { client, T, quote, v } = require('../round22-arbitrum-level2-scan/lib.cjs');
const fs = require('fs');

async function scanArb() {
  const block = await client.getBlockNumber();
  console.log('Scanning all token dislocations at block', block.toString());

  const tokens = Object.keys(T);
  const venues = [
    { name: 'uni-100', v: 'uni', fee: 100, vEnum: 2 },
    { name: 'uni-500', v: 'uni', fee: 500, vEnum: 2 },
    { name: 'uni-3000', v: 'uni', fee: 3000, vEnum: 2 },
    { name: 'pancake-100', v: 'pancake', fee: 100, vEnum: 0 },
    { name: 'pancake-500', v: 'pancake', fee: 500, vEnum: 0 },
    { name: 'camelot', v: 'camelot', fee: 0, vEnum: 1 }
  ];

  // We want to test pair (Base, Target) where Base is WETH or USDT or USDC
  const bases = ['WETH', 'USDT', 'USDC'];
  const profitable = [];

  for (const b of bases) {
    const bAddr = T[b];
    const bDec = b === 'WETH' ? 18 : 6;
    const testAmt = v.parseUnits(b === 'WETH' ? '0.0001' : '0.25', bDec);

    for (const t of tokens) {
      if (t === b) continue;
      const tAddr = T[t];
      const tDec = ['USDC', 'USDT', 'PYUSD'].includes(t) ? 6 : 18;

      for (const v1 of venues) {
        for (const v2 of venues) {
          if (v1.name === v2.name) continue;
          try {
            const out1 = await quote(v1.v, bAddr, tAddr, v1.fee, testAmt, block);
            if (!out1 || out1 === 0n) continue;
            const out2 = await quote(v2.v, tAddr, bAddr, v2.fee, out1, block);
            if (!out2 || out2 === 0n) continue;

            if (out2 > testAmt) {
              const diff = out2 - testAmt;
              const bps = (Number(diff) * 10000 / Number(testAmt)).toFixed(2);
              console.log(`[FOUND PROFIT!] ${b}->${t}->${b} (${v1.name} -> ${v2.name}) | In: ${v.formatUnits(testAmt, bDec)} | Out: ${v.formatUnits(out2, bDec)} | Net: +${v.formatUnits(diff, bDec)} (+${bps} bps)`);
              profitable.push({ base: b, target: t, v1, v2, testAmt, diff, bps });
            }
          } catch {}
        }
      }
    }
  }

  console.log('Total profitable paths found:', profitable.length);
  fs.writeFileSync(__dirname + '/profitable-live.json', JSON.stringify(profitable, (_, x) => typeof x === 'bigint' ? x.toString() : x, 2));
}

scanArb().catch(console.error);
