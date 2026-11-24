/**
 * scripts/smoke-cumulative-budget-gate.ts
 * ------------------------------------------
 * Isolated test of the cumulative-spend gate added to dream-cycle-daily-
 * loop.ts (2026-07-27, "limit in 5$" ask). Copies the exact getCumulative-
 * Spend()/recordCumulativeSpend() logic rather than importing them, for the
 * same reason smoke-once-per-day-gate.ts does: dream-cycle-daily-loop.ts
 * calls requireEnv() at module load time and would exit(1) without real
 * env vars — not worth restructuring the daily-loop script just to make
 * this pure prior-tracking logic testable in isolation.
 *
 * Cases:
 *   1. Fresh agent, zero prior spend -> $5 limit, $0.10/run -> allowed.
 *   2. After recording 49 runs at $0.10 ($4.90 total) -> next $0.10 run
 *      would land at exactly $5.00 -> still allowed (the gate is
 *      "would EXCEED", not "would reach").
 *   3. One more $0.10 run after that ($5.10 projected) -> blocked.
 *   4. A single huge request (e.g. --budget 10 on a fresh agent) is
 *      blocked immediately, not spread across runs.
 */
import { createMemoryHelper } from 'nim-skill';
import { existsSync, rmSync } from 'node:fs';

const STORE = '.nim/smoke-cumulative-spend.jsonl';
if (existsSync(STORE)) rmSync(STORE);

const memory = createMemoryHelper({ verifyCache: true, priors: true, ttlMs: 604_800_000, store: STORE });

interface CumulativeSpend {
  total_usd: number;
  runs: number;
}

function getCumulativeSpend(): CumulativeSpend {
  return (memory.getPrior('cumulative_spend_usd') as CumulativeSpend | undefined) ?? { total_usd: 0, runs: 0 };
}

function recordCumulativeSpend(spentThisRunUsd: number): CumulativeSpend {
  const prior = getCumulativeSpend();
  const next: CumulativeSpend = { total_usd: prior.total_usd + spentThisRunUsd, runs: prior.runs + 1 };
  memory.setPrior('cumulative_spend_usd', next);
  return next;
}

function wouldExceed(limitUsd: number, requestedBudgetUsd: number): boolean {
  return getCumulativeSpend().total_usd + requestedBudgetUsd > limitUsd;
}

const LIMIT = 5;

// Case 1
console.log('=== Case 1: fresh agent, $0.10 request against $5 limit ===');
if (wouldExceed(LIMIT, 0.1)) throw new Error('FAIL: fresh agent should be allowed');
console.log('  allowed (correct)');

// Simulate 49 runs at $0.10 each = $4.90 total.
for (let i = 0; i < 49; i++) recordCumulativeSpend(0.1);
const after49 = getCumulativeSpend();
console.log(`  after 49 runs: total_usd=${after49.total_usd.toFixed(6)} runs=${after49.runs}`);
if (Math.abs(after49.total_usd - 4.9) > 1e-9) throw new Error(`FAIL: expected 4.90, got ${after49.total_usd}`);

// Case 2 — the 50th run lands at exactly $5.00, should still be ALLOWED
// (gate is "would exceed", strictly greater than, not "would reach").
console.log('=== Case 2: 50th $0.10 run would land at exactly $5.00 — must be allowed ===');
if (wouldExceed(LIMIT, 0.1)) throw new Error('FAIL: landing at exactly the limit should be allowed, not blocked');
console.log('  allowed (correct — exactly at the limit, not over it)');
recordCumulativeSpend(0.1);
const after50 = getCumulativeSpend();
if (Math.abs(after50.total_usd - 5.0) > 1e-9) throw new Error(`FAIL: expected 5.00, got ${after50.total_usd}`);

// Case 3 — the 51st run would push to $5.10, must be BLOCKED.
console.log('=== Case 3: 51st $0.10 run would land at $5.10 — must be blocked ===');
if (!wouldExceed(LIMIT, 0.1)) throw new Error('FAIL: should be blocked once over the limit');
console.log('  blocked (correct)');

// Case 4 — a fresh agent (reset store) requesting a single $10 cycle
// against a $5 limit must be blocked immediately, not allowed to spread
// across multiple runs before the ceiling engages.
console.log('=== Case 4: fresh agent, single $10 request against $5 limit — must be blocked immediately ===');
if (existsSync(STORE)) rmSync(STORE);
const freshMemory = createMemoryHelper({ verifyCache: true, priors: true, ttlMs: 604_800_000, store: STORE });
const freshTotal = (freshMemory.getPrior('cumulative_spend_usd') as CumulativeSpend | undefined) ?? { total_usd: 0, runs: 0 };
if (freshTotal.total_usd + 10 <= LIMIT) throw new Error('FAIL: a single $10 request against a $5 limit must be blocked');
console.log('  blocked (correct — no need to spend anything to know this exceeds the limit)');

if (existsSync(STORE)) rmSync(STORE);
console.log('\nAll cumulative-budget-gate checks passed.');
