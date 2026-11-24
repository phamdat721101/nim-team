const { client, T, EXECUTOR, MORPHO, A, quote, v } = require('../round22-arbitrum-level2-scan/lib.cjs');
const fs = require('fs');

async function main() {
  const block = await client.getBlockNumber();
  console.log('--- SCANNING FRESH ASSETS CROSS-VENUE & MULTI-HOP AT BLOCK', block.toString(), '---');

  // Fresh tokens: cbETH, rETH, GHO, tBTC, ZRO, PYUSD, ETHx, LUSD
  // Excluded: WETH/USDT (Round 22), USDC.e/ezETH/rsETH/USDe (Round 18), etc.
  const candidates = [
    { name: 'tBTC', addr: T.tBTC, fee: 500 },
    { name: 'rETH', addr: T.rETH, fee: 500 },
    { name: 'cbETH', addr: T.cbETH, fee: 3000 },
    { name: 'ZRO', addr: T.ZRO, fee: 3000 },
    { name: 'ETHx', addr: T.ETHx, fee: 100 }
  ];

  const venues = [
    { name: 'uni', fee: 500, vEnum: 2 },
    { name: 'uni-3000', fee: 3000, vEnum: 2 },
    { name: 'pancake', fee: 100, vEnum: 0 },
    { name: 'pancake-500', fee: 500, vEnum: 0 },
    { name: 'camelot', fee: 0, vEnum: 1 }
  ];

  for (const c of candidates) {
    console.log(`Checking candidate: ${c.name}...`);
    for (const v1 of venues) {
      for (const v2 of venues) {
        if (v1.name === v2.name) continue;
        for (const amt of ['0.00005', '0.0001', '0.0002', '0.0005', '0.001']) {
          const inAmt = v.parseUnits(amt, 18);
          try {
            const out1 = await quote(v1.name.startsWith('uni') ? 'uni' : (v1.name.startsWith('pancake') ? 'pancake' : 'camelot'), T.WETH, c.addr, v1.fee, inAmt, block);
            if (!out1 || out1 === 0n) continue;
            const out2 = await quote(v2.name.startsWith('uni') ? 'uni' : (v2.name.startsWith('pancake') ? 'pancake' : 'camelot'), c.addr, T.WETH, v2.fee, out1, block);
            if (!out2 || out2 === 0n) continue;
            const diff = out2 - inAmt;
            if (diff > 0n) {
              const bps = (Number(diff) * 10000 / Number(inAmt)).toFixed(2);
              console.log(`[PROFIT FOUND!] ${c.name} (${amt} WETH): ${v1.name} -> ${v2.name} | Net = +${v.formatUnits(diff, 18)} WETH (+${bps} bps)`);
            }
          } catch {}
        }
      }
    }
  }

  // Also check triangular multi-hop routes on fresh assets:
  // e.g. WETH -> tBTC -> rETH -> WETH
  // e.g. WETH -> rETH -> cbETH -> WETH
  // e.g. WETH -> tBTC -> USDC -> WETH
  console.log('\nChecking Multi-Hop on Fresh Assets...');
  for (const amt of ['0.0001', '0.0005', '0.001']) {
    const inAmt = v.parseUnits(amt, 18);
    // WETH -> tBTC (uni 500) -> USDC (uni 500) -> WETH (uni 500)
    try {
      const h1 = await quote('uni', T.WETH, T.tBTC, 500, inAmt, block);
      if (h1) {
        const h2 = await quote('uni', T.tBTC, T.USDC, 500, h1, block);
        if (h2) {
          const h3 = await quote('uni', T.USDC, T.WETH, 500, h2, block);
          if (h3) {
            const diff = h3 - inAmt;
            console.log(`[Triangular WETH->tBTC->USDC->WETH] ${amt} WETH: Net = ${v.formatUnits(diff, 18)} WETH`);
          }
        }
      }
    } catch {}

    // WETH -> rETH (uni 500) -> USDC (uni 500) -> WETH (uni 500)
    try {
      const h1 = await quote('uni', T.WETH, T.rETH, 500, inAmt, block);
      if (h1) {
        const h2 = await quote('uni', T.rETH, T.USDC, 500, h1, block);
        if (h2) {
          const h3 = await quote('uni', T.USDC, T.WETH, 500, h2, block);
          if (h3) {
            const diff = h3 - inAmt;
            console.log(`[Triangular WETH->rETH->USDC->WETH] ${amt} WETH: Net = ${v.formatUnits(diff, 18)} WETH`);
          }
        }
      }
    } catch {}
  }
}

main().catch(console.error);
