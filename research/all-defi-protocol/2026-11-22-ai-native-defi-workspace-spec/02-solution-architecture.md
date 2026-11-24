# 02 — Solution architecture: what it is and where each piece lives

## What it is (one paragraph)
An **AI-native DeFi workspace** is bd-team's existing research-and-engine workspace with a deterministic execution core underneath.
- The LLM decides **what to look at and what to propose**.
- Code decides **whether it is safe and profitable**, using bigint math, fork simulation and a policy critic.
- Scoped on-chain keys decide **what can physically happen**: EIP-7702 session plus allowlist, XLS-75 delegation.

Every decision becomes a trace. A nightly loop turns traces into **proposals** (parameter changes, regression tests, registry flags, playbook edits). The owner approves or rejects each one, so the workspace improves itself without ever changing its own rules unsupervised.

## Invariants (hard; each has a test in 08)
- **INV-01**: The LLM never produces calldata, amounts, addresses or signatures. It produces only `IntentQuery` / `ProposalDraft` objects, which deterministic code validates.
- **INV-02**: No transaction leaves without a `Decision` whose `verdict ∈ {AUTO_EXECUTE, HITL_APPROVED}` and whose `policyHash` equals the currently loaded policy.
- **INV-03**: Profit exists only as a `LedgerEntry` built from a receipt. Projected profit lives in `Decision.expectedNetMicroUsd` and is never summed as realized. This fixes C7.
- **INV-04**: Master keys are used only by `onboard` and `kill`, through a hardware wallet. Session keys sit in `.nim/` with mode 0600, are excluded from every ingest and index, and expire in ≤ 24 h.
- **INV-05**: Learning never writes policy directly. The path is `LearningProposal(provisional)` → owner approval → new `policyHash`.

## Layer map onto bd-team (decision: code lives inside bd-team, EVM first)

| PRD layer | Module | bd-team path | Build mode | Reuses |
|---|---|---|---|---|
| L1 UX | MCP tools + approval cards + kill banner | `defi-workspace/mcp-server/src/index.ts`, `defi-workspace/ui/*.tsx` | NEW (M3) | MCP SDK already used by sibling products |
| L1 substrate | `STATE.md`, `LEDGER.md`, `EPISODIC_TRACES.jsonl` | `defi-workspace/state/` | NEW (M0/M1) | `scripts/lib/shadow-ledger.ts` event shape |
| L1 policy | `USER_POLICY.yaml` + JSON Schema | `defi-workspace/config/` | NEW (M0) | `scripts/lib/live-config.ts` env loader (replaced for limits) |
| L2 cognition | 5 playbooks + CIO prompt | `defi-workspace/skills/*/SKILL.md` | NEW (M3) | `.claude/skills/flashloan-agent` operator notes |
| L2 learning | Nightly dreamer | `defi-workspace/scripts/nightly_dreamer.ts` | EXTEND (M5) | `scripts/dream-cycle-daily-loop.ts`, nim `memory` / `lessons` / `propose` |
| L3 stage 1 | Semantic decode + registry filter | `mcp-server/src/analyzer/decode.ts`, `config/registries/*.json` | NEW (M1) | `pool-universe.ts` `blacklist_suspect` probe, `oracle-classifier.ts` |
| L3 stage 2 | Finality + exclusivity + runway | `analyzer/finality.ts` | EXTRACT (M1) | `uniswapx-filler-service.ts` decay and exclusivity math (L147, L513), with the 25 bps fix from C8 |
| L3 stage 3 | Spread + route solver (bigint) | `analyzer/solve.ts` | WRAP (M1) | `flashloan-skill/src/fixed-point.ts`, `route-solver.ts`; Rust `flashloan-core` via CLI sidecar (optional) |
| L3 stage 4 | Pre-flight sim | `analyzer/simulate.ts`, `analyzer/xrplSimulator.ts` | NEW (M1/M4) | viem `simulateContract` / `eth_call` with `stateOverride` (`cycle-watch.ts` L232). XRPL uses the `simulate` RPC. revm is optional later. |
| L3 stage 5 | Symbolic critic | `critic/symbolicCritic.ts` | NEW (M1) | none; pure function |
| L3 RFQ | Quoter server + fallback watcher | `rfq/quoterServer.ts`, `rfq/fallbackWatcher.ts` | NEW + WRAP (M2) | `uniswapx-filler-service.ts` polling (≤ 4 RPS) |
| L3 control | SLA monitor + breaker | `control-plane/slaMonitor.ts` | WRAP (M1) | `flashloan-skill/src/{risk,loss-ledger,execution-lock}.ts` |
| L3 chains | EVM / XRPL / Flare executors | `chains/{evmExecutor,xrplExecutor,flareFxrp}.ts` | WRAP/NEW | `session-key-eip7702-manager.ts`, `yul-packer.ts`, `xrpl-zero-capital-live-executor.mjs` |
| L4 EVM | `DeFiWorkspaceExecutor7702.sol` | `contracts/src/` | FIX + RENAME (M0) | `FlashJITRelayer7702.sol` with C1–C5 fixed |
| L4 EVM | `LiFiFlashSolver.sol`, `VaultComposerFallback.sol` | `contracts/src/` | NEW (M2/M3) | `UniswapXFlashFiller.sol` callback pattern |
| L4 XRPL | `DelegateSet` + `Batch` builders | `chains/xrplExecutor.ts` | NEW (M4) | xrpl.js in existing `.mjs` scripts |
| L4 Flare | FXRP direct-mint / redeem | `chains/flareFxrp.ts` | NEW (M4, gated) | none |

## Runtime data flow
```text
lane adapters (uniswapx|across|lifi|liquidation|yield|xrpl-clob)
   └─► IntentCandidate ──► evaluateIntent()
          S1 decode/registry ─► S2 finality/runway ─► S3 bigint solve ─► S4 sim ─► S5 critic
          each stage → StageResult; first !ok aborts
   └─► Decision ─┬─ SHADOW_ONLY / REJECTED ─► trace only
                 ├─ REQUIRE_HITL_APPROVAL ─► approval card (MCP) ─► owner click ─► execute
                 └─ AUTO_EXECUTE ─► executor (session key) ─► receipt ─► LedgerEntry
   all paths ─► EpisodicTrace (JSONL) ─► slaMonitor (online) ─► breaker
                                     └─► nightly_dreamer (02:00 UTC) ─► LearningProposal ─► owner
```

## Autonomy ladder as a state machine
`LEVEL_1_DRAFT → LEVEL_2_TRIAGE → LEVEL_3_COORDINATE → LEVEL_4_BOUNDED`.
- **Promotion** happens one level at a time, only through `ws:promote`, which checks `promotionGate` (50/50 fixtures, ≥ 72 h shadow, sim-match ≥ 9,950 bps, zero P0 open). It writes a new `policyHash`.
- **Demotion** happens to L1 automatically on any breaker trip, and also on owner command.
- **What each level allows the critic to return:**
  - L1 returns only `SHADOW_ONLY` or `REJECTED_*`.
  - L2 adds `REQUIRE_HITL_APPROVAL`.
  - L3 and above add `AUTO_EXECUTE` up to `auto_approve_max_usd`.

## Milestone gating (from Gstack review, 06)
Only M0 and M1 are green-lit. Each later milestone starts only when the evidence gate of the milestone before it passes (see 08). The gates are designed so the workspace cannot drift from "measured" to "assumed".

## How it is used after implementation
See the runbook table in [00-tldr](00-tldr.md#how-you-use-it). It becomes `defi-workspace/docs/RUNBOOK_AND_KILLSWITCH.md` in M3.
