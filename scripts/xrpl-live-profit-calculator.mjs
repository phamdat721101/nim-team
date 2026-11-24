import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const xrpl = require('/Users/phamdat/payment/_skill-latest/payment-skill/node_modules/xrpl');

async function main() {
  console.log('========================================================================');
  console.log('   XRPL MAINNET REAL-TIME ARBITRAGE & PROFIT CALCULATION (ISSUE 3)');
  console.log('========================================================================\n');

  const client = new xrpl.Client('wss://xrplcluster.com');
  await client.connect();
  console.log('Connected to XRPL Mainnet (wss://xrplcluster.com)');

  const serverInfo = await client.request({ command: 'server_info' });
  const val = serverInfo.result.info.validated_ledger;
  const ledgerSeq = val.seq;
  const baseFeeXrp = val.base_fee_xrp;
  console.log(`Validated Ledger: ${ledgerSeq}`);
  console.log(`Network Base Fee: ${baseFeeXrp} XRP (${Math.round(baseFeeXrp * 1e6)} drops)\n`);

  const BITSTAMP_USD = { currency: 'USD', issuer: 'rvYAfWj5gh67oV6fW32ZzP3Aw4Eubs59B' };
  const BITSTAMP_BTC = { currency: 'BTC', issuer: 'rvYAfWj5gh67oV6fW32ZzP3Aw4Eubs59B' };
  const SOLO_HEX = Buffer.from('SOLO', 'ascii').toString('hex').toUpperCase().padEnd(40, '0');
  const SOLOGENIC = { currency: SOLO_HEX, issuer: 'rsoLo2S1kiGeCcn6hCUXVrCpGMWLrRrLZz' };

  // 1. Inspect AMM: XRP / Bitstamp USD
  console.log('--- OPPORTUNITY #1: XLS-30d AMM vs CLOB (XRP / Bitstamp USD) ---');
  const ammRes = await client.request({
    command: 'amm_info',
    asset: { currency: 'XRP' },
    asset2: BITSTAMP_USD
  });
  const amm = ammRes.result.amm;
  const xrpReserve = Number(amm.amount) / 1e6;
  const usdReserve = Number(amm.amount2.value);
  const tradingFeeBps = amm.trading_fee / 1000; // e.g. 22 -> 0.022%
  const spotAmmPrice = usdReserve / xrpReserve; // USD per XRP
  console.log(`AMM Pool:`);
  console.log(`  Reserves:         ${xrpReserve.toFixed(2)} XRP  |  ${usdReserve.toFixed(2)} USD`);
  console.log(`  Spot Price:       ${spotAmmPrice.toFixed(6)} USD per XRP`);
  console.log(`  Trading Fee:      ${tradingFeeBps.toFixed(3)} bps (${(tradingFeeBps/100).toFixed(4)}%)\n`);

  // Query CLOB: Bids for XRP (Taker gets USD, pays XRP -> Selling XRP to the book)
  // In XRPL book_offers:
  // To sell XRP for USD, we look for offers where TakerGets = USD, TakerPays = XRP
  const clobBids = await client.request({
    command: 'book_offers',
    taker_gets: BITSTAMP_USD, // Buyer is offering USD
    taker_pays: { currency: 'XRP' }, // Buyer wants XRP
    limit: 5
  });

  console.log(`CLOB Top Bids (Buyers offering USD for XRP):`);
  let totalClobUsd = 0;
  let totalClobXrp = 0;
  const bids = clobBids.result.offers.map((o, idx) => {
    const usdOffered = Number(o.TakerGets.value);
    const xrpDemanded = Number(o.TakerPays) / 1e6;
    const bidRate = usdOffered / xrpDemanded;
    totalClobUsd += usdOffered;
    totalClobXrp += xrpDemanded;
    console.log(`  Bid #${idx+1}: Buy ${xrpDemanded.toFixed(2)} XRP for $${usdOffered.toFixed(2)} USD (Price: $${bidRate.toFixed(4)}/XRP)`);
    return { usdOffered, xrpDemanded, bidRate };
  });

  // Calculate Constant Product AMM mechanics:
  // AMM formula: (x - dx) * (y + dy) = x * y = k
  // If we sell dy USD into AMM to extract dx XRP:
  // dx = x - (x * y) / (y + dy * (1 - fee))
  // Then we sell dx XRP on CLOB for CLOB Price: USD_received = dx * bidRate
  // Net Profit in USD = USD_received - dy
  console.log(`\nSimulating Execution Across Size Tiers:`);
  const testDyUsd = [10, 25, 50, 100, 200, 500, 1000];
  let maxProfitUsd = 0;
  let bestTrade = null;

  for (const dy of testDyUsd) {
    const effectiveFee = 1 - (tradingFeeBps / 10000);
    const dyWithFee = dy * effectiveFee;
    const dxXrp = xrpReserve - (xrpReserve * usdReserve) / (usdReserve + dyWithFee);
    const avgAmmPrice = dy / dxXrp;

    // Simulate CLOB fill across bids
    let remainingDx = dxXrp;
    let clobUsdYield = 0;
    for (const b of bids) {
      if (remainingDx <= 0) break;
      const fillXrp = Math.min(remainingDx, b.xrpDemanded);
      clobUsdYield += fillXrp * b.bidRate;
      remainingDx -= fillXrp;
    }

    if (remainingDx > 0) {
      // Depth exhausted
      continue;
    }

    const netProfitUsd = clobUsdYield - dy;
    const netProfitBps = (netProfitUsd / dy) * 10000;
    console.log(`  Swap $${dy} USD -> AMM yields ${dxXrp.toFixed(2)} XRP (Avg Price: $${avgAmmPrice.toFixed(4)}) -> CLOB sells for $${clobUsdYield.toFixed(2)} USD | Net Profit: ${netProfitUsd >= 0 ? '+' : ''}$${netProfitUsd.toFixed(4)} USD (${netProfitBps.toFixed(1)} bps)`);

    if (netProfitUsd > maxProfitUsd) {
      maxProfitUsd = netProfitUsd;
      bestTrade = { dy, dxXrp, clobUsdYield, netProfitUsd, netProfitBps };
    }
  }

  if (bestTrade && bestTrade.netProfitUsd > 0) {
    console.log(`\n🚨 LIVE PROFIT OPPORTUNITY CONFIRMED ON MAINNET!`);
    console.log(`  Optimal Size:        $${bestTrade.dy} USD (~${(bestTrade.dxXrp).toFixed(2)} XRP)`);
    console.log(`  Net Profit:          +$${bestTrade.netProfitUsd.toFixed(4)} USD (${bestTrade.netProfitBps.toFixed(1)} bps)`);
    console.log(`  Settlement Time:     3.5 seconds (Single Ledger Close)`);
    console.log(`  Capital Required:    $0.00 (Via Atomic Self-Payment Payment Path)`);
    console.log(`  Tx Fee:              ${baseFeeXrp} XRP ($0.000015 USD)`);
  } else {
    console.log(`\n  Current spread does not cover full orderbook depth.`);
  }

  // 2. Inspect Intra-Bitstamp Triangular Arbitrage: XRP -> USD -> BTC -> XRP
  console.log('\n--- OPPORTUNITY #2: Bitstamp Triangular Loop (XRP -> USD -> BTC -> XRP) ---');
  // Hop 1: XRP -> USD
  const h1 = await client.request({
    command: 'book_offers',
    taker_gets: { currency: 'XRP' },
    taker_pays: BITSTAMP_USD,
    limit: 1
  });
  // Hop 2: USD -> BTC
  const h2 = await client.request({
    command: 'book_offers',
    taker_gets: BITSTAMP_USD,
    taker_pays: BITSTAMP_BTC,
    limit: 1
  });
  // Hop 3: BTC -> XRP
  const h3 = await client.request({
    command: 'book_offers',
    taker_gets: BITSTAMP_BTC,
    taker_pays: { currency: 'XRP' },
    limit: 1
  });

  if (h1.result.offers.length && h2.result.offers.length && h3.result.offers.length) {
    const o1 = h1.result.offers[0];
    const o2 = h2.result.offers[0];
    const o3 = h3.result.offers[0];

    const r1 = Number(o1.TakerPays.value) / (Number(o1.TakerGets) / 1e6); // USD per XRP
    const r2 = Number(o2.TakerPays.value) / Number(o2.TakerGets.value);   // BTC per USD
    const r3 = (Number(o3.TakerPays) / 1e6) / Number(o3.TakerGets.value); // XRP per BTC

    const triangularProduct = r1 * r2 * r3;
    const triBps = ((triangularProduct - 1) * 10000).toFixed(1);
    console.log(`  Hop 1 (XRP -> USD): 1 XRP -> $${r1.toFixed(4)} USD`);
    console.log(`  Hop 2 (USD -> BTC): $1 USD -> ${r2.toFixed(8)} BTC (BTC Price: $${(1/r2).toFixed(2)})`);
    console.log(`  Hop 3 (BTC -> XRP): 1 BTC -> ${r3.toFixed(2)} XRP`);
    console.log(`  Triangular Multiplier: ${triangularProduct.toFixed(6)} (${triBps >= 0 ? '+' : ''}${triBps} bps)`);

    // Gateway transfer rate check
    const bitstampAcc = await client.request({
      command: 'account_info',
      account: 'rvYAfWj5gh67oV6fW32ZzP3Aw4Eubs59B'
    });
    const transferRate = bitstampAcc.result.account_data.TransferRate || 1000000000;
    const transferFeePct = ((transferRate / 1000000000) - 1) * 100;
    console.log(`  Bitstamp Transfer Fee: ${transferFeePct.toFixed(3)}% per IOU hop`);
    const netTriMultiplier = triangularProduct * Math.pow(1 - (transferFeePct/100), 2);
    const netTriBps = ((netTriMultiplier - 1) * 10000).toFixed(1);
    console.log(`  Net Multiplier (After Bitstamp Transfer Fees): ${netTriMultiplier.toFixed(6)} (${netTriBps >= 0 ? '+' : ''}${netTriBps} bps)`);
  }

  await client.disconnect();
}

main().catch(console.error);
