import { createPublicClient, http } from 'viem';
import { base, arbitrum } from 'viem/chains';
import { DexArbitrageScanner } from './lib/dex-arbitrage-scanner.js';

async function testScanner() {
  console.log('=== TESTING DEX ARBITRAGE SCANNER ON BASE & ARBITRUM ===\n');
  const baseClient = createPublicClient({ chain: base, transport: http('https://mainnet.base.org') });
  const arbClient = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });
  const scanner = new DexArbitrageScanner();

  console.log('1. Scanning Base pools (Uniswap v3 vs Aerodrome)...');
  const bOpps = await scanner.scanBase(baseClient);
  console.log(`Base Opportunities found: ${bOpps.length}`);
  for (const o of bOpps) {
    console.log(`- Base: ${o.pairName} | Spread: ${o.spreadBps.toFixed(1)} bps | Fee Friction: ${o.feeFrictionBps.toFixed(1)} bps | Net Margin: ${o.netBps.toFixed(1)} bps | Buy on: ${o.cheaperVenue} -> Sell on: ${o.expensiveVenue}`);
  }

  console.log('\n2. Scanning Arbitrum pools (Uniswap v3 vs Camelot vs PancakeSwap)...');
  const aOpps = await scanner.scanArbitrum(arbClient);
  console.log(`Arbitrum Opportunities found: ${aOpps.length}`);
  for (const o of aOpps) {
    console.log(`- Arb: ${o.pairName} | Spread: ${o.spreadBps.toFixed(1)} bps | Fee Friction: ${o.feeFrictionBps.toFixed(1)} bps | Net Margin: ${o.netBps.toFixed(1)} bps | Buy on: ${o.cheaperVenue} -> Sell on: ${o.expensiveVenue}`);
  }
}

testScanner().catch(console.error);
