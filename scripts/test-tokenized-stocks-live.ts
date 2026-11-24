import { createPublicClient, http } from 'viem';
import { base, robinhood } from 'viem/chains';
import { scanNamiBaseArbitrage, MONITORED_BASE_PAIRS } from './lib/nami-scanner.js';
import { evaluateRobinhoodV4EquityOpportunities } from './lib/robinhood-v4-arb-engine.js';

async function main() {
  console.log('=== US MARKET OPEN PREFLIGHT: TOKENIZED STOCKS SPREAD SCANNER ===');
  console.log('Timestamp:', new Date().toISOString());

  const baseClient = createPublicClient({
    chain: base,
    transport: http('https://mainnet.base.org')
  });

  const rhClient = createPublicClient({
    chain: robinhood,
    transport: http('https://rpc.testnet.status.network') // wait, let's check Robinhood transport
  });

  console.log('\n--- 1. Base Nami vs Aerodrome Tokenized Stock Spreads ---');
  try {
    const baseOpps = await scanNamiBaseArbitrage(baseClient);
    console.log(`Scanned ${baseOpps.length} directions across Base equities:`);
    for (const o of baseOpps) {
      console.log(`  ${o.symbol} ($${o.tradeSizeUsd} size): Spread ${o.spreadBps} bps | Direction: ${o.direction} | Nami: $${o.namiSpotPrice} vs Ref: $${o.referenceSpotPrice} | Net: $${o.netProfitUsd.toFixed(2)} | Executable: ${o.isExecutable}`);
    }
  } catch (err: any) {
    console.error('Base Nami scan error:', err.message);
  }
}

main().catch(console.error);
