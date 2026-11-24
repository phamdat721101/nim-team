import { initBaseOperatorContext } from './lib/live-config.js';
import { parseAbi, formatUnits } from 'viem';
import * as fs from 'node:fs';

const MORPHO_BLUE = '0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb' as const;
const CBXRP_MARKET_ID = '0xd4a903dc6d949519060c7707f9604fdc9772c046e05c2e3a8fce0bd7196e4109' as const;
const CBXRP_ORACLE = '0x031b2EFC8d70042Ac8d9f5c793c4149eC4b60fdE' as const;

const MORPHO_ABI = parseAbi([
  'function position(bytes32 id, address user) view returns (uint256 supplyShares, uint128 borrowShares, uint128 collateral)',
  'function market(bytes32 id) view returns (uint128 totalSupplyAssets, uint128 totalSupplyShares, uint128 totalBorrowAssets, uint128 totalBorrowShares, uint128 lastUpdate, uint128 fee)'
]);

const ORACLE_ABI = parseAbi(['function price() view returns (uint256)']);

async function main() {
  console.log('================================================================================');
  console.log('       cbXRP / USDC MARKET DEEP DIVE: EXACT STRIKE MECHANICS & PROFIT TRIGGERS   ');
  console.log('================================================================================\n');

  const ctx = await initBaseOperatorContext();

  // 1. Fetch live oracle price
  const oraclePriceWei = await ctx.publicClient.readContract({
    address: CBXRP_ORACLE,
    abi: ORACLE_ABI,
    functionName: 'price'
  });

  const cbxrpPriceUsd = Number(oraclePriceWei) / 1e36;
  console.log(`[ORACLE & MARKET STATE]`);
  console.log(`  - Market ID:         ${CBXRP_MARKET_ID}`);
  console.log(`  - Live cbXRP Price:  $${cbxrpPriceUsd.toFixed(4)} USD`);
  console.log(`  - Oracle Address:    ${CBXRP_ORACLE}`);

  // 2. Fetch live market state
  const mState = await ctx.publicClient.readContract({
    address: MORPHO_BLUE,
    abi: MORPHO_ABI,
    functionName: 'market',
    args: [CBXRP_MARKET_ID]
  });

  const totalBorrowAssets = Number(mState[2]) / 1e6;
  const totalSupplyAssets = Number(mState[0]) / 1e6;
  const utilization = (totalBorrowAssets / (totalSupplyAssets || 1)) * 100;
  console.log(`  - Total Market Debt: $${Math.round(totalBorrowAssets).toLocaleString()} USDC`);
  console.log(`  - Total Supply:      $${Math.round(totalSupplyAssets).toLocaleString()} USDC`);
  console.log(`  - Utilization Rate:  ${utilization.toFixed(1)}%\n`);

  // 3. Inspect top near-line borrowers on-chain
  const registryData = JSON.parse(fs.readFileSync('logs/borrower-registry.json', 'utf8'));
  const cbXRPBorrowers = registryData
    .filter((b: any) => b.marketId === CBXRP_MARKET_ID && b.lastDebtUsd > 10)
    .sort((a: any, b: any) => a.lastUpdatedHf - b.lastUpdatedHf);

  console.log(`[TOP NEAR-LINE cbXRP TARGETS & TRIGGER PRICES]`);
  console.log(`  Auditing ${cbXRPBorrowers.length} active borrowers on-chain...\n`);

  const top10 = cbXRPBorrowers.slice(0, 10);
  const rows = [];

  for (const b of top10) {
    const pos = await ctx.publicClient.readContract({
      address: MORPHO_BLUE,
      abi: MORPHO_ABI,
      functionName: 'position',
      args: [CBXRP_MARKET_ID, b.userAddress as `0x${string}`]
    });

    const borrowShares = pos[1];
    const collateral = pos[2];

    if (borrowShares === 0n) continue;

    // Exact on-chain debt assets
    const debtAssets = mState[3] > 0n ? (borrowShares * mState[2] + mState[3] - 1n) / mState[3] : 0n;
    const debtUsd = Number(debtAssets) / 1e6;
    const collateralTokens = Number(collateral) / 1e6;
    const collateralUsd = collateralTokens * cbxrpPriceUsd;

    // LLTV = 62.5% (0.625)
    // Liquidation occurs when: collateralTokens * triggerPrice * 0.625 = debtUsd
    // triggerPrice = debtUsd / (collateralTokens * 0.625)
    const triggerPrice = collateralTokens > 0 ? debtUsd / (collateralTokens * 0.625) : 0;
    const priceDropPercent = ((cbxrpPriceUsd - triggerPrice) / cbxrpPriceUsd) * 100;
    const currentHf = collateralUsd > 0 ? (collateralUsd * 0.625) / debtUsd : 999;

    // Liquidation bonus for LLTV 62.5%: LIF = min(1.15, 1 / (0.3 * 0.625 + 0.7)) = 1 / 0.8875 = 1.12676 (+12.67% bonus!)
    const grossBonusUsd = debtUsd * 0.1267;
    const estSwapFeeUsd = debtUsd * 0.01; // 1% Slipstream pool fee
    const estNetProfitUsd = grossBonusUsd - estSwapFeeUsd - 0.05; // $0.05 L2 gas

    rows.push({
      borrower: b.userAddress,
      debtUsd,
      collateralTokens,
      collateralUsd,
      currentHf,
      triggerPrice,
      priceDropPercent,
      grossBonusUsd,
      estNetProfitUsd
    });
  }

  console.table(rows.map(r => ({
    Borrower: `${r.borrower.slice(0, 8)}...${r.borrower.slice(-6)}`,
    'Debt ($)': `$${Math.round(r.debtUsd).toLocaleString()}`,
    'Current HF': r.currentHf.toFixed(4),
    'Trigger cbXRP Price': `$${r.triggerPrice.toFixed(4)}`,
    'cbXRP Drop Needed': `-${r.priceDropPercent.toFixed(2)}%`,
    'Liquidation Bonus': `+$${Math.round(r.grossBonusUsd)} (+12.67%)`,
    'Est Net Profit': `+$${Math.round(r.estNetProfitUsd)}`
  })));

  // 4. Batch Cascade Scenarios
  console.log(`\n================================================================================`);
  console.log(`CASCADE SCENARIO ANALYSIS: WHAT HAPPENS IF cbXRP DROPS?`);
  console.log(`================================================================================`);

  const scenarios = [
    { drop: 5, label: '-5% Normal Volatility Dip' },
    { drop: 7.5, label: '-7.5% Weekend Pullback' },
    { drop: 10, label: '-10% Flash Spike Down' },
    { drop: 15, label: '-15% Major Market Retest' },
    { drop: 20, label: '-20% Black Swan Cascade' }
  ];

  for (const sc of scenarios) {
    const simPrice = cbxrpPriceUsd * (1 - sc.drop / 100);
    const liquidatable = rows.filter(r => r.triggerPrice >= simPrice);
    const aggDebt = liquidatable.reduce((sum, r) => sum + r.debtUsd, 0);
    const aggNetProfit = liquidatable.reduce((sum, r) => sum + r.estNetProfitUsd, 0);

    console.log(`\n  Scenario [${sc.label}] (cbXRP drops to $${simPrice.toFixed(4)}):`);
    console.log(`    • Positions Triggered: ${liquidatable.length} borrowers`);
    console.log(`    • Aggregated Flashloan: $${Math.round(aggDebt).toLocaleString()} USDC`);
    console.log(`    • Net Cash Profit:      +$${Math.round(aggNetProfit).toLocaleString()} USD (Zero Upfront Capital)`);
  }
}

main().catch(console.error);
