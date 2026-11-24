/**
 * scan-comprehensive-sui.ts
 *
 * Exhaustive scan on Sui Mainnet:
 * - Dynamic borrow sizes (> $100k USD: 50k, 52.5k, 55k, 60k, 65k, 70k SUI)
 * - Multi-pool splitting and multi-hop triangular routes
 * - Pairs other than against USDC only (SUI/USDT, SUI/haSUI, SUI/vSUI, SUI/afSUI, USDT/AUSD, etc.)
 * - Swap sizes >= $1,000 USD (444.44 SUI) and 95% allocation (47,500 SUI)
 * - Number of swaps strictly < 10
 * - Profit target: > $10 USD
 */

import { AggregatorClient } from '@cetusprotocol/aggregator-sdk';

const SUI = '0x0000000000000000000000000000000000000000000000000000000000000002::sui::SUI';
const USDC = '0xdba34672e30cb065b1f93e3ab55318768fd6fef66c15942c9f7cb846e2f900e7::usdc::USDC';
const USDT = '0xc060006111016b8a020ad5b33834984a437aaa7d3c74c18e09a95d48aceab08c::coin::COIN';
const AUSD = '0x2053d08c1e2bd02791056171aab0fd12bd7cd7efad2ab8f6b9c8902f14df2ff2::ausd::AUSD';
const AFSUI = '0xf325ce1300e8dac124071d3152c5c5ee6174914f8bc2161e88329cf579246efc::afsui::AFSUI';
const HASUI = '0xbde4ba4c2e274a60ce15c1c0f9a942cd8b6817509d292722d42236082f98f7ab::hasui::HASUI';
const VSUI = '0x5449a8c160e9e86dd61aa0337d6bb30ff70a5750e535ca44475467484a20b0ee::vsui::VSUI';
const CETUS = '0x068993e0d42102ba9d0b714570153629235ca396873ef2ff0b61e38649725f73::cetus::CETUS';

const TOKENS: Record<string, string> = {
  SUI,
  USDC,
  USDT,
  AUSD,
  AFSUI,
  HASUI,
  VSUI,
  CETUS
};

async function main() {
  const cetusClient = new AggregatorClient({});
  const suiPriceUsd = 2.25;

  console.log('='.repeat(80));
  console.log('   ROUND 38: EXHAUSTIVE MULTI-POOL, MULTI-HOP & SPLIT SCAN ON SUI MAINNET     ');
  console.log('='.repeat(80));

  // 1. Direct 2-Hop Routes (SUI -> Token -> SUI)
  console.log('\n--- 1. DIRECT 2-HOP ARBITRAGE (SUI -> X -> SUI) AT $1,000+ SIZES ---');
  const targetTokens = ['USDT', 'AUSD', 'AFSUI', 'HASUI', 'VSUI', 'CETUS'];
  const testAmountsSui = [
    { label: '$1,000 USD', sui: 444.444444444 },
    { label: '$2,500 USD', sui: 1111.111111111 },
    { label: '$5,000 USD', sui: 2222.222222222 },
    { label: '$10,000 USD', sui: 4444.444444444 },
    { label: '47,500 SUI (95% of 50k Borrow)', sui: 47500 },
    { label: '52,250 SUI (95% of 55k Borrow)', sui: 52250 },
    { label: '57,000 SUI (95% of 60k Borrow)', sui: 57000 }
  ];

  for (const sym of targetTokens) {
    const tokenType = TOKENS[sym];
    console.log(`\nTesting Corridor: SUI <-> ${sym}`);
    for (const amt of testAmountsSui) {
      const mistIn = Math.floor(amt.sui * 1e9);
      try {
        const r1 = await cetusClient.findRouters({ from: SUI, target: tokenType, amount: mistIn, byAmountIn: true });
        if (!r1 || !r1.amountOut || r1.amountOut.toString() === '0') {
          console.log(`  ${amt.label.padEnd(35)}: Hop 1 found no liquidity`);
          continue;
        }
        const mid = Number(r1.amountOut.toString());
        const r2 = await cetusClient.findRouters({ from: tokenType, target: SUI, amount: mid, byAmountIn: true });
        if (!r2 || !r2.amountOut || r2.amountOut.toString() === '0') {
          console.log(`  ${amt.label.padEnd(35)}: Hop 2 found no liquidity`);
          continue;
        }
        const mistOut = Number(r2.amountOut.toString());
        const diffMist = mistOut - mistIn;
        const diffSui = diffMist / 1e9;
        const diffUsd = diffSui * suiPriceUsd;
        const bps = (diffMist / mistIn) * 10000;

        if (diffUsd > 10) {
          console.log(`🎉 PROFITABLE! ${amt.label.padEnd(35)}: Out: ${(mistOut/1e9).toFixed(4)} SUI | Gain: +$${diffUsd.toFixed(2)} USD (+${bps.toFixed(2)} bps)`);
        } else {
          console.log(`  ${amt.label.padEnd(35)}: Out: ${(mistOut/1e9).toFixed(4)} SUI | Diff: ${diffSui >= 0 ? '+' : ''}${diffSui.toFixed(4)} SUI ($${diffUsd.toFixed(2)} USD) | ${bps.toFixed(2)} bps | >$10: NO`);
        }
      } catch (err: any) {
        console.log(`  ${amt.label.padEnd(35)}: Error: ${err.message?.slice(0, 50)}`);
      }
    }
  }

  // 2. Triangular 3-Hop Routes (NOT against USDC only)
  console.log('\n--- 2. TRIANGULAR 3-HOP ROUTES (NON-USDC) AT $1,000+ SIZES ---');
  const triangularRoutes = [
    { name: 'SUI -> USDT -> AUSD -> SUI', hops: [USDT, AUSD, SUI] },
    { name: 'SUI -> AUSD -> USDT -> SUI', hops: [AUSD, USDT, SUI] },
    { name: 'SUI -> USDT -> AFSUI -> SUI', hops: [USDT, AFSUI, SUI] },
    { name: 'SUI -> AFSUI -> USDT -> SUI', hops: [AFSUI, USDT, SUI] },
    { name: 'SUI -> AUSD -> AFSUI -> SUI', hops: [AUSD, AFSUI, SUI] },
    { name: 'SUI -> AFSUI -> AUSD -> SUI', hops: [AFSUI, AUSD, SUI] },
    { name: 'SUI -> USDT -> USDC -> SUI', hops: [USDT, USDC, SUI] },
    { name: 'SUI -> USDC -> USDT -> SUI', hops: [USDC, USDT, SUI] }
  ];

  for (const tr of triangularRoutes) {
    console.log(`\nTesting Triangular Route: ${tr.name}`);
    for (const amt of [{ label: '$1,000 USD (444.44 SUI)', sui: 444.444444444 }, { label: '47,500 SUI (95% Borrow)', sui: 47500 }]) {
      const mistIn = Math.floor(amt.sui * 1e9);
      try {
        const r1 = await cetusClient.findRouters({ from: SUI, target: tr.hops[0], amount: mistIn, byAmountIn: true });
        if (!r1 || !r1.amountOut || r1.amountOut.toString() === '0') continue;
        const mid1 = Number(r1.amountOut.toString());

        const r2 = await cetusClient.findRouters({ from: tr.hops[0], target: tr.hops[1], amount: mid1, byAmountIn: true });
        if (!r2 || !r2.amountOut || r2.amountOut.toString() === '0') continue;
        const mid2 = Number(r2.amountOut.toString());

        const r3 = await cetusClient.findRouters({ from: tr.hops[1], target: tr.hops[2], amount: mid2, byAmountIn: true });
        if (!r3 || !r3.amountOut || r3.amountOut.toString() === '0') continue;
        const mistOut = Number(r3.amountOut.toString());

        const diffMist = mistOut - mistIn;
        const diffSui = diffMist / 1e9;
        const diffUsd = diffSui * suiPriceUsd;
        const bps = (diffMist / mistIn) * 10000;

        if (diffUsd > 10) {
          console.log(`🎉 PROFITABLE! ${amt.label.padEnd(30)}: Out: ${(mistOut/1e9).toFixed(4)} SUI | Gain: +$${diffUsd.toFixed(2)} USD (+${bps.toFixed(2)} bps)`);
        } else {
          console.log(`  ${amt.label.padEnd(30)}: Out: ${(mistOut/1e9).toFixed(4)} SUI | Diff: ${diffSui >= 0 ? '+' : ''}${diffSui.toFixed(4)} SUI ($${diffUsd.toFixed(2)} USD) | ${bps.toFixed(2)} bps | >$10: NO`);
        }
      } catch (err: any) {
        console.log(`  ${amt.label.padEnd(30)}: Error: ${err.message?.slice(0, 50)}`);
      }
    }
  }

  // 3. Multi-Pool Splitting (e.g. 47,500 SUI allocated across multiple fresh pools)
  console.log('\n--- 3. MULTI-POOL SPLITTING AUDIT (>95% ALLOCATION & >= $1,000 SWAPS & <10 SWAPS) ---');
  console.log('Testing 47,500 SUI split into 2 pools (23,750 SUI each, 4 swaps total):');
  // Corridor A: 23,750 SUI on afSUI
  // Corridor B: 23,750 SUI on USDT
  const halfMist = Math.floor(23750 * 1e9);
  try {
    const r_af1 = await cetusClient.findRouters({ from: SUI, target: AFSUI, amount: halfMist, byAmountIn: true });
    const mid_af = Number(r_af1?.amountOut?.toString() || '0');
    const r_af2 = await cetusClient.findRouters({ from: AFSUI, target: SUI, amount: mid_af, byAmountIn: true });
    const out_af = Number(r_af2?.amountOut?.toString() || '0');
    const diff_af = (out_af - halfMist) / 1e9;

    const r_usdt1 = await cetusClient.findRouters({ from: SUI, target: USDT, amount: halfMist, byAmountIn: true });
    const mid_usdt = Number(r_usdt1?.amountOut?.toString() || '0');
    const r_usdt2 = await cetusClient.findRouters({ from: USDT, target: SUI, amount: mid_usdt, byAmountIn: true });
    const out_usdt = Number(r_usdt2?.amountOut?.toString() || '0');
    const diff_usdt = (out_usdt - halfMist) / 1e9;

    const totalDiffSui = diff_af + diff_usdt;
    const totalDiffUsd = totalDiffSui * suiPriceUsd;
    console.log(`  Split 1 (afSUI 23.75k SUI): Diff: ${diff_af.toFixed(2)} SUI ($${(diff_af*suiPriceUsd).toFixed(2)} USD)`);
    console.log(`  Split 2 (USDT 23.75k SUI):  Diff: ${diff_usdt.toFixed(2)} SUI ($${(diff_usdt*suiPriceUsd).toFixed(2)} USD)`);
    console.log(`  Combined 2-Pool Split:      Total Diff: ${totalDiffSui.toFixed(2)} SUI ($${totalDiffUsd.toFixed(2)} USD)`);
  } catch (e: any) {
    console.log('  Multi-pool split error:', e.message);
  }
}

main().catch(console.error);
