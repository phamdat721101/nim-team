const { client, T, quote, v } = require('../round22-arbitrum-level2-scan/lib.cjs');

async function testZRO() {
  const block = await client.getBlockNumber();
  console.log('Testing ZRO at block', block.toString());

  for (const amt of ['0.0001', '0.0005', '0.001', '0.005', '0.01']) {
    const inAmt = v.parseUnits(amt, 18);
    // Uni -> Camelot
    const zro1 = await quote('uni', T.WETH, T.ZRO, 3000, inAmt, block);
    if (zro1) {
      const wethBack1 = await quote('camelot', T.ZRO, T.WETH, 0, zro1, block);
      if (wethBack1) {
        const diff1 = wethBack1 - inAmt;
        const bps1 = (Number(diff1) * 10000 / Number(inAmt)).toFixed(2);
        console.log('Uni->Cam', amt, 'WETH | Out:', v.formatUnits(wethBack1, 18), '| Net:', v.formatUnits(diff1, 18), 'WETH (' + bps1 + ' bps)');
      }
    }
    // Camelot -> Uni
    const zro2 = await quote('camelot', T.WETH, T.ZRO, 0, inAmt, block);
    if (zro2) {
      const wethBack2 = await quote('uni', T.ZRO, T.WETH, 3000, zro2, block);
      if (wethBack2) {
        const diff2 = wethBack2 - inAmt;
        const bps2 = (Number(diff2) * 10000 / Number(inAmt)).toFixed(2);
        console.log('Cam->Uni', amt, 'WETH | Out:', v.formatUnits(wethBack2, 18), '| Net:', v.formatUnits(diff2, 18), 'WETH (' + bps2 + ' bps)');
      }
    }
  }
}

testZRO().catch(console.error);
