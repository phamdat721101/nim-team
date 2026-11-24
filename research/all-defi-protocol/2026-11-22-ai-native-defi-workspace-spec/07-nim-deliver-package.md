# 07 — nim-deliver and nim-harness package

These are the delivery artifacts the nim CLI produced and checked on 2026-11-22. Nothing below claims to be finished before its code exists.

## Artifacts

| Artifact | Path | Tool | State |
|---|---|---|---|
| M0 feature brief | [`docs/features/defi-ws-m0-safety-truth-…-receipt-ledger.md`](../../../docs/features/defi-ws-m0-safety-truth-harden-7702-executors-and-replace-fake-profit-with-receipt-ledger.md) | `nim-skill deliver propose` | Filled. Approval proposal `.nim/proposals/f9a8aa85b3666975.md` |
| M1 feature brief | [`docs/features/defi-ws-m1-deterministic-core-…-kill-switches.md`](../../../docs/features/defi-ws-m1-deterministic-core-5-stage-evaluateintent-with-symbolic-critic-sla-breaker-and-kill-switches.md) | same | Filled. Approval proposal `.nim/proposals/79b526c801d2aa94.md` |
| System Map (evaluateIntent) | [`docs/features/defi-ws-evaluate-intent-map.md`](../../../docs/features/defi-ws-evaluate-intent-map.md) | `nim-skill deliver map` | `Draft`; 5 seams; EDGE-01..05 bound to seams |
| Chaos threats | generated from the map | `nim-skill deliver chaos --map …` | 5 seam-anchored threats generated; the map's EDGE proofs cover them |
| Environment contract | `.nim/deliver/defi-workspace-contract.json` | hand-written, secret-free | 6 secret placeholders, 5 TLS endpoints (provider verification), side effects for each milestone |
| Delivery config | `nim.json` → `workspace.deliver` (added: `mode: warn`, profile `defi-workspace`, `requireWorkrule: true`) | — | Additive edit only. Original formatting kept. |
| Compiled spec | `.nim/specs/SPEC-2026-112201.{json,md}` | `nim-skill search compile` | **PASS**: 5/5 bd-team symbols verified against the AST. 5 flashloan-skill symbols lie outside the root; they were grep-verified and listed as boundary notes. |

## `deliver check --phase pre` results (profile `defi-workspace`, both briefs)

| Check | Result | Why |
|---|---|---|
| DELIVER-01 brief | PASS | All 11 sections filled |
| DELIVER-02 env contract | **FAIL (expected)** | `${KEY}` placeholders must appear in `defi-workspace/config/runtime.config.yaml`, which does not exist yet. Ticket **M0-T8** makes this pass. |
| DELIVER-03 TLS | PASS | All endpoints `provider-endpoint` |
| DELIVER-04 collateral | PASS | No known-collateral dependencies |
| DELIVER-05 workrule | PASS | `.nim/agent-support-log.md` has nim-deliver entries |

**Update after implementation (file 09):** DELIVER-02 now PASSES (M0-T8 created `runtime.config.yaml`). `deliver verify --map` PASSES 21/21, with EDGE-01..05 bound to executable `node --test` proofs.

## How the harness wraps runtime (nim-harness)
- `evaluateIntent`, `simulate`, `reconcile` and `nightly_dreamer` each run as a `SkillDef` under `runHarnessed` (`nim-skill/src/harness/runtime.ts:312`), using the existing `nim.json` harness settings:
  - errorHandler: 2 retries with exp-jitter and a circuit breaker (5 failures in 10) — the stage S4 retry and breaker.
  - enforcer (strict, JSON + schema): the output must validate as `EpisodicTrace` / `LedgerEntry` / `LearningProposal`.
  - monitor: `.nim/traces.jsonl`, harness telemetry kept separate from `dw/state/traces`.
  - lessons: `ctx.lessons.check()` before each proposal is filed.
  - knowledge (advisory): dreamer proposals are ingested as cited, provisional sources.
- **Harness traces and business traces stay separate**: `.nim/traces.jsonl` for agent reliability, `dw/state/traces/*.jsonl` for trading decisions. The dreamer reads both, but only business traces drive parameters.

## Owner actions pending
1. Review, then `nim-skill propose --approve f9a8aa85b3666975` (M0) and `--approve 79b526c801d2aa94` (M1).
2. Decide on M0-T0 (revoke the live session key on `0x17dc…231f` and audit delegations) **now**. It is a live-risk item independent of the rest.
