import * as path from 'node:path';
import { execFileSync } from 'node:child_process';

const planPath = process.argv[2] ? path.resolve(process.cwd(), process.argv[2]) : '/Users/phamdat/biz-team/bd-team/.nim/sui-r18-plan.json';

console.log('='.repeat(78));
console.log('SUI ROUND 18 — LEVEL-2 DYNAMIC SPLIT FLASH LOAN & MULTI-HOP ON-CHAIN SCAN');
console.log('Network: Sui Mainnet | Facility: DeepBook v3 Hot Potato | Floor: > $100k USD');
console.log('Fresh Rotated Assets: ALPHA, SSUI, FLX, SUIUSDE, USDZ (27 Prior Tokens Excluded)');
console.log('='.repeat(78));

try {
  const result = execFileSync(
    'npx',
    ['tsx', 'scripts/live-onchain-sui-round18-dynamic-split.ts', planPath],
    {
      cwd: '/Users/phamdat/.flashloan-agent/flashloan-skill',
      encoding: 'utf8',
      stdio: 'inherit'
    }
  );
  console.log('\nSui Round 18 scan and verification finished successfully.');
} catch (e: any) {
  console.error('\nExecution failed:', e.message);
  process.exit(1);
}
