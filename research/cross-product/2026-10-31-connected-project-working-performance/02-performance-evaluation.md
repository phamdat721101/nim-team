# Working-performance evaluation

## What works and what limits performance

The evidence supports meaningful error detection and increasingly careful delivery checks. It also shows recurring environment mistakes, incomplete dependency packaging, ambiguous verification claims, and sparse outcome telemetry. The overall assessment is **useful engineering discipline with incomplete measurement of delivered value**. This is an evidence-based judgment, not a numerical rating of the user or any model.

The system's strongest measurable efficiency signal is output compaction. Its weakest measurable areas are provider costs, task completion, repeat-error prevention, and post-deployment outcomes. Configuration shows intent; trace fields and explicit source evidence show what actually ran.

## Trace-level reliability

| Location | Distinct runs | Success status | Error status | Verify true / false / absent | Last recorded trace |
|---|---:|---:|---:|---:|---|
| `biz-team/bd-team` | 272 | 233 | 39 | 231 / 2 / 39 | 2026-10-31 |
| `biz-team/bd-team/scripts` | 25 | 22 | 3 | 22 / 0 / 3 | 2026-09-05 |
| `hypermove/hypermove-app` | 480 | 430 | 50 | 430 / 0 / 50 | 2026-10-29 |
| `openx/rollover-skill` | 33 | 31 | 2 | 31 / 0 / 2 | 2026-10-29 |
| `openx/openx-rollover` | 2 | 1 | 1 | 1 / 0 / 1 | 2026-09-28 |
| `openx/openx-portal` | 25 | 21 | 4 | 21 / 0 / 4 | 2026-09-11 |
| `openx/openx-portal/portal` | 2 | 2 | 0 | 2 / 0 / 0 | 2026-08-31 |
| `openx/openx-portal/agent` | 3 | 3 | 0 | 3 / 0 / 0 | 2026-09-12 |
| `openx/openx-portal/gateway` | 5 | 3 | 2 | 3 / 0 / 2 | 2026-09-12 |
| `payment/payment-skill` | 1 | 1 | 0 | 1 / 0 / 0 | 2026-09-23 |

Source: [project metrics](./evidence/project-metrics.json). Across all 848 distinct runs, status success is 747/848 = 88.1%, while verification true is 745/848 = 87.9%. Verification false occurs twice and is absent on 101 records. Both false-verification rows have success status, demonstrating why status and verification need separate treatment. Among 747 rows that contain a verification value, 745 pass (99.7%); that narrower denominator excludes every error row and must not be presented as fleet reliability.

Only two total `healCount` increments appear in these traces. The 101 error records cannot be described as 101 errors healed or 101 prevented outages. They can include diagnostic failures, probes and negative tests. Summed trace duration measures recorded command runtime, not labor hours or time to completion. Sparse or old trace streams make cross-project rankings unreliable.

## Project-specific judgment

| Project family | Supported strength | Main limitation | Proposed next improvement |
|---|---|---|---|
| BD research | Broad cited knowledge and explicit economic/verification caveats | 697 support entries vs 272 root traces; source activity and business outcomes lack one common task identifier | Attach a task and outcome reference to each completed research decision |
| HyperMove | Largest trace sample; lessons describe cutover blocking and rollback | 480 traces show 50 errors, but no historical provider cache accounting; test aggregates have overstated executed passes | Preserve assertion-level statuses, artifact digest and post-cutover probe |
| Liventy and worktrees | Detailed operational logs and practical cross-module lessons | No canonical `traces.jsonl` rows found; root support log explicitly records repeat mistakes despite prior memory | Add action-shaped recall and a minimal outcome trace without replacing existing logs |
| Rollover skill | Explicitly provisional lessons; economic and provider-semantic checks | Many domain assumptions require provider/chain-specific validation | Make one known receipt or tiny-range query a prerequisite to bulk analysis |
| OpenX portal | Logs identify telemetry-path and live-schema mismatches | Root trace stream ends September 11; present config lacks enforcer/error-handler blocks | Reconcile current configuration with intended runtime and obtain a fresh acceptance record |
| OpenX rollover | Evidence and lessons retained across nested scripts | Only two root traces; copied script traces are not new executions | Namespace task evidence and record fresh outcome telemetry |
| n-payment | One recorded passing trace and four support entries | Sample is too small and old for performance assessment | Capture task-level acceptance evidence for the next meaningful change |
| nim-skill | Rich design/verification artifacts and an explicit repeated-action lesson | No canonical trace rows in this snapshot; defaults do not prove actual enforcement | Dogfood outcome-linked traces in its own delivery workflow |
| A-plus / OverGuild / FHE context | Some lessons, handoffs or architecture artifacts are present | No recorded trace denominator for comparing reliability | Use a narrow verified acceptance example before drawing performance conclusions |

Configuration is a point-in-time reading of `nim.json`, not proof that a particular historical command used those settings. In particular, a missing configured `monitor` block does not invalidate a retained trace created with a command-line override.

## Efficiency and cost

Across 348 distinct trace records with log-compaction accounting, original output totals 2,689,990 characters and compacted output totals 807,200. Weighted reduction is `1 - 807200 / 2689990` = **70.0%**. This is a character-volume reduction for that subset; it is not a measured 70% reduction in overall tokens, latency or spend. Short outputs and fallback behavior can produce zero reduction.

None of the 848 historical traces contains a `cache` accounting object. Therefore provider cache hit rate, cached-token savings and dollars saved are **unknown**. Support-log token estimates and older reports' 45–80% caching claims remain estimates or historical assertions. Reusing a byte-stable prefix is a necessary assembly property, not evidence that a provider served cached input.

The 92.7% derived-index byte share shows that inventory size is dominated by search caches. This does not by itself prove memory misuse, but it favors bounded retrieval over sending complete indexes or logs to a model. Current-task overhead also exposed this: several exploratory tool outputs were truncated before the audit switched to bounded structured summaries.

## What the lessons describe

| Broad keyword class | Distinct lesson IDs matching | Share of 933 IDs |
|---|---:|---:|
| verification-and-delivery | 324 | 34.7% |
| runtime-and-dependency | 215 | 23.0% |
| context-and-output | 149 | 16.0% |
| network-and-auth | 113 | 12.1% |
| economics-and-execution | 82 | 8.8% |
| path-and-workspace | 54 | 5.8% |

This multi-label, regex-based taxonomy is descriptive. Categories overlap, some lessons match none, and terms such as “test” and “version” are broad. It cannot establish causal rates or rank unique defects. It provides a starting point for owner-reviewed classification.

## Concrete cases and implications

| Evidence | Logged observation | Performance implication |
|---|---|---|
| [L903](/Users/phamdat/liventy/claude.workspace.engineer/.nim/agent-support-log.md:903) | October 30: zsh colon-modifier mistake repeated despite an existing lesson | Recall coverage needs a pre-action check and an applicability decision |
| [L906](/Users/phamdat/liventy/claude.workspace.engineer/.nim/agent-support-log.md:906) | October 30: unquoted multi-path variable trap repeated; memory predicted it | Storing correct advice alone does not prevent recurrence |
| [H25](/Users/phamdat/hypermove/hypermove-app/.nim/lessons.jsonl:25) | Vitest aggregate “passed” counts included skipped assertions | Count executed-pass, failed and skipped from individual assertions |
| [H27](/Users/phamdat/hypermove/hypermove-app/.nim/lessons.jsonl:27) | Transfer omitted imported scripts; target typecheck blocked cutover; a later RPC timeout triggered rollback | Validate complete deployment inputs and preserve rollback/post-deploy evidence |
| [R52](/Users/phamdat/openx/rollover-skill/.nim/lessons.jsonl:52) | Hand-typed event hash produced an all-zero economic result | Validate a known positive receipt before accepting a zero aggregate |
| [R55](/Users/phamdat/openx/rollover-skill/.nim/lessons.jsonl:55) | RPC reportedly ignored topic filters and caused oversized responses/retries | Probe provider semantics on a tiny range before a bulk scan |
| [B1126](../../../.nim/agent-support-log.md:1126) | Base sampler caught ABI/fee/outlier issues; runtime 2.9 minutes against ~1-minute target | Validate data quality and report latency against an explicit target |
| [P334](/Users/phamdat/openx/openx-portal/.nim/agent-support-log.md:334) | Database-only import would not populate the runtime telemetry path | Verify the user-visible read path after data movement |
| [F1](/Users/phamdat/liventy/claude.workspace.engineer/licus-admin-frontend/.nim/lessons.jsonl:1) | Ticket seeding exceeded downstream pagination caps and hid records | Review readers and limits when writes materially increase volume |

These are grounded observations about what the logs say. This audit did not replay the old deployments, tests, provider queries or trades. One explicit October 30 record supports recurrence; similar lessons across projects alone do not prove that the same agent repeated the same failure.

## Knowledge storage and learning effectiveness

Validated current snapshots contain 1,266 records across four populated stores: BD 1,053, HyperMove 96, Liventy 15, rollover-skill 102. States total 1,147 active, 117 provisional and two draft. These replace raw historical transaction-file counts when describing current memory.

Two active approved procedures already existed, one in BD and one in Liventy. Rollover retains two drafts and no approved procedures. This audit does not approve, execute or revise those procedures. The six `reuse-outcome` records found in BD are a very small observation set relative to 933 legacy lesson IDs; there is no reliable fleet-wide lesson-prevention rate.

The all-file scan additionally found invalid JSON in HyperMove’s `vps-candidate-final-health.json`. Its filename cannot establish a passing final health check; inspect the underlying response before using it as delivery evidence.

A valid receipt chain establishes storage consistency. It does not prove that every source assertion is true or that a procedure is safe in the present environment. Query/hydrate, applicability checking and fresh verification remain necessary.

## Metrics not established

End-to-end task throughput, first-attempt success, working hours, cost per accepted deliverable, production incident reduction, model comparisons, customer adoption, realized revenue and agent-attributable P&L cannot be inferred from this corpus. A before/after improvement claim needs comparable tasks and consistent telemetry. Older reports are useful leads, but their totals and savings figures are not carried forward as current truth.
