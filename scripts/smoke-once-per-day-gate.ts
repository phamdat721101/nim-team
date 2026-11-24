/**
 * scripts/smoke-once-per-day-gate.ts
 * -------------------------------------
 * Isolated test of the alreadyRanToday()/markRanToday() marker-file logic
 * added to dream-cycle-daily-loop.ts, since the main smoke test doesn't
 * exercise it (it never calls the real main()). Copies the exact two
 * functions rather than importing them, because dream-cycle-daily-loop.ts
 * calls requireEnv() at module load time and would exit(1) without real
 * env vars set — not worth restructuring the daily-loop script just to make
 * this pure file-logic testable in isolation.
 */
import { existsSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { dirname } from 'node:path';

const LAST_RUN_FILE = '.nim/smoke-once-per-day.json';
if (existsSync(LAST_RUN_FILE)) rmSync(LAST_RUN_FILE);

function alreadyRanToday(): boolean {
  if (!existsSync(LAST_RUN_FILE)) return false;
  try {
    const { date } = JSON.parse(readFileSync(LAST_RUN_FILE, 'utf8')) as { date: string };
    return date === new Date().toISOString().slice(0, 10);
  } catch {
    return false;
  }
}

function markRanToday(): void {
  mkdirSync(dirname(LAST_RUN_FILE), { recursive: true });
  writeFileSync(LAST_RUN_FILE, JSON.stringify({ date: new Date().toISOString().slice(0, 10) }));
}

console.log('before any run:', alreadyRanToday()); // expect false
if (alreadyRanToday() !== false) throw new Error('FAIL: expected false before any run');

markRanToday();
console.log('after markRanToday:', alreadyRanToday()); // expect true
if (alreadyRanToday() !== true) throw new Error('FAIL: expected true after markRanToday');

// Simulate a stale marker from a different day.
writeFileSync(LAST_RUN_FILE, JSON.stringify({ date: '2020-01-01' }));
console.log('after simulated stale (different-day) marker:', alreadyRanToday()); // expect false
if (alreadyRanToday() !== false) throw new Error('FAIL: expected false for a different-day marker');

// Simulate a corrupt marker file.
writeFileSync(LAST_RUN_FILE, 'not-json{{{');
console.log('after corrupt marker file:', alreadyRanToday()); // expect false (fail-open)
if (alreadyRanToday() !== false) throw new Error('FAIL: expected false (fail-open) for a corrupt marker file');

rmSync(LAST_RUN_FILE);
console.log('\nAll once-per-day gate checks passed.');
