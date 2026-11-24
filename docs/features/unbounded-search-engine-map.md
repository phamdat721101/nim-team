# System Map: unbounded-search-engine

```json nim-deliver
{
  "featureId": "unbounded-search-engine",
  "taskType": "feature",
  "status": "Done",
  "input": {
    "entrypoint": "scripts/unbounded-search-engine.ts",
    "payload": "DiscoveryEngineConfig { minConfidenceThreshold: number, maxDailySignals: number, rpcEndpoints: Record<string, string>, quarantineDir: string, stagingDir: string, researchDir: string, dryRun?: boolean }"
  },
  "processing": {
    "apiHops": [
      "DefiLlama REST API (https://api.llama.fi)",
      "DexScreener Stream API (https://api.dexscreener.com)",
      "Snapshot Hub GraphQL (https://hub.snapshot.org/graphql)",
      "Base JSON-RPC Node (https://mainnet.base.org)",
      "Arbitrum Nitro RPC (https://arb1.arbitrum.io/rpc)",
      "XRPL Cluster WebSocket (wss://xrplcluster.com)"
    ],
    "datastores": [
      "_ingest/signals/ (ephemeral raw signal firehose JSON)",
      "_ingest/quarantine/ (boundary schema rejection quarantine)",
      ".nim-memory/ (cited durable facts and observation records)",
      "research/ (canonical markdown documentation artifacts)",
      "research-data.js (offline dashboard reader bundle)"
    ],
    "services": [
      "UnboundedSearchEngine Ingest Coordinator",
      "SignalLead Schema Boundary Validator",
      "OnChainBytecodeVerificationGate",
      "CircuitBreaker & Exponential Backoff Resilience Layer",
      "ResearchArtifactPromoter"
    ]
  },
  "output": {
    "state": "VERIFIED_RESEARCH_PROMOTED",
    "transitions": [
      "IDLE_STANDBY",
      "SIGNALS_INGESTED",
      "SCHEMA_NORMALIZED",
      "BYTECODE_VERIFIED",
      "RESEARCH_SYNTHESIZED",
      "VERIFIED_RESEARCH_PROMOTED"
    ]
  },
  "seams": [
    {
      "id": "seam-1-external-firehose-to-ingest",
      "description": "Ingests raw high-volume external signals from DefiLlama, DexScreener, Snapshot DAO, and developer social feeds into ephemeral staging queue"
    },
    {
      "id": "seam-2-ingest-to-schema-normalizer",
      "description": "Validates and normalizes raw payloads into typed SignalLead contracts, routing malformed inputs to quarantine"
    },
    {
      "id": "seam-3-normalizer-to-verification-pipeline",
      "description": "Dispatches deterministic on-chain RPC checks (eth_getCode, gateway_balances) and GitHub source verification"
    },
    {
      "id": "seam-4-verifier-to-research-synthesizer",
      "description": "Synthesizes verified technical features, fee invariants, and integration blueprints into canonical markdown artifacts"
    },
    {
      "id": "seam-5-synthesizer-to-knowledge-commit",
      "description": "Commits cited observation facts to .nim-memory knowledge store and rebuilds dashboard research-data.js"
    }
  ],
  "edgeProofs": [
    {
      "edgeId": "EDGE-01",
      "seamId": "seam-1-external-firehose-to-ingest",
      "command": "cd scripts && npx tsx smoke-unbounded-search-engine.ts --edge EDGE-01",
      "logMarker": "[EDGE-01:NETWORK_DROP_RECOVERED]",
      "sourceFiles": [
        "scripts/unbounded-search-engine.ts",
        "scripts/smoke-unbounded-search-engine.ts"
      ]
    },
    {
      "edgeId": "EDGE-02",
      "seamId": "seam-3-normalizer-to-verification-pipeline",
      "command": "cd scripts && npx tsx smoke-unbounded-search-engine.ts --edge EDGE-02",
      "logMarker": "[EDGE-02:RPC_TIMEOUT_CIRCUIT_TRIPPED]",
      "sourceFiles": [
        "scripts/unbounded-search-engine.ts",
        "scripts/smoke-unbounded-search-engine.ts"
      ]
    },
    {
      "edgeId": "EDGE-03",
      "seamId": "seam-3-normalizer-to-verification-pipeline",
      "command": "cd scripts && npx tsx smoke-unbounded-search-engine.ts --edge EDGE-03",
      "logMarker": "[EDGE-03:STATE_DESYNC_OVERRULED_BY_BYTECODE]",
      "sourceFiles": [
        "scripts/unbounded-search-engine.ts",
        "scripts/smoke-unbounded-search-engine.ts"
      ]
    },
    {
      "edgeId": "EDGE-04",
      "seamId": "seam-2-ingest-to-schema-normalizer",
      "command": "cd scripts && npx tsx smoke-unbounded-search-engine.ts --edge EDGE-04",
      "logMarker": "[EDGE-04:BOUNDARY_INPUT_QUARANTINED]",
      "sourceFiles": [
        "scripts/unbounded-search-engine.ts",
        "scripts/smoke-unbounded-search-engine.ts"
      ]
    },
    {
      "edgeId": "EDGE-05",
      "seamId": "seam-4-verifier-to-research-synthesizer",
      "command": "cd scripts && npx tsx smoke-unbounded-search-engine.ts --edge EDGE-05",
      "logMarker": "[EDGE-05:ATOMIC_CLEANUP_SUCCESSFUL]",
      "sourceFiles": [
        "scripts/unbounded-search-engine.ts",
        "scripts/smoke-unbounded-search-engine.ts"
      ]
    }
  ]
}
```

## Input Flow

The primary entrypoint is `UnboundedSearchEngine.executeDiscoveryRun(config)`. The input config specifies target chains, statutory fee bounds, RPC provider endpoints, and quarantine boundaries.

## Processing Pipeline

1. **Ingest Phase (Seam 1):** Scrapes multi-channel external streams (DefiLlama new protocols, DexScreener dynamic token pools, Snapshot DAO active governance proposals, and developer feeds).
2. **Normalization & Schema Validation (Seam 2):** Parses payloads into typed `SignalLead` objects. Toxic, empty, or unparseable payloads are isolated to `_ingest/quarantine/` without throwing unhandled exceptions.
3. **On-Chain & Bytecode Verification (Seam 3):** Dispatches deterministic verification tasks (`RPC_BYTECODE_PROBE`, `RPC_STATE_CHECK`). If social hype claims a contract is live on Base/Arbitrum, but `eth_getCode` returns empty bytecode (`0x`), the candidate is flagged as `REJECTED_EMPTY_BYTECODE` and discarded from execution pipelines.
4. **Research Synthesis (Seam 4):** Formats verified candidates into numbered Markdown files with empirical provenance citations, architecture comparison matrices, and product integration blueprints.
5. **Durable Knowledge Commit (Seam 5):** Ingests handoff documentation, compiles AST dependencies into specification envelopes, commits facts to `.nim-memory/`, and updates `research-data.js`.

## Output State

- **Success:** `VERIFIED_RESEARCH_PROMOTED`. Signals are vetted, on-chain bytecode is verified, and facts are committed.
- **Controlled Rejections:** `REJECTED_UNVERIFIED_CLAIM`, `QUARANTINED_MALFORMED_INPUT`. Zero corrupt state written to production systems.
