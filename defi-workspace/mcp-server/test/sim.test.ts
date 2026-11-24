import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, copyFileSync, existsSync, rmSync } from 'node:fs';
import { resolveMode } from '../src/sim/mode.ts';
import { liveSendGate } from '../src/sim/guard.ts';
import { paths } from '../src/config/runtime.ts';
import { parsePolicy, policyHashOf, writeLock } from '../src/config/loadPolicy.ts';

// Mode switch is the single safety lever for every guarded process; exercise it on a temp copy.
function withPolicy(level: string, lock: boolean, fn: () => void) {
  const y = readFileSync(paths.policy, 'utf8');
  const lockBak = `${paths.lock}.testbak`;
  if (existsSync(paths.lock)) copyFileSync(paths.lock, lockBak);
  try {
    const edited = y.replace(/autonomy_level: "[A-Z0-9_]+"/, `autonomy_level: "${level}"`);
    writeFileSync(paths.policy, edited);
    if (lock) writeLock(paths.lock, policyHashOf(parsePolicy(edited)), 'test', 'test');
    fn();
  } finally {
    writeFileSync(paths.policy, y);
    if (existsSync(lockBak)) { copyFileSync(lockBak, paths.lock); rmSync(lockBak); }
  }
}

test('mode: LEVEL_1 locked -> SIMULATE', () => withPolicy('LEVEL_1_DRAFT', true, () => assert.equal(resolveMode({}).mode, 'SIMULATE')));
test('mode: LEVEL_3 without DW_EXECUTION=live -> SIMULATE', () => withPolicy('LEVEL_3_COORDINATE', true, () => assert.equal(resolveMode({}).mode, 'SIMULATE')));
test('mode: LEVEL_3 + DW_EXECUTION=live but policy NOT re-locked -> SIMULATE', () =>
  withPolicy('LEVEL_3_COORDINATE', false, () => assert.equal(resolveMode({ DW_EXECUTION: 'live' }).mode, 'SIMULATE')));
test('mode: LEVEL_3 locked + DW_EXECUTION=live -> LIVE_GATED', () =>
  withPolicy('LEVEL_3_COORDINATE', true, () => assert.equal(resolveMode({ DW_EXECUTION: 'live' }).mode, 'LIVE_GATED')));

// W7: in LIVE_GATED a send is broadcast only if allowlisted AND its simulation succeeds.
test('live gate: non-allowlisted target is blocked', () => assert.deepEqual(
  (({ forward, reason }) => ({ forward, reason }))(liveSendGate(false, true, {})), { forward: false, reason: 'TARGET_NOT_ALLOWED' }));
test('live gate: reverting simulation is blocked', () => assert.deepEqual(
  (({ forward, reason }) => ({ forward, reason }))(liveSendGate(true, false, {})), { forward: false, reason: 'SIM_REVERT' }));
test('live gate: allowlisted + successful simulation is forwarded', () => assert.equal(liveSendGate(true, true, {}).forward, true));
test('live gate: explicit escape hatch forwards a reverting send', () =>
  assert.equal(liveSendGate(true, false, { DW_LIVE_ALLOW_SIM_REVERT: '1' }).forward, true));
