import type { IntentCandidate, StageResult } from '../types.ts';
import type { Economics, EvalCtx } from './context.ts';

const ZERO = '0x0000000000000000000000000000000000000000';
const XRPL_REQUIRED: Record<string, string[]> = { 'xrpl-clob-amm': ['AMM', 'BatchV1_1'] };

/**
 * S2 — finality, exclusivity, runway. Pure.
 * Runway is measured in ms (Base runs 0.2 s blocks, so "2 blocks" is meaningless — spec 01-A11).
 * Exclusive window: reachable only if ours, opened by decayStartBlock, or via the cosigned override.
 */
export function finality(c: IntentCandidate, ctx: EvalCtx): { result: StageResult; mode?: Economics['mode'] } {
  const t0 = performance.now();
  const done = (ok: boolean, reason: StageResult['reason'], metrics: Record<string, string | number>, mode?: Economics['mode']) =>
    ({ result: { stage: 2 as const, ok, reason, ms: Math.round((performance.now() - t0) * 1000) / 1000, metrics }, mode });

  const runwayMs = c.deadlines.fillDeadlineMs - ctx.nowMs;
  if (runwayMs < ctx.policy.guardrails.minRunwayMs) return done(false, 'RUNWAY_LT_MIN', { runwayMs });

  if (c.chain.startsWith('xrpl:')) {
    for (const a of XRPL_REQUIRED[c.source] ?? []) {
      if (ctx.market.amendments?.[a] !== true) return done(false, 'AMENDMENT_DISABLED', { runwayMs, amendment: a });
    }
  }

  const ex = c.exclusivity;
  if (!ex || ex.filler.toLowerCase() === ZERO) return done(true, 'OK', { runwayMs, mode: 'OPEN' }, 'OPEN');
  if (ctx.ourFillers.includes(ex.filler.toLowerCase())) return done(true, 'OK', { runwayMs, mode: 'OURS' }, 'OURS');

  const block = c.observedBlock ?? ctx.market.block[c.chain];
  if (c.deadlines.decayStartBlock !== undefined && block !== undefined && block >= c.deadlines.decayStartBlock) {
    return done(true, 'OK', { runwayMs, mode: 'POST_EXCL', block }, 'POST_EXCL');
  }
  if (c.deadlines.exclusiveUntilMs !== undefined && ctx.nowMs >= c.deadlines.exclusiveUntilMs) {
    return done(true, 'OK', { runwayMs, mode: 'POST_EXCL' }, 'POST_EXCL');
  }
  if (ex.overrideBps > 0) return done(true, 'OK', { runwayMs, mode: 'OVERRIDE', overrideBps: ex.overrideBps }, 'OVERRIDE');
  return done(false, 'EXCLUSIVE_OTHER', { runwayMs, filler: ex.filler });
}
