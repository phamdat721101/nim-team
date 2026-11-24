import { createPublicClient, http, parseAbi, formatUnits } from 'viem';
import { base } from 'viem/chains';
import { fetchScaledMorphoPositions } from './unified-tri-chain-sentinel.js';

async function checkMBasis() {
  const positions = await fetchScaledMorphoPositions();
  const mbasisPos = positions.find(p => p.market.collateralAsset.symbol === 'mBASIS' || p.market.loanAsset.symbol === 'mBASIS');

  if (mbasisPos) {
    console.log('mBASIS Position Found:');
    console.log('  Borrower:', mbasisPos.user.address);
    console.log('  Collateral Asset:', mbasisPos.market.collateralAsset.symbol, mbasisPos.market.collateralAsset.address);
    console.log('  Loan Asset:', mbasisPos.market.loanAsset.symbol, mbasisPos.market.loanAsset.address);
    console.log('  LLTV:', mbasisPos.market.lltv);
    console.log('  Oracle:', mbasisPos.market.oracle?.address);
    console.log('  Borrow USD:', mbasisPos.state.borrowAssetsUsd);
    console.log('  Collateral USD:', mbasisPos.state.collateralUsd);
    console.log('  Health Factor:', mbasisPos.healthFactor);
    console.log('  Distance to Liquidation:', ((mbasisPos.healthFactor - 1.0) * 100).toFixed(6) + '%');
    console.log('  Bounty Est (4.5%):', (Number(mbasisPos.state.borrowAssetsUsd) * 0.045).toFixed(2));
  } else {
    console.log('mBASIS position not found in top list');
  }
}

checkMBasis();
