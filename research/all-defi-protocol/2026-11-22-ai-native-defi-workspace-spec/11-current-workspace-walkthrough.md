# How the current AI-native DeFi workspace runs

**November 23, 2026.** The implemented core evaluates **Base UniswapX candidates in shadow mode**. It reads market inputs, checks eligibility and economics, simulates a fill, applies deterministic policy, and records the verdict. The broader design gives AI a role in research and proposing improvements. The current daemon runs a fixed TypeScript path with market adapters and an owner-locked policy. [Implementation](../../../defi-workspace/README.md) · [Fresh verification](12-current-workspace-evidence.json)

## From order feed to trace

```text
Base order feed ───> normalize ───> IntentCandidate
                                         │
Policy + registry + params + market ──> evaluateIntent
                                         │
                          validate → eligibility → price → simulate → decide
                                         │
                                 EpisodicTrace → local SLA state

Mined transaction receipt ──> reconcileTx ──> receipt accounting
Intercepted legacy send  ───> simulation  ──> process trace + simulation ledger
```

The daemon loads the locked YAML policy, a token registry, and strategy parameters. It targets one-second ticks, refreshes its market snapshot when older than five seconds, and deduplicates each order hash at the observed block. For each order, the adapter turns amounts, deadlines and asset identifiers into a typed `IntentCandidate`. This format carries the chain and token identity, raw integer amounts and decimals, and the signed order reference. The registry can distinguish issued assets with the same symbol, such as RLUSD from different XRPL issuers. [Daemon](../../../defi-workspace/scripts/daemon.ts#L45) · [Order adapter](../../../defi-workspace/mcp-server/src/adapters/uniswapx.ts#L24) · [Types](../../../defi-workspace/mcp-server/src/types.ts#L40)

| Stage | What it checks | Typical result if it fails |
| --- | --- | --- |
| **1. Validate assets and inputs** | Required legs, integer amounts, registered assets, issuer, decimals, and flagged token behavior such as rebasing or transfer fees. | `REGISTRY_UNKNOWN_TOKEN`, `XRPL_ISSUER_MISMATCH`, or `DECODE_FAILED`. |
| **2. Check fill eligibility** | Remaining deadline in milliseconds, order exclusivity, and required amendment flags for the modeled XRPL lane. The current stage has no independently verified cross-chain origin-finality proof. | `RUNWAY_LT_MIN`, `EXCLUSIVE_OTHER`, or `AMENDMENT_DISABLED`. |
| **3. Estimate economics** | Required output versus quoted output, then price the surplus and subtract estimated costs. The current callback-fill lane models gas and an L1 fee estimate, with zero flash fee. A missing quote or price stops the candidate. | `NO_ROUTE`, `UNPRICED`, or `PROFIT_BELOW_FLOOR`. |
| **4. Simulate the fill** | The EVM adapter uses a read-only contract simulation. It checks whether the call succeeds and compares simulated surplus with the quote, using the simulated result for the next decision. | `SIM_REVERT`, `SIM_DELTA_MISMATCH`, or `TIMEOUT`. |
| **5. Apply policy** | The critic checks the policy hash, breaker, permitted targets and applicable recipient rules, measured net, budget, autonomy level and whether a plan exists. | At the current level, a passing candidate ends `SHADOW_ONLY`. |

`evaluateIntent` returns at the first failed stage. The daemon persists its returned trace, including stages, reason codes and policy/parameter hashes. Some early rejects retain only an order reference and hash. This makes the failing stage visible, although a compact trace alone cannot reconstruct every prior candidate. The evaluator receives quote and simulation functions through `EvalDeps`, so a fixture can replay policy behavior on fixed data. Live reads can occur at different block times. [Evaluator](../../../defi-workspace/mcp-server/src/analyzer/evaluateIntent.ts#L35) · [Stage 2](../../../defi-workspace/mcp-server/src/analyzer/finality.ts#L12) · [Economics](../../../defi-workspace/mcp-server/src/analyzer/solve.ts#L10) · [Market adapter](../../../defi-workspace/mcp-server/src/adapters/evmMarket.ts#L63) · [Critic](../../../defi-workspace/mcp-server/src/critic/symbolicCritic.ts#L34)

## A reproducible decision

The existing offline fixture models an order requiring **2,800 USDC**. The quote returns **2,803 USDC**, and modeled gas plus L1 cost is **$0.0142**. Stage 3 estimates **$2.9858 net**. The fixture simulation returns **2.99 USDC** of surplus, producing **$2.9758 estimated net** after the same modeled cost. Stage 5 returns **`SHADOW_ONLY / LEVEL_FORBIDS`** because the policy is `LEVEL_1_DRAFT`. No execution receipt or cash follows from that fixture. A separate regression fixture proves the critic can reject a candidate when a positive quote falls below the floor in simulation. [Fixture](../../../defi-workspace/mcp-server/test/pipeline.test.ts#L125) · [Replay output](12-current-workspace-evidence.json)

## Who can do what

- **Owner policy.** `USER_POLICY.yaml` holds autonomy, allowed targets, cost and safety limits. The policy parser normalizes amounts and checks the owner lock hash. The daemon checks the lock at startup and uses the current policy hash in its per-candidate decision. Strategy settings such as enabled lanes, quote age and simulation tolerance have a separate `paramsHash`. [Policy loader](../../../defi-workspace/mcp-server/src/config/loadPolicy.ts#L126) · [Strategy config](../../../defi-workspace/config/strategy-params.json)
- **Evaluator and daemon.** The critic can return higher-level verdicts in fixtures. The current daemon has no consumer that sends an `AUTO_EXECUTE` plan and no approval transport for a `REQUIRE_HITL_APPROVAL` result. It appends traces and feeds SLA state. A trace-append failure writes `HALT`, and subsequent ticks check the halt flag and breaker before polling. [Critic](../../../defi-workspace/mcp-server/src/critic/symbolicCritic.ts#L42) · [Daemon](../../../defi-workspace/scripts/daemon.ts#L45)
- **Process simulation.** A separate importable guard intercepts supported send or order calls in older scripts. Its covered EVM paths use RPC simulation, XRPL and Sui use their simulation interfaces, and the Limitless hook returns a synthetic order rather than testing a live fill. These records use `lane: "process"`. The import-graph audit found all **68 of 68 detected scripts** include the guard, which establishes import coverage for the scan. The guard can skip an optional hook if its patch fails. [Guard](../../../defi-workspace/mcp-server/src/sim/guard.ts#L30) · [Mode](../../../defi-workspace/mcp-server/src/sim/mode.ts#L16) · [Coverage audit](../../../defi-workspace/scripts/sim-coverage.ts)
- **Execution and emergency controls.** The owner controls signing, deployment, and revocation. The repository contains scoped-executor and kill-switch code, plus historical local/testnet proofs in the implementation record. Those proofs and the current lock verify different properties. This review ran no signing, deployment, revocation, or network broadcast. [Implementation record](09-m0-m1-implementation-status.md) · [Kill-switch source](../../../defi-workspace/mcp-server/src/chains/killswitch.ts)

## What each record proves

| Record | Meaning |
| --- | --- |
| `state/traces/*.jsonl` with `lane: "uniswapx"` | One analyzed candidate and its decision. Quoted and simulated net are projections. |
| Same trace files with `lane: "process"` | Evidence from an intercepted process action. These rows share the candidate trace envelope. |
| `state/sim-ledger.jsonl` | Estimated accounting from synthetic receipts, marked `simulated: true`. |
| `state/ledger.jsonl` | Persisted receipt reconciliation. The reconciler nets tracked ERC-20 flows, accounts for flagged wrapper events and subtracts gas and reported L1 fees. An unpriced token delta leaves the entry marked `unpriced` and recognizes only the gas cost. |
| `state/sla-state.json` and `HALT` | Operational state for spending, reverts and pauses. The monitor has receipt and AI-spend inputs. The checked daemon only calls its trace input, and the reconciliation CLI writes the ledger without feeding the monitor. |
| `.nim/traces.jsonl` and `.nim-memory/` | Harness reliability telemetry and cited research/learning. The daemon harness validates one batch summary. These stores have different producers and purposes from market candidate traces and receipt accounting. |

The local snapshot contained **0 UniswapX candidate traces**, **10 process simulation traces**, **8 simulated ledger rows** and **1 stored receipt row**. These counts describe the files inspected. They do not establish live daemon uptime, opportunity volume, or independently revalidated P&L. The historical receipt corpus in the tests and the current receipt ledger are different datasets. [Snapshot](12-current-workspace-evidence.json) · [State store](../../../defi-workspace/mcp-server/src/state/stores.ts) · [Receipt reconciler](../../../defi-workspace/mcp-server/src/control-plane/reconcile.ts#L34) · [SLA monitor](../../../defi-workspace/mcp-server/src/control-plane/slaMonitor.ts#L29) · [Reconciliation CLI](../../../defi-workspace/scripts/reconcile.ts)

## How the AI and later integrations fit

The design assigns the model to gathering evidence, explaining decisions, and drafting changes or tests. The proposed nightly loop groups traces by failure reason, proposes bounded changes, replays the pure stages, and sends findings to the owner. The current package defines learning record types and has an order replay CLI. It has no unified workspace nightly proposal-and-apply entry point or MCP transport registration. The repository's other MCP services and research automations are separate entry points. [Learning design](05-self-improvement-loop.md) · [Package entry points](../../../defi-workspace/package.json) · [Learning types](../../../defi-workspace/mcp-server/src/types.ts#L123)

Only Base UniswapX is enabled in the current strategy config, and the daemon dispatches that lane only. Arbitrum code paths and XRPL and Flare registry entries express additional supported data or design intent. They do not establish active lending, cross-chain, XRPL, or Flare lanes. Squid, t54, Xaman and Flare are useful external integration patterns. Their product capabilities are separate from this daemon. [Strategy config](../../../defi-workspace/config/strategy-params.json) · [Workspace backlog](08-implementation-backlog.md) · [XRPL ecosystem comparison](../../xrpl/2026-11-23-native-lending-status/02-ecosystem-build-patterns.md)

## Verification

The package typechecked and **40 tests passed**. The mode fixtures temporarily write policy and lock files resolved relative to the module, so the test suite ran against an isolated copy of the code and config. Both originals matched their pre-test hashes. AS-SCP compiled the local dependency map with **11 symbols resolved**. The package checks and static coverage did not need signer credentials or test transactions. [Verification snapshot](12-current-workspace-evidence.json) · [Mode test](../../../defi-workspace/mcp-server/test/sim.test.ts#L8) · [Compiled dependency map](../../../.nim/specs/SPEC-2026-112302.md)
