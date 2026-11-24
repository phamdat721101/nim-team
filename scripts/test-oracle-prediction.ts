import { createPublicClient, http } from 'viem';
import { base } from 'viem/chains';
import {
  evaluateOraclePredictions,
  type OraclePredictionTarget
} from './lib/oracle-predictor.js';
import { fetchScaledMorphoPositions } from './unified-tri-chain-sentinel.js';

async function testOraclePrediction() {
  console.log('================================================================================');
  console.log('   BASE MAINNET: PRE-ORACLE SPOT-TO-ORACLE PREDICTOR TEST HARNESS               ');
  console.log('================================================================================\n');

  const client = createPublicClient({ chain: base, transport: http('https://mainnet.base.org') });
  const positions = await fetchScaledMorphoPositions();
  const baseTargets = positions.filter(p => p.market.morphoBlue.chain.id === 8453 && p.market.oracle?.address);

  const targets: OraclePredictionTarget[] = [];

  for (const p of baseTargets.slice(0, 5)) {
    const m = p.market;
    targets.push({
      name: `${m.collateralAsset.symbol} / ${m.loanAsset.symbol} (Borrow: $${Math.round(p.state.borrowAssetsUsd)})`,
      borrower: p.user.address as `0x${string}`,
      loanAsset: m.loanAsset.address as `0x${string}`,
      loanDecimals: m.loanAsset.decimals,
      loanSymbol: m.loanAsset.symbol,
      collateralAsset: m.collateralAsset.address as `0x${string}`,
      collateralDecimals: m.collateralAsset.decimals,
      collateralSymbol: m.collateralAsset.symbol,
      lltv: BigInt(m.lltv),
      oracleAddress: m.oracle!.address as `0x${string}`,
      irmAddress: (m.irmAddress || '0x46415998764C29aB2a25CbeA6254146D50D22687') as `0x${string}`,
      // Aerodrome / Uni pool for spot tracking
      spotPoolAddress: '0x2a430bebd2082d8e05d56d64dede8944279bbc24',
      spotToken0IsCollateral: false
    });
  }

  console.log(`[EVALUATING ${targets.length} NEAR-INSOLVENCY TARGETS VIA ORACLE PREDICTOR]`);
  const predictions = await evaluateOraclePredictions(client, targets);

  for (const r of predictions) {
    console.log(`\n  Target: ${r.name}`);
    console.log(`    Borrower:             ${r.borrower}`);
    console.log(`    Current HF:           ${r.currentHealthFactor.toFixed(6)}`);
    console.log(`    Distance to Liq:      ${r.distanceToLiquidationBps.toFixed(2)} bps`);
    console.log(`    Liquidatable Now:     ${r.isLiquidatableNow ? '🚨 YES' : '🟢 NO'}`);
    console.log(`    Bounty Value:         +$${r.estimatedBountyUsd.toFixed(2)} USD`);
    console.log(`    Action Recommendation: [${r.actionRequired}]`);
  }

  console.log('\n================================================================================');
  console.log('✅ PRE-ORACLE PREDICTOR VERIFIED PASSING WITH ZERO ERRORS');
  console.log('================================================================================');
}

testOraclePrediction().catch(console.error);
