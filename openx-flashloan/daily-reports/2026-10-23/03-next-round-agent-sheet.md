# Fillable next-round report sheet

Copy the [JSON template](./evidence/next-round-template.json) and fill [attempts](./06-next-round-attempts.csv), [pools](./07-next-round-pools.csv) and [route comparisons](./08-next-round-route-comparison.csv). These are draft reporting fields, not a newly approved trading procedure. Blank/null means unknown, never zero. CSV is importable into Excel/Sheets; no verified XLSX is included because the required authoring runtime is unavailable.

| Section | Agent fills | Evidence required |
|---|---|---|
| Identity | Date/timezone, chain/genesis, round namespace+number+source path, runtime/config hash | Saved config and chain identity |
| Cohort | Discovered/eligible/quoted/failed/coverage-blocked/simulated/sent/included/reverted/net-known/net-positive | Deduplicated candidate IDs and status transitions |
| State | Block/hash or checkpoint plus object IDs/versions, canonical reconciliation | Raw response references and read consistency |
| Funding | Lender, supported asset, numeric available/borrowed/deployed/idle atoms, fee source | Pinned capacity and near-send verification |
| Constraints | Exact > versus >= comparators; profit, principal, utilization, per-swap and total-swap floors/limits | Operator instruction reference and recomputed predicates |
| Route | Ordered full native legs, per-leg pools/amounts/fees, shared-state transitions, branch hops, total swaps and redemptions | Exact calldata/PTB and expanded route evidence |
| Pool state | Token identities/decimals/order, fee, tick spacing, sqrt price, active L, bitmap/ticks or reserves/order levels | Coverage bounds and venue-specific decoder |
| Pattern | Window, swap count, flow/depth imbalance, warmup/staleness status | Raw event IDs and denominator |
| Approval | Owner/token/spender/value, log position, balance/allowance, attributed later outcome | Canonical logs; mark nonapplicable for Sui |
| Economics | Quote, simulation, gross swap surplus, prefund-adjusted flow, gas, native inventory and USD valuation | Returned raw outputs and receipt/effects |
| Timing | Detection, pinning, quote, simulation, send, inclusion and verification timestamps | Actual clock samples, not loop spacing |
| Learning | Episode, cited observation, provisional inference, owner-approved procedure IDs | Memory receipt hashes and successful verification refs |

Compare pair, direct/hub, triangle and split at equal asset, q and pinned state; use null if a route fails. Derive net from output−deployed input−external financing/gas costs, without subtracting embedded fees twice. Reconcile operator AND executor inventories and external transfers. If wallet delta already includes gas, do not subtract it again. Outstanding inventory needs valuation before USD net is known.

Report inclusion rate as included/sent, net win rate as positive/net-known and coverage failure rate as coverage-blocked/evaluated, always with numerator and denominator. Zero denominators yield UNKNOWN. Strategy comparison needs matched controls and time cohorts. Approval forecasts need held-out labels and a baseline. Track quote→simulation→receipt drift and latency only when all underlying measurements exist.

For each candidate, write: observed signal; candidate route; reason for asset selection; capacity/coverage; exact simulation result; constraints passed/failed; reported versus realized P&L; remaining uncertainty. Preserve failed raw responses. A reporting template does not authorize signing or relax the owner's hurdle.

## Locked sentence

A next-round handoff should contain reproducible changed state and unresolved evidence, with unknowns left visible.
