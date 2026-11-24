const { client, T, quote, v } = require('../round22-arbitrum-level2-scan/lib.cjs');

async function testFreshRoutes() {
  const block = await client.getBlockNumber();
  console.log('Testing fresh multi-split & multi-hop at block', block.toString());

  // Route 1: PYUSD convex split
  console.log('\n--- Route 1: USDC -> PYUSD (split Uni-500 & Uni-3000) -> USDC ---');
  for (const amt of ['100', '1000', '5000', '10000', '50000']) {
    const inAmt = v.parseUnits(amt, 6);
    const halfIn = inAmt / 2n;
    const legA = await quote('uni', T.USDC, T.PYUSD, 500, halfIn, block);
    const legB = await quote('uni', T.USDC, T.PYUSD, 3000, halfIn, block);
    if (legA && legB) {
      const backA = await quote('uni', T.PYUSD, T.USDC, 500, legA, block);
      const backB = await quote('uni', T.PYUSD, T.USDC, 3000, legB, block);
      if (backA && backB) {
        const totalBack = backA + backB;
        const diff = totalBack - inAmt;
        const bps = (Number(diff) * 10000 / Number(inAmt)).toFixed(2);
        console.log(`USDC In: ${amt.padStart(6)} -> Back: ${v.formatUnits(totalBack, 6)} | Net: ${v.formatUnits(diff, 6)} (${bps} bps)`);
      }
    }
  }

  // Route 2: tBTC convex split
  console.log('\n--- Route 2: WETH -> tBTC (split Uni-500 & Uni-3000) -> WETH ---');
  for (const amt of ['0.01', '0.1', '0.5', '1.0', '5.0', '10.0']) {
    const inAmt = v.parseUnits(amt, 18);
    const halfIn = inAmt / 2n;
    const legA = await quote('uni', T.WETH, T.tBTC, 500, halfIn, block);
    const legB = await quote('uni', T.WETH, T.tBTC, 3000, halfIn, block);
    if (legA && legB) {
      const backA = await quote('uni', T.tBTC, T.WETH, 500, legA, block);
      const backB = await quote('uni', T.tBTC, T.WETH, 3000, legB, block);
      if (backA && backB) {
        const totalBack = backA + backB;
        const diff = totalBack - inAmt;
        const bps = (Number(diff) * 10000 / Number(inAmt)).toFixed(2);
        console.log(`WETH In: ${amt.padStart(5)} -> Back: ${v.formatUnits(totalBack, 18)} | Net: ${v.formatUnits(diff, 18)} (${bps} bps)`);
      }
    }
  }

  // Route 3: Multi-Hop WETH -> rETH (500) -> cbETH (3000) -> WETH
  console.log('\n--- Route 3: Multi-Hop WETH -> rETH -> cbETH -> WETH ---');
  for (const amt of ['0.001', '0.01', '0.1', '1.0']) {
    const inAmt = v.parseUnits(amt, 18);
    try {
      const h1 = await quote('uni', T.WETH, T.rETH, 500, inAmt, block);
      if (h1) {
        const h2 = await quote('uni', T.rETH, T.cbETH, 3000, h1, block);
        if (h2) {
          const h3 = await quote('uni', T.cbETH, T.WETH, 3000, h2, block);
          if (h3) {
            const diff = h3 - inAmt;
            const bps = (Number(diff) * 10000 / Number(inAmt)).toFixed(2);
            console.log(`WETH In: ${amt.padStart(5)} -> Back: ${v.formatUnits(h3, 18)} | Net: ${v.formatUnits(diff, 18)} (${bps} bps)`);
          }
        }
      }
    } catch {}
  }
}

testFreshRoutes().catch(console.error);
