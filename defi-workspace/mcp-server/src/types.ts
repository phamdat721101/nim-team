// Canonical types for the AI-native DeFi workspace.
// Source of truth: research/all-defi-protocol/2026-11-22-ai-native-defi-workspace-spec/03-data-schemas.md
// Money: bigint as decimal string + decimals; USD as integer micro-USD; ratios as integer bps.

export type Caip2 = `eip155:${number}` | 'xrpl:0' | 'xrpl:1';
export type Caip19 = string;
export type Hex = `0x${string}`;
export interface Amount { raw: string; decimals: number }
export type MicroUsd = number;
export type Bps = number;
export interface Envelope { v: 1; traceId: string; ts: number; chain: Caip2 }

// ---- 1. policy ----
export const AUTONOMY_LEVELS = ['LEVEL_1_DRAFT', 'LEVEL_2_TRIAGE', 'LEVEL_3_COORDINATE', 'LEVEL_4_BOUNDED'] as const;
export type AutonomyLevel = (typeof AUTONOMY_LEVELS)[number];
export type XrplTxType = 'OfferCreate' | 'AMMDeposit' | 'AMMWithdraw' | 'Payment' | 'Batch';

export interface UserPolicy {
  v: 1;
  user: { id: string; autonomy: AutonomyLevel; regionMode: 'PERMISSIONLESS_GLOBAL' | 'STANDARD'; notify: string };
  accounts: {
    evm?: { delegatedEoa: Hex; chains: Caip2[]; sessionTtlH: number; maxFloatMicroUsd: MicroUsd };
    xrpl?: { masterVault: string; delegate: string; allowedTx: XrplTxType[] };
  };
  allowedTargets: Record<string, Hex[]>;
  guardrails: {
    autoApproveMaxMicroUsd: MicroUsd;
    minNetProfitMicroUsd: Record<string, MicroUsd>;
    maxCrossChainCostBps: Bps;
    minRunwayMs: number;
    minHealthFactorBps: Bps;
    maxCbxrpClipMicroUsd: MicroUsd;
    cbbtcKinkUtilBps: Bps;
    dailyBudgetMicroUsd: MicroUsd;
  };
  breakers: { maxConsecutiveReverts: number; maxSimVsRealBps: Bps; onBreach: 'PAUSE' | 'PAUSE_AND_REVOKE' };
  promotionGate: { fixturesPassed: number; shadowHours: number; simMatchBps: Bps };
}

// ---- 2. registry ----
export interface TokenRegistryEntry {
  caip19: Caip19; symbol: string; decimals: number;
  kind: 'native' | 'erc20' | 'xrpl-iou' | 'xrpl-mpt' | 'fasset';
  issuer?: string;
  flags: { feeOnTransfer: boolean; rebasing: boolean; blacklistable: boolean;
           nonStandardEvents?: 'weth-deposit-withdrawal' | 'native-wrapper'; wrapperOf?: Caip19 };
  usdPegMicroUsd?: MicroUsd;            // stablecoins: price per whole token
  expected?: { resolver: string; value: string };
  verifiedBy: 'onchain-probe' | 'docs' | 'owner'; verifiedAt: number; evidence: string;
}

// ---- 3. candidate ----
export type Source = 'uniswapx' | 'across' | 'lifi' | 'near' | 'xrpl-clob-amm' | 'liquidation' | 'yield-rotation' | 'peg' | 'rfq' | 'process';
export interface Leg { asset: Caip19; amount: Amount; recipient?: string }
export interface IntentCandidate extends Envelope {
  source: Source; orderId: string; originChain: Caip2; destChain: Caip2;
  inputs: Leg[]; outputs: Leg[];
  deadlines: { exclusiveUntilMs?: number; fillDeadlineMs: number; decayStartBlock?: number };
  exclusivity?: { filler: string; overrideBps: Bps };
  observedBlock?: number;
  rawRef: { kind: 'encodedOrder' | 'txHash' | 'apiId'; value: string; signature?: string };
}

// ---- 4. stage result ----
export const REASON_CODES = [
  'OK',
  'REGISTRY_UNKNOWN_TOKEN', 'REGISTRY_FLAGGED_TOKEN', 'XRPL_ISSUER_MISMATCH', 'DECODE_FAILED',
  'EXCLUSIVE_OTHER', 'RUNWAY_LT_MIN', 'ORIGIN_NOT_FINAL', 'AMENDMENT_DISABLED',
  'NO_ROUTE', 'FLASH_DEPTH_LT_NEED', 'PROFIT_BELOW_FLOOR', 'COST_BPS_ABOVE_MAX', 'UNPRICED',
  'SIM_REVERT', 'SIM_DELTA_MISMATCH', 'XRPL_SIM_NOT_TESSUCCESS', 'SIM_UNAVAILABLE',
  'TARGET_NOT_ALLOWED', 'SELECTOR_FORBIDDEN', 'BUDGET_EXCEEDED', 'LEVEL_FORBIDS', 'BREAKER_OPEN', 'POLICY_HASH_STALE',
  'RPC_ERROR', 'TIMEOUT',
] as const;
export type ReasonCode = (typeof REASON_CODES)[number];
export type StageNo = 1 | 2 | 3 | 4 | 5;
export interface StageResult { stage: StageNo; ok: boolean; reason: ReasonCode; ms: number;
  metrics?: Record<string, string | number> }

// ---- 5. decision ----
export type Verdict = 'SHADOW_ONLY' | 'REJECTED_POLICY_VIOLATION' | 'REJECTED_UNPROFITABLE' | 'REQUIRE_HITL_APPROVAL' | 'AUTO_EXECUTE';
export type FlashSource = 'morpho' | 'univ4' | 'balancer' | 'aave' | 'none';
export interface CostBreakdown { dexMicroUsd: MicroUsd; flashMicroUsd: MicroUsd; jitMicroUsd: MicroUsd; gasMicroUsd: MicroUsd; proofMicroUsd: MicroUsd }
export interface PlannedCall { target: Hex; data: Hex; value?: string }
export interface ExecutionPlan { executor: Hex; calls: PlannedCall[]; calldataHash: string; gasLimit: string; flashSource: FlashSource }
export interface Decision {
  verdict: Verdict; reason: ReasonCode; policyHash: string; paramsHash: string;
  expectedNetMicroUsd: MicroUsd;           // PROJECTION ONLY, never summed (INV-03)
  notionalMicroUsd: MicroUsd;
  costs: CostBreakdown;
  simDeltas: { asset: Caip19; raw: string }[];
  plan?: ExecutionPlan;
}

// ---- 6. ledger ----
export type PriceSource = 'order-implied' | 'pool-twap' | 'chainlink' | 'peg' | 'unpriced';
export interface LedgerEntry extends Envelope {
  txHash: Hex; block: number; status: 'success' | 'reverted';
  gasCostWei: string; l1FeeWei: string;
  tokenDeltas: { asset: Caip19; raw: string }[];
  realizedNetMicroUsd: MicroUsd; priceSource: PriceSource;
  simVsRealBps?: Bps;
  simulated?: boolean;               // true when built from a sim-guard synthetic receipt (never real cash)
  strategy?: string;                 // desk-book strategy id that produced the send, when known
  specHash?: string;                 // desk-book specHash (strategy version) at send time
}

// ---- 7. trace ----
export type TraceOutcome =
  | { kind: 'executed'; txHash: Hex }
  | { kind: 'hitl'; approved: boolean; byMs: number }
  | { kind: 'missed'; winner: string; winnerTx: string };
export interface EpisodicTrace extends Envelope {
  lane: Source; level: AutonomyLevel;
  candidate: IntentCandidate | { orderId: string; rawRefHash: string };
  stages: StageResult[]; decision: Decision; outcome?: TraceOutcome;
}

// ---- 8. SLA ----
export type SlaMetric = 'simMatchBps' | 'consecutiveReverts' | 'slippageBpsP95' | 'quoteLatencyP99Ms' | 'dailyCostMicroUsd' | 'utilizationBps';
export interface SlaWindow { windowStart: number; windowMs: number;
  simMatchBps: Bps; consecutiveReverts: number; slippageBpsP95: Bps; quoteLatencyP99Ms: number;
  dailyCostMicroUsd: MicroUsd; utilizationBps: Bps;
  breach?: { metric: SlaMetric; action: 'PAUSE' | 'PAUSE_AND_REVOKE' | 'DROP_RFQ' } }

// ---- 9. learning ----
export type ProposalKind = 'param' | 'registry-flag' | 'regression-test' | 'skill-edit' | 'lane-toggle';
export interface LearningProposal {
  id: string; createdAt: number; kind: ProposalKind; hypothesis: string;
  evidenceTraceIds: string[]; metricBefore: Record<string, number>;
  diff: { file: string; patch: string };
  replay?: { tracesReplayed: number; verdictFlips: number; expectedNetDeltaMicroUsd: MicroUsd };
  status: 'provisional' | 'approved' | 'rejected' | 'expired';
  decidedBy?: 'owner'; decidedAt?: number; resultingPolicyHash?: string;
}
export interface Lesson {
  id: string; capturedAt: string; source: 'dreamer' | 'agent' | 'workspace-hook';
  severity: 'info' | 'warn' | 'error';
  triggerShape: { toolName: string; pathGlob: string; contentSignal: string };
  whatWentWrong: string; correctPattern: string;
  status: 'provisional' | 'approved'; evidence: string[];
}

// ---- runtime-only (not persisted as-is) ----
export interface StrategyParams {
  v: 1;
  lanes: Record<string, { enabled: boolean; chains: Caip2[] }>;
  gasUnits: Record<string, number>;            // per lane
  l1FeeMicroUsd: Record<string, MicroUsd>;     // per chain estimate (OP-stack L1 data fee)
  maxQuoteAgeMs: number;
  simToleranceBps: Bps;                         // |sim - quote| tolerance before SIM_DELTA_MISMATCH
  flashSourceOrder: FlashSource[];
}

export interface Quote { amountOut: string; route: string; atMs: number; gasUnits?: number }
export interface MarketSnapshot {
  atMs: number;
  gasPriceWei: Record<string, string>;          // per chain
  nativeUsdMicro: Record<string, MicroUsd>;     // per chain native token price
  tokenUsdMicro: Record<Caip19, MicroUsd>;      // per whole token (may be order-implied)
  block: Record<string, number>;
  blockTimeMs: Record<string, number>;
  amendments?: Record<string, boolean>;         // XRPL feature flags
}
