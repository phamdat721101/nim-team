# Next-round reporting contract and fill instructions

The CSV exports open in Excel or Google Sheets. Blank/null means unknown; use zero only for a measured zero. The spreadsheet skill's required authoring runtime was unavailable, so no XLSX is claimed. These fields are a draft reporting contract, not an approved trading procedure.

1. Fill [attempts](./08-next-round-attempts.csv): one row per deduplicated candidate, including blocked/failed cases. Pin namespace, chain/genesis, round, state hash, runtime/config and signal evidence. State why each asset was considered.
2. Fill [pool/approval state](./09-next-round-pools-and-approvals.csv): one pool per candidate/state, full token identity/order/units, depth coverage and event window. Repeat rows for separate approval observations; mark Sui approval as NOT_APPLICABLE. Never replace tick maps or CLOB order levels with total token balances.
3. Fill [strategy comparisons](./10-next-round-strategy-comparison.csv): same input asset/amount and state for pair, hub/triangle and split. Record every native leg, each branch's hops, total swaps, fee convention and shared state. Failed/unknown outputs remain blank.
4. Attach exact quote, returned simulation, receipt/effects and raw log sources. Reconcile operator AND executor inventory, prefunds, external flows and residual positions. Sender deltas already including gas must not have gas subtracted twice. Store integer atoms as text to avoid spreadsheet precision loss.
5. Use [the JSON packet](./evidence/next-round-template.json) for structured handoff, with exact constraint comparators and owner instruction references in attached evidence. Report new state only: changed pools, routes, configuration, outcomes, missing evidence and memory references.

| Metric | Definition / condition |
|---|---|
| Utilization | deployed initial principal / borrowed principal; not cumulative swap turnover |
| Coverage failure | coverage-blocked / evaluated candidates; preserve counts and UNKNOWN for denominator=0 |
| Simulation success | exact returned success / actual simulation attempts; exclude formula-only scenarios |
| Inclusion | included / sent, with pending and reverted separately |
| Net win rate | net-positive / net-known receipts; exclusions and selected cohort stated |
| Quote drift | simulated output − quoted output at known state/time; receipt drift separately |
| Latency | actual timestamp differences at detection/quote/simulation/send/inclusion; no invented samples |
| Strategy benefit | matched-state net output difference after consistent costs and valuation |
| Approval model | labeled held-out precision/recall/Brier and no-signal baseline; no labels → UNKNOWN |

Financial calculations use one denomination and exclude duplicated embedded fees. Trade surplus is output minus deployed input; economic P&L additionally reconciles financing, gas and inventory/external flows. USD net needs an explicit valuation source/time. The inherited receipt CSV is reference evidence, not a complete trading cohort.

Before any future trading action, use the installed flashloan-agent's existing admission, simulation and operator budget controls. This reporting task adds no execution authority. Proposed heuristics and changes to procedures remain subject to owner approval.

## Locked sentence

Evidence provenance determines what the next agent can safely conclude.
