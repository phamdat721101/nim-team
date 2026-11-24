const { client, T, quote, v } = require('../round22-arbitrum-level2-scan/lib.cjs');

async function testGHO() {
  const block = await client.getBlockNumber();
  console.log('Testing GHO Triangular at block', block.toString());

  // Test Route 1: USDC -> GHO (uni 500) -> USDT (uni 500) -> USDC (uni 100)
  console.log('\n--- Route 1: USDC -> GHO (uni 500) -> USDT (uni 500) -> USDC (uni 100) ---');
  for (const amt of ['100', '1000', '5000', '10000', '20000', '50000', '100000']) {
    const inAmt = v.parseUnits(amt, 6);
    const gho = await quote('uni', T.USDC, T.GHO, 500, inAmt, block);
    if (!gho) { console.log(amt, 'hop 1 failed'); continue; }
    const usdt = await quote('uni', T.GHO, T.USDT, 500, gho, block);
    if (!usdt) { console.log(amt, 'hop 2 failed'); continue; }
    const usdcBack = await quote('uni', T.USDT, T.USDC, 100, usdt, block);
    if (!usdcBack) { console.log(amt, 'hop 3 failed'); continue; }
    const diff = usdcBack - inAmt;
    const bps = (Number(diff) * 10000 / Number(inAmt)).toFixed(2);
    console.log(`USDC In: ${amt.padStart(6)} -> Back: ${v.formatUnits(usdcBack, 6)} | Net: ${diff > 0n ? '+' : ''}${v.formatUnits(diff, 6)} USDC (${bps} bps)`);
  }

  // Test Route 2: USDT -> GHO (uni 500) -> USDC (uni 500) -> USDT (uni 100)
  console.log('\n--- Route 2: USDT -> GHO (uni 500) -> USDC (uni 500) -> USDT (uni 100) ---');
  for (const amt of ['100', '1000', '5000', '10000', '20000', '50000', '100000']) {
    const inAmt = v.parseUnits(amt, 6);
    const gho = await quote('uni', T.USDT, T.GHO, 500, inAmt, block);
    if (!gho) { console.log(amt, 'hop 1 failed'); continue; }
    const usdc = await quote('uni', T.GHO, T.USDC, 500, gho, block);
    if (!usdc) { console.log(amt, 'hop 2 failed'); continue; }
    const usdtBack = await quote('uni', T.USDC, T.USDT, 100, usdc, block);
    if (!usdtBack) { console.log(amt, 'hop 3 failed'); continue; }
    const diff = usdtBack - inAmt;
    const bps = (Number(diff) * 10000 / Number(inAmt)).toFixed(2);
    console.log(`USDT In: ${amt.padStart(6)} -> Back: ${v.formatUnits(usdtBack, 6)} | Net: ${diff > 0n ? '+' : ''}${v.formatUnits(diff, 6)} USDT (${bps} bps)`);
  }
}

testGHO().catch(console.error);
