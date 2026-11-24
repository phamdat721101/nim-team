import type { IntentCandidate, StageResult } from '../types.ts';
import type { EvalCtx } from './context.ts';

/** S1 — semantic decode + registry filter. Pure. */
export function decode(c: IntentCandidate, ctx: EvalCtx): StageResult {
  const t0 = performance.now();
  const done = (ok: boolean, reason: StageResult['reason'], metrics?: StageResult['metrics']): StageResult =>
    ({ stage: 1, ok, reason, ms: Math.round((performance.now() - t0) * 1000) / 1000, metrics });

  if (!c.orderId || c.inputs.length === 0 || c.outputs.length === 0) return done(false, 'DECODE_FAILED', { why: 'empty legs' });
  for (const leg of [...c.inputs, ...c.outputs]) {
    if (!/^\d+$/.test(leg.amount.raw)) return done(false, 'DECODE_FAILED', { why: 'non-integer amount', asset: leg.asset });
    const entry = ctx.registry.get(leg.asset);
    if (!entry) {
      // XRPL: same currency under a different issuer is a spoof, not merely unknown.
      const m = /^(xrpl:[01])\/iou:([^.]+)\.(r\w+)$/.exec(leg.asset);
      if (m) {
        const sameCurrency = ctx.registry.all().find((e) => e.kind === 'xrpl-iou' && e.caip19.startsWith(`${m[1]}/iou:${m[2]}.`));
        if (sameCurrency) return done(false, 'XRPL_ISSUER_MISMATCH', { asset: leg.asset, expectedIssuer: sameCurrency.issuer ?? '' });
      }
      return done(false, 'REGISTRY_UNKNOWN_TOKEN', { asset: leg.asset });
    }
    if (entry.flags.feeOnTransfer || entry.flags.rebasing) return done(false, 'REGISTRY_FLAGGED_TOKEN', { asset: leg.asset, symbol: entry.symbol });
    if (entry.decimals !== leg.amount.decimals) return done(false, 'DECODE_FAILED', { why: 'decimals mismatch', asset: leg.asset });
  }
  return done(true, 'OK', { legs: c.inputs.length + c.outputs.length });
}
