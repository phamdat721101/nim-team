# Lessons and changed-state handoff

## Grounded observations

- ARB-R18 is a real distinct-pool token gain that remains negative after gas. `minProfit > 0` in a settlement-token callback does not by itself pay operator gas. [Receipt line 4](./evidence/onchain-verify.jsonl)
- ARB-R11 and ARB-R13 have zero swap legs. Compiling a specification against existing AST symbols does not verify the specification's economic claims. [Receipt lines 1 and 3](./evidence/onchain-verify.jsonl)
- ARB-R12 lost 0.061516 USDC even with four distinct pools. Its 0.088484 USDC sweep followed a 0.15 USDC prefund. Distinct-pool topology does not replace cash-flow accounting. [Receipt line 2](./evidence/onchain-verify.jsonl)
- The final-wallet-balance-as-profit pattern occurs in both round9 and round10 source files. Source grep confirmed repetition; this report leaves execution code unchanged and captures the review gap. [R9](../../../scripts/arbitrum-round9-dynamic-50usd-audit.ts), [R10](../../../scripts/arbitrum-round10-screenshot-tokens-50usd-audit.ts)
- Several round findings label v3 fee integers as bps. Standard tier 500 is 5 bps, not 500 bps. The retrospective corrects units rather than inheriting the written hurdle. [R16 findings](../../round16-level2-scan/round16-findings.md)

## Provisional inferences and proposed reusable checks

| Proposal | Why it may help | Evidence still needed / approval status |
|---|---|---|
| Evaluate expected gas-adjusted net before recommending an execution | R18's token edge was below gas | Validate complete fee accounting, slippage budget and false rejection rate; owner approval required for a new gate |
| Expand receipt coverage whenever logs mention a new tx, independent of narrative sophistication | Three omitted hashes changed the result; telemetry and AST checks missed P&L errors | Chain/digest-aware extraction with setup, prefund and third-party classification; draft only |
| Keep no-swap tests separate from fills and token-gain rate separate from economic win rate | Two fresh no-swap receipts would inflate a four-success claim | Reporting template provided; no runtime policy changed |
| Treat approvals as descriptive unless a prospective holdout shows incremental value | No validated approval-to-flow result found | Baseline comparison and time-ordered evaluation; inference remains provisional |
| Normalize fee units and token ordering before any route comparison | Findings contain 100× fee-label errors | Venue-specific denominator checks; draft only |
| Investigate Bluefin config/package compatibility independently of current package recency | Sui R17 reports the same config abort across three packages | Exact bytecode/config compatibility evidence; not fixed or activated |

There is no claim that liquidation is the only possible source of large profits, that all >3-hop routes fail, that arbitrary splits guarantee lower slippage, or that dust results can be scaled linearly.

## Retrieval to support the next round

Memory source and observation records are ingested with immutable hashes and exact-line citations. Provisional economic and predictive hypotheses remain marked as such. Graph relationships link the fresh evidence to observations and proposed checks. Query results are leads that are hydrated before use; an active source record means the source is available, not that every claim it contains is true.

[The memory receipt](./evidence/memory-receipts.json) preserves the actual query, hydrated observation records and support graph. `procedure-flashloan-economic-audit-draft-20261018` remains draft; an attempted load returned `APPROVAL_REQUIRED`. The reusable lesson is `lesson-flashloan-token-profit-vs-gas-20261018`, retained as provisional rather than promoted to an approved execution rule.

Suggested recall intent: `flashloan gas adjusted profit prefund borrow repay fee units`. BM25 recall over `.nim/agent-support-log.md` and `.nim/lessons.jsonl` remains a separate incident lookup. After reading the evidence, the next agent refreshes pool state and exact-size quotes; it does not reuse historical prices as executable entry points.

## Changed state only

1. Added four audited receipts: ARB-R11/R12/R13/R18, with actual routes and economic classifications.
2. Recomputed the deduplicated lifetime sample to 27 flashloan receipts; omitted setup/deployment entries from trade counts.
3. Added a filled daily sheet, fillable next-round Markdown/JSON sheets, source manifest and microstructure qualifications.
4. Captured repeated P&L and fee-unit mistakes as evidence-backed learning candidates. No new operating rule was owner-approved during this task.
5. Remaining inputs: fresh pinned tick maps, fresh approval telemetry, measured pipeline latency, complete treasury reconciliation and validated Sui adapter compatibility. No trading transaction is prepared or authorized by this handoff.

## Locked sentence

Reuse verified observations, test provisional hypotheses, and require owner approval before activating new procedures or rules.
