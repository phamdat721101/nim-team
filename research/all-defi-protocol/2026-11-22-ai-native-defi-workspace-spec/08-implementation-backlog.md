# 08 — Implementation backlog (all PRD items, ticketed)

**Conventions**
- Paths are relative to the bd-team root. `dw/` means `defi-workspace/`.
- Types come from [03](03-data-schemas.md). I/O contracts come from [04](04-module-io-contracts.md).
- "Proof" is the single command that shows the ticket is done. Per owner instruction, there are no live end-to-end suites. Proofs are unit tests, fixtures, grep checks, or a single recorded tx.
- **Gates.** Only M0 and M1 are green-lit (Gstack 06). Each later milestone starts only when the gate of the milestone before it passes.

## M0 — Safety and truth (P0, green-lit)

| ID | Ticket | Files | In → Out | Acceptance | Proof | Deps |
|---|---|---|---|---|---|---|
| M0-T0 | **Emergency audit and revoke.** List every EOA delegated to `0x17dc…231f` (EIP7702BatchFlashExecutor) and to any `FlashJITRelayer7702` deployment. Revoke live session keys. | `scripts/` (read-only audit script in scratch) | addresses → `{eoa, delegate, sessionKey, expiry}[]` | No live session key valid more than 1 h after the ticket. Any `FlashJITRelayer7702` delegation is undelegated. | `cast code <eoa>` shows `0xef0100…` per EOA, plus the revoke tx hash | — |
| M0-T1 | `DeFiWorkspaceExecutor7702.sol` (fixes C1–C5, SEC-02) | `contracts/src/DeFiWorkspaceExecutor7702.sol` | see 04 Contracts | self-only config; `sessionKey==0` means only self can execute; nonce map; EIP-712 digest; immutable flash-source senders; recipient check on transfer/transferFrom/approve; computed ERC-7201 slot | `forge test --match-contract Executor7702Test` | — |
| M0-T2 | Attack tests | `contracts/test/Executor7702.t.sol` | — | 5 attacks revert (foreign `configureSession`, zero-key bypass, sig replay, spoofed `onMorphoFlashLoan`, transfer to a foreign EOA). Happy path proves `minProfit` and the revert when it is missed. | same | T1 |
| M0-T3 | Fix `EIP7702BatchFlashExecutor` (C6) and redeploy | `contracts/src/EIP7702BatchFlashExecutor.sol` | — | `usedNonces[policy.nonce]`; `maxSvrBidBps` enforced or removed | `forge test --match-contract BatchExecutorReplayTest` | T0 |
| M0-T4 | Receipt reconciler (INV-03) | `dw/mcp-server/src/control-plane/reconcile.ts` | `txHash → LedgerEntry` | Ports the lane-4 `reprice.py` rules (WETH Deposit/Withdrawal, exclude ERC20ETH, native outputs → `unpriced`). Writes `dw/state/ledger.jsonl`. | Fixture test over the 25 lane-4 tx receipts, cached as JSON, matching the −$0.30 net to ±$0.01 | — |
| M0-T5 | Remove fake profit | `scripts/unified-alpha-engine.ts` L2059, L2207, L2225 | — | Profit counters increment only from `reconcile()` | `grep -n "totalRealizedProfitUsd +=" scripts/unified-alpha-engine.ts` shows only reconcile call sites | T4 |
| M0-T6 | Policy loader and lock | `dw/config/USER_POLICY.yaml`, `dw/config/user-policy.schema.json`, `dw/mcp-server/src/config/loadPolicy.ts` | YAML → `UserPolicy`, `policyHash` | Rejects unknown keys. Converts $→µUSD, x→bps. Refuses to start on a hash mismatch without an approved proposal. | Unit fixtures (valid, unknown key, edited without approval) | — |
| M0-T7 | Registries seed | `dw/config/registries/{evm_canonical_tokens,xrpl_issuers,flare_fassets}.json` | — | Base/Arb USDC, WETH (flag `weth-deposit-withdrawal` on Base), ERC20ETH (`native-wrapper`), cbBTC, cbXRP, RLUSD issuer `rMxCK…5De`, FXRP + AssetManager `expected` (01-A7) | JSON Schema validation; one `eth_call` asserting `ContractRegistry` FXRP equals expected | — |
| M0-T8 | Runtime config with placeholders | `dw/config/runtime.config.yaml` (`${BASE_RPC_URL}`, …) | — | Every contract secret appears as `${KEY}` | `nim-skill deliver check --profile defi-workspace --phase pre` → DELIVER-02 PASS | — |

**M0 gate → M1:** T0–T8 done. Executor deployed on Base Sepolia and then mainnet. The old session key is revoked.

## M1 — Deterministic core at LEVEL_1_DRAFT (green-lit)

| ID | Ticket | Files | In → Out | Acceptance | Proof | Deps |
|---|---|---|---|---|---|---|
| M1-T1 | Shared types and JSON Schemas | `dw/mcp-server/src/types.ts`, `dw/schemas/*.json` | 03 TS block → schemas | Types compile with `--strict`. JSON Schemas are generated, not handwritten. | `tsc --noEmit` | M0 |
| M1-T2 | UniswapX lane adapter | `dw/mcp-server/src/adapters/uniswapx.ts` | API JSON + `encodedOrder` → `IntentCandidate` | Decodes `exclusivityOverrideBps` from `encodedOrder` (C8). Polls at ≤ 4 RPS. Extracts `computeDecayedAmount` from `scripts/lib/uniswapx-filler-service.ts:152` into a pure function. | Fixtures from the November census (`evidence/uniswapx-fills-6h-20261122.json`) | T1 |
| M1-T3 | S1 `decode` | `dw/mcp-server/src/analyzer/decode.ts` | see 04 | Unknown or flagged token rejected. XRPL issuer must match exactly. | Fixtures | T1, M0-T7 |
| M1-T4 | S2 `finality` | `.../analyzer/finality.ts` | see 04 | `runwayMs ≥ minRunwayMs`; override reachable only at `block ≥ decayStartBlock`; XRPL amendment gate from a cached `feature` call | Fixtures (EDGE-01) | T2 |
| M1-T5 | S3 `solve` | `.../analyzer/solve.ts`, `.../state/poolStateCache.ts` | see 04 | Bigint only (reuses `flashloan-skill/src/fixed-point.ts` `divCeil`, `usdFloorToTokenWei`). Flash order Morpho → v4 hookless → Balancer → Aave. Net is computed **after** gas + L1 fee. | Fixtures with hand-computed expected bigint | T1 |
| M1-T6 | S4 `simulate` (EVM) | `.../analyzer/simulate.ts` | `Route → simDeltas` | `eth_call` with `stateOverride` plus a balance-diff multicall; inside `runHarnessed` (2 retries, breaker) | Stub-RPC fixtures (EDGE-02, EDGE-03) | T5 |
| M1-T7 | S5 `symbolicCritic` | `.../critic/symbolicCritic.ts` | see 04 decision table | Total function. Rows 1–9 each have a fixture. | Fixtures (EDGE-04) | T1 |
| M1-T8 | `evaluateIntent` + trace writer | `.../analyzer/evaluateIntent.ts`, `.../state/traceWriter.ts` | `IntentCandidate → EpisodicTrace` | Exactly one trace per candidate. A failed trace write halts the lane. Daily rotation. | `nim-skill deliver verify --map docs/features/defi-ws-evaluate-intent-map.md` (EDGE-05) | T3–T7 |
| M1-T9 | `slaMonitor` | `.../control-plane/slaMonitor.ts` | trace or ledger → `SlaWindow` | Wraps `flashloan-skill` `evaluateRisk`, `DailyLossLedger`, `ExecutionLock`. A breach demotes to L1 and optionally revokes. | Fixtures (2 consecutive reverts, $5 spend) | T8 |
| M1-T10 | Kill switches | `dw/scripts/killswitch_evm.ts`, `killswitch_xrpl.ts` | — | EVM: type-4 to `address(0)`. XRPL: `DelegateSet Permissions: []`. Each finishes in under 10 s. | One testnet tx each (Base Sepolia, XRPL testnet), hashes recorded | M0-T1 |
| M1-T11 | Daemon + host-awake guard (Gstack T4) | `dw/scripts/daemon.ts`, launchd plist | — | `caffeinate -s` or launchd KeepAlive. A trace-gap detector alerts on any gap over 5 min. | 1 h local run log | T8 |

**M1 gate → M2:** 72 h shadow; `simMatchBps ≥ 9,950` measured against other fillers' receipts for the same orders; at least one lane with positive replayed net; zero P0 open.

## M2 — Intent lanes (gated)

| ID | Ticket | Files | Acceptance | Proof |
|---|---|---|---|---|
| M2-T1 | `quoterServer.ts` | `dw/mcp-server/src/rfq/quoterServer.ts` | p99 < 150 ms with no RPC on the hot path. Returns 204 when the critic would reject. Tracks fade rate. | Latency bench over 1,000 recorded requests |
| M2-T2 | **Quoter application (external write)** | session draft file | Draft shown in full, then owner `approved`, then sent. Audit line in the session README. | Audit line |
| M2-T3 | `fallbackWatcher.ts` (opportunistic) | `.../rfq/fallbackWatcher.ts` | Base only; fires at `decayStartBlock` or on a 25 bps override; Arbitrum off by `lane-toggle` | Fixtures |
| M2-T4 | `LiFiFlashSolver.sol` + Across/LI.FI adapters | `contracts/src/LiFiFlashSolver.sol`, `dw/.../adapters/{lifi,across}.ts` | FR-EVM-02 atomic sequence. Batched `finalise()` once 10 or more fills exist (FR-RFQ-04). | `forge test --fork-url $BASE_RPC_URL --match-contract FlashSolverFork` (one fork test, not a suite) |
| M2-T5 | Executor path for verdicts | `dw/.../chains/evmExecutor.ts` | Refuses a stale `policyHash` (INV-02). Uses `packYulCallStream` and `signSessionKeyPolicy`. | Fixture |

**M2 gate → M3:** quoter approved or declined (either outcome is recorded); 7 days of LEDGER at L2 (HITL).

## M3 — MCP, UI, playbooks, packaging (gated)

| ID | Ticket | Acceptance |
|---|---|---|
| M3-T1 | `dw/mcp-server/src/index.ts`: tools `check_portfolio_state`, `analyze_intent`, `propose_rebalance`, `simulate_xrpl_batch`, `trigger_killswitch`, with progressive disclosure | Each tool returns the typed objects from 03, with no free-form amounts |
| M3-T2 | `ui/CrossChainApprovalCard.tsx`, `PortfolioStatePanel.tsx`, `KillSwitchBanner.tsx` | The card shows route, cost bps, sim badge, `tesSUCCESS`, post-balances, Approve/Reject (FR-UX-02) |
| M3-T3 | 5 playbooks `dw/skills/*/SKILL.md` (CIO, lending allocator, flash-intent relayer, cbBTC volatility, XRPL bear yield) plus the cbXRP VN-safe rules | Every numeric trigger refers to a `strategy-params.json` key, never a literal |
| M3-T4 | Morning briefing (FR-UX-03) | Reads only `ledger.jsonl` and `sla.jsonl`; shows the top 5 reason codes and the proposal queue |
| M3-T5 | `packaging/manifest.mcpb.json` + `docs/RUNBOOK_AND_KILLSWITCH.md` | 4-step onboarding (FR-UX-01) |
| M3-T6 | **Core tie-in** (Gstack F8/E5): list `analyze_intent` as an OpenX agent and as a HyperMove x402 paid MCP endpoint | Each external publish needs owner `approved` |

## M4 — XRPL and Flare (gated by 01-A4/A5/A8)

| ID | Ticket | Acceptance |
|---|---|---|
| M4-T1 | `chains/xrplExecutor.ts`: `Batch` (`tfAllOrNothing`) builder, `DelegateSet` (OfferCreate, AMMDeposit, AMMWithdraw, Payment only) | Testnet tx plus the `simulate` RPC `AffectedNodes` parser (S4 XRPL) |
| M4-T2 | XRPL CLOB↔AMM arbitrage lane (playbook 7.3.3) | Reuses `xrpl-mainnet-live-pathfind-scanner.mjs` logic. Shadow only until the M1-style gate passes. |
| M4-T3 | `chains/flareFxrp.ts`: direct mint (Core Vault payment, then `executeDirectMinting` with FDC proof) and `redeemAmount`/`redeemWithTag` | AssetManager resolved through `ContractRegistry` and matched to the registry `expected` value |
| M4-T4 | XLS-65/66, Doppler and Firelight adapters | **Disabled** until `feature` shows the amendment enabled or a mainnet address is verified on-chain |

## M5 — Shadow evidence, golden fixtures, dreamer (gated)

| ID | Ticket | Acceptance |
|---|---|---|
| M5-T1 | `dw/evals/fde_acceptance_suite.test.ts`: 50 **pure fixtures** (20 accuracy, 15 edge, 15 adversarial, per PRD §9.1) | Runs in under 5 s with no network. Required by `ws:promote`. |
| M5-T2 | `dw/scripts/nightly_dreamer.ts` (05 steps 1–8), extending `scripts/dream-cycle-daily-loop.ts` | Seeds the 4 cold-start proposals as provisional. Cap of 5 per day. Replay required. |
| M5-T3 | `ws:promote` gate check | One level per run; writes a new `policyHash` |
| M5-T4 | `docs/HANDOFF_SCORECARD.md` | Settlement time, utilization %, cost bps, gas/AI per day, all from the JSONL stores |
| M5-T5 | Lesson normalizer `readLesson()` and an ingest exclude list for `.nim/*.env`, `*auth*.json`, `local-session-key.json` | Legacy shapes map to `Lesson`. No secret file shows up in `.nim/index`. |

## PRD coverage check
Every PRD ID maps to at least one ticket:
- **SEC:** SEC-01 → M0-T8, INV-04. SEC-02 → M0-T1/T2. SEC-03 → M4-T1. SEC-04 → M1-T10.
- **EVM:** FR-EVM-01 → M1-T5. FR-EVM-02 → M2-T4. FR-EVM-03 → `VaultComposerFallback` in M3-T1 scope (contract plus a test).
- **XRPL:** FR-XRPL-01/02 → M4-T1. FR-XRPL-03 → M4-T2/T4.
- **Flare:** FR-FLARE-01 → M4-T3. FR-FLARE-02 → M4-T4.
- **Intent and RFQ:** FR-INTENT → M1-T2, M2-T3/T4. FR-RFQ-01/02 → M2-T1. FR-RFQ-03 → M2-T1/T3. FR-RFQ-04 → M2-T4.
- **Analyzer:** §6 stages → M1-T3..T8.
- **Playbooks:** §7 → M3-T3.
- **UX:** §8.1 → M5-T3. §8.2 → M3. §8.3 → M0-T6.
- **Evals and loop:** §9.1 → M5-T1. §9.2 → M1-T9. §9.3 → M5-T2.
