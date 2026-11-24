# Review lessons and changed-state handoff

## Lessons (cited)

| ID | Class | Lesson | Claim type | Evidence |
|---|---|---|---|---|
| P1 | `L2_FOLLOW_SINGLE_BLOCK` | In rollover-skill, `l2-follow` with an Arbitrum source calls `captureArbitrumL2` once for one configured block (`src/liquidity/l2-cli.ts:73-75`, `l2-sources.ts:111-117`). There is no continuous watcher; any trigger/back-run design needs its own block loop. | observation | static read 2026-10-27, HEAD `e5177c1` |
| P2 | `SIZING_EVALUATIONS_DOUBLE` | `sizeConditionalCycle` bounds sampled amounts by `maxEvaluations` but evaluates each amount in both directions (`src/liquidity/sizing.ts:208-217`); reported evaluations reach 2 × maxEvaluations. | observation | same |
| P3 | `PROJECTED_STATE_NOT_CANDIDATE` | `sizeRoute`/`sizeConditionalCycle` accept projected pool states and mark results `projected` (`sizing.ts:149`); `sizingToCandidate` rejects any projected pool (`sizing.ts:159`). A hypothetical trigger band therefore cannot become an execution candidate. | observation | same |
| P4 | `SOLVER_ALL_VENUES_ARE_LEGS` | `sizeConditionalCycle` requires every supplied venue as a route leg (`sizing.ts:196`); choosing an exit venue means enumerating (victim, exit) pairs. | observation | same |
| P5 | `VERIFY_EXISTING_BEHAVIOR_BEFORE_DESIGN` | My first PRD draft said "extend the l2-follow path" for continuous watching without reading its loop; the outside reviewer found it single-shot. Read the claimed behavior (loop vs single call, units of a budget) of every "existing" component before designing on it. | inference (provisional) | gstack review O5/O6/O7 |
| P6 | `EQUALITY_NEEDS_PROVENANCE` | Identical values across changed state are not proof of fabrication (quantized sizes, quiet pools); block only when the value is also not lineage-bound to its state, otherwise warn. | inference (provisional) | review D9 |
| P7 | `MEASURE_SURVIVAL_FIRST` | Selected design: measure post-trigger window survival with a minimal shadow watcher before building band machinery; gate evidence before saving. Owner approval and implementation evidence are required before any procedural use. | inference (provisional) | review D15, PRD "Selected approach" |

## Changed state

- New: `prompt/flashloan-prompt.md` version 4 (v3 archived in `evidence/prompt-v3-before.md`).
- New: PRD addendum R17–R22, tests T43–T73, v5.1 schema, 13 approved review decisions; exported to `openx/rollover-skill/docs/PRD-flashloan-trigger-first-execution-upgrade-2026-10-27.md` (sha256 `b0e1b18f…`, not committed).
- Unresolved for the owner: procedure approval of P7; BLOCK-level entries in `config/lesson-checks.json`; retirement of the 10 contradicted R64–R67 memory records.
- Next action: implement M4a + M4c0 in parallel (Implementation Tasks T1–T5), publish the M4c0 survival report, re-run `/plan-eng-review` before M4c1.

## Locked sentence

*"Measure whether a trigger window survives before building the machinery to catch it, and let nothing reach memory or the report that its own lineage cannot prove."*
