import type { CostBreakdown, Decision, ExecutionPlan, IntentCandidate, ReasonCode, Verdict } from '../types.ts';
import type { Economics, EvalCtx } from '../analyzer/context.ts';

const SEL_TRANSFER = '0xa9059cbb';
const SEL_APPROVE = '0x095ea7b3';
const SEL_TRANSFER_FROM = '0x23b872dd';

/** Address in ABI word `i` (0-based) after the 4-byte selector; undefined if malformed or high bits set. */
function addrArg(data: string, i: number): string | undefined {
  const word = data.slice(10 + i * 64, 10 + (i + 1) * 64);
  if (word.length !== 64 || !/^0{24}/.test(word)) return undefined;
  return `0x${word.slice(24)}`.toLowerCase();
}

/** Off-chain mirror of the executor's on-chain SEC-02 rules. Returns the first violation. */
export function checkPlan(plan: ExecutionPlan, chain: string, ctx: EvalCtx): ReasonCode | undefined {
  const allowed = new Set((ctx.policy.allowedTargets[chain] ?? []).map((a) => a.toLowerCase()));
  const self = new Set([plan.executor.toLowerCase(), ctx.policy.accounts.evm?.delegatedEoa.toLowerCase() ?? '']);
  for (const call of plan.calls) {
    if (!allowed.has(call.target.toLowerCase())) return 'TARGET_NOT_ALLOWED';
    const sel = call.data.slice(0, 10).toLowerCase();
    const recipient = sel === SEL_TRANSFER || sel === SEL_APPROVE ? addrArg(call.data, 0)
      : sel === SEL_TRANSFER_FROM ? addrArg(call.data, 1) : null;
    if (recipient === undefined) return 'SELECTOR_FORBIDDEN';
    if (recipient !== null && !allowed.has(recipient) && !self.has(recipient)) return 'SELECTOR_FORBIDDEN';
  }
  return undefined;
}

/**
 * S5 — symbolic critic. Total, deterministic, outside the LLM (INV-01/INV-02).
 * Ordered decision table (spec 04): first matching row wins.
 */
export function critic(c: IntentCandidate, econ: Economics | undefined, plan: ExecutionPlan | undefined,
  measuredNetMicroUsd: number | undefined, ctx: EvalCtx): Decision {
  const costs: CostBreakdown = { dexMicroUsd: 0, flashMicroUsd: econ?.flashMicroUsd ?? 0, jitMicroUsd: 0, gasMicroUsd: econ?.gasMicroUsd ?? 0, proofMicroUsd: 0 };
  const net = measuredNetMicroUsd ?? econ?.netMicroUsd ?? 0;
  const base = { policyHash: ctx.policyHash, paramsHash: ctx.paramsHash, expectedNetMicroUsd: net,
    notionalMicroUsd: econ?.notionalMicroUsd ?? 0, costs, simDeltas: [], plan };
  const d = (verdict: Verdict, reason: ReasonCode): Decision => ({ ...base, verdict, reason });

  if (ctx.policyHash !== ctx.lockedPolicyHash) return d('REJECTED_POLICY_VIOLATION', 'POLICY_HASH_STALE');          // 1
  if (ctx.breakerOpen) return d('REJECTED_POLICY_VIOLATION', 'BREAKER_OPEN');                                          // 2
  if (plan) {                                                                                                          // 3, 4
    const v = checkPlan(plan, c.destChain, ctx);
    if (v) return d('REJECTED_POLICY_VIOLATION', v);
  }
  const floor = ctx.policy.guardrails.minNetProfitMicroUsd[c.destChain] ?? Number.MAX_SAFE_INTEGER;
  if (!econ || net < floor) return d('REJECTED_UNPROFITABLE', 'PROFIT_BELOW_FLOOR');                                  // 5
  if (ctx.spentTodayMicroUsd + costs.gasMicroUsd > ctx.policy.guardrails.dailyBudgetMicroUsd) return d('REJECTED_POLICY_VIOLATION', 'BUDGET_EXCEEDED'); // 6
  const level = ctx.policy.user.autonomy;
  if (level === 'LEVEL_1_DRAFT') return d('SHADOW_ONLY', 'LEVEL_FORBIDS');                                            // 7
  if (!plan) return d('SHADOW_ONLY', 'SIM_UNAVAILABLE');                                                               // no plan => never executable
  if (level === 'LEVEL_2_TRIAGE' || base.notionalMicroUsd > ctx.policy.guardrails.autoApproveMaxMicroUsd) return d('REQUIRE_HITL_APPROVAL', 'OK'); // 8
  return d('AUTO_EXECUTE', 'OK');                                                                                     // 9
}
