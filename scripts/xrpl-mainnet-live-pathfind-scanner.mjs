import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const xrpl = require('/Users/phamdat/payment/_skill-latest/payment-skill/node_modules/xrpl');

async function main() {
  console.log('========================================================================');
  console.log('   XRPL MAINNET REAL-TIME PATHFINDING & CIRCULAR ARBITRAGE SCANNER');
  console.log('========================================================================\n');

  const client = new xrpl.Client('wss://xrplcluster.com');
  await client.connect();
  console.log('Connected to XRPL Mainnet via wss://xrplcluster.com');

  // 1. Get Live Server Info
  const serverInfo = await client.request({ command: 'server_info' });
  const valLedger = serverInfo.result.info.validated_ledger;
  const baseFeeXrp = valLedger.base_fee_xrp;
  const baseFeeDrops = Math.round(baseFeeXrp * 1_000_000);
  const closeTimeUnix = valLedger.close_time ? (valLedger.close_time + 946684800) * 1000 : Date.now();
  console.log(`Validated Ledger Index: ${valLedger.seq}`);
  console.log(`Network Base Fee:       ${baseFeeXrp} XRP (${baseFeeDrops} drops)`);
  console.log(`Reserve Base:           ${valLedger.reserve_base_xrp} XRP`);
  console.log(`Ledger Close Time:      ${new Date(closeTimeUnix).toISOString()}\n`);

  // 2. Define Gateways & Currencies
  const BITSTAMP_USD = { currency: 'USD', issuer: 'rvYAfWj5gh67oV6fW32ZzP3Aw4Eubs59B' };
  const GATEHUB_EUR = { currency: 'EUR', issuer: 'rhub8DbRUmsAinQRcxfdgvddGZnip8bhn3' };
  const BITSTAMP_BTC = { currency: 'BTC', issuer: 'rvYAfWj5gh67oV6fW32ZzP3Aw4Eubs59B' };
  const SOLOGENIC = { currency: 'SOLO', issuer: 'rsoLo2S1kiGeCcn6hCUXVrCpGMWLrRrLZz' };
  const GATEHUB_USD = { currency: 'USD', issuer: 'rhub8DbRUmsAinQRcxfdgvddGZnip8bhn3' };
  const RLUSD_MAINNET = { currency: '524C555344000000000000000000000000000000', issuer: 'rMxCKbEDmqr76QuheSUMdEGf4B9xJ8m5De' }; // RLUSD hex

  // 3. Inspect Live Order Books
  console.log('--- 1. LIVE ORDER BOOK INSPECTION (Top Depth) ---');
  async function inspectBook(name, takerGets, takerPays) {
    try {
      const res = await client.request({
        command: 'book_offers',
        taker_gets: takerGets,
        taker_pays: takerPays,
        limit: 3
      });
      console.log(`[Book: ${name}] (${res.result.offers.length} offers)`);
      if (res.result.offers.length === 0) {
        console.log('  No active offers.');
        return null;
      }
      res.result.offers.forEach((o, i) => {
        const getsVal = typeof o.TakerGets === 'string' ? Number(o.TakerGets) / 1e6 : Number(o.TakerGets.value);
        const paysVal = typeof o.TakerPays === 'string' ? Number(o.TakerPays) / 1e6 : Number(o.TakerPays.value);
        const rate = paysVal / getsVal;
        console.log(`  Top #${i+1}: Gets ${getsVal.toFixed(4)} -> Pays ${paysVal.toFixed(4)} (Rate: ${rate.toFixed(6)})`);
      });
      const top = res.result.offers[0];
      const gets0 = typeof top.TakerGets === 'string' ? Number(top.TakerGets) / 1e6 : Number(top.TakerGets.value);
      const pays0 = typeof top.TakerPays === 'string' ? Number(top.TakerPays) / 1e6 : Number(top.TakerPays.value);
      return pays0 / gets0;
    } catch (e) {
      console.log(`  Failed reading book: ${e.message}`);
      return null;
    }
  }

  // Check XRP -> USD (Bitstamp) [Taker pays USD, gets XRP: Selling XRP for USD]
  const rateXrpToUsd = await inspectBook('XRP -> Bitstamp USD', { currency: 'XRP' }, BITSTAMP_USD);
  
  // Check USD -> XRP (Bitstamp) [Taker pays XRP, gets USD: Buying XRP with USD]
  const rateUsdToXrp = await inspectBook('Bitstamp USD -> XRP', BITSTAMP_USD, { currency: 'XRP' });

  // Check XRP -> EUR (GateHub)
  const rateXrpToEur = await inspectBook('XRP -> GateHub EUR', { currency: 'XRP' }, GATEHUB_EUR);

  // Check EUR -> XRP (GateHub)
  const rateEurToXrp = await inspectBook('GateHub EUR -> XRP', GATEHUB_EUR, { currency: 'XRP' });

  // Check Bitstamp USD -> GateHub EUR
  const rateUsdToEur = await inspectBook('Bitstamp USD -> GateHub EUR', BITSTAMP_USD, GATEHUB_EUR);

  // Check GateHub EUR -> Bitstamp USD
  const rateEurToUsd = await inspectBook('GateHub EUR -> Bitstamp USD', GATEHUB_EUR, BITSTAMP_USD);

  // Check XRP -> SOLO
  const rateXrpToSolo = await inspectBook('XRP -> SOLO', { currency: 'XRP' }, SOLOGENIC);

  // Check SOLO -> XRP
  const rateSoloToXrp = await inspectBook('SOLO -> XRP', SOLOGENIC, { currency: 'XRP' });

  console.log('\n--- 2. SYNTHETIC CROSS-RATE CALCULATION (Triangular Orderbook Arbs) ---');
  
  // Route A: XRP -> Bitstamp USD -> GateHub EUR -> XRP
  if (rateXrpToUsd && rateUsdToEur && rateEurToXrp) {
    // 1 XRP -> rateXrpToUsd USD -> rateXrpToUsd * rateUsdToEur EUR -> rateXrpToUsd * rateUsdToEur * rateEurToXrp XRP
    const outputXrp = rateXrpToUsd * rateUsdToEur * rateEurToXrp;
    const grossSpreadBps = ((outputXrp - 1) * 10000).toFixed(1);
    console.log(`Route A: XRP -> Bitstamp USD -> GateHub EUR -> XRP`);
    console.log(`  1 XRP -> ${rateXrpToUsd.toFixed(4)} USD -> ${(rateXrpToUsd * rateUsdToEur).toFixed(4)} EUR -> ${outputXrp.toFixed(6)} XRP`);
    console.log(`  Gross Result: ${outputXrp >= 1 ? 'PROFITABLE +' : 'LOSS '}${grossSpreadBps} bps (${(outputXrp - 1).toFixed(6)} XRP per 1 XRP)`);
  } else {
    console.log(`Route A: Incomplete depth on cross pairs.`);
  }

  // Route B: XRP -> GateHub EUR -> Bitstamp USD -> XRP
  if (rateXrpToEur && rateEurToUsd && rateUsdToXrp) {
    const outputXrpB = rateXrpToEur * rateEurToUsd * rateUsdToXrp;
    const grossSpreadBpsB = ((outputXrpB - 1) * 10000).toFixed(1);
    console.log(`Route B: XRP -> GateHub EUR -> Bitstamp USD -> XRP`);
    console.log(`  1 XRP -> ${rateXrpToEur.toFixed(4)} EUR -> ${(rateXrpToEur * rateEurToUsd).toFixed(4)} USD -> ${outputXrpB.toFixed(6)} XRP`);
    console.log(`  Gross Result: ${outputXrpB >= 1 ? 'PROFITABLE +' : 'LOSS '}${grossSpreadBpsB} bps (${(outputXrpB - 1).toFixed(6)} XRP per 1 XRP)`);
  } else {
    console.log(`Route B: Incomplete depth on cross pairs.`);
  }

  // Route C: XRP -> SOLO -> XRP (AMM / CLOB Dislocation)
  if (rateXrpToSolo && rateSoloToXrp) {
    const outputXrpC = rateXrpToSolo * rateSoloToXrp;
    const grossSpreadBpsC = ((outputXrpC - 1) * 10000).toFixed(1);
    console.log(`Route C: XRP -> SOLO -> XRP`);
    console.log(`  1 XRP -> ${rateXrpToSolo.toFixed(4)} SOLO -> ${outputXrpC.toFixed(6)} XRP`);
    console.log(`  Gross Result: ${outputXrpC >= 1 ? 'PROFITABLE +' : 'LOSS '}${grossSpreadBpsC} bps (${(outputXrpC - 1).toFixed(6)} XRP per 1 XRP)`);
  }

  // 4. Inspect Live XLS-30d AMM Pools
  console.log('\n--- 3. LIVE XLS-30d AMM POOL DISLOCATION CHECK ---');
  async function checkAmm(asset1, asset2, name) {
    try {
      const amm = await client.request({
        command: 'amm_info',
        asset: asset1,
        asset2: asset2
      });
      const info = amm.result.amm;
      const b1 = typeof info.amount === 'string' ? Number(info.amount) / 1e6 : Number(info.amount.value);
      const b2 = typeof info.amount2 === 'string' ? Number(info.amount2) / 1e6 : Number(info.amount2.value);
      const tradingFee = info.trading_fee / 1000; // in bps
      console.log(`[AMM Pool: ${name}]`);
      console.log(`  Reserves: ${b1.toFixed(2)} vs ${b2.toFixed(2)} | Trading Fee: ${tradingFee} bps (${(tradingFee/100).toFixed(2)}%)`);
      const ammPrice = b2 / b1;
      console.log(`  Spot AMM Price: ${ammPrice.toFixed(6)}`);
      return { b1, b2, tradingFee, ammPrice };
    } catch (e) {
      console.log(`[AMM Pool: ${name}] Not found or error: ${e.message}`);
      return null;
    }
  }

  const ammxrpUsd = await checkAmm({ currency: 'XRP' }, BITSTAMP_USD, 'XRP / Bitstamp USD');
  if (ammxrpUsd && rateXrpToUsd) {
    const dislocation = Math.abs(ammxrpUsd.ammPrice - rateXrpToUsd) / rateXrpToUsd * 10000;
    console.log(`  -> AMM vs CLOB Dislocation: ${dislocation.toFixed(1)} bps (Trading Fee Hurdle: ${ammxrpUsd.tradingFee} bps)`);
    if (dislocation > ammxrpUsd.tradingFee) {
      console.log(`  🚨 POSITIVE DISLOCATION DETECTED! Net Edge: +${(dislocation - ammxrpUsd.tradingFee).toFixed(1)} bps!`);
    } else {
      console.log(`  Fairly priced within AMM trading fee band (No crossing edge).`);
    }
  }

  const ammxrpSolo = await checkAmm({ currency: 'XRP' }, SOLOGENIC, 'XRP / SOLOGENIC');
  if (ammxrpSolo && rateXrpToSolo) {
    const dislocationSolo = Math.abs(ammxrpSolo.ammPrice - rateXrpToSolo) / rateXrpToSolo * 10000;
    console.log(`  -> AMM vs CLOB Dislocation: ${dislocationSolo.toFixed(1)} bps (Trading Fee Hurdle: ${ammxrpSolo.tradingFee} bps)`);
    if (dislocationSolo > ammxrpSolo.tradingFee) {
      console.log(`  🚨 POSITIVE DISLOCATION DETECTED! Net Edge: +${(dislocationSolo - ammxrpSolo.tradingFee).toFixed(1)} bps!`);
    } else {
      console.log(`  Fairly priced within AMM trading fee band.`);
    }
  }

  // 5. Test Live Protocol ripple_path_find on Mainnet
  console.log('\n--- 4. LIVE ripple_path_find ENGINE EVALUATION (Direct Protocol Search) ---');
  // Use a well-known active mainnet account for path query
  const testAccount = 'rLNaPoKeeBjZe2qs6x52yVPZpZ8td4dc6w'; // Active Bitstamp user / generic account
  const testAmounts = ['100000000', '500000000', '1000000000', '5000000000']; // 100, 500, 1000, 5000 XRP

  for (const amt of testAmounts) {
    const xrpQty = Number(amt) / 1e6;
    try {
      const pf = await client.request({
        command: 'ripple_path_find',
        source_account: testAccount,
        destination_account: testAccount,
        destination_amount: amt, // Demand return of xrpQty
        source_currencies: [{ currency: 'XRP' }]
      });

      console.log(`[PathFind for ${xrpQty} XRP return]`);
      if (pf.result.alternatives && pf.result.alternatives.length > 0) {
        console.log(`  Found ${pf.result.alternatives.length} candidate paths:`);
        pf.result.alternatives.forEach((alt, idx) => {
          const srcAmt = typeof alt.source_amount === 'string' ? Number(alt.source_amount) / 1e6 : Number(alt.source_amount.value);
          const netDiff = xrpQty - srcAmt;
          const bps = ((netDiff / srcAmt) * 10000).toFixed(1);
          console.log(`    Alt #${idx+1}: Requires ${srcAmt.toFixed(4)} XRP -> Yields ${xrpQty.toFixed(4)} XRP | Net: ${netDiff >= 0 ? '+' : ''}${netDiff.toFixed(6)} XRP (${bps} bps)`);
          if (alt.paths_computed) {
            console.log(`      Hops: ${alt.paths_computed.map(p => p.map(h => h.currency || 'XRP').join('->')).join(' | ')}`);
          }
        });
      } else {
        console.log(`  No circular path alternative returned for ${xrpQty} XRP at current block.`);
      }
    } catch (e) {
      console.log(`  Path find query note: ${e.message}`);
    }
  }

  await client.disconnect();
  console.log('\n========================================================================');
  console.log('   MAINNET SCAN COMPLETE');
  console.log('========================================================================');
}

main().catch(err => {
  console.error('Fatal scan error:', err);
  process.exit(1);
});
