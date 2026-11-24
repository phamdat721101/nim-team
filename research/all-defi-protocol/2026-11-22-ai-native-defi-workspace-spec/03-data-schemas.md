# 03 — Data schemas (canonical, efficient, learnable)

## Design rules
1. **No floats for money.**
   - Token amounts are `bigint` stored as decimal strings, with `decimals` next to them.
   - USD values are integer **micro-USD**, where `1_000_000` means $1.
   - Ratios are integer **bps**.
   - Floats are used only for display.
2. **Every record carries a common envelope:** `{v: schemaVersion, traceId, ts (unix ms), chain (CAIP-2)}`. Assets are named in CAIP-19, for example `eip155:8453/erc20:0x8335…`, `xrpl:0/iou:USD.rMxCK…`, and `eip155:14/erc20:0xAd55…` for FXRP.
3. **Closed enums for every reason or verdict**, so the dreamer can group by them without parsing text.
4. **Append-only JSONL for anything learned from.**
   - Markdown files (`STATE.md`, `LEDGER.md`) are *rendered views* of the JSONL, never the source of truth.
   - Daily rotation: `state/traces/YYYY-MM-DD.jsonl`. Retain 90 days, matching `harness.lessons.ttlDays`.
5. **Hashes link records.**
   - `policyHash` = sha256 of the canonical JSON of the policy.
   - `calldataHash` = keccak of the calldata.
   - `evidenceTraceIds[]` are the links that tie learning back to facts.

## Storage map

| Record | File | Writer | Readers | Index key |
|---|---|---|---|---|
| `UserPolicy` | `config/USER_POLICY.yaml` (+ `.policy-lock.json` holding `policyHash` and history) | onboard, promote, approved proposals | every stage, critic | `policyHash` |
| `TokenRegistryEntry` | `config/registries/evm_canonical_tokens.json`, `xrpl_issuers.json`, `flare_fassets.json` | owner, approved `registry-flag` proposals | S1 | `caip19` |
| `StrategyParams` | `config/strategy-params.json` | approved `param` proposals | S2, S3, lanes | `paramsHash` |
| `EpisodicTrace` | `state/traces/YYYY-MM-DD.jsonl` | `evaluateIntent` | slaMonitor, dreamer, briefing | `traceId` |
| `LedgerEntry` | `state/ledger.jsonl` → renders `LEDGER.md` | receipt reconciler | briefing, cash-gate | `txHash` |
| `SlaWindow` | `state/sla.jsonl` | slaMonitor | breaker, briefing | `windowStart` |
| `LearningProposal` | `.nim/proposals/<id>.md` + `state/proposals.jsonl` | dreamer | owner, `nim-skill propose` | `id` |
| `Lesson` (normalized) | `.nim/lessons.jsonl` (new records); legacy records read through an adapter | dreamer, agents | `nim-lessons check` | `id` |

## TypeScript types (source of truth; JSON Schema generated from these in M0)

```ts
// ---- primitives ----
type Caip2 = `eip155:${number}` | 'xrpl:0' | 'xrpl:1';
type Caip19 = string;                 // `${Caip2}/${ns}:${ref}`
type Amount = { raw: string; decimals: number }; // raw = bigint decimal string
type MicroUsd = number;               // integer; |v| < 9e15
type Bps = number;                    // integer
interface Envelope { v: 1; traceId: string; ts: number; chain: Caip2 }

// ---- 1. policy ----
type AutonomyLevel = 'LEVEL_1_DRAFT' | 'LEVEL_2_TRIAGE' | 'LEVEL_3_COORDINATE' | 'LEVEL_4_BOUNDED';
interface UserPolicy {
  v: 1;
  user: { id: string; autonomy: AutonomyLevel; regionMode: 'PERMISSIONLESS_GLOBAL' | 'STANDARD'; notify: string };
  accounts: {
    evm?: { delegatedEoa: `0x${string}`; chains: Caip2[]; sessionTtlH: number; maxFloatMicroUsd: MicroUsd };
    xrpl?: { masterVault: string; delegate: string; allowedTx: ('OfferCreate'|'AMMDeposit'|'AMMWithdraw'|'Payment'|'Batch')[] };
  };
  allowedTargets: Record<Caip2, `0x${string}`[]>;   // on-chain allowlist mirror; S5 checks this list against calldata
  guardrails: {
    autoApproveMaxMicroUsd: MicroUsd;     // 1_000_000_000 = $1,000
    minNetProfitMicroUsd: Record<Caip2, MicroUsd>; // net of receipt gas + L1 fee (01-B3)
    maxCrossChainCostBps: Bps;
    minRunwayMs: number;                   // replaces "<2 blocks" (01-A11)
    minHealthFactorBps: Bps;               // 14_000 = 1.40
    maxCbxrpClipMicroUsd: MicroUsd;
    cbbtcKinkUtilBps: Bps;                 // 8_200
    dailyBudgetMicroUsd: MicroUsd;         // gas + AI spend cap (PRD $5)
  };
  breakers: { maxConsecutiveReverts: number; maxSimVsRealBps: Bps; onBreach: 'PAUSE' | 'PAUSE_AND_REVOKE' };
  promotionGate: { fixturesPassed: 50; shadowHours: 72; simMatchBps: 9950 };
}

// ---- 2. registry ----
interface TokenRegistryEntry {
  caip19: Caip19; symbol: string; decimals: number;
  kind: 'native' | 'erc20' | 'xrpl-iou' | 'xrpl-mpt' | 'fasset';
  issuer?: string;                      // XRPL issuer r-address
  flags: { feeOnTransfer: boolean; rebasing: boolean; blacklistable: boolean;
           nonStandardEvents?: 'weth-deposit-withdrawal' | 'native-wrapper'; wrapperOf?: Caip19 };
  expected?: { resolver: string; value: string };   // e.g. FXRP via ContractRegistry
  verifiedBy: 'onchain-probe' | 'docs' | 'owner'; verifiedAt: number; evidence: string;
}

// ---- 3. candidate (normalized from every lane) ----
type Source = 'uniswapx' | 'across' | 'lifi' | 'near' | 'xrpl-clob-amm' | 'liquidation' | 'yield-rotation' | 'peg';
interface Leg { asset: Caip19; amount: Amount; recipient?: string }
interface IntentCandidate extends Envelope {
  source: Source; orderId: string; originChain: Caip2; destChain: Caip2;
  inputs: Leg[]; outputs: Leg[];          // outputs already decay-adjusted at `ts`
  deadlines: { exclusiveUntilMs?: number; fillDeadlineMs: number; decayStartBlock?: number };
  exclusivity?: { filler: string; overrideBps: Bps };   // decoded from encodedOrder (01-C8)
  rawRef: { kind: 'encodedOrder' | 'txHash' | 'apiId'; value: string };
}

// ---- 4. stage result ----
type ReasonCode =
  | 'OK'
  | 'REGISTRY_UNKNOWN_TOKEN' | 'REGISTRY_FLAGGED_TOKEN' | 'XRPL_ISSUER_MISMATCH' | 'DECODE_FAILED'
  | 'EXCLUSIVE_OTHER' | 'RUNWAY_LT_MIN' | 'ORIGIN_NOT_FINAL' | 'AMENDMENT_DISABLED'
  | 'NO_ROUTE' | 'FLASH_DEPTH_LT_NEED' | 'PROFIT_BELOW_FLOOR' | 'COST_BPS_ABOVE_MAX'
  | 'SIM_REVERT' | 'SIM_DELTA_MISMATCH' | 'XRPL_SIM_NOT_TESSUCCESS'
  | 'TARGET_NOT_ALLOWED' | 'SELECTOR_FORBIDDEN' | 'BUDGET_EXCEEDED' | 'LEVEL_FORBIDS' | 'BREAKER_OPEN' | 'POLICY_HASH_STALE'
  | 'RPC_ERROR' | 'TIMEOUT';
interface StageResult { stage: 1|2|3|4|5; ok: boolean; reason: ReasonCode; ms: number;
  metrics?: Record<string, string | number> }   // e.g. {runwayMs, netMicroUsd, gasUnits}

// ---- 5. decision ----
type Verdict = 'SHADOW_ONLY' | 'REJECTED_POLICY_VIOLATION' | 'REJECTED_UNPROFITABLE' | 'REQUIRE_HITL_APPROVAL' | 'AUTO_EXECUTE';
interface Decision {
  verdict: Verdict; policyHash: string; paramsHash: string;
  expectedNetMicroUsd: MicroUsd;            // PROJECTION ONLY, never summed (INV-03)
  costs: { dexMicroUsd: MicroUsd; flashMicroUsd: MicroUsd; jitMicroUsd: MicroUsd; gasMicroUsd: MicroUsd; proofMicroUsd: MicroUsd };
  simDeltas: { asset: Caip19; raw: string }[];  // measured in S4, signed
  plan?: { executor: string; calldataHash: string; gasLimit: string; flashSource: 'morpho'|'univ4'|'balancer'|'none' };
}

// ---- 6. ledger (receipts only) ----
interface LedgerEntry extends Envelope {
  txHash: string; block: number; status: 'success' | 'reverted';
  gasCostWei: string; l1FeeWei: string;
  tokenDeltas: { asset: Caip19; raw: string }[];  // net to {executor, eoa}; WETH Deposit/Withdrawal counted; wrappers excluded
  realizedNetMicroUsd: MicroUsd; priceSource: 'order-implied' | 'pool-twap' | 'chainlink' | 'unpriced';
  simVsRealBps: Bps;                               // feeds SlaWindow.simMatchBps
}

// ---- 7. trace (one line per candidate) ----
interface EpisodicTrace extends Envelope {
  lane: Source; level: AutonomyLevel;
  candidate: IntentCandidate; stages: StageResult[]; decision: Decision;
  outcome?: { kind: 'executed'; txHash: string } | { kind: 'hitl'; approved: boolean; byMs: number }
          | { kind: 'missed'; winner: string; winnerTx: string };   // from shadow-ledger.recordCompetitorWin
}

// ---- 8. SLA ----
interface SlaWindow { windowStart: number; windowMs: number;
  simMatchBps: Bps; consecutiveReverts: number; slippageBpsP95: Bps; quoteLatencyP99Ms: number;
  dailyCostMicroUsd: MicroUsd; utilizationBps: Bps;
  breach?: { metric: keyof Omit<SlaWindow,'windowStart'|'windowMs'|'breach'>; action: 'PAUSE' | 'PAUSE_AND_REVOKE' | 'DROP_RFQ' } }

// ---- 9. learning ----
type ProposalKind = 'param' | 'registry-flag' | 'regression-test' | 'skill-edit' | 'lane-toggle';
interface LearningProposal {
  id: string; createdAt: number; kind: ProposalKind;
  hypothesis: string;                         // 1 sentence, provisional
  evidenceTraceIds: string[];                 // ≥ 3 required (single anecdotes are rejected)
  metricBefore: Record<string, number>;       // e.g. {rejectRate_PROFIT_BELOW_FLOOR: 0.62}
  diff: { file: string; patch: string };      // unified diff vs current params/registry/SKILL.md/test
  replay?: { tracesReplayed: number; verdictFlips: number; expectedNetDeltaMicroUsd: MicroUsd }; // offline replay result
  status: 'provisional' | 'approved' | 'rejected' | 'expired';
  decidedBy?: 'owner'; decidedAt?: number; resultingPolicyHash?: string;
}

// normalized lesson (new records); legacy shapes A/B/... are read via adapter
interface Lesson {
  id: string; capturedAt: string; source: 'dreamer' | 'agent' | 'workspace-hook';
  severity: 'info' | 'warn' | 'error';
  triggerShape: { toolName: string; pathGlob: string; contentSignal: string };
  whatWentWrong: string; correctPattern: string;
  status: 'provisional' | 'approved'; evidence: string[];
}
```

## Why this schema is efficient
- **One trace line per candidate** (~1–2 KB). At about 50k candidates/day, that is ~75 MB/day, which daily rotation and 90-day retention keep manageable. `SHADOW_ONLY` rejects at S1/S2 store `stages` only, not the full candidate. The `rawRef` hash stands in for the order, which cuts the size about 10×.
- **The dreamer works by grouping**: `GROUP BY lane, stages[-1].reason` with no NLP. Replay is cheap because S1–S3 and S5 are pure functions of `(candidate, policy, params, cached pool state)`, so a proposal is tested by **re-running yesterday's traces** under the new params before the owner sees it.
- **The ledger is separate from traces**, so cash-gate and the briefing read about 100 lines/day, not 50k.
- **Legacy compatibility**: a single `readLesson(raw) → Lesson` adapter maps the ≥ 4 drifting shapes (01-C10). New writes always use `Lesson`.

## YAML mapping
`USER_POLICY.yaml` stays human-friendly, with dollar amounts and decimals as in PRD §8.3. `loadPolicy()` converts it to `UserPolicy` (micro-USD, bps, ms), validates it against the JSON Schema, computes `policyHash`, and refuses to start if the hash differs from `.policy-lock.json` without a matching approved proposal.
