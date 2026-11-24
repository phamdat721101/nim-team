# Flashloan L2 trigger band, hop placement and recall enforcement — 2026-10-27

## Takeaways

- Base R66/R67 were unregistered. Both are **parametric** force-trade artifacts: identical shortfall at different tick gaps, no `eth_call` payload, reused discovery file, shell-corrupted fields. They had recalled the Oct 26 lesson against exactly this.
- Fresh signed tick maps: WETH/USDC depth is inverted between chains (Base 30 bp pool 42× deeper; Arbitrum 5 bp pool 5.7× deeper). A back-run clears the Aave fee after a ≥ ~$50k trigger on Base and ≥ ~$250k on Arbitrum (model, gas unmeasured).
- More hops reduce slippage only on a thin, non-dislocated leg (Arbitrum sell leg). On Base the impact sits in the dislocated pool, so size is the only lever.
- Approval events remain descriptive (0 / 1,085 precision, recall undefined).
- 9 lessons committed to `.nim-memory` (3 provisional; L9 thin-pool trigger supersedes L6), 10 `contradicts` links to R64–R67 claims. Template upgraded with evidence-class, L2, hop/split, approval and recall-applied sections.

## File table

| File | Purpose |
|---|---|
| [00-tldr.md](./00-tldr.md) | 4-state summary |
| [Daily report](../../../openx-flashloan/daily-reports/2026-10-27/README.md) | Sheet, analysis, CSVs, evidence |
| [Template](../../../openx-flashloan/daily-reports/_template/00-daily-sheet.md) | Upgraded fillable sheet for the next round |

## Cross-references

- [Oct 26 operational audit](../2026-10-26-flashloan-round-history-and-l2-audit/README.md)
- [Oct 26 tick-map retro](../2026-10-26-flashloan-tickmap-entry-and-strategy-retro/README.md)
- [Topic index](../README.md)

## Locked sentence

*"The edge is a trigger-gated back-run sized by the tick map: about $50k of trigger on Base, $250k on Arbitrum. A recalled lesson only counts if the next artifact is checked against it."*
