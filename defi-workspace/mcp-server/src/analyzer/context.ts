import type { Registry } from '../config/registry.ts';
import type { ExecutionPlan, IntentCandidate, MarketSnapshot, MicroUsd, Quote, StrategyParams, UserPolicy } from '../types.ts';

/** Everything a pure stage may read. No I/O handles live here. */
export interface EvalCtx {
  policy: UserPolicy;
  policyHash: string;
  lockedPolicyHash: string;     // hash in .policy-lock.json at decision time (critic row 1)
  params: StrategyParams;
  paramsHash: string;
  registry: Registry;
  market: MarketSnapshot;
  nowMs: number;
  ourFillers: string[];         // lowercased addresses that count as "us" for exclusivity
  spentTodayMicroUsd: MicroUsd; // gas + AI spend so far today (slaMonitor)
  breakerOpen: boolean;
}

/** Economics computed by S3; consumed by S4 tolerance check and the critic. */
export interface Economics {
  mode: 'OPEN' | 'POST_EXCL' | 'OVERRIDE' | 'OURS';
  requiredOutRaw: bigint;
  quoteOutRaw: bigint;
  surplusRaw: bigint;
  outDecimals: number;
  priceOutMicroUsd: MicroUsd;
  priceSource: 'peg' | 'chainlink' | 'order-implied' | 'pool-twap';
  notionalMicroUsd: MicroUsd;
  gasMicroUsd: MicroUsd;
  flashMicroUsd: MicroUsd;
  netMicroUsd: MicroUsd;
}

export interface SimOutcome {
  ok: boolean;
  reason: 'OK' | 'SIM_REVERT' | 'SIM_DELTA_MISMATCH' | 'SIM_UNAVAILABLE' | 'TIMEOUT' | 'RPC_ERROR';
  measuredSurplusRaw?: bigint;   // profit actually produced in output token (on-chain balance diff)
  gasUsed?: number;
  plan?: ExecutionPlan;
  detail?: string;
}

/** Effectful dependencies, injected so tests and offline replay can stub them. */
export interface EvalDeps {
  quote(c: IntentCandidate, ctx: EvalCtx): Promise<Quote | undefined>;
  simulate(c: IntentCandidate, econ: Economics, ctx: EvalCtx): Promise<SimOutcome>;
}
