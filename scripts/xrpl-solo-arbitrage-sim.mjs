import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const xrpl = require('/Users/phamdat/payment/_skill-latest/payment-skill/node_modules/xrpl');

async function main() {
  console.log('========================================================================');
  console.log('   XRPL MAINNET LIVE ARBITRAGE SIMULATION: SOLO/XRP AMM vs CLOB');
  console.log('========================================================================\n');

  const client = new xrpl.Client('wss://xrplcluster.com');
  await client.connect();

  const SOLO_HEX = Buffer.from('SOLO', 'ascii').toString('hex').toUpperCase().padEnd(40, '0');
  const SOLOGENIC = { currency: SOLO_HEX, issuer: 'rsoLo2S1kiGeCcn6hCUXVrCpGMWLrRrLZz' };

  // 1. Fetch AMM
  const ammRes = await client.request({
    command: 'amm_info',
    asset: { currency: 'XRP' },
    asset2: SOLOGENIC
  });
  const amm = ammRes.result.amm;
  const xrpRes = Number(amm.amount) / 1e6;
  const soloRes = Number(amm.amount2.value);
  const feeBps = amm.trading_fee / 1000;
  console.log(`AMM Pool State:`);
  console.log(`  XRP Reserve:      ${xrpRes.toFixed(4)} XRP`);
  console.log(`  SOLO Reserve:     ${soloRes.toFixed(4)} SOLO`);
  console.log(`  AMM Spot Price:   ${(soloRes / xrpRes).toFixed(4)} SOLO/XRP`);
  console.log(`  Trading Fee:      ${feeBps} bps (${(feeBps/100).toFixed(4)}%)\n`);

  // 2. Fetch CLOB Asks (Selling XRP to buy SOLO)
  const asksRes = await client.request({
    command: 'book_offers',
    taker_gets: SOLOGENIC,
    taker_pays: { currency: 'XRP' },
    limit: 10
  });

  const asks = asksRes.result.offers.map(o => {
    const solo = Number(o.TakerGets.value);
    const xrp = Number(o.TakerPays) / 1e6;
    return { solo, xrp, rate: solo / xrp };
  });

  console.log(`CLOB Asks (Available to buy SOLO with XRP):`);
  let cumXrp = 0, cumSolo = 0;
  asks.forEach((a, i) => {
    cumXrp += a.xrp;
    cumSolo += a.solo;
    console.log(`  #${i+1}: Buy ${a.solo.toFixed(2)} SOLO with ${a.xrp.toFixed(2)} XRP (Rate: ${a.rate.toFixed(4)}) | Cum: ${cumXrp.toFixed(2)} XRP, ${cumSolo.toFixed(2)} SOLO`);
  });

  // 3. Simulate Circular Arbitrage:
  // Step A: Spend dx XRP on CLOB -> Receive dy SOLO
  // Step B: Sell dy SOLO into AMM -> Receive dx_out XRP
  // Net Profit = dx_out - dx
  console.log(`\nSimulating Circular Arbitrage across trade sizes:`);
  const testSizesXrp = [1, 2, 5, 10, 20, 50, 100, 200, 500];

  for (const dx of testSizesXrp) {
    // Fill from CLOB
    let remXrp = dx;
    let dySolo = 0;
    for (const a of asks) {
      if (remXrp <= 0) break;
      const fillXrp = Math.min(remXrp, a.xrp);
      dySolo += fillXrp * a.rate;
      remXrp -= fillXrp;
    }

    if (remXrp > 0) {
      console.log(`  Size ${dx} XRP: Insufficient CLOB depth (needed ${remXrp.toFixed(2)} more XRP)`);
      continue;
    }

    // Sell dySolo into AMM to get dx_out XRP
    // AMM constant product: (x - dx_out) * (y + dy_effective) = x * y
    // dx_out = x - (x * y) / (y + dy_effective)
    const effectiveFee = 1 - (feeBps / 10000);
    const dyEffective = dySolo * effectiveFee;
    const dxOut = xrpRes - (xrpRes * soloRes) / (soloRes + dyEffective);
    const netProfitXrp = dxOut - dx;
    const netBps = (netProfitXrp / dx) * 10000;
    const netUsd = netProfitXrp * 1.32; // ~$1.32 per XRP

    console.log(`  Size ${dx.toFixed(1)} XRP -> CLOB buys ${dySolo.toFixed(2)} SOLO -> AMM returns ${dxOut.toFixed(4)} XRP | Net: ${netProfitXrp >= 0 ? '+' : ''}${netProfitXrp.toFixed(6)} XRP ($${netUsd.toFixed(4)}) [${netBps.toFixed(1)} bps]`);
  }

  await client.disconnect();
}

main().catch(console.error);
