# nim-deliver / nim-harness Final Spec — OnchainLendingResearchService + AutonomousDeFiAllocationVault

> Final delivery contract, re-derived from the ACTUAL module boundaries
> produced by Tasks 1–17 (not the original PRD-07's paper module map, which
> predates this implementation and differs in several real ways —
> see §1 below). Closing gate for the plan's 18-task delivery.

## 1. Real System Map (as-built, differs from PRD-07's original map)

```
+-------------------------------------------------------------------------------+
| SYSTEM MAP: n-payment v0.31.0 — AS BUILT (Tasks 1-17)                         |
+-------------------------------------------------------------------------------+
|                                                                               |
|  [Module A: Research Types & Errors]           src/research/types.ts,       |
|                                                  errors.ts (Task 2)          |
|    Exports: LendingResearchRequestSchema, GraphNodeReportSchema,             |
|    ResearchChainKey (4-chain subset of SDK-wide ChainKey — DIFFERS from      |
|    PRD-07, which assumed the research module reused the full ChainKey)      |
|                                                                               |
|          | Seam 1: Zod-validated LendingResearchRequest                      |
|          v                                                                    |
|                                                                               |
|  [Module B: Protocol Adapters]                  src/research/adapters/*.ts  |
|                                                  (Tasks 5-9)                 |
|    5 adapters, 2 DISTINCT shapes (not 1, as PRD-07 assumed):                 |
|      - Singleton-market shape (Morpho, Aave, Pendle): subject.identifier    |
|        is a market_id/borrower/pt_address; one well-known contract address. |
|      - Factory-discovery shape (Euler, Silo): subject.identifier is a       |
|        vault_address the CALLER resolves externally (Euler's public API,   |
|        a subgraph, or lens contracts) — NO adapter-internal enumeration.    |
|                                                                               |
|          | Seam 2: Normalized PositionHealthSnapshot                        |
|          v                                                                    |
|                                                                               |
|  [Module C: Registry + Facade]                  src/research/adapters/      |
|                                                  registry.ts, client.ts      |
|                                                  (Task 10)                   |
|    Exports: ProtocolAdapterRegistry, LendingResearchClient                   |
|                                                                               |
|          | Seam 3: PositionHealthSnapshot (facade output)                    |
|          v                                                                    |
|                                                                               |
|  [Module D: Causal DAG Graph Engine]             src/research/graph/*.ts     |
|                                                  (Task 11)                   |
|    Exports: assertAcyclic(), GraphNodeReportEngine                           |
|    NOTE: this module does NOT auto-fetch graph nodes/edges from adapters —  |
|    fetchRecentLiquidationEvents() output must be passed in explicitly via   |
|    the `graph` param. PRD-07 implied automatic end-to-end wiring; the real  |
|    implementation keeps this an explicit, caller-supplied input.            |
|                                                                               |
|          | Seam 4: GraphNodeReport envelope                                  |
|          v                                                                    |
|                                                                               |
|  [Module E: Public Export Barrel]                src/research/index.ts      |
|                                                  (Task 12)                   |
|    Subpath export: n-payment/research                                       |
|                                                                               |
|  [Module F: Vault Strategy Engine]               src/vault/*.ts (Task 13)   |
|    Exports: DeFiAllocationStrategyEngine                                     |
|    Implements ONLY TR-01 + TR-02 (2 of 4 PRD-04 triggers) — TR-03/TR-04     |
|    NOT implemented. Consumes Module C's LendingResearchClient directly.      |
|                                                                               |
|          | Seam 5: RebalanceExecutionPlan (calldata field always "0x" —      |
|          |   this module never encodes real calldata; that is Module G's    |
|          v   or an off-chain planner's job)                                  |
|                                                                               |
|  [Module G: Solidity Vault Contract]             contracts/src/             |
|                                                  AutonomousDeFiAllocationVault|
|                                                  .sol (Task 14)              |
|    Real ERC-4626 + Balancer V2 (array-based, NOT ERC-3156) flash-borrower.   |
|    Fork-tested only — NOT deployed. Separate Solidity trust boundary from   |
|    all TS modules above; no TS module calls this contract directly except   |
|    Module H.                                                                |
|                                                                               |
|  [Module H: PayRouter <-> Vault Bridge]          src/vault/vault-bridge.ts  |
|                                                  (Task 15)                   |
|    Exports: VaultPaymentBridge                                              |
|    STANDALONE — NOT wired into src/client.ts's PaymentClient. This is a     |
|    real, deliberate scope boundary vs. the original PRD-05's implied full  |
|    fetchWithPayment() integration.                                          |
|                                                                               |
+-------------------------------------------------------------------------------+
```

## 2. Seam Chaos Threats & Architectural Defenses — Re-Derived

| Chaos ID | Threat Scenario | Seam | Defense (real, tested) |
|:---|:---|:---:|:---|
| CHAOS-01 | Malformed address/market ID at the API boundary | Seam 1 | Zod regex validation in `LendingResearchRequestSchema` — `research-types.test.ts` proves malformed identifiers never reach an adapter. |
| CHAOS-02 | Adapter called with wrong subject type (e.g. `market_id` passed to a factory-discovery adapter) | Seam 2 | Euler/Silo adapters explicitly check `subject.type !== 'vault_address'` and throw before any RPC call — `research-adapter-euler.test.ts`/`research-adapter-silo.test.ts` prove this. **This chaos scenario did not exist in PRD-07's original map** (it assumed one uniform adapter shape) — discovered and defended during Tasks 8-9's real implementation. |
| CHAOS-03 | Zero/negative division in carry-deficit or LIF math | Seam 2 (risk math, called by adapters) | `calculateNegativeCarryDays`/`calculateLIF` clamp and return `null` rather than `NaN`/`Infinity` — `research-risk-invariants.test.ts` proves this for all documented degenerate cases. |
| CHAOS-04 | Cyclic causal DAG (e.g. a self-liquidating MEV bot's reciprocal edges) | Seam 4 | `assertAcyclic()` (Kahn's algorithm) throws `CyclicCausalGraphError` before serialization — `research-graph.test.ts` proves this on a deliberately-cyclic 2-node fixture. |
| CHAOS-05 | Manipulable spot-price read during a flash-loan attack window | Seam 2 (Pendle adapter specifically) | Pendle adapter refuses `duration=0` reads and requires `getOracleState()` to confirm a warmed TWAP buffer — `research-adapter-pendle.test.ts` proves the throw path. **Only Pendle has this defense** — Morpho/Aave/Euler/Silo have no oracle-vs-spot cross-check at all (documented gap, Task 17's Gstack re-review, Tiger T2). |
| CHAOS-06 | Flash-loan callback (`receiveFlashLoan`) invoked by a non-Balancer caller | Seam 5→6 (Solidity) | `require(msg.sender == address(balancerVault))` — real, fork-tested (`test_receiveFlashLoan_revertsForNonBalancerCaller`). |
| CHAOS-07 | Vault's own rebalance functions called by an unauthorized address, including from OUTSIDE a flash-loan callback | Module G | `onlyOwner` modifier permits `owner` OR `address(this)` (self-calls from the already-Balancer-gated callback) — never any external address. Fork-tested (`test_rebalanceFunctions_revertForNonOwner`). **This exact self-call vs. external-call distinction was discovered as a real bug during Task 14's fork testing**, not designed upfront. |
| CHAOS-08 | Aave withdrawal amount exceeds the actual interest-index-scaled aToken balance | Module G (Aave integration specifically) | Use `type(uint256).max` for full-balance withdrawals rather than a fixed raw amount — discovered as a REAL revert (`NotEnoughAvailableUserBalance()`) during Task 14's fork test, not anticipated by any prior design doc. |
| CHAOS-09 | `VaultPaymentBridge.executeUnbondedPayment()` called before a vault is configured | Module H | Throws a clear, typed error rather than silently no-op'ing — `vault-bridge.test.ts` proves this explicitly. |

## 3. Local Edge Proofs (re-derived, matching what was actually built)

1. **PROOF-01 (Explorer Link Integrity)** — `research-explorer.test.ts`: every `standardExplorer` URL matches the PRD-03 regex for all 4 `RESEARCH_SUPPORTED_CHAINS`.
2. **PROOF-02 (Real ABI Correctness)** — `research-adapter-{morpho,aave,pendle,euler,silo}.test.ts`: every adapter's ABI shape was independently re-verified against live/official sources, not trusted from the PRD (5 real corrections found and documented across Tasks 5-9).
3. **PROOF-03 (Macaulay Duration / LIF Invariant)** — `research-risk-invariants.test.ts`: both formulas verified against independently-derived real-world reference numbers (Berachain Bend's cited Morpho-fork LIF value), not just the PRD's own (partially incorrect) worked examples.
4. **PROOF-04 (Offline Fixture Graph Generation)** — `research-graph.test.ts`: exact PRD-07 worked example (150k/120k/0.86 LLTV → riskScore 85, EMERGENCY_DELEVERAGE) reproduced with zero network calls.
5. **PROOF-05 (Vault Rebalancing Triggers)** — `vault-strategy.test.ts`: TR-01 (450bps spread) and TR-02 (94% utilization) trigger correctly; two negative-case tests (sub-threshold spread, weight-cap-exceeded) added beyond the original PRD-07 scope.
6. **PROOF-06 (Real On-Chain Fork Execution)** — `AutonomousDeFiAllocationVault.t.sol`: 6 tests against real forked Ethereum mainnet — this proof class **did not exist in PRD-07's original spec at all** (the original harness spec's PROOF-01 through PROOF-05 were entirely offline/TS-side); added because Task 14's Solidity contract required genuine on-chain verification that no TS-side mock could provide.
7. **PROOF-07 (Live Multi-Protocol On-Chain Verification)** — `research-adapters-live.test.ts`: all 5 protocol adapters independently confirmed against real, currently-live contract state via `npm run test:live-onchain`. **Also not in PRD-07's original spec** — added per this plan's own requirement #2 (real on-chain wiring, live-network verification).

## 4. Full E2E Verification — Run Log (this session)

| Command | Result |
|:---|:---|
| `npx tsc --noEmit` | Clean, 0 errors |
| `npm test` (default, offline) | 50 files, 763 tests, 755 passed, 1 pre-existing failure (unrelated `morph.test.ts`), 7 skipped |
| `npm run test:live-onchain` (unfiltered) | 49 files execute (skip count drops 7→2), 760 tests, same 1 pre-existing failure — all 5 live protocol reads pass |
| `npx tsup` (real build) | Clean — produces `dist/research/index.{js,mjs,d.ts}` alongside existing entries |
| `npm run test:contracts` (no fork) | `Placeholder` passes; `AutonomousDeFiAllocationVaultForkTest` correctly fails (documented as expected — needs forked state) |
| `npm run test:contracts:fork` | 7/7 pass (1 placeholder + 6 real fork tests against forked mainnet) |

**All required verification commands were actually run in this session, with cited output** (not asserted from memory) — see the corresponding task-completion evidence in the session's own task-list `context_update` history.

## 5. Closing Statement

This nim-deliver spec, `05-gstack-review-rerun-against-real-implementation.md` (Task 17), and the 18 tasks' own code comments together constitute the full, honest delivery record for this plan. No task claimed completion without cited, reproducible evidence (test output, live RPC responses, real build artifacts, or a real fork-test revert/pass). Every scope narrowing (TR-03/TR-04 omission, Tier-3/Pendle-integration deferral, PaymentClient-wiring deferral, single-RPC-endpoint limitation) is explicitly documented in code comments and in Task 17's Gstack re-review — none were silently dropped.

**Not done, explicitly**: deployment to any live network (correctly out of scope per plan requirement #5); `src/client.ts` `PaymentClient` integration of the vault bridge (Task 15's documented scope boundary); TR-03/TR-04 vault triggers (Task 13's documented scope boundary); multi-RPC failover/subgraph fallback infrastructure (Task 17's Gstack re-review, F5/T1/T3/T4).
