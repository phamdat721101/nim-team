# Selected source excerpts: note
Original file: openx-flashloan/daily-reports/2026-10-21/06-next-trade-memory-lessons.md
Original file hash and line mappings are stored separately in source-line-maps.json.
Only the explicitly cited non-secret sections are retained. Other original sections are omitted.

# Next-trade graph memory lessons

## Extracted observations

| Recall identifier | Verified historical lesson | Source |
|---|---|---|
| EXECUTION_LABEL_WITHOUT_SEND | R45's positive branch assigns ARM_SIGNER_AND_BROADCAST; R48 assigns BROADCAST_SUCCESS. Those inspected branches contain no actual send or receipt reconciliation. A label does not establish submission. | [R45, lines 380–393](../../round45-base-level2-scan/round45-base-autonomous-loop.ts), [R48, lines 277–289](../../round48-robinhood-level2-scan/round48-robinhood-autonomous-loop.ts) |
| QUOTE_FAILURE_AS_NUMERIC_LOSS | R45 catches quote failures into −$14.20/−$19.80, and its triangle deficit is fixed at −$520. These have different origins from successful quote outputs. | [R45, lines 313–363](../../round45-base-level2-scan/round45-base-autonomous-loop.ts) |
| ROUND_SCRIPT_VERSUS_INSTALLED_RUNTIME | Historical round-script shortcomings do not establish missing chain support in the installed package. Its EVM CLI lists Base 8453 and Robinhood 4663 and dispatches acceptance/reconciliation; the operating document says live profitable acceptance remains incomplete. This is source inspection, not a fresh deployment check. | Installed `~/.flashloan-agent/flashloan-skill/src/evm/cli.ts`, lines 14–25; `docs/features/evm-flashloan.md`, lines 1–41 |
| FORMULA_WITHOUT_LIQUIDATION_POSITION | R45's +$48.49 / approximately +$3,950.09 calculations assume a bonus and unwind costs without binding an eligible borrower, repay amount or exact collateral exit in that calculation. Those outputs are scenarios, not realized liquidation revenue. | [R45, lines 369–378](../../round45-base-level2-scan/round45-base-autonomous-loop.ts) |
| EXECUTION_CONTRACT_AND_FEE_SCOPE | The inspected operating document describes head-bound simulation, chain/signer budgets and receipt-based accounting. It treats Base publication fees separately and Robinhood/Nitro bundled data costs without adding them twice. This is a dated description of the installed contract, not new owner authorization or independently verified current deployment state. | Installed `docs/features/evm-flashloan.md`, lines 25–41 |

The existing numeric-fallback lesson is reused and related to these observations, rather than replaced. Selected non-secret source excerpts, exact line citations, quote hashes and verification episodes support the graph. Original file hashes and line mappings are retained; environment-loading sections are omitted after full-file ingestion was rejected by the memory secret filter. Future runtime changes require checking applicability.

## Provisional improvement hypothesis

Replacing scenario-driven decisions with fresh pinned candidate discovery, matched-size route comparisons, exact complete-transaction simulation and receipt reconciliation may improve candidate assessment. A prospective trial must measure eligible opportunities, failed quotes, simulated net return and realized net return. No improvement in future trading profit has been demonstrated. More hops help only if executable net output improves after all costs.

This hypothesis remains provisional. No trading procedure, threshold, budget, submission policy or signing permission is activated by storing or retrieving it. Historical documentation does not replace current owner authorization.

## Recall before the next round

From the repository root, run:

```sh
node .nim/flashloan-next-trade-lessons.mjs recall
```

This local-only adapter refreshes the memory sequence, runs identifier-aware lesson recall for a Base/Robinhood trade review, traverses supports/related edges, and hydrates exact record versions within token budgets. It writes the current request and results under [evidence/next-trade-memory](./evidence/next-trade-memory/recall.json). It never reads an environment file, acquires a signer or sends a transaction. For execute-stage review it uses the same observations with `action: execute`.

Inspect source citations, observation dates, unknown preconditions, omitted counts and provisional status. Then obtain current candidate evidence through the installed chain-specific pipeline. Retrieved history can expose a repeated mistake; it cannot supply a current price, eligible borrower or profitable trade.

## Verification and handoff

The [verification artifact](./evidence/next-trade-memory/verification.json) checks source grounding, record schemas, committed statuses, scan/execute recall, support graph traversal, bounded hydration and exclusion of the provisional hypothesis from default active-only retrieval. The [commit artifact](./evidence/next-trade-memory/commit.json) records the actual ledger receipt. The next agent receives new lesson records and tested recall inputs; runtime configuration remains unchanged.

## Locked sentence

Recall the evidence for why the previous attempt failed, then verify the current candidate before treating it as executable.

