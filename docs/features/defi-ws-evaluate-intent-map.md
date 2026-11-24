# System Map: defi-ws-evaluate-intent

Spec: [research/all-defi-protocol/2026-11-22-ai-native-defi-workspace-spec/04-module-io-contracts.md](../../research/all-defi-protocol/2026-11-22-ai-native-defi-workspace-spec/04-module-io-contracts.md). Types: file 03.

```json nim-deliver
{
  "featureId": "defi-ws-evaluate-intent",
  "taskType": "feature",
  "status": "Done",
  "input": {
    "entrypoint": "defi-workspace/mcp-server/src/analyzer/evaluateIntent.ts#evaluateIntent",
    "payload": "IntentCandidate { v, traceId, ts, chain: Caip2, source, orderId, originChain, destChain, inputs: Leg[], outputs: Leg[], deadlines{exclusiveUntilMs?, fillDeadlineMs, decayStartBlock?}, exclusivity?{filler, overrideBps}, rawRef } + ctx{policy: UserPolicy, params: StrategyParams, registry, rpc, clock, state: PoolStateCache}"
  },
  "processing": {
    "apiHops": [
      "UniswapX orders API https://api.uniswap.org/v2/orders (<=4 RPS, lane adapter)",
      "Base JSON-RPC eth_call with stateOverride (S4)",
      "Arbitrum JSON-RPC eth_call with stateOverride (S4)",
      "XRPL simulate RPC wss://xrplcluster.com (S4 XRPL)",
      "XRPL feature RPC (S2 amendment gate)"
    ],
    "datastores": [
      "defi-workspace/config/USER_POLICY.yaml + .policy-lock.json (policyHash)",
      "defi-workspace/config/registries/*.json (TokenRegistryEntry)",
      "defi-workspace/config/strategy-params.json (paramsHash)",
      "defi-workspace/state/traces/YYYY-MM-DD.jsonl (EpisodicTrace, append-only)",
      "defi-workspace/state/sla.jsonl (SlaWindow)"
    ],
    "services": [
      "S1 decode (pure) - registry filter",
      "S2 finality (pure) - exclusivity + runwayMs + amendment gate",
      "S3 solve (pure over PoolStateCache) - bigint route + flash source order",
      "S4 simulate (effectful, runHarnessed) - balance-delta measurement",
      "S5 symbolicCritic (pure, total) - ordered decision table",
      "slaMonitor (online breaker, wraps flashloan-skill risk/loss-ledger)"
    ]
  },
  "output": {
    "state": "EpisodicTrace appended with Decision.verdict in {SHADOW_ONLY, REJECTED_POLICY_VIOLATION, REJECTED_UNPROFITABLE, REQUIRE_HITL_APPROVAL, AUTO_EXECUTE}",
    "transitions": [
      "RECEIVED -> S1_PASS | REJECTED(REGISTRY_*|DECODE_FAILED)",
      "S1_PASS -> S2_PASS | REJECTED(EXCLUSIVE_OTHER|RUNWAY_LT_MIN|ORIGIN_NOT_FINAL|AMENDMENT_DISABLED)",
      "S2_PASS -> S3_PASS | REJECTED(NO_ROUTE|FLASH_DEPTH_LT_NEED|PROFIT_BELOW_FLOOR|COST_BPS_ABOVE_MAX)",
      "S3_PASS -> S4_PASS | REJECTED(SIM_REVERT|SIM_DELTA_MISMATCH|XRPL_SIM_NOT_TESSUCCESS|TIMEOUT|RPC_ERROR)",
      "S4_PASS -> DECIDED(verdict) via critic table rows 1-9",
      "ANY -> TRACED (always; trace write failure = daemon halt)"
    ]
  },
  "seams": [
    {
      "id": "SEAM-01",
      "description": "Lane adapter -> IntentCandidate decode (encodedOrder override bps, decay)"
    },
    {
      "id": "SEAM-02",
      "description": "PoolStateCache staleness between S3 solve and S4 sim"
    },
    {
      "id": "SEAM-03",
      "description": "RPC pool for eth_call/simulate (timeouts, 403 archive, 429)"
    },
    {
      "id": "SEAM-04",
      "description": "policyHash lock vs live USER_POLICY.yaml (hot reload race)"
    },
    {
      "id": "SEAM-05",
      "description": "Trace JSONL append (disk full / concurrent writers)"
    }
  ],
  "edgeProofs": [
    {
      "edgeId": "EDGE-01",
      "seamId": "SEAM-01",
      "sourceFiles": [
        "defi-workspace/mcp-server/test/pipeline.test.ts",
        "scripts/lib/uniswapx-order-decode.ts"
      ],
      "logMarker": "EDGE-01:",
      "command": "cd defi-workspace && node --import tsx --test --test-name-pattern='EDGE-01' mcp-server/test/pipeline.test.ts",
      "case": "override bps only in encoded calldata (real Base fill 0xbdb16aa4\u2026, 25 bps); OVERRIDE before decayStart, POST_EXCL after"
    },
    {
      "edgeId": "EDGE-02",
      "seamId": "SEAM-02",
      "sourceFiles": [
        "defi-workspace/mcp-server/test/pipeline.test.ts"
      ],
      "logMarker": "EDGE-02b:",
      "command": "cd defi-workspace && node --import tsx --test --test-name-pattern='EDGE-02' mcp-server/test/pipeline.test.ts",
      "case": "pool moves between quote and sim: small move -> REJECTED_UNPROFITABLE on measured net; large -> SIM_DELTA_MISMATCH; never AUTO_EXECUTE"
    },
    {
      "edgeId": "EDGE-03",
      "seamId": "SEAM-03",
      "sourceFiles": [
        "defi-workspace/mcp-server/test/pipeline.test.ts"
      ],
      "logMarker": "EDGE-03:",
      "command": "cd defi-workspace && node --import tsx --test --test-name-pattern='EDGE-03' mcp-server/test/pipeline.test.ts",
      "case": "RPC timeout -> TIMEOUT stage, rejected"
    },
    {
      "edgeId": "EDGE-04",
      "seamId": "SEAM-04",
      "sourceFiles": [
        "defi-workspace/mcp-server/test/pipeline.test.ts",
        "defi-workspace/mcp-server/src/config/loadPolicy.ts"
      ],
      "logMarker": "EDGE-04:",
      "command": "cd defi-workspace && node --import tsx --test --test-name-pattern='EDGE-04' mcp-server/test/pipeline.test.ts",
      "case": "USER_POLICY.yaml edited without owner re-lock -> POLICY_HASH_STALE, refuses to load"
    },
    {
      "edgeId": "EDGE-05",
      "seamId": "SEAM-05",
      "sourceFiles": [
        "defi-workspace/mcp-server/test/pipeline.test.ts",
        "defi-workspace/scripts/daemon.ts"
      ],
      "logMarker": "EDGE-05",
      "command": "cd defi-workspace && node --import tsx --test --test-name-pattern='EDGE-05' mcp-server/test/pipeline.test.ts",
      "case": "trace append fails -> throws; daemon writes HALT"
    }
  ]
}
```

## Input Flow

Lane adapters normalize UniswapX, Across, LI.FI, liquidation, yield and XRPL CLOB/AMM signals into `IntentCandidate`. The candidate carries CAIP-19 assets, bigint string amounts and millisecond deadlines. `ctx` is loaded once per policy or params hash.

## Processing Pipeline

Stages S1 through S5 run in order. The first failing stage aborts and writes a trace. S1–S3 and S5 are pure functions, so traces can be replayed offline. S4 is the only stage that makes network calls; it is wrapped in `runHarnessed` with retry and a circuit breaker.

## Output State

Every candidate produces exactly one `EpisodicTrace`. Executable verdicts go to `evmExecutor`/`xrplExecutor` with the same `policyHash`. Receipts then go to `reconcile` → `LedgerEntry`.
