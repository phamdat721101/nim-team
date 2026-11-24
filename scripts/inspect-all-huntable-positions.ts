import * as fs from 'node:fs';
import * as path from 'node:path';
import { evaluateBatchOpportunities } from './lib/batch-liquidation-evaluator.js';

const regPath = path.resolve(process.cwd(), 'logs', 'borrower-registry.json');
const reg = JSON.parse(fs.readFileSync(regPath, 'utf8')) as any[];

console.log(`Total borrowers in registry: ${reg.length}`);

// 1. Filter all near-line positions (HF <= 1.0150 and debt >= $10)
const nearLine = reg
  .filter(b => b.lastUpdatedHf <= 1.0150 && b.lastDebtUsd >= 10)
  .sort((a, b) => a.lastUpdatedHf - b.lastUpdatedHf);

console.log(`Near-line positions (HF <= 1.0150, Debt >= $10): ${nearLine.length}`);

// Breakdown by chain
const byChain: Record<string, any[]> = { base: [], robinhood: [], arbitrum: [] };
nearLine.forEach(b => {
  const c = b.chainName || (b.chainId === 8453 ? 'base' : b.chainId === 4663 ? 'robinhood' : 'arbitrum');
  if (!byChain[c]) byChain[c] = [];
  byChain[c].push(b);
});

console.log('Breakdown by chain:', {
  base: byChain.base.length,
  robinhood: byChain.robinhood.length,
  arbitrum: byChain.arbitrum.length
});

// Group by Market on Base
const baseMarketMap = new Map<string, any[]>();
byChain.base.forEach(b => {
  const m = `${b.collateralSymbol}/${b.loanSymbol}`;
  const list = baseMarketMap.get(m) || [];
  list.push(b);
  baseMarketMap.set(m, list);
});

console.log('\n--- TOP BASE MARKETS NEAR LINE ---');
for (const [market, list] of baseMarketMap.entries()) {
  const totalDebt = list.reduce((sum, b) => sum + (b.lastDebtUsd || 0), 0);
  const minHf = Math.min(...list.map(b => b.lastUpdatedHf));
  console.log(`Market: ${market.padEnd(16)} | Borrowers: ${String(list.length).padStart(3)} | Total Debt: $${Math.round(totalDebt).toString().padStart(7)} | Min HF: ${minHf.toFixed(6)}`);
}

// Evaluate Batches
const batches = evaluateBatchOpportunities(reg, () => 'push', {
  maxHfThreshold: 1.0050,
  minPositionDebtUsd: 20,
  maxPositionDebtUsd: 5000
});

console.log(`\n--- TOP BATCH OPPORTUNITIES (Total ${batches.length}) ---`);
batches.slice(0, 10).forEach((b, idx) => {
  console.log(`#${idx + 1} ${b.collateralSymbol}/${b.loanSymbol} (${b.chainName}): ${b.targets.length} loans, $${Math.round(b.totalDebtUsd)} debt, Bonus: $${Math.round(b.grossBonusUsd)}, Net: +$${Math.round(b.netTakeHomeProfitUsd)}`);
});
