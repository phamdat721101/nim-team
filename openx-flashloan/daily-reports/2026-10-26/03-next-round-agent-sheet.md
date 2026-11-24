# Next-round agent sheet: fill order, metrics, pool status

The fill contract carries forward from the [Oct 25 sheet](../2026-10-25/03-next-round-agent-sheet.md), with all of its rules unchanged: blank means unknown, integers are stored as text atoms, and there is no execution authority. Today's version adds a **trigger-first** step and the measured entry thresholds. These are reporting fields, not an approved trading procedure; changing procedure needs owner approval.

## Fill order (one pass per round)

0. **Recall** before scanning:
   - `nim-skill memory query 'flashloan TRIGGER_FIRST_ENTRY FIXED_SPLIT_WEIGHTS PARAMETRIC_FORCE_SIM APPROVAL_NOISE' --budget 1400`
   - then `nim-skill memory hydrate <id> --budget 1400` per hit.
1. **Pool status.** Re-ingest the tick maps (MCP `flashloan_ingest_l2_tickmap_and_reserves`, at most 4 pools) and copy the [06-observed-pools.csv](./06-observed-pools.csv) columns: tick, normalized price, active L, initialized ticks, coverage, and $100k / $1M depth.
2. **Trigger check.** Compute the normalized cross-pool gap in ticks. If it is below the break-even tick gap from [07-entry-triggers.csv](./07-entry-triggers.csv) (≈40 with Aave, ≈35 with a zero-fee lender), record `NO_TRIGGER` in [08-next-round-attempts.csv](./08-next-round-attempts.csv) and stop. That is a complete, valid round.
3. **Size from depth, not mandate.** If triggered, the back-run size is the tick-map optimum (`optimalBackrunUsd`). Record the trigger tx hash, trigger pool, trigger size, tick gap at entry and lender fee.
4. **Strategy comparison at matched state.** Fill [10-next-round-strategy-comparison.csv](./10-next-round-strategy-comparison.csv) for:
   - S1 pair (2 hops)
   - optimal split
   - hub/triangle, only if the dislocated token lacks a direct pool

   Use the same input, the same state hash, every native leg, and fees counted once.
5. **Approvals.** Add rows to [09-next-round-pools-and-approvals.csv](./09-next-round-pools-and-approvals.csv) only as a watch flag. Record labels, and leave forecasts blank until there are at least 30 positive trigger events.
6. **Simulation and receipt.** Record an exact `eth_call` or REVM/PTB result with calldata hash. Never label a formula sweep as a simulation. For any send, run `python3 -I _tools/verify_round.py arb <hash>` and record profit as sweep minus prefund.

## Metrics to report every round

| Metric | Definition | Today |
|---|---|---|
| Trigger rate | swaps ≥ S_min per hour on watched pools | Arbitrum: **0 / 660 swaps** in 1h (≥ $50k) |
| Gap-to-break-even | break-even ticks − current normalized tick gap | Base 35 · Arbitrum 37 ticks |
| S_min | smallest trigger making back-run net > gas | Base $100k (into 5 bp) · Arbitrum $100k into 30 bp (zero-fee lender: $50k) |
| Optimal back-run at S_min | tick-map optimum | Base $2.4k–$13k · Arbitrum $42k |
| Simulation success | exact returned success / actual simulations | UNKNOWN (no exact simulation since Oct 20) |
| Inclusion / net win rate | as in the Oct 25 sheet | No sends since Oct 20 |
| Approval precision | large approvals followed by trigger / scorable | 0 / 1,085 (no positives, uninformative) |
| Utilization | deployed / borrowed, only when triggered | Not applicable without a trigger |

## Strategy comparison (state today)

| Strategy | Verified history | Model today | Recommendation |
|---|---|---|---|
| S1 two-pool pair, trigger-gated | 4/4 small wins (Oct 16) | Positive only after a ≥ $100k trigger | **Primary** |
| Parallel split | None | +4–5 bps on directional size ≥ $100k | Use as execution detail for large back-runs |
| Triangle / hub (3 hops) | All blocked | +1 fee per hop | Only when no direct pool exists |
| Fixed 52/44, ≥ 96% of > $100k | All blocked | Loss at rest | Retire as a default |
| Force trade (`minProfit=0`) | Blocked by lender invariant | Loss | Retire |
| Fresh-token rotation | All blocked | Thin, high-fee pools | Replace with deepest multi-tier pairs |

## Locked sentence

Each round first measures the tick gap against break-even. "No trigger" is a successful, cheap round.
