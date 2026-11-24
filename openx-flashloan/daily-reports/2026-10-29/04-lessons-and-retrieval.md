# Lessons and bounded retrieval

## Cited evidence and proposed learning

| Identifier | Evidence | Reusable learning | Status |
| --- | --- | --- | --- |
| `FLASH_RECEIPT_VS_SWEEP` | [E-R1/E-R9](./01-history-strategy-routes.md) | A positive sweep can include prefund; reconcile transfers, principal and gas before profit attribution. | Grounded observation; source-linked |
| `FLASH_SEARCH_BOUND` | [R77 result](./00-daily-sheet.md) | `NO_OPPORTUNITY` from a bounded solver only covers its documented state, route set and budget. | Grounded observation; source-linked |
| `FLASH_MODEL_THRESHOLD` | [entry grid](./02-level2-and-entry.md) | A sampled $50k scenario is not an exact threshold or net-after-gas trade. | Grounded observation; source-linked |
| `FLASH_APPROVAL_CENSORED` | [approval evaluation](./02-level2-and-entry.md) | With zero qualifying swaps, recall is undefined; do not infer general predictive performance. | Grounded observation; source-linked |
| `FLASH_MATCHED_HOPS` | [hop analysis](./01-history-strategy-routes.md) | Same-state, same-size, full-route comparisons may identify helpful additional hops. | Provisional inference; owner approval required before adopting as procedure |
| `FLASH_PNL_CONFLICT` | [conflicting prior summaries](./00-daily-sheet.md) | Report-level cumulative P&L must be reconciled against deduplicated receipts before reuse. | Proposed learning; no current lifetime P&L derived |

## Minimal retrieval for the next agent

1. `nim-skill memory query 'flashloan receipt prefund bounded solver tickmap' --top-k 4 --budget 1200 --include-provisional`
2. Hydrate only a selected relevant hit: `nim-skill memory hydrate <hit-id> --format xml --budget 600`. Follow its citations and, when available, graph `supports` / `contradicts` edges; absence of an edge is not proof of agreement.
3. Identifier-aware recall: `nim-skill search 'FLASH_RECEIPT_VS_SWEEP FLASH_SEARCH_BOUND HORIZON_EXHAUSTED' --files .nim/agent-support-log.md .nim/lessons.jsonl --top-k 4`.
4. Read the relevant source artifact and apply the lesson to the current round's fields. Record the source and result in [the sheet](./03-next-round-agent-sheet.md). Memory is evidence, not permission to execute.

Do not promote procedures or rules without the owner's approval and successful verification. Source records and proposals do not themselves prove that a prospective intervention improved outcomes.

**Locked sentence:** Retrieve a small set of relevant cited lessons, then test each against the fresh round rather than importing old thresholds as current truth.
