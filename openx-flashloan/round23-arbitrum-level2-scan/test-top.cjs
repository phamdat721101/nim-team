const { client, T, quote, v } = require('../round22-arbitrum-level2-scan/lib.cjs');

async function testTop() {
  const block = await client.getBlockNumber();
  console.log('Testing top low-hurdle dislocations at block', block.toString());

  // 1. WETH/USDC (uni-100 vs pancake-100)
  for (const amt of ['0.0001', '0.0005', '0.001', '0.005', '0.01', '0.1']) {
    const inAmt = v.parseUnits(amt, 18);
    // Uni -> Pancake
    const u1 = await quote('uni', T.WETH, T.USDC, 100, inAmt, block);
    if (u1) {
      const b1 = await quote('pancake', T.USDC, T.WETH, 100, u1, block);
      if (b1) {
        const diff1 = b1 - inAmt;
        const bps1 = (Number(diff1) * 10000 / Number(inAmt)).toFixed(2);
        console.log('WETH/USDC (Uni->Pan)', amt, 'WETH | Net:', v.formatUnits(diff1, 18), 'WETH (' + bps1 + ' bps)');
      }
    }
    // Pancake -> Uni
    const u2 = await quote('pancake', T.WETH, T.USDC, 100, inAmt, block);
    if (u2) {
      const b2 = await quote('uni', T.USDC, T.WETH, 100, u2, block);
      if (b2) {
        const diff2 = b2 - inAmt;
        const bps2 = (Number(diff2) * 10000 / Number(inAmt)).toFixed(2);
        console.log('WETH/USDC (Pan->Uni)', amt, 'WETH | Net:', v.formatUnits(diff2, 18), 'WETH (' + bps2 + ' bps)');
      }
    }
  }

  // 2. USDC/USDT (uni-100 vs camelot-25 vs pancake-100)
  for (const amt of ['1', '10', '50', '100', '500']) {
    const inAmt = v.parseUnits(amt, 6);
    // Uni -> Camelot
    const usdt1 = await quote('uni', T.USDC, T.USDT, 100, inAmt, block);
    if (usdt1) {
      const back1 = await quote('camelot', T.USDT, T.USDC, 0, usdt1, block);
      if (back1) {
        const diff1 = back1 - inAmt;
        const bps1 = (Number(diff1) * 10000 / Number(inAmt)).toFixed(2);
        console.log('USDC/USDT (Uni->Cam)', amt, 'USDC | Net:', v.formatUnits(diff1, 6), 'USDC (' + bps1 + ' bps)');
      }
    }
    // Camelot -> Uni
    const usdt2 = await quote('camelot', T.USDC, T.USDT, 0, inAmt, block);
    if (usdt2) {
      const back2 = await quote('uni', T.USDT, T.USDC, 100, usdt2, block);
      if (back2) {
        const diff2 = back2 - inAmt;
        const bps2 = (Number(diff2) * 10000 / Number(inAmt)).toFixed(2);
        console.log('USDC/USDT (Cam->Uni)', amt, 'USDC | Net:', v.formatUnits(diff2, 6), 'USDC (' + bps2 + ' bps)');
      }
    }
  }
}

testTop().catch(console.error);
