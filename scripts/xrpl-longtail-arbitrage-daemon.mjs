/**
 * scripts/xrpl-longtail-arbitrage-daemon.mjs
 *
 * Production Long-Tail XRPL Circular Arbitrage Daemon.
 * Monitors long-tail XLS-30d AMM pools vs CLOB orderbooks in real time.
 * Supports:
 *   - DRY RUN MODE (default): Scans live ledgers, simulates execution, logs exact profit opportunities without spending funds.
 *   - LIVE EXECUTION MODE: Activated if XRPL_WALLET_SEED is provided. Submits atomic circular Payment transactions.
 */

import '../defi-workspace/sim-preload.mjs'; // defi-workspace execution mode (SIMULATE by default) — must stay first
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const xrpl = require('/Users/phamdat/payment/_skill-latest/payment-skill/node_modules/xrpl');

const ENDPOINT = process.env.XRPL_WS_URL || 'wss://xrplcluster.com';
const WALLET_SEED = process.env.XRPL_WALLET_SEED || null;
const DRY_RUN = !WALLET_SEED;

// Long-Tail Target Pools
const SOLO_HEX = Buffer.from('SOLO', 'ascii').toString('hex').toUpperCase().padEnd(40, '0');
const TARGET_POOLS = [
  {
    name: 'SOLO / XRP',
    asset: { currency: 'XRP' },
    asset2: { currency: SOLO_HEX, issuer: 'rsoLo2S1kiGeCcn6hCUXVrCpGMWLrRrLZz' },
    minEdgeBps: 15,
    maxSizeXrp: 15
  }
];

async function main() {
  console.log('========================================================================');
  console.log('   XRPL LONG-TAIL REAL-TIME ARBITRAGE DAEMON');
  console.log(`   Mode: ${DRY_RUN ? '🔍 DRY RUN / PAPER TRADING (Safe)' : '🚀 LIVE ON-CHAIN EXECUTION'}`);
  console.log(`   Endpoint: ${ENDPOINT}`);
  console.log('========================================================================\n');

  const client = new xrpl.Client(ENDPOINT);
  await client.connect();

  let wallet = null;
  if (!DRY_RUN) {
    wallet = xrpl.Wallet.fromSeed(WALLET_SEED);
    console.log(`Live Wallet Loaded: ${wallet.address}`);
    const acc = await client.request({ command: 'account_info', account: wallet.address });
    const bal = Number(acc.result.account_data.Balance) / 1e6;
    console.log(`Wallet Balance: ${bal.toFixed(4)} XRP\n`);
  } else {
    console.log(`Running in DRY RUN mode. Set XRPL_WALLET_SEED to enable live transactions.\n`);
  }

  console.log('Subscribing to live validated ledger stream...');
  await client.request({ command: 'subscribe', streams: ['ledger'] });

  client.on('ledgerClosed', async (ledger) => {
    const seq = ledger.ledger_index;
    const time = new Date((ledger.ledger_time + 946684800) * 1000).toLocaleTimeString();
    process.stdout.write(`[Ledger #${seq} @ ${time}] Scanning pools... `);

    for (const pool of TARGET_POOLS) {
      try {
        // 1. Fetch AMM
        const ammRes = await client.request({
          command: 'amm_info',
          asset: pool.asset,
          asset2: pool.asset2
        });
        const amm = ammRes.result.amm;
        const xrpRes = Number(amm.amount) / 1e6;
        const tokenRes = Number(amm.amount2.value);
        const feeBps = amm.trading_fee / 1000;
        const ammSpot = tokenRes / xrpRes;

        // 2. Fetch CLOB Asks
        const asksRes = await client.request({
          command: 'book_offers',
          taker_gets: pool.asset2,
          taker_pays: pool.asset,
          limit: 5
        });

        if (!asksRes.result.offers || asksRes.result.offers.length === 0) {
          console.log(`No active CLOB asks.`);
          continue;
        }

        const asks = asksRes.result.offers.map(o => ({
          token: Number(o.TakerGets.value),
          xrp: Number(o.TakerPays) / 1e6,
          rate: Number(o.TakerGets.value) / (Number(o.TakerPays) / 1e6)
        }));

        // 3. Evaluate Arbitrage
        const testXrp = 5.0; // 5 XRP test trade
        let remXrp = testXrp;
        let dyToken = 0;
        for (const a of asks) {
          if (remXrp <= 0) break;
          const fill = Math.min(remXrp, a.xrp);
          dyToken += fill * a.rate;
          remXrp -= fill;
        }

        if (remXrp > 0) continue; // Depth too thin

        const effectiveFee = 1 - (feeBps / 10000);
        const dyEffective = dyToken * effectiveFee;
        const dxOut = xrpRes - (xrpRes * tokenRes) / (tokenRes + dyEffective);
        const netProfitXrp = dxOut - testXrp;
        const netBps = (netProfitXrp / testXrp) * 10000;

        if (netBps >= pool.minEdgeBps) {
          console.log(`\n  🚨 ARBITRAGE OPPORTUNITY FOUND [${pool.name}]!`);
          console.log(`     Edge: +${netBps.toFixed(1)} bps | Size: ${testXrp} XRP | Net Profit: +${netProfitXrp.toFixed(6)} XRP ($${(netProfitXrp * 1.32).toFixed(4)})`);

          if (!DRY_RUN && wallet) {
            console.log(`     Submitting atomic circular Payment...`);
            // Construct circular Payment
            const minReturnDrops = Math.floor(dxOut * 1e6).toString();
            const sendMaxDrops = Math.floor(testXrp * 1e6).toString();

            const tx = await client.submitAndWait({
              TransactionType: 'Payment',
              Account: wallet.address,
              Destination: wallet.address,
              Amount: minReturnDrops,
              SendMax: sendMaxDrops,
              Paths: [
                [{ currency: pool.asset2.currency, issuer: pool.asset2.issuer, type: 48 }]
              ],
              Fee: '12'
            }, { wallet });

            const res = tx.result.meta.TransactionResult;
            console.log(`     Execution Result: ${res}`);
          }
        } else {
          process.stdout.write(`No edge (${netBps.toFixed(1)} bps).\n`);
        }
      } catch (err) {
        process.stdout.write(`Error: ${err.message}\n`);
      }
    }
  });

  // Keep process alive
  console.log('Daemon running. Press Ctrl+C to stop.\n');
}

main().catch(console.error);
