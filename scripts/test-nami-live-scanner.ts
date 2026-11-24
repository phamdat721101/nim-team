/**
 * Live test and verification runner for Nami Arbitrage Scanner on Base
 */

import { createPublicClient, http } from 'viem';
import { base } from 'viem/chains';
import { scanNamiBaseArbitrage, MONITORED_BASE_PAIRS } from './lib/nami-scanner.js';

async function main() {
  console.log('================================================================================');
  console.log('   NAMI CLAMM ARBITRAGE LIVE TEST & VERIFICATION RUNNER (BASE MAINNET)          ');
  console.log('   Algebra Integral v1.2 QuoterV2 vs Aerodrome Slipstream & Uniswap v3          ');
  console.log('================================================================================\n');

  const client = createPublicClient({
    chain: base,
    transport: http('https://base-rpc.publicnode.com')
  });

  console.log(`[INIT] Scanning ${MONITORED_BASE_PAIRS.length} pairs on Base...`);
  const t0 = performance.now();
  const opportunities = await scanNamiBaseArbitrage(client);
  const elapsed = Math.round(performance.now() - t0);

  console.log(`[DONE] Scanned all pairs in ${elapsed} ms. Total routes evaluated: ${opportunities.length}\n`);

  console.log('--------------------------------------------------------------------------------');
  console.log('  Symbol   | Direction           | Size ($) | Spot Gap | Net Profit | Executable?');
  console.log('--------------------------------------------------------------------------------');

  for (const o of opportunities) {
    const netStr = o.netProfitUsd >= 0 ? `+$${o.netProfitUsd.toFixed(2)}` : `-$${Math.abs(o.netProfitUsd).toFixed(2)}`;
    const gapStr = `${o.spreadBps > 0 ? '+' : ''}${o.spreadBps} bps`;
    const execStr = o.isExecutable ? '✅ YES' : '❌ NO';
    console.log(
      `  ${o.symbol.padEnd(8)} | ${o.direction.padEnd(19)} | $${o.tradeSizeUsd.toString().padStart(6)} | ${gapStr.padStart(8)} | ${netStr.padStart(10)} | ${execStr}`
    );
  }

  console.log('--------------------------------------------------------------------------------\n');

  const topExec = opportunities.find(o => o.isExecutable);
  if (topExec) {
    console.log(`🎯 ACTIONABLE INSTANT PROFIT FOUND:`);
    console.log(`   Pair: ${topExec.symbol} (${topExec.direction})`);
    console.log(`   Trade Size: $${topExec.tradeSizeUsd} USD`);
    console.log(`   Net Profit: +$${topExec.netProfitUsd.toFixed(2)} USD`);
  } else {
    console.log(`ℹ️ [REPORT] No route currently exceeds fee drag + slippage threshold.`);
    console.log(`   Best Route: ${opportunities[0]?.symbol} (${opportunities[0]?.direction}) at $${opportunities[0]?.tradeSizeUsd}: Net ${opportunities[0]?.netProfitUsd >= 0 ? '+' : ''}$${opportunities[0]?.netProfitUsd.toFixed(2)} USD.`);
    console.log(`   Reason: Nami genesis depth is tight (5 bps fee + 1.5-18 bps Aero fee + slippage).`);
    console.log(`   Armed & Ready: Background sentinel will strike immediately when volatility widens gap > fee drag.`);
  }
}

main().catch(err => {
  console.error('[FATAL]', err);
  process.exit(1);
});
