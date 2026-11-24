const { client, T, quote, v } = require('../round22-arbitrum-level2-scan/lib.cjs');

async function testRETH() {
  const block = await client.getBlockNumber();
  console.log('Testing rETH at block', block.toString());

  for (const amt of ['0.00001', '0.00005', '0.0001', '0.0005', '0.001', '0.005', '0.01']) {
    const inAmt = v.parseUnits(amt, 18);
    // Uni-100 -> Uni-500
    const r1 = await quote('uni', T.WETH, T.rETH, 100, inAmt, block);
    if (r1) {
      const back1 = await quote('uni', T.rETH, T.WETH, 500, r1, block);
      if (back1) {
        const diff1 = back1 - inAmt;
        const bps1 = (Number(diff1) * 10000 / Number(inAmt)).toFixed(2);
        console.log('Uni100->Uni500', amt, 'WETH | Out:', v.formatUnits(back1, 18), '| Net:', v.formatUnits(diff1, 18), 'WETH (' + bps1 + ' bps)');
      }
    }
    // Uni-500 -> Uni-100
    const r2 = await quote('uni', T.WETH, T.rETH, 500, inAmt, block);
    if (r2) {
      const back2 = await quote('uni', T.rETH, T.WETH, 100, r2, block);
      if (back2) {
        const diff2 = back2 - inAmt;
        const bps2 = (Number(diff2) * 10000 / Number(inAmt)).toFixed(2);
        console.log('Uni500->Uni100', amt, 'WETH | Out:', v.formatUnits(back2, 18), '| Net:', v.formatUnits(diff2, 18), 'WETH (' + bps2 + ' bps)');
      }
    }
  }
}

testRETH().catch(console.error);
