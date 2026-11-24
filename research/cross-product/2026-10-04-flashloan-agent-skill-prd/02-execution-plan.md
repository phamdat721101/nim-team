# 02 — Execution plan: Gstack review, agent-skill PRD and e2e-verified spec

> Status: **plan only.** No planned file below (other than this session's `README.md`, `00-tldr.md`, `01`, `02`) exists yet, and no skill code has been written.

## Goal

Turn the Arbitrum flashloan system in `scripts/` into a standardized agent skill:

1. Learn the system as built: chain connection, signal detection, verification formulas, executor contract.
2. Review the workflow with the Gstack 15-frame gate and pre-mortem ([`.agents/skills/gstack-review`](../../../.agents/skills/gstack-review/SKILL.md)), then write PRDs that define the skill: what it is, how it is implemented, correct inputs and outputs, and an effective data schema.
3. Complete a detailed implementation spec with nim-deliver and the nim harness, including e2e verification, and export it as a structured session.

## Decisions (confirmed by the user)

| # | Decision |
|---|---|
| 1 | Scope is **Option A**: full PRD and spec, plus a dry-run agent skill with no live-broadcast code path. |
| 2 | **Plan first, no implementation now.** Skill code is deferred to Phase 5 and needs a separate go-ahead. |
| 3 | nim-skill sets up the harness workspace (`nim-skill workspace init`). There is no `nim-skill harness` subcommand, so the harness means `runHarnessed()` and `nim-skill run --enforce --monitor`. |

## Safety rules

- Nothing funds, signs or broadcasts a transaction.
- `scripts/.env` secrets are not read or printed.
- All verification is read-only RPC plus `simulateContract`.

## Phases

### Phase 0 — Setup and ground rules

- `nim-skill workspace init --dry-run`, then `workspace init`, then `workspace feature flashloan-agent-skill`. These create files only where missing.
- `nim-skill workspace check` and `workrule check` before each write. Error handler, strict enforcer, memory and logcompact (errors-only) wrap shell steps.
- Search with `search overview`, `graph`, `hydrate`. In past sessions graph and hydrate returned nothing for this flat script, so fall back to bounded reads of the confirmed file.
- Compile the final spec with `nim-skill search compile --title "..." --spec <file>` so a hallucinated symbol blocks the build.

### Phase 1 — Learn the system

- Read the unread parts: `autoDeployIfNeeded`, `main()` loop, `checkMorphoLiquidations`, `scanV4Signals`, `checkCowIntentSurplus`, and contract internals (`_handleDexPairArbitrage`, `_handleLiquidation`, split/KKT).
- On-chain, read-only: check executor bytecode and selectors at `0x093e98a6...ad192`, and `getCode` for the Morpho, Aave and Uniswap addresses.
- Run one dry-run scan (no `--live`) to capture real output for the schemas.

### Phase 2 — Gstack review and PRDs

- Score the workflow on the 15 frames and run the 5 Tigers / Paper Tigers / Elephants pre-mortem. F1 (cash flow) will likely score low given about $0.017 realized; report it as measured.
- Write the PRDs. Stages: detect, qualify, size, simulate, decide, execute, settle and audit. Define inputs and outputs per stage and the data schema.

### Phase 3 — Spec via nim-deliver and the harness

- `nim-skill deliver propose`, `map`, `chaos`, `verify`, `check` for the delivery contract (five seam-anchored chaos threats, edge proofs).
- The spec lists each implementation item with acceptance tests and describes the e2e: dry-run skill, live Arbitrum `eth_call`, schema-valid `Opportunity`, `Decision` and `ExecutionReceipt` JSON, enforcer-verified. At this phase the e2e is documented, not run.

### Phase 4 — Export

Planned files in this folder:

| File | Content |
|---|---|
| `README.md`, `00-tldr.md`, `01-as-built-findings.md`, `02-execution-plan.md`, `10-script-migration-spec.md` | Exist now |
| `03-signal-and-verification-formulas.md` | Spread, depth, sizing, HF, LIF, simulate gates |
| `04-executor-contract-architecture.md` | Entrypoints, flow, safety invariants, deployments |
| `05-gstack-review-and-premortem.md` | 15-frame scorecard, Tigers / Paper Tigers / Elephants |
| `06-prd-agent-skill.md` | Solution definition, user stories, non-goals |
| `07-io-contracts-and-data-schema.md` | Stage I/O, error taxonomy, schema |
| `08-implementation-spec.md` | Item-by-item tasks with acceptance criteria |
| `09-e2e-verification-plan.md` | Commands and expected results |
| `schemas/*.schema.json` | `Opportunity`, `Decision`, `ExecutionReceipt`, `SkillConfig` |

### Phase 5 — Deferred, needs separate approval

Implement the dry-run skill in `.agents/skills/flashloan-arbitrage/` (`SKILL.md`, `schemas/`, `src/`, `tests/`) and run the harnessed live-`eth_call` e2e. Nothing from this phase is written now.

## Verification plan

```bash
python3 tools/build-research-data.py                 # rebuild dashboard bundle after research/ changes
nim-skill search compile --title "..." --spec <spec> # fails on hallucinated symbols
nim-skill deliver check                              # strict contract and evidence check
nim-skill workrule check                             # WR-01..WR-07 at completion
cd scripts && npx tsx <skill e2e dry-run test>.ts    # Phase 5: live Arbitrum eth_call, no broadcast
```

- Every sample output validates against `schemas/*.schema.json`.
- Check links across the session, then open `index.html` to confirm the reader renders it.
- Do not rely on `tsc --noEmit` for the main script (defect 5); use `tsx` execution.

## Completion logging

At completion, log only a primitive intervention, capture only a reusable caught mistake, and append a handoff only if task state changed.

## Locked sentence

Plan now, document next, implement only on a separate approval, and never broadcast a transaction in any phase of this scope.
