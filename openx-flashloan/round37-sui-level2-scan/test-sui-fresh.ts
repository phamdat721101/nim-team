/**
 * test-sui-fresh.ts
 *
 * Scans fresh candidate tokens on Sui: CETUS, SEND, BLUE
 * for swap sizes >= $1,000 USD (444.44 SUI) and 95% allocation (47,500 SUI).
 */

import { AggregatorClient } from '@cetusprotocol/aggregator-sdk';

const SUI_TYPE = '0x0000000000000000000000000000000000000000000000000000000000000002::sui::SUI';

const CANDIDATES = [
  { name: 'CETUS', type: '0x068993e0d42102ba9d0b714570153629235ca396873ef2ff0b61e38649725f73::cetus::CETUS' },
  { name: 'SEND',  type: '0x44605952f447f5cf216ef35d25a6fe5471d2b1f80fb359a37c95e1c0709f8742::send::SEND' },
  { name: 'BLUE',  type: '0xe2ad307421cb834f31c4aa7b827e4604d5500e57fae1d94ebddb850d53664ec6::blue::BLUE' }
];

async function main() {
  const cetus = new AggregatorClient({});
  console.log('='.repeat(80));
  console.log('   ROUND 37 (SUI): SCANNING CETUS, SEND, BLUE (SIZES >= $1,000 USD)            ');
  console.log('='.repeat(80));

  const suiPriceUsd = 2.25;
  const testAmounts = [
    { label: '0.05 SUI (Micro)', mist: 50_000_000 },
    { label: '10 SUI', mist: 10_000_000_000 },
    { label: '444.44 SUI ($1,000 USD)', mist: 444_444_444_444 },
    { label: '1,000 SUI ($2,250 USD)', mist: 1_000_000_000_000 },
    { label: '47,500 SUI (95% Borrow Allocation)', mist: 47_500_000_000_000 }
  ];

  for (const c of CANDIDATES) {
    console.log(`\n--- Target: ${c.name} against SUI ---`);
    for (const a of testAmounts) {
      try {
        const r1 = await cetus.findRouters({ from: SUI_TYPE, target: c.type, amount: a.mist, byAmountIn: true });
        if (!r1 || !r1.amountOut) {
          console.log(`  ${a.label.padEnd(35)}: Hop 1 found no route`);
          continue;
        }
        const mid = Number(r1.amountOut.toString());
        const r2 = await cetus.findRouters({ from: c.type, target: SUI_TYPE, amount: mid, byAmountIn: true });
        if (!r2 || !r2.amountOut) {
          console.log(`  ${a.label.padEnd(35)}: Hop 2 found no route`);
          continue;
        }
        const outMist = Number(r2.amountOut.toString());
        const diffMist = outMist - a.mist;
        const diffSui = diffMist / 1e9;
        const diffUsd = diffSui * suiPriceUsd;

        if (diffMist > 0) {
          console.log(`🎉 PROFITABLE! ${a.label.padEnd(35)}: Net +${diffMist} MIST (+${diffSui.toFixed(6)} SUI ~ +$${diffUsd.toFixed(4)})`);
        } else {
          console.log(`  ${a.label.padEnd(35)}: In ${a.mist / 1e9} SUI -> Out ${(outMist / 1e9).toFixed(4)} SUI | Net ${diffSui.toFixed(4)} SUI ($${diffUsd.toFixed(2)})`);
        }
      } catch (err: any) {
        console.log(`  ${a.label.padEnd(35)}: Error ${err.message}`);
      }
    }
  }
}

main().catch(console.error);
