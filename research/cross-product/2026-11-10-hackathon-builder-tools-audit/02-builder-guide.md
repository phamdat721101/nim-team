# How these tools can support a hackathon builder

These are proposed demo paths based on inspected code. Event eligibility, sponsor requirements, demand and hosted availability were not investigated here.

## Choose one complete demo

| Demo | Reuse | Small builder-owned addition | Proof to show judges |
| --- | --- | --- | --- |
| Borrower position explainer | HyperMove finance capabilities + positions; optional local rollover comparison | Wallet/account input and a clear position/risk card | Pinned block/ledger, debt/collateral units, partial coverage, hold baseline, explicit read-only result |
| Rate transparency board | `finance_get_lending_rates_v1` | Filters and a table grouped by rate kind | Posted-variable vs realized-trailing vs observed-loan-range vs documented-headline, timestamps, bridge requirements and missing archive coverage |
| Route evidence explorer | Flashloan discovery, snapshot, split solver, simulation | Route graph and a truthful failure explanation | Pool identity, snapshot hash, funding/fee assumptions, simulation fidelity, repayment arithmetic |
| Paper prediction assistant | rollover optional Limitless prediction lane | Paper order preview and reconciliation UI | Exact raw amounts, fee reserve, plan hash, hypothetical result; paper mode |
| Agent retrospective | Dream Cycle + nim knowledge lifecycle | Episode viewer and evidence-linked insights | Episode → grounded fact/provisional inference → owner-reviewed procedure boundary |

The borrower explainer is the lowest-integration hypothesis because it avoids execution custody and can expose existing reports directly. That is an engineering judgment, not validated demand. See [finance MCP catalog](../../../../../hypermove/hypermove-app/src/lib/mcp/flashloan/finance/tools.ts), [rates service](../../../../../hypermove/hypermove-app/src/lib/mcp/flashloan/finance/rates.ts), [finance planner](../../../../../openx/rollover-skill/src/finance/planner.ts), [rollover README](../../../../../openx/rollover-skill/README.md) and [Dream Cycle catalog](../../../../../hypermove/hypermove-app/src/lib/mcp/tools.ts).

## Minimal integration sequence

1. Connect through an MCP client and inspect the selected endpoint's `tools/list`. Public stateless and authenticated tools are separate; discover availability and authentication instead of assuming the historical 15-tool catalog includes Finance.
2. For Finance, call `finance_get_capabilities_v1`. Use the returned current `contractDigest`; obtain `ratesContractDigest` from its warnings for rates. Select a network/operation the response admits.
3. Use the advertised JSON Schema to construct `finance_get_positions_v1` or `finance_get_lending_rates_v1`; preserve quantities as schema-defined strings and do not invent a request envelope from a prompt.
4. If positions return a job, poll `finance_get_job_v1`; fetch its owned artifact through `finance_get_action_status_v1` using `resultRef`. Display gaps and freshness alongside the result. `SUCCEEDED` means the research artifact is ready.
5. If execution is part of the demo, move to local rollover configuration, simulation, exact-plan approval and reconciliation. The model does not write calldata and HyperMove research does not acquire signing authority.

Source contracts: [finance MCP catalog](../../../../../hypermove/hypermove-app/src/lib/mcp/flashloan/finance/tools.ts), [finance worker](../../../../../hypermove/hypermove-app/src/lib/mcp/flashloan/finance/engine.ts), [FinanceRuntime](../../../../../openx/rollover-skill/src/finance/runtime.ts), [owner policy](../../../../../openx/rollover-skill/src/finance/config.ts).

Example agent prompt:

```text
Inspect the Finance MCP tool schemas and current capabilities. For my supplied
account, report admitted lending positions at a pinned block or validated ledger.
Show debt, collateral, coverage gaps and observation time. Compare rates only
within the same rate kind. Do not prepare, approve or send an action.
```

Flashloan research path uses the authenticated catalog's `flashloan_discover_arbitrage_pools`, `flashloan_ingest_l2_tickmap_and_reserves`, `flashloan_solve_dynamic_route_split`, `flashloan_simulate_atomic_revm` and `flashloan_research_job`. Public tool names must come from the public catalog itself. Treat provider rankings as discovery leads, then independently verify pools and funding. [authenticated flashloan catalog](../../../../../hypermove/hypermove-app/src/lib/mcp/flashloan/tools.ts), [public MCP transport](../../../../../hypermove/hypermove-app/src/lib/mcp/flashloan/public-mcp.ts).

## Builder setup and dependencies

For a **new isolated** rollover checkout of `90b5005`:

```sh
npm ci
npm run build
node dist/agent-cli.js install
node --test dist/test/finance-contract.test.js
```

Node 20+, Rust and Foundry are needed for the broader toolkit. Full native finance checks use `npm run finance:test` and require its local-chain/Forge prerequisites. The installed skill packages the pinned finance schema and vectors. Preserve a dedicated checkout rather than switching a dirty branch blindly. These commands are documented setup, not an approved reusable procedure. [rollover README](../../../../../openx/rollover-skill/README.md).

The local Finance CLI accepts one schema-valid JSON request:

```sh
node dist/finance/cli.js --config <owner-profile.json> --adapters <adapters.json> < request.json
```

It exits 0 for ok, 2 for blocked and 1 for failure. Finance is default-off and uses an owner policy and explicit adapters. A blank sample is not a usable signer configuration. Source: [finance CLI](../../../../../openx/rollover-skill/src/finance/cli.ts), [owner policy](../../../../../openx/rollover-skill/src/finance/config.ts).

For HyperMove, start from an exact source/release manifest containing the newer local Finance files. Its ordinary remote commit is insufficient. Finance requires MCP gateway enablement plus `FEATURE_MCP_FINANCE_V1=true`; rates are available when Finance is enabled unless `FINANCE_RATES_V1=false`. Configured RPCs, allowlisted markets/venues, authentication, worker and storage are separate dependencies. A rate window needs appropriate archive/checkpoint support. Read the actual capability response before relying on XRPL amendments or a given chain. [feature flags](../../../../../hypermove/hypermove-app/src/lib/platform-flag.ts), [rates service](../../../../../hypermove/hypermove-app/src/lib/mcp/flashloan/finance/rates.ts), [finance worker](../../../../../hypermove/hypermove-app/src/lib/mcp/flashloan/finance/engine.ts).

## What nim adds during the build

| Primitive | Useful intervention | Evidence boundary |
| --- | --- | --- |
| errorHandler | Distinguish invalid requests, contract mismatch and auth from retryable upstream failures | Retry policy follows classification; a broad timeout label can hide a contract revert |
| strict enforcer | Reject invalid schema, false success, broken dependency references and absent artifacts | A document/test pass proves only the declared checks |
| verify memory | Reuse verification only for the same content/configuration digest and appropriate TTL | Does not refresh live market state |
| `harness.knowledge` | Ingest cited sources, query then hydrate, retain episodes and provisional learning | Generated procedures require owner approval |
| prefix cache | Keep policies/contracts stable first; variable inputs last | Stable byte equality is not measured provider cache savings |
| errors-only logCompact | Keep error context while preserving raw local artifacts | It can drop successful counts; store structured test results separately |
| workspace + workrule | Preserve dirty work, detect overlap, check essential scope and log actual help | Checklist completion is not an automated correctness proof |

Demonstrate a complete observation-to-result loop before adding more chains, live funds, provider models or deployment machinery. This sequencing remains a provisional suggestion for owner review.
