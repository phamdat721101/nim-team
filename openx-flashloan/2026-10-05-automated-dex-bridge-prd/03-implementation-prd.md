# 03 — Implementation PRD

## Goal

Make `flashloan-agent bridge --config <bridge-config.json> --once` produce auditable `BridgeDecision` records from finalized Aave/Morpho scanner observations. It may simulate only after a plan is ready; it may broadcast only through the existing explicit `execute-auto` gate and a later operator authorization.

## Non-goals

- No public-mempool broadcast fallback.
- No generic Balancer callback or Uniswap v4 unlock execution in this phase.
- No fabricated candidates, prices, quotes, or profitability.
- No automatic contract deployment or executor capability activation.
- No pure circular DEX-arbitrage strategy in the liquidation bridge.

## Functional requirements

### FR-01 — Durable finalized-state discovery

- Bootstrap Aave and Morpho event history in bounded chunks.
- Persist candidate universe, checkpoint hash, and protocol cursor atomically.
- Rewind the finality window on checkpoint mismatch.
- Emit coverage telemetry: indexed borrowers, active positions, near-threshold positions, actionable positions, and per-protocol RPC failure count.

### FR-02 — Position enrichment

- Aave: resolve actual debt reserve, collateral reserve, token decimals, variable/stable debt, liquidation bonus, close factor, and flash premium at the source block.
- Morpho: resolve market parameters, borrow shares/assets, collateral, oracle, LLTV, repayable debt, and decimals at the source block.
- Reject ambiguity: multi-debt positions require an explicit single-leg selection policy or an executor capability for atomic multi-leg liquidation.

### FR-03 — Live valuation attestations

- Resolve token/USD and native-gas/USD values from configured primary/fallback sources.
- Require positive values, explicit decimals, observation block/time, and max-age checks.
- Reject an inconsistent primary/fallback price beyond configured divergence tolerance.
- Derive all USD values from integer token amounts and decimals; do not use implicit 18-decimal assumptions.

### FR-04 — Exact DEX route discovery

- Maintain a versioned allowlist of vetted quoters, routers, approval targets, fee tiers, and token-pair support.
- Call exact-input quote functions at the intended liquidation size; retain quote block and calldata.
- Calculate independent oracle-vs-quote impact, enforce liquidity/depth evidence, and set a separate execution `minAmountOut` buffer.
- Select the best single route first. Split routing is disabled unless the deployed executor selector exists and a fork test proves that exact transformer.

### FR-05 — Typed bridge and plan creation

- Normalize only complete enriched candidates and exact route quotes into existing `DynamicCandidate` and `RouteQuote` contracts.
- Reuse `buildDynamicPlan`, `evaluateRisk`, and executor validation; do not duplicate the close-factor, freshness, or allocation gates.
- Record a sanitized `BridgeDecision` for every observed candidate, including the exact block/rule that blocked it.

### FR-06 — Simulation and execution separation

- `bridge` defaults to read-only enrichment, quoting, valuation, plan construction, and optional public-RPC `eth_call` simulation.
- `execute-auto` remains the only broadcast command and requires existing wallet/executor/relay checks plus an immediately preceding simulation.
- A receipt with unknown profit valuation persists the existing execution halt.

## Proposed module ownership

| Target module | Responsibility | Existing dependency |
|---|---|---|
| `src/bridge/enricher.ts` | Convert scan candidates into exact protocol positions | `ArbitrumScanner`, protocol ABIs |
| `src/bridge/oracles.ts` | Validate live price/gas attestations | `DynamicCandidate`, config |
| `src/bridge/quote-coordinator.ts` | Query allowlisted venues and calculate actual impact | `ConfiguredRouteSolver`, `RouteQuote` |
| `src/bridge/decision.ts` | Produce sanitized blocked/rejected/ready decisions | `NimRuntimeMemory` |
| `src/bridge/orchestrator.ts` | Coordinate read-only bridge stages | `buildDynamicPlan`, `evaluateRisk` |
| `src/cli.ts` | Add `bridge`; preserve explicit execution separation | existing CLI commands |

New modules are design targets, not existing symbols. The source-compile contract intentionally names only current dependencies until implementation lands.

## Configuration contract

```json
{
  "chainId": 42161,
  "minNetProfitUsd": 50,
  "maxPriceImpactBps": 200,
  "maxOracleAgeSeconds": 60,
  "maxOracleDivergenceBps": 50,
  "maxProposalBlockAge": 1,
  "protocols": ["aave-v3", "morpho-blue"],
  "venues": ["uniswap-v3", "camelot-v3"],
  "splitRoutes": false,
  "execution": { "mode": "simulate" }
}
```

Secrets remain environment-only. Configuration must reference secret names or endpoint identifiers, never their values.

## Definition of done

- All edge proofs in `04-e2e-delivery-contract.md` pass.
- Source contract `08-automated-dex-bridge.spec.json` compiles with no hallucinated symbols.
- Gstack review is re-scored with implementation evidence; no cosmetic score uplift is allowed.
- A public-RPC bridge run can emit valid `blocked`/`rejected` records without a wallet.
- A fork test proves a real or faithful fixture liquidation from discovery through receipt valuation without a public broadcast.
