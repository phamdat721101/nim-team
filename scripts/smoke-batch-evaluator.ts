import { evaluateBatchOpportunities } from './lib/batch-liquidation-evaluator.js';
import * as fs from 'node:fs';
import * as path from 'node:path';

const regPath = path.resolve(process.cwd(), 'logs', 'borrower-registry.json');
const reg = JSON.parse(fs.readFileSync(regPath, 'utf8'));

console.log('=== SMOKE BATCH LIQUIDATION EVALUATOR ===');
const batches = evaluateBatchOpportunities(reg, () => 'push', {
  maxHfThreshold: 1.0050,
  minPositionDebtUsd: 20,
  maxPositionDebtUsd: 2500
});

console.log(`Total Batch Clusters Formed: ${batches.length}`);
console.log('Top Batch Candidates:');
batches.slice(0, 5).forEach((b, idx) => {
  console.log(`  #${idx + 1} Market: ${b.collateralSymbol}/${b.loanSymbol} (${b.chainName})`);
  console.log(`     Borrowers: ${b.targets.length} | Total Debt: $${b.totalDebtUsd.toFixed(2)} | Gross Bonus: $${b.grossBonusUsd.toFixed(2)}`);
  console.log(`     DEX + Gas: $${(b.estimatedDexCostUsd + b.l2GasCostUsd).toFixed(2)} | Net Profit: $${b.netTakeHomeProfitUsd.toFixed(2)}`);
});
console.log('=== BATCH EVALUATOR VERIFIED ===');
