import { initBaseOperatorContext } from './lib/live-config.js';
import { evaluateArcadia5FactorUniverse } from './lib/arcadia-5factor-engine.js';

async function main() {
  console.log('================================================================================');
  console.log('        ARCADIA FINANCE V2: 5-FACTOR PROFIT MAXIMIZATION DRILL (BASE)          ');
  console.log('================================================================================\n');

  const baseCtx = await initBaseOperatorContext();
  const results = await evaluateArcadia5FactorUniverse(baseCtx.publicClient);

  console.log(`Evaluated ${results.length} Arcadia Whale Accounts:\n`);

  for (const r of results) {
    const targetTag = r.isTarget5000 ? '🚀 [TARGET >= $5,000]' : '⚡ [WATCHLIST]';
    console.log(`[ACCOUNT #${r.accountIndex} | ${r.accountAddress}] ${targetTag}`);
    console.log(`  - Debt:                $${r.outstandingDebtUsd.toLocaleString()} USD`);
    console.log(`  - Collateral Value:    $${r.collateralValuationUsd.toLocaleString()} USD`);
    console.log(`  - Health Factor:       ${r.healthFactor} (Margin: ${r.distanceToLiquidationPct.toFixed(2)}%)`);
    console.log(`  - Factor 1 (Decay):    Rate: $${r.decayRateUsdPerSec}/s ($${(r.decayRateUsdPerSec * 3600).toFixed(0)}/hr) | Auction: ${r.inAuction ? 'ACTIVE' : 'NO'}`);
    console.log(`  - Factor 2 (Reward):   Termination: +$${r.terminationRewardUsd} USD | Initiation: +$${r.initiationRewardUsd} USD`);
    console.log(`  - Factor 3 (Delivery): Optimistic Calldata: ${r.unwindCalldataLength} bytes | Capital Required: $${r.capitalRequiredUsd} ($0 Upfront)`);
    if (r.hasClPosition) {
      console.log(`  - Factor 4 (CL Range): TokenId: #${r.clTokenId} | In-Range: ${r.isInRange ? 'YES' : 'NO'} | Boundary Dist: ${r.distanceToTickBoundaryBps} ticks | Fees: +$${r.uncollectedFeesUsd}`);
    }
    console.log(`  - Factor 5 (Bounty):   Total Net Bounty: +$${r.totalNetBountyUsd.toLocaleString()} USD | Status: ${r.actionRequired}\n`);
  }

  const totalBountyPool = results.filter(r => r.isTarget5000).reduce((acc, r) => acc + r.totalNetBountyUsd, 0);
  console.log('================================================================================');
  console.log(`  TOTAL >= $5,000 BOUNTY POOL ACROSS ARCADIA: +$${totalBountyPool.toLocaleString()} USD`);
  console.log('================================================================================');
}

main().catch(console.error);
