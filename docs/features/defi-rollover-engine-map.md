# System Map: defi-rollover-engine

```json nim-deliver
{
  "featureId": "defi-rollover-engine",
  "taskType": "feature",
  "status": "Approved",
  "input": {
    "entrypoint": "https://gateway.openx.ai:7411/mcp/tools/execute_rollover_batch",
    "payload": "SignedRolloverIntent { cardId: string, calldataBundle: { to: Address, data: Hex }, agentSessionSignature: Hex }"
  },
  "processing": {
    "apiHops": [
      "OpenX Gateway (:7411) WebMCP Stream",
      "Redis Ephemeral State Buffer",
      "In-Memory revm EVM State Fork",
      "Titan Builder / Flashbots Private RPC Endpoint",
      "Arbitrum One Nitro Sequencer (:42161)"
    ],
    "datastores": [
      "Redis Cluster (:6379, 12-second TTL for Decision Context Cards)",
      "Arbitrum Nitro RPC Cache (:8547, state diffs)"
    ],
    "services": [
      "Morpho Blue Arbitrum (0xbbBBbbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb)",
      "Balancer V2 Vault Arbitrum (0xBA12222222228d8Ba5314F454642020484436718)",
      "Pendle Router V4 Arbitrum (0x888888888889758F76e7103c6CbF23ABbF58F946)",
      "ArbitrumRolloverSessionGuard (Stylus Rust / WASM Deployment)"
    ]
  },
  "output": {
    "state": "REFINANCED_CONFIRMED",
    "transitions": [
      "MONITORING_EQUILIBRIUM",
      "KINK_BREACH_DETECTED",
      "CONTEXT_CARD_SYNTHESIZED",
      "REVM_PREFLIGHT_VERIFIED",
      "DISPATCHED_PRIVATE_RPC",
      "REFINANCED_CONFIRMED"
    ]
  },
  "seams": [
    {
      "id": "seam-1-gateway-to-redis",
      "description": "Gateway caches pre-labeled 118-token context cards with 12-second TTL",
      "source": "OpenX Context Synthesizer",
      "destination": "Redis Cluster (:6379)",
      "contract": "JSON-encoded RolloverDecisionContextCard with expiration matching block time"
    },
    {
      "id": "seam-2-redis-to-revm",
      "description": "Pre-flight simulation engine queries state and validates execution path in-memory",
      "source": "Redis Telemetry Buffer",
      "destination": "revm Arbitrum State Fork",
      "contract": "Simulation input vector with zero-slippage constraint and exact gas estimation"
    },
    {
      "id": "seam-3-safe-module-to-stylus-guard",
      "description": "Safe Smart Account dispatches execution calldata to Stylus WASM guard",
      "source": "Gnosis Safe v1.4.1 Zodiac Module",
      "destination": "ArbitrumRolloverSessionGuard (Stylus Rust)",
      "contract": "checkTransaction call verifying target whitelist, selector whitelist, and health snapshot"
    },
    {
      "id": "seam-4-stylus-guard-to-morpho",
      "description": "Stylus guard validates post-execution health factor across Morpho Blue positions",
      "source": "ArbitrumRolloverSessionGuard",
      "destination": "Morpho Blue Arbitrum (0xbbBBbbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb)",
      "contract": "position and market queries verifying healthAfter >= healthBefore >= 1.15e18"
    },
    {
      "id": "seam-5-private-rpc-to-sequencer",
      "description": "Gateway routes signed atomic batch to private builder RPC to eliminate MEV sandwiching",
      "source": "Gateway Execution Dispatcher",
      "destination": "Titan Builder / Flashbots Arbitrum RPC",
      "contract": "eth_sendBundle or eth_sendRawTransaction with private inclusion guarantee"
    }
  ],
  "edgeProofs": [
    {
      "id": "proof-1-utilization-kink-breach-detection",
      "description": "Detects pool utilization exceeding 90% and emits high-urgency context card within 250ms",
      "command": "curl -s http://localhost:7411/mcp/tools/inspect_rollover_opportunities | jq .critical_count"
    },
    {
      "id": "proof-2-zero-slippage-revm-simulation-gate",
      "description": "Pre-flight revm simulation blocks any flashloan route experiencing >0.15% DEX price impact",
      "command": "cargo test --package revm-verifier test_max_slippage_rejection"
    },
    {
      "id": "proof-3-stylus-guard-health-invariant-enforcement",
      "description": "ArbitrumRolloverSessionGuard reverts immediately if post-execution health factor degrades",
      "command": "cargo test --package stylus-session-guard test_health_factor_degraded_reverts"
    },
    {
      "id": "proof-4-session-key-unauthorized-target-rejection",
      "description": "Stylus guard blocks any external transfer, unapproved selector, or non-whitelisted target contract",
      "command": "cargo test --package stylus-session-guard test_unauthorized_target_reverts"
    },
    {
      "id": "proof-5-balancer-flashloan-atomic-settlement",
      "description": "Proves atomic execution of flashloan borrow, debt payoff, collateral swap, and loan re-establishment in single tx",
      "command": "forge test --match-contract BalancerMorphoRolloverTest"
    }
  ]
}
```

## Input Flow

The primary entrypoint is the OpenX Gateway WebMCP tool `execute_rollover_batch`. The input payload contains the cryptographic signature from the agent's scoped session key, the verified context card ID, and the deterministic multicall calldata bundle targeting the `OpenXRolloverRouter`.

## Processing Pipeline

1. **Ingestion & Labeling**: The streaming engine monitors Arbitrum Nitro RPC blocks for pool utilization kink breaches ($U > 90\%$) or approaching maturity horizons ($T < 72\text{h}$).
2. **Context Synthesis**: When triggered, a 118-token `DecisionContextCard` is stored in Redis with a 12-second TTL matching block validity.
3. **Pre-Flight Sandbox Verification**: The candidate route is executed in an in-memory `revm` state fork against the latest block. Slippage, post-execution health, and gas costs are verified deterministically.
4. **Execution Gate**: The agent signs the payload with its delegated burner session key.
5. **On-Chain Policy Guard**: `ArbitrumRolloverSessionGuard` (Stylus Rust) validates that the target contract is whitelisted, the function selector is valid, and the cardinal rule $H_{\text{after}} \ge H_{\text{before}} \ge 1.15$ holds.
6. **Settlement**: The transaction is dispatched through private builder relays (Titan / Flashbots) to eliminate public mempool front-running.

## Output State

- **Successful State**: `REFINANCED_CONFIRMED`. The old high-interest loan is extinguished, the new debt is borrowed at base rate (5–6% APY), collateral is securely transferred, and the flashloan is repaid with $0 net out-of-pocket cash from the user.
- **Controlled Reversion States**: `REVERT_SLIPPAGE_EXCEEDED`, `REVERT_HEALTH_DEGRADED`, `REVERT_ORACLE_DESYNC`. Zero capital is lost.
