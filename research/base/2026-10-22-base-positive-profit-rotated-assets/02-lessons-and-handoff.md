# Base round 53: cited lessons and changed state

The requested profit floor changed from more than ten dollars to strictly more than zero after costs. The previous candidate assets cbBTC, AERO, VIRTUAL and DEGEN were excluded. New research candidates were wstETH, cbETH, tBTC and EURC. No on-chain transaction was signed or submitted.

## Source-grounded observations

1. The current installed Base acceptance source retains a 100000 USD principal cap and a 10 USD minimum net-profit threshold. The current request requires principal strictly above 100000 USD and net profit above zero. A lower research threshold does not change those execution controls. Current code excerpts and hashes are retained in [acceptance-source-excerpts.md](./evidence/acceptance-source-excerpts.md) and [provenance](./evidence/acceptance-source-provenance.json).
2. Initial exact quote replay exhausted the three-word tick horizon on most routes. Those failed outputs retained null P&L. The current round preserved that first capture under [initial-window](./evidence/initial-window/) and expanded to seven bitmap words at the same pinned block. This is a coverage experiment, not evidence of improved trading returns. The initial and final verification artifacts quantify its actual effect.
3. For distinct-pool routes with no external donation or extra funding during the hypothetical transaction, final settlement output cannot exceed the captured settlement-asset custody of the exit pool. This gives a conservative surplus upper bound, separate from exact quote P&L. A nonpositive upper bound can exclude the corresponding route under a positive-profit requirement even if its tick horizon is exhausted. The bound is not a measured loss. Actual route and branch evidence remains in [independent-route-quotes.json](./evidence/independent-route-quotes.json) and [independent-split-quotes.json](./evidence/independent-split-quotes.json).

Split branches occupy a different input domain from an unsplit full-principal quote. A full-principal coverage failure does not establish a branch quote failure. This round therefore evaluated disjoint two-hop split branches directly without requiring full-principal route completion first.

The previous round's zero-valued no-selection sentinel and historical fixed-loss fallbacks were not treated as current measured P&L. The hypothetical liquidation bonus was not counted as revenue without an eligible borrower and an executable collateral exit. The recalled source evidence and bounded graph are saved in [memory-recall.json](./evidence/memory-recall.json).

## Provisional reusable learning

Checking exit-pool custody bounds before selectively expanding tick coverage may reduce unnecessary RPC and quote work. This hypothesis has not demonstrated improved realized returns. It remains provisional in graph memory and is not an approved procedure. No shared rule or procedure is activated by this session.

## Interventions and verification

The existing local scanner, analyzer and memory helper were configured for a new round instead of copied into another implementation. The analysis now records per-leg input notional, the eighteen-percent funding test, and the hundred-dollar swap floor using canonical spot prices propagated from the settlement oracle. Those marks are research valuations, not independent intermediate-asset oracle admission. Failed quotes remain unknown; unselected sizer output remains absent from economic ranking.

The nim harness enables error recovery, strict verification, verification cache and priors, knowledge, stable-prefix assembly and errors-only log compaction. Fresh network state was captured again; verification cache was not used as evidence of current pool state. No provider cache savings are claimed. The already-approved read-only scanner command completed without a new transport failure; no recovery incident is invented for this round.

## Changed-state handoff

Added a new Base research session, new pinned snapshots, an initial-versus-expanded tick-window comparison, exact route and split results, and cited graph-memory observations with a provisional hypothesis. Updated only local helper configuration and analysis/reporting logic. The installed flashloan runtime, deployed contracts, on-chain wallet, production acceptance limits, signing lock and shared rules were not changed. No trade success is claimed. Final evidence and remaining execution blockers are in [the report](./01-scan-and-execution-report.md).

## Locked sentence

Keep source-grounded observations active, retain strategy hypotheses as provisional, and distinguish tick coverage, conditional quotes, execution admission and realized trade profit.
