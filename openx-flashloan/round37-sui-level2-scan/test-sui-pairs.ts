/**
 * test-sui-pairs.ts
 *
 * Scans fresh candidate tokens on Sui Mainnet:
 * - haSUI (Haedal Staked SUI)
 * - afSUI (Aftermath Staked SUI)
 * - vSUI (Volo Staked SUI)
 * - AUSD (Agora USD)
 * - CETUS (Cetus Protocol Token)
 * Tests direct round-trips and triangular multi-hop routes
 * for swap sizes >= $1,000 USD (444.44 SUI) and 95% allocation (47,500 SUI).
 */

import { AggregatorClient } from '@cetusprotocol/aggregator-sdk';

const SUI_TYPE = '0x0000000000000000000000000000000000000000000000000000000000000002::sui::SUI';

const CANDIDATES = {
  haSUI: '0xbde4ba4c2e274a60ce15c1c0f9a9423042570f3b53647f18544c06023349f91b::hasui::HASUI',
  afSUI: '0xf325ce1300e90e4da230376f0f7837fc3774ea60018245c739834b71371b3510::afsui::AFSUI',
  vSUI:  '0x549e8b69270db06c81290245e62054293e0b79947a012015da7300ea9207a37b::vsui::VSUI',
  AUSD:  '0x2053d9e61e2d79fc6ade5cb3abcb5b31697029824429ec1f153a717360ca8264::ausd::AUSD',
  CETUS: '0x068996e1b124d7702624dd515a80f12cdae2664ba56034633f97b45d1696f90e::cetus::CETUS'
};

async function main() {
  const cetusClient = new AggregatorClient({});
  console.log('='.repeat(80));
  console.log('   ROUND 37 (SUI): SCANNING FRESH TOKENS FOR SIZES >= $1,000 USD (444.44 SUI)  ');
  console.log('='.repeat(80));

  const suiPriceUsd = 2.25;
  const testAmountsSui = [0.1, 1, 10, 444.44, 1000, 5000, 47500];

  for (const [sym, tokenType] of Object.entries(CANDIDATES)) {
    console.log(`\n--- Target Asset: ${sym} against SUI ---`);
    for (const suiAmount of testAmountsSui) {
      const mistIn = Math.floor(suiAmount * 1e9);
      try {
        const r1 = await cetusClient.findRouters({ from: SUI_TYPE, target: tokenType, amount: mistIn, byAmountIn: true });
        if (!r1) {
          console.log(`  Size ${suiAmount} SUI: Hop 1 found no route`);
          continue;
        }
        const midAmt = Number(r1.amountOut.toString());
        const r2 = await cetusClient.findRouters({ from: tokenType, target: SUI_TYPE, amount: midAmt, byAmountIn: true });
        if (!r2) {
          console.log(`  Size ${suiAmount} SUI: Hop 2 found no route`);
          continue;
        }
        const mistOut = Number(r2.amountOut.toString());
        const diffMist = mistOut - mistIn;
        const diffSui = diffMist / 1e9;
        const diffUsd = diffSui * suiPriceUsd;

        if (diffMist > 0) {
          console.log(`🎉 PROFITABLE! Size ${suiAmount} SUI (~$${(suiAmount * suiPriceUsd).toFixed(2)}) | Net: +${diffMist} MIST (+${diffSui.toFixed(6)} SUI ~ +$${diffUsd.toFixed(4)})`);
        } else {
          console.log(`  Size ${suiAmount} SUI (~$${(suiAmount * suiPriceUsd).toFixed(2)}) | In: ${suiAmount} -> Out: ${(mistOut/1e9).toFixed(4)} | Net: ${diffSui.toFixed(4)} SUI ($${diffUsd.toFixed(2)})`);
        }
      } catch (err: any) {
        console.log(`  Size ${suiAmount} SUI error: ${err.message}`);
      }
    }
  }

  // Triangular Multi-Hop Test: SUI -> AUSD -> CETUS -> SUI
  console.log('\n--- Triangular Route: SUI -> AUSD -> CETUS -> SUI ---');
  for (const suiAmount of [1, 10, 444.44, 1000, 47500]) {
    const mistIn = Math.floor(suiAmount * 1e9);
    try {
      const r1 = await cetusClient.findRouters({ from: SUI_TYPE, target: CANDIDATES.AUSD, amount: mistIn, byAmountIn: true });
      if (!r1) continue;
      const mid1 = Number(r1.amountOut.toString());
      const r2 = await cetusClient.findRouters({ from: CANDIDATES.AUSD, target: CANDIDATES.CETUS, amount: mid1, byAmountIn: true });
      if (!r2) continue;
      const mid2 = Number(r2.amountOut.toString());
      const r3 = await cetusClient.findRouters({ from: CANDIDATES.CETUS, target: SUI_TYPE, amount: mid2, byAmountIn: true });
      if (!r3) continue;
      const outMist = Number(r3.amountOut.toString());
      const diffSui = (outMist - mistIn) / 1e9;
      const diffUsd = diffSui * suiPriceUsd;
      console.log(`  Triangular Size ${suiAmount} SUI (~$${(suiAmount * suiPriceUsd).toFixed(2)}) | Out: ${(outMist/1e9).toFixed(4)} SUI | Net: ${diffSui.toFixed(4)} SUI ($${diffUsd.toFixed(2)})`);
    } catch (e: any) {
      console.log(`  Triangular Size ${suiAmount} SUI failed: ${e.message}`);
    }
  }
}

main().catch(console.error);
