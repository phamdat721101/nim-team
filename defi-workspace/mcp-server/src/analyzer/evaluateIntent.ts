import type { Decision, EpisodicTrace, IntentCandidate, ReasonCode, StageResult } from '../types.ts';
import { critic } from '../critic/symbolicCritic.ts';
import { sha256, toMicroUsd } from '../util.ts';
import type { EvalCtx, EvalDeps, SimOutcome } from './context.ts';
import { decode } from './decode.ts';
import { finality } from './finality.ts';
import { solve } from './solve.ts';

const UNPROFITABLE: ReasonCode[] = ['NO_ROUTE', 'FLASH_DEPTH_LT_NEED', 'PROFIT_BELOW_FLOOR', 'COST_BPS_ABOVE_MAX', 'UNPRICED',
  'SIM_REVERT', 'SIM_DELTA_MISMATCH', 'XRPL_SIM_NOT_TESSUCCESS', 'SIM_UNAVAILABLE', 'RPC_ERROR', 'TIMEOUT'];

function rejected(stage: StageResult, ctx: EvalCtx): Decision {
  return {
    verdict: UNPROFITABLE.includes(stage.reason) ? 'REJECTED_UNPROFITABLE' : 'REJECTED_POLICY_VIOLATION',
    reason: stage.reason, policyHash: ctx.policyHash, paramsHash: ctx.paramsHash,
    expectedNetMicroUsd: Number(stage.metrics?.netMicroUsd ?? 0), notionalMicroUsd: Number(stage.metrics?.notionalMicroUsd ?? 0),
    costs: { dexMicroUsd: 0, flashMicroUsd: 0, jitMicroUsd: 0, gasMicroUsd: Number(stage.metrics?.gasMicroUsd ?? 0), proofMicroUsd: 0 },
    simDeltas: [],
  };
}

/** Early rejects store a compact candidate reference (spec 03 efficiency rule). */
function traceOf(c: IntentCandidate, stages: StageResult[], decision: Decision, ctx: EvalCtx, compact: boolean): EpisodicTrace {
  return {
    v: 1, traceId: c.traceId, ts: ctx.nowMs, chain: c.chain, lane: c.source, level: ctx.policy.user.autonomy,
    candidate: compact ? { orderId: c.orderId, rawRefHash: sha256(c.rawRef.value) } : c,
    stages, decision,
  };
}

/**
 * The 5-stage pipeline. S1–S3 and S5 are pure; S4 (and the S3 quote prefetch) go through `deps`.
 * Exactly one EpisodicTrace per candidate; the first failing stage aborts (spec 02 data flow).
 */
export async function evaluateIntent(c: IntentCandidate, ctx: EvalCtx, deps: EvalDeps): Promise<EpisodicTrace> {
  const stages: StageResult[] = [];

  const s1 = decode(c, ctx); stages.push(s1);
  if (!s1.ok) return traceOf(c, stages, rejected(s1, ctx), ctx, true);

  const s2 = finality(c, ctx); stages.push(s2.result);
  if (!s2.result.ok || !s2.mode) return traceOf(c, stages, rejected(s2.result, ctx), ctx, true);

  let quote;
  try { quote = await deps.quote(c, ctx); } catch (e) {
    const r: StageResult = { stage: 3, ok: false, reason: (e as Error).name === 'TimeoutError' ? 'TIMEOUT' : 'RPC_ERROR', ms: 0, metrics: { err: String((e as Error).message).slice(0, 120) } };
    stages.push(r); return traceOf(c, stages, rejected(r, ctx), ctx, true);
  }
  const s3 = solve(c, s2.mode, quote, ctx); stages.push(s3.result);
  if (!s3.result.ok || !s3.econ) return traceOf(c, stages, rejected(s3.result, ctx), ctx, false);
  const econ = s3.econ;

  const t4 = performance.now();
  let sim: SimOutcome;
  try { sim = await deps.simulate(c, econ, ctx); } catch (e) {
    sim = { ok: false, reason: (e as Error).name === 'TimeoutError' ? 'TIMEOUT' : 'RPC_ERROR', detail: String((e as Error).message).slice(0, 120) };
  }
  let measuredNet: number | undefined;
  let s4reason: ReasonCode = sim.reason;
  const m4: Record<string, string | number> = { detail: sim.detail ?? '' };
  if (sim.ok && sim.measuredSurplusRaw !== undefined) {
    const measuredUsd = toMicroUsd(sim.measuredSurplusRaw, econ.outDecimals, econ.priceOutMicroUsd);
    measuredNet = measuredUsd - econ.gasMicroUsd - econ.flashMicroUsd;
    const denom = econ.requiredOutRaw > 0n ? econ.requiredOutRaw : 1n;
    const driftBps = Number(((econ.surplusRaw - sim.measuredSurplusRaw) * 10_000n) / denom);
    Object.assign(m4, { measuredSurplusRaw: sim.measuredSurplusRaw.toString(), measuredNetMicroUsd: measuredNet, driftBps, gasUsed: sim.gasUsed ?? 0 });
    // Only an adverse drift beyond tolerance is a mismatch; sim beating the quote is fine.
    if (driftBps > ctx.params.simToleranceBps) s4reason = 'SIM_DELTA_MISMATCH';
  }
  const s4: StageResult = { stage: 4, ok: sim.ok && s4reason === 'OK', reason: s4reason, ms: Math.round(performance.now() - t4), metrics: m4 };
  stages.push(s4);
  if (!s4.ok) return traceOf(c, stages, rejected({ ...s4, metrics: { ...s3.result.metrics, ...m4 } }, ctx), ctx, false);

  const t5 = performance.now();
  const decision = critic(c, econ, sim.plan, measuredNet, ctx);
  if (sim.measuredSurplusRaw !== undefined) decision.simDeltas = [{ asset: c.outputs[0]!.asset, raw: sim.measuredSurplusRaw.toString() }];
  const okVerdict = decision.verdict === 'AUTO_EXECUTE' || decision.verdict === 'REQUIRE_HITL_APPROVAL' || decision.verdict === 'SHADOW_ONLY';
  stages.push({ stage: 5, ok: okVerdict, reason: decision.reason, ms: Math.round((performance.now() - t5) * 1000) / 1000, metrics: { verdict: decision.verdict } });
  return traceOf(c, stages, decision, ctx, false);
}
