# 10 — Migrating the existing scripts into the agent skill

> Status: spec only. Nothing here is implemented (Phase 5, needs separate approval). Scope is Option A: dry-run, no live-broadcast code path.

## Principle

The skill wraps the existing scripts. It does not rewrite them. The first version must not change how `scripts/execute-arbitrum-dex-arbitrage.ts` behaves.

## 1. Env config

### Current state

Read from `scripts/.env` (names confirmed from [`scripts/.env.example`](../../../scripts/.env.example); `.env` itself was not read):

| Variable | Purpose |
|---|---|
| `OPERATOR_PRIVATE_KEY` | Operator wallet key |
| `ARBITRUM_RPC_URL` | RPC endpoint (default `https://arb1.arbitrum.io/rpc`) |
| `FLASH_EXECUTOR_ADDRESS` | Deployed executor |
| `TREASURY_ADDRESS` | Profit recipient (defaults to the operator) |
| `MIN_NET_PROFIT_USD` | Runtime profit floor |
| `POLL_INTERVAL_MS` | Daemon poll interval |

### Target

A typed `SkillConfig` with a JSON schema (`schemas/skill-config.schema.json`), resolved in this order: explicit input, then env, then defaults.

| Rule | Spec |
|---|---|
| Mode | `mode` is `"dry-run"` by default. Dry-run needs no private key: `simulateContract` runs with a placeholder account over read-only RPC. |
| Secrets | The skill never stores or prints `OPERATOR_PRIVATE_KEY`. It reports only `keyPresent: true/false`. The key is loaded only in a live mode, which this scope does not expose. |
| Profit floor | One `minNetProfitUsd` value is passed to the contract's `minProfit`. This replaces two sources of truth: the `MIN_EXECUTION_PROFIT_USD = 100` constant and the `.env` value ($10). |
| Executor address | One source of truth. Today `FLASH_EXECUTOR_ADDRESS` is cached in both `.env` and `.live-state.json`, and `.env` wins. The skill reads one source and raises `CONFIG_CONFLICT` if the two disagree. This prevents the stale-address bug logged on 2026-10-03 (cont. 15). |
| RPC | `rpcUrls` is a list. The skill uses the first and fails over to the rest. The current script has one URL and no failover. |

### Acceptance tests

- With no `OPERATOR_PRIVATE_KEY` set, a dry-run completes and the output contains `keyPresent: false`.
- Output and logs never contain a private key string (grep test over the run's output).
- If `.env` and `.live-state.json` hold different executor addresses, the run fails with `CONFIG_CONFLICT`.
- A `minNetProfitUsd` below the configured hard floor is rejected.

## 2. Script code setup

The main script is a 2,621-line monolith: CLI flags, hardcoded constants (`TOKENS`, `POOLS`, `AT_RISK_BORROWERS`, `MORPHO_WATCHLIST`, `WETH_PRICE_USD = 2720`) and scan logic in one file.

### Step A: subprocess adapter (fastest, no script changes)

- The skill runs `tsx execute-arbitrum-dex-arbitrage.ts` **without** `--live`, with `--min-profit` and `--target` taken from `SkillConfig`.
- It parses the printed lines (`[AAVE]`, `[MORPHO]`, `[DEX]`, `[MULTI-HOP]`, `DEPTH GATE`, `DEX OPPORTUNITY VERIFIED`) into schema-valid `Opportunity` and `Decision` JSON.
- Risk: parsing log lines is brittle. A fixture test pins the expected line formats, so a script change that breaks parsing fails the test.
- A hard guard: if `--live` appears in the assembled command, the adapter refuses to start.

### Step B: extract pure functions (removes the log parsing)

Move into importable modules that return typed objects instead of printing:

| Function | Current location |
|---|---|
| `selectBestRoute` | script L680 |
| `hasSufficientDepth` | script L658 |
| `dynamicSizingLadder` | script L743 |
| `morphoLiquidationIncentiveFactor` | script L385 |
| `checkAaveLiquidations`, `checkMorphoLiquidations`, `scanV4Signals`, `scanMultiHopRoutes` | script L1815-2154, L1021 |

Also:
- Move the hardcoded watchlists and pool tables into data files (JSON) so they can be refreshed without code edits.
- Replace the hardcoded ETH price with a read-only on-chain price read.
- Replace each `catch { continue }` with a structured error: `RPC_ERROR`, `REVERT_EXPECTED`, `CODE_BUG`. `REVERT_EXPECTED` is skipped. `CODE_BUG` fails the run loudly (it already hid a missing `MORPHO_BLUE` constant once).
- Add the main script to `scripts/tsconfig.json` so `tsc --noEmit` checks it, and verify by `tsx` execution as well.
- Keep the original script's behavior unchanged until the side-by-side comparison below passes.

### Acceptance tests

- Side-by-side: the adapter and the extracted modules produce the same opportunity set for the same block (or the same recorded RPC fixtures).
- `tsc --noEmit` fails when a deliberate undefined constant is added to the script.
- A forced `CODE_BUG` in a scanner fails the run instead of being skipped.

## 3. Working log

### Current state

- Narrative: [`.nim/agent-support-log.md`](../../../.nim/agent-support-log.md), written by `nim-skill workrule log`.
- Structured: `.nim/lessons.jsonl`, `.nim/traces.jsonl`.
- Scan output: `scripts/.scan-logs/`, `scripts/.live-state.json` (`totalExecutions`, `totalProfitUsd`, executor address).

### Target

| Item | Spec |
|---|---|
| Per-cycle record | One JSON line per scan cycle, appended to a skill-owned file under `.nim/`: timestamp, block, mode, opportunities, gates passed and rejected (with reason), simulation results, gas, config hash. Validated against `schemas/cycle-record.schema.json`. |
| Narrative log | Unchanged. Still written by the existing nim primitives. Entry types stay limited to what the repo rules allow: a primitive intervention, a reusable caught mistake, and a handoff only when task state changed. |
| Lessons | Reusable lessons still go to `.nim/lessons.jsonl` through nim-lessons. The skill does not write there directly. |
| Read before scan | Before scanning, the skill runs the BM25 search over the log and lessons and loads known false-positive patterns (for example the dead GMX/USDC pool), so they are flagged in the output. |
| Live state | The skill never writes `.live-state.json` in dry-run. Dry-run results are never counted as profit. |

### Acceptance tests

- Every cycle appends exactly one schema-valid JSON line.
- A dry-run never changes `totalExecutions` or `totalProfitUsd`.
- A known false-positive pool is flagged in the output with a pointer to the lesson that explains it.

## 4. Migration order

1. Add the `SkillConfig` schema and make dry-run the default.
2. Add the subprocess adapter and the output schemas, with the `--live` guard.
3. Run the adapter side by side with the current script and diff the results.
4. Extract the pure functions, move the watchlists into data files, add structured errors and fix `tsconfig`.
5. Add the per-cycle structured log and the pre-scan lesson recall.

Steps 1-3 give a working skill without touching script behavior. Steps 4-5 remove the brittleness.

## Open items

- Which on-chain price source replaces `WETH_PRICE_USD` (not yet chosen).
- Whether the executor address lives in `.env` or in the skill config as the single source.
- The hard floor for `minNetProfitUsd`: $100 (the declared constant) or $10 (the runtime value).

## Locked sentence

Wrap first, extract second, and make dry-run the only mode the skill can start in.
