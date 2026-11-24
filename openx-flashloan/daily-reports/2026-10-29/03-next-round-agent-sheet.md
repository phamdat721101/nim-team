# Next-round report sheet — copy and fill

Do not copy yesterday's values as current. Use `UNKNOWN`, `NOT_RUN`, `N/A` or `HORIZON_EXHAUSTED` rather than zero where evidence is absent. Preserve raw artifacts unchanged and record hashes. This is a proposed reporting template, not permission to trade or an approved operating rule.

## A. Identity and admission

| Field | Fill |
| --- | --- |
| UTC date / operator / round ID / chain ID | |
| Scope, objective, stable prompt version and hash | |
| Code commit + dirty status / runtime + host adapter versions | |
| Source endpoint identity / block or checkpoint number, hash, time and finality | |
| State capture time, proof expiry, coverage and declared reuse (path + hash) | |
| Execution capability / executor address, ABI and code hash / admission | |
| Operator policy ID and approval / principal, per-attempt, daily and loss limits | |
| Read-only / simulation / explicitly authorized execution | |
| Blockers, data gaps, assumptions, start/end times | |

## B. Evidence and performance

| Attempt ID | Chain / strategy | Class* | Search result | Sender / tx or sim hash | Borrowed | Actually swapped | Prefund and transfers | Swap P&L by asset | Lender fee | Gas + L1 + other costs | Net by asset and valuation source | Outcome / evidence path |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| | | | | | | | | | | | | |

*Classes: `OBSERVATION`, `SNAPSHOT_MODEL`, `PARAMETRIC`, `NATIVE_SIM`, `SUBMITTED`, `RECEIPT_RECONCILED`. A receipt must have transaction identity, canonical status and full balance/flow reconciliation before recording realized P&L. Do not double-count gas rebates or flash principal. If costs or asset prices are missing, retain native quantities and set USD net unknown. Record sent, included, reverted, successful, blocked and incomplete counts separately; define win as positive **net** with a known denominator. Distinguish a successful no-swap loan from a successful strategy.

| Metric | Numerator / denominator | Result | Source / exclusions |
| --- | --- | --- | --- |
| Candidate → exact simulation → admitted → sent → included | | | |
| Net-positive receipt rate and attempts | | | |
| Quoted vs realized net drift (same route/units) | | | |
| Gas-to-gross profit; L1 fee; realized notional | | | |
| Borrow utilization = actual swapped / borrowed | | | |
| Median and p95 trigger → decision → inclusion latency | | | |
| Missing state, rejected inputs, replayed/reused artifacts | | | |

## C. Pool, lender and Level-2 state

| Pool / chain / adapter / code hash | Token0/1 + decimals / fee | Block hash / tick / sqrtPriceX96 | Active liquidity | Tick spacing + bitmap word range / initialized ticks | Depth by direction at +10/+25/+50 bp | Price + units | Snapshot hash / expiry / limitations |
| --- | --- | --- | --- | --- | --- | --- | --- |
| | | | | | | |

Lender address + code/version: ____; asset/capacity at block: ____; runtime fee: ____; reserve restrictions: ____; callback/route conflicts: ____. Quote source and native parity evidence: ____. Missing words / staleness / reorg checks: ____.

| Trigger or prediction ID | Observed or hypothetical | Direction, size, event/block/tx | Pre/post tick + price | Entry price range and units | Model output + assumptions | Actual next state + delay | Prediction error / evidence |
| --- | --- | --- | --- | --- | --- | --- | --- |
| | | | | | | | |

## D. Matched strategy and route comparison

All candidates use the same pinned state, input size, funding and cost policy. Different state or size means an unmatched comparison; say so. Expand each aggregator into its real swaps, and apply shared-pool mutations in order. No forced principal, hop count, split ratio or trading outcome.

| Strategy | Route: tokens → pools/venues/fees | Branches / hops each / total swaps | Borrow & deployed | Gross output after embedded swap fees | Lender / chain / relay / token costs | Net output | Impact vs execution slippage | Tick horizon / simulation evidence | Decision + reason |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Two-pool | | | | | | | | | |
| Triangle / hub | | | | | | | | | |
| Independent split | | | | | | | | | |
| No trade | | | 0 | | | 0 | | | |

Search space / solver termination / number evaluated / optimality claim: ____; incremental net benefit of extra hop or split: ____; route compatibility and fresh exact-call result: ____; simulation-to-send state drift: ____.

## E. Approval study, not a standalone trigger

Window and horizon: ____; covered addresses/tokens/spenders: ____; detection filters: ____; labeled observations and censored count: ____; qualifying swaps: ____; true/false positives and negatives: ____; precision / recall and baseline: ____; sender attribution and privacy/permit limitations: ____; raw query and label path/hash: ____. If denominator is zero, mark metric undefined. Compare predicted and actual state only on attributed, time-ordered observations. Approval policy remains owner-controlled.

## F. Reconciliation and handoff

| Log claim | Artifact and independent check | Match / correction |
| --- | --- | --- |
| | | |

| Recalled lesson ID + source | Applied predicate and resulting artifact | Outcome / exception |
| --- | --- | --- |
| | | |

Pending job or transaction / nonce / receipt status: ____; unknown-P&L halt: ____; changed pool or capability state: ____; next action and reason: ____; owner decision required: ____. Store no private keys, payment authorizations or seed phrases. For missing coverage, report blocker and next evidence rather than fill it with a prediction.
