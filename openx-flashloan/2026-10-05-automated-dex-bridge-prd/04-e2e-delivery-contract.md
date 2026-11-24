# 04 — E2E Delivery Contract

## Nim-deliver System Map

```json nim-deliver
{
  "featureId": "automated-dex-bridge",
  "taskType": "feature",
  "status": "Planned — implementation and E2E evidence pending",
  "input": {
    "entrypoint": "bridge --config <bridge-config.json> --once",
    "payload": "finalized ScanEnvelope candidates, secret-free bridge config, live read-only RPC and oracle/quote evidence"
  },
  "processing": {
    "apiHops": ["Arbitrum RPC: finalized logs, position state, token metadata, price feeds, exact quotes, eth_call, estimateGas", "private relay only after final gate"],
    "datastores": ["reorg-aware scan state", "sanitized bridge decisions", "Nim memory and lessons", "daily-loss ledger"],
    "services": ["Aave v3", "Morpho Blue", "allowlisted DEX quoters", "price attestations", "FlashLoanExecutor"]
  },
  "output": {
    "state": "BridgeDecision blocked|rejected|ready and, only when separately enabled, ExecutionReceipt",
    "transitions": ["finalized observation -> enriched position", "enriched position -> exact quote + value attestations", "evidence -> plan|rejection", "plan -> simulation -> risk gate -> final preflight -> private relay", "unknown receipt valuation -> persistent halt"]
  },
  "seams": [
    { "id": "EDGE-01", "description": "Reorg-safe discovery emits only finalized, block-hashed candidates." },
    { "id": "EDGE-02", "description": "Enrichment resolves exact debt/collateral/decimals or blocks ambiguous positions." },
    { "id": "EDGE-03", "description": "Quote and price evidence are same-window, fresh, allowlisted, and independently impact-checked." },
    { "id": "EDGE-04", "description": "Only executor-proven selectors encode calldata; unsupported callbacks cannot cross the bridge." },
    { "id": "EDGE-05", "description": "Final simulation, owner/bytecode checks, private relay, and receipt valuation precede/guard every irreversible send." }
  ]
}
```

## E2E proof matrix

| Edge | Fixture / environment | Assertion | No-send proof |
|---|---|---|---|
| EDGE-01 | Reorged checkpoint fixture plus public-RPC smoke | Cursor rewinds and no unfinalized record becomes `ready` | Wallet client is never constructed |
| EDGE-02 | Aave healthy, Aave liquidatable, Morpho near-threshold, and multi-debt fixtures | Correct token decimals, close factor, bonus, and ambiguity rejection | No calldata for healthy/ambiguous cases |
| EDGE-03 | Quoter fixture with shallow and deep pools plus stale/divergent oracle cases | Exact-size quote, real impact, freshness, and minimum net-profit rules | Rejected decision carries reason codes |
| EDGE-04 | Fork executor with one supported and one unsupported selector | Unsupported split/callback plan is blocked before `eth_call` | No relay request |
| EDGE-05 | Private-relay stub and receipt fixtures | Final simulation runs immediately before send; unknown realized P&L halts future sends | Stub records no public-RPC broadcast |

## Required commands after implementation

```bash
npm test
npm run typecheck
node dist/cli.js bridge --config fixtures/bridge-no-wallet.json --once
node dist/cli.js bridge --config fixtures/bridge-fork.json --once --simulate
nim-skill deliver verify --map docs/features/automated-dex-bridge-map.md
```

The final command is intentionally not runnable today because the bridge modules and executable edge markers do not yet exist. Its expected future role is a strict gate, not a ceremonial report.

## Verification status at PRD handoff

| Check | Result | Interpretation |
|---|---|---|
| Source-contract compile | PASS — 9 current symbols, 0 hallucinations | The PRD is anchored to real runtime seams rather than invented APIs |
| Existing runtime unit tests | PASS — 28 pass, 2 skipped | Baseline behavior did not regress while writing this package |
| Existing runtime typecheck | PASS | Current TypeScript contract is internally consistent |
| Existing nim-deliver preflight | BLOCKED | `.nim/deliver/default-contract.json` and a nim-deliver workrule entry are absent; tests alone are insufficient delivery evidence |
| Bridge E2E verification | PENDING IMPLEMENTATION | New bridge modules, fixtures, EDGE markers, and fork evidence do not exist yet |

The missing delivery contract is itself a prerequisite. Add a secret-free environment contract and a delivery-scoped workrule record before claiming even the current runtime satisfies nim-deliver; do not weaken the check.

## Environment contract

| Key / dependency | Required phase | Rule |
|---|---|---|
| Public RPC | discovery, quote, simulation | HTTPS, correct chain, rate-limit telemetry |
| Price / quote sources | valuation | live data, explicit block/time, staleness and divergence checks |
| `FLASH_EXECUTOR_ADDRESS` | simulation and send | deployed bytecode and approved selector required |
| `OPERATOR_PRIVATE_KEY` | send only | never placed in config, fixtures, logs, or markdown |
| `PRIVATE_RELAY_URL` | send only | HTTPS and never replaced with public broadcast fallback |
| `MIN_NET_PROFIT_USD` | plan gate | must be `50` or higher for this objective |

## Acceptance gates

1. **Design gate:** schema compile passes and Gstack review is honest about remaining business/operational gaps.
2. **Read-only gate:** bridge produces reason-coded decisions against fixtures and public RPC without credentials.
3. **Fork gate:** every ready plan succeeds in exact simulation; healthy, stale, shallow, and unsupported paths fail before send.
4. **Relay gate:** private-relay-only behavior is asserted by a stub.
5. **Operator gate:** a human explicitly approves a funded dedicated-wallet pilot after reviewing all evidence.
