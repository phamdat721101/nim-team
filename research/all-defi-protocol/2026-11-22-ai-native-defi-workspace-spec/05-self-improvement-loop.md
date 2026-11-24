# 05 — Self-improvement loop (nightly dreamer on nim primitives)

## Goal
The workspace improves **only from its own evidence** and **only with owner approval**. "Improve" means one of five proposal kinds (`ProposalKind` in 03):
- tune a parameter;
- flag a token or venue;
- add a regression test;
- edit a playbook;
- toggle a lane.

## Loop (02:00 UTC; extends `scripts/dream-cycle-daily-loop.ts`, which already has a $5 lifetime spend cap and harness wiring)

| Step | Input | Process (deterministic unless noted) | Output |
|---|---|---|---|
| 1 Mine | `state/traces/<yesterday>.jsonl`, `state/ledger.jsonl`, `state/sla.jsonl` | Group by `(lane, last stage reason)`. Compute reject rates, missed-fill counts (`outcome.kind=='missed'`), sim-vs-real drift and cost per lane. | `DreamStats` |
| 2 Detect | `DreamStats` + 7-day baseline | Fixed rules, for example: a reason's share rose > 2σ; a lane's `realizedNet < 0` for 3 days; `SIM_DELTA_MISMATCH` on the same token ≥ 3 times; a competitor won ≥ 5 times on orders we rejected for `PROFIT_BELOW_FLOOR`. | `Finding[]` |
| 3 Propose | `Finding` | Deterministic templates for `param`, `registry-flag` and `lane-toggle`. **LLM only** for `skill-edit` prose and the test-case narrative. `regression-test` is generated from a reverted trace's candidate: a Foundry test that replays the calldata on a fork at `block-1`. | `LearningProposal(provisional)` |
| 4 Replay | `param` / `registry-flag` proposals | Re-run S1–S3 and S5 (pure) over yesterday's traces under the proposed params. Count verdict flips and the expected net delta. Discard the proposal if `expectedNetDelta ≤ 0`. | `proposal.replay` |
| 5 File | surviving proposals | `nim-skill memory ingest` (the trace digest as a cited source) → `nim-skill memory commit --proposal` (provisional). A `.nim/proposals/<id>.md` is created via `nim-skill propose`. A lesson is captured via `nim-skill lessons capture` in the normalized `Lesson` shape. | Owner queue |
| 6 Decide (human) | Morning briefing lists the proposals | Owner runs `nim-skill propose --approve <hash>` or rejects. Rejections train `.nim/owner-profile.jsonl`, an advisory pre-fill only. | `status` |
| 7 Apply | approved proposal | `applyProposal(id)` patches `strategy-params.json`, the registry, `SKILL.md`, or `contracts/test/Regression.t.sol`. Recomputes `policyHash`/`paramsHash`, appends to `.policy-lock.json`, then hot-reloads the daemon. | new hashes |
| 8 Measure | next day's traces | Every trace carries `paramsHash`, so before/after is a simple split. A proposal whose metric did not improve within 3 days auto-files a **revert proposal**, which is still human-approved. | closes the loop |

## Guardrails on learning
- **Minimum evidence**: at least 3 `evidenceTraceIds`, and replay over at least 200 traces. Single anecdotes are rejected (lesson `MEASURE_SURVIVAL_FIRST`, 2026-10-27).
- **Parameter clamps**: every parameter has `{min, max, maxStepPct}` in `strategy-params.schema.json`. For example, the profit floor can never go below the measured median receipt gas. Learning cannot loosen a `guardrails.*` value beyond the owner-set bounds, and it can never raise `autonomy`.
- **Approval-fatigue cap** (Gstack T3): at most 5 proposals per day, ranked by `replay.expectedNetDeltaMicroUsd`. Any overflow rolls to the next day, and anything older than 7 days expires.
- **Fixed evaluation set**: the 50 golden fixtures (08, M5) run before any approved proposal is applied. A proposal that breaks a fixture is auto-rejected.
- **Secret hygiene**: `.nim/*.env`, `*auth*.json` and `local-session-key.json` are added to the ingest exclude list. Today they sit next to the stores (01-C10).
- **Cost**: LLM calls only in step 3 for prose kinds, capped by `dailyBudgetMicroUsd` and using nim `harness.cache`.

## Cold start (what the loop learns first, given our November evidence)
1. `lane-toggle`: fallbackWatcher off on Arbitrum, on Base only (the B1 evidence is already in the trace-equivalent census).
2. `param`: `minNetProfitMicroUsd` per chain from the lane-4 receipt gas distribution.
3. `registry-flag`: Base WETH `nonStandardEvents`, ERC20ETH `native-wrapper`.
4. `regression-test`: one per lane-4 reverted `$15` broadcast (25 tx hashes in `evidence/lane4-arb-txhashes-25.txt`).

These are seeded as **provisional proposals**, not applied. The owner approves them on day 1.
