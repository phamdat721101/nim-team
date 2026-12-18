/**
 * Strategy module contract. An agent writes one file per version under defi-workspace/strategies/<id>/v<N>.ts.
 *
 * A module is a pure policy: snapshot in, candidates out. It may only `import type` (P1 lint), so its
 * codeHash covers all of its logic. It never prices, sizes for gas, simulates or sends: candidates for an
 * executable route go through the DEX scanner's own gates (depth bound, eth_call sim, proof, policy, desk-book
 * canSend). Candidates on venues without an executor are recorded as paper evidence only.
 */
export type Chain = 'base' | 'arbitrum' | 'ethereum' | 'robinhood';

export interface PoolState {
  address: string;
  kind: 'cl' | 'algebra' | 'v2' | 'v4-hook' | 'pmm';
  venue: string;
  /** Fee in pips (500 = 5 bps). */
  fee: number;
  /** token1 per token0 in raw units; null when this venue kind has no price reader yet. */
  price: number | null;
}

export interface Snapshot {
  chain: Chain;
  block: number;
  /** Pools sort tokens by address, so this is flashToken < intermediateToken. Prices are token1 per token0. */
  flashIsToken0: boolean;
  /** Same order as the desk-book row's pools. */
  pools: PoolState[];
}

export interface Params {
  maxFlashUsd: number;
  minNetUsd: number;
}

export interface EvalCtx {
  now: number;
  gasUsd: number;
}

export interface Candidate {
  /** Index of the pool to buy the intermediate token on; the other pool is the sell leg. */
  buyPool: number;
  /** Optional size hint (USD of flash token); the scanner caps it at maxFlashUsd and its own size ladder. */
  sizeUsd?: number;
  /** Why the module fired, in a few words; goes into the near-miss row. */
  reason: string;
}

export interface StrategyModule {
  evaluate(s: Snapshot, p: Params, ctx: EvalCtx): Candidate[];
}

/**
 * Intent-fill module contract (lane `intent`, e.g. UniswapX Dutch orders). Same rules as a DEX module: pure, `import type`
 * only, pinned by code hash. It decides whether and how to attempt one order; the engine prices, simulates, applies the
 * hard gas floor, the book's send rights and the on-chain minProfit. A decision can only make the engine stricter.
 */
export interface IntentSnapshot {
  kind: 'intent';
  chain: Chain;
  block: number;
  order: {
    hash: string;
    reactor: string;
    inToken: string;
    outToken: string;
    /** Engine-priced notional of each leg in USD; null when the token is unpriced. */
    inUsd: number | null;
    outUsd: number | null;
    /** exclusive-other: another filler holds exclusivity; override: we may fill paying overrideBps; public: anyone. */
    window: 'exclusive-other' | 'override' | 'public';
    overrideBps: number;
    decayStart: number;
    decayEnd: number;
    /** Current block (block decay) or unix seconds (time decay), same unit as decayStart/decayEnd. */
    point: number;
    /** Points past the end of decay (0 while decaying). */
    pastDecay: number;
    /** Consecutive evaluations past the end of decay where every simulated route reverted. */
    revertStreak: number;
  };
  /** Route labels the engine can simulate (aggregators and local routers). */
  routes: string[];
}
export interface IntentDecision {
  attempt: boolean;
  /** Subset of snapshot.routes to simulate; absent = all. */
  routes?: string[];
  /** Raises the engine's hard USD floor for this fill; never lowers it. */
  minProfitUsd?: number;
  /** Stop evaluating this order for this long (ms, <= 1 h). */
  parkMs?: number;
  /** Why, in a few words; goes into telemetry. */
  reason: string;
}
export interface IntentModule {
  evaluate(s: IntentSnapshot, p: Params, ctx: EvalCtx): IntentDecision;
}
