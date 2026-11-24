import { AggregatorClient } from '@cetusprotocol/aggregator-sdk';

const SUI_TYPE = '0x0000000000000000000000000000000000000000000000000000000000000002::sui::SUI';
const USDC_TYPE = '0xdba34672e30cb065b1f93e3ab55318768fd6fef66c15942c9f7cb846e2f900e7::usdc::USDC';

// Fresh tokens strictly excluding:
// Round 31 (BUCK, NAVX), Round 30 (DEEP, CERT), Round 27 (US, flSUI), Round 29 (LINK, AAVE), Round 26 (FLX, TETH), Round 25 (MUSD, sSUI), Round 24 (WBTC, wUSDC, wUSDT), Round 21 (ETH, STSUI, SOL), Round 20 (JACKSON, TURBOS), Round 19 (BLUB, LOFI), Round 18 (FUD)
const CETUS_TYPE = '0x068993e0d42102ba9d0b714570153629235ca396873ef2ff0b61e38649725f73::cetus::CETUS';
const NS_TYPE = '0x5145494a5f5100e645e4b0aa950fa6b68f614e8c59e17bc5ded3495123a79178::ns::NS';
const SUDENG_TYPE = '0x8993129d72e733985f7f1a00396cbd055bad6f817fee36576ce483c8bbb8b87b::sudeng::SUDENG';
const SEND_TYPE = '0x44605952f447f5cf216ef35d25a6fe5471d2b1f80fb359a37c95e1c0709f8742::send::SEND';
const AUSD_TYPE = '0x2053d9e621994a0d7258444a8b7928757424b9f12354160a4f74f76050a01844::ausd::AUSD';
const BLUE_TYPE = '0xe2ad307421cb834f31c4aa7b827e4604d5500e57fae1d94ebddb850d53664ec6::blue::BLUE';

const freshCandidates = [
  { name: 'CETUS', type: CETUS_TYPE },
  { name: 'NS', type: NS_TYPE },
  { name: 'SUDENG', type: SUDENG_TYPE },
  { name: 'SEND', type: SEND_TYPE },
  { name: 'AUSD', type: AUSD_TYPE },
  { name: 'BLUE', type: BLUE_TYPE }
];

async function runDeepScan() {
  const cetus = new AggregatorClient({});
  console.log('='.repeat(80));
  console.log('   DEEP SCAN: MULTI-ASSET, MULTI-HOP, $1,000 SWAP & 95% ALLOCATION AUDIT   ');
  console.log('='.repeat(80));

  const testAmounts = [
    { label: '0.05 SUI (Micro)', mist: 50_000_000 },
    { label: '10 SUI', mist: 10_000_000_000 },
    { label: '100 SUI', mist: 100_000_000_000 },
    { label: '444.44 SUI ($1,000 USD)', mist: 444_444_444_444 },
    { label: '1,000 SUI ($2,250 USD)', mist: 1_000_000_000_000 },
    { label: '47,500 SUI (95% Borrow Allocation)', mist: 47_500_000_000_000 }
  ];

  console.log('\n--- PART 1: 2-HOP ARBITRAGE (SUI -> X -> SUI) ACROSS CANDIDATES ---');
  for (const c of freshCandidates) {
    console.log(`\n[Asset: ${c.name}]`);
    for (const a of testAmounts) {
      try {
        const r1 = await cetus.findRouters({ from: SUI_TYPE, target: c.type, amount: a.mist, byAmountIn: true });
        if (!r1 || !r1.amountOut) {
          console.log(`  ${a.label.padEnd(35)}: No route for hop 1`);
          continue;
        }
        const mid = Number(r1.amountOut.toString());
        const r2 = await cetus.findRouters({ from: c.type, target: SUI_TYPE, amount: mid, byAmountIn: true });
        if (!r2 || !r2.amountOut) {
          console.log(`  ${a.label.padEnd(35)}: No route for hop 2`);
          continue;
        }
        const out = Number(r2.amountOut.toString());
        const diffMist = out - a.mist;
        const diffSui = diffMist / 1e9;
        const diffUsd = diffSui * 2.25;
        const bps = (diffMist / a.mist) * 10000;
        console.log(`  ${a.label.padEnd(35)}: Out ${diffSui >= 0 ? '+' : ''}${diffSui.toFixed(4)} SUI (${diffUsd >= 0 ? '+' : ''}$${diffUsd.toFixed(4)} USD) | Net: ${bps >= 0 ? '+' : ''}${bps.toFixed(2)} bps | >$10 Profit: ${diffUsd > 10 ? 'YES! 🎉' : 'NO'}`);
      } catch (err: any) {
        console.log(`  ${a.label.padEnd(35)}: Error ${err.message?.slice(0, 50)}`);
      }
    }
  }

  console.log('\n--- PART 2: 3-HOP TRIANGULAR ARBITRAGE (SUI -> X -> USDC -> SUI) ---');
  const triangularSizes = [
    { label: '10 SUI', mist: 10_000_000_000 },
    { label: '444.44 SUI ($1,000 USD)', mist: 444_444_444_444 }
  ];

  for (const c of freshCandidates) {
    for (const ts of triangularSizes) {
      try {
        // Path A: SUI -> X -> USDC -> SUI
        const h1 = await cetus.findRouters({ from: SUI_TYPE, target: c.type, amount: ts.mist, byAmountIn: true });
        if (h1 && h1.amountOut) {
          const mid1 = Number(h1.amountOut.toString());
          const h2 = await cetus.findRouters({ from: c.type, target: USDC_TYPE, amount: mid1, byAmountIn: true });
          if (h2 && h2.amountOut) {
            const mid2 = Number(h2.amountOut.toString());
            const h3 = await cetus.findRouters({ from: USDC_TYPE, target: SUI_TYPE, amount: mid2, byAmountIn: true });
            if (h3 && h3.amountOut) {
              const out = Number(h3.amountOut.toString());
              const diffMist = out - ts.mist;
              const diffSui = diffMist / 1e9;
              const diffUsd = diffSui * 2.25;
              console.log(`  [Triangular SUI->${c.name}->USDC->SUI (${ts.label})]: Out ${diffSui >= 0 ? '+' : ''}${diffSui.toFixed(4)} SUI ($${diffUsd.toFixed(4)} USD) | >$10: ${diffUsd > 10 ? 'YES' : 'NO'}`);
            }
          }
        }

        // Path B: SUI -> USDC -> X -> SUI
        const h1_b = await cetus.findRouters({ from: SUI_TYPE, target: USDC_TYPE, amount: ts.mist, byAmountIn: true });
        if (h1_b && h1_b.amountOut) {
          const mid1_b = Number(h1_b.amountOut.toString());
          const h2_b = await cetus.findRouters({ from: USDC_TYPE, target: c.type, amount: mid1_b, byAmountIn: true });
          if (h2_b && h2_b.amountOut) {
            const mid2_b = Number(h2_b.amountOut.toString());
            const h3_b = await cetus.findRouters({ from: c.type, target: SUI_TYPE, amount: mid2_b, byAmountIn: true });
            if (h3_b && h3_b.amountOut) {
              const out_b = Number(h3_b.amountOut.toString());
              const diffMist_b = out_b - ts.mist;
              const diffSui_b = diffMist_b / 1e9;
              const diffUsd_b = diffSui_b * 2.25;
              console.log(`  [Triangular SUI->USDC->${c.name}->SUI (${ts.label})]: Out ${diffSui_b >= 0 ? '+' : ''}${diffSui_b.toFixed(4)} SUI ($${diffUsd_b.toFixed(4)} USD) | >$10: ${diffUsd_b > 10 ? 'YES' : 'NO'}`);
            }
          }
        }
      } catch (err: any) {
        // ignore
      }
    }
  }
}

runDeepScan().catch(console.error);
