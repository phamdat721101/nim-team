# Next-round agent report sheet

Use one row per attempt, including rejected candidates; do not substitute zero for unknown. The [JSON template](./evidence/round-template-native.json) preserves unknown values as null. Suggested new execution controls remain proposals until owner-approved.

## Identity and stage

| Field | Fill next round |
|---|---|
| UTC timestamp / report timezone / attempt ID / round ID | |
| Chain / engine commit / config hash / ABI / host adapter | |
| Stage: SCAN / QUOTED / SIMULATED / BLOCKED / SENT / INCLUDED / AUDITED | |
| Scan state / quote state / simulation state / inclusion state | |
| Operator / gas payer / executor / lender | |
| Raw evidence files / source hashes / citations | |

## Strategy comparison

| Candidate | Asset-selection evidence | Ordered full coin types | Venue + pool per swap | Direct / hub / split | Actual hops | Deployed / borrowed | Exact quote | Complete PTB simulation | Expected net after all costs | Decision / reason |
|---|---|---|---|---|---|---|---|---|---|---|
| | | | | | | | | | | |
| | | | | | | | | | | |

Record executed utilization separately from requested utilization. Record quote extrapolations separately from complete atomic simulations. Include unquoted sizes and failed coverage explicitly.

## Pool and Level-2 sheet

| Swap index / direction | Canonical pool object or verified pair ID | Router metadata ID | Coin types / decimals | AMM model / fee denominator | Observation block or object version | Tick / sqrt / reserves | Initialized coverage or reserve completeness | Exact-size executable depth | Status / source |
|---|---|---|---|---|---|---|---|---|---|
| | | | | | | | | | |

Pool status: UNVERIFIED / STALE / NO_POOL / NO_ACTIVE_LIQUIDITY / COVERAGE_EXHAUSTED / ADAPTER_BLOCKED / QUOTABLE. One reused router ID does not prove one physical pool. Match protocol event type and coin pair. Capture bitmap words or tick-table pagination where relevant; event endpoints alone are not an entry range.

| Entry scenario | Input/direction | Verified price bounds | Expected crossing or reserve response | Predicted output | Exact quote / simulation output | Error and interpretation |
|---|---|---|---|---|---|---|
| | | | | | | |

## Authorization and state estimation

| Model | Required evidence | Observation / scenario / later outcome |
|---|---|---|
| ERC-20 allowance, where applicable | token/owner/spender, event identity, current allowance/balance, verified destination attribution | |
| Sui ownership/capability | coin types, object IDs and versions, gas payer and capability/delegation evidence | |
| Conditional next pool state | actual input/direction, canonical pool identity, venue math and complete state | |

Approval, ownership or capability proves permission, not future flow. Predictive hypotheses remain provisional and require prospective outcome tracking.

## Realized accounting and metrics

| Quantity | Raw amount / unit | Source |
|---|---|---|
| Borrow / actual deployed input / actual utilization | | |
| Quote gain / actual cycle output minus input / quote drift | | |
| Sender delta for every full coin type | | |
| Non-sender balance rows, kept separate | | |
| Net gas / gas payer / financing or routing fees | | |
| Trade surplus / final native economic delta | | |
| Requested deployment / proven simulated deployment / executed deployment | | |
| Complete-route minOut, slippage, deadline and inclusion age | | |

Native sender deltas normally already reflect sender-paid gas; never subtract it twice. Reconcile route output independently. Do not treat unrelated recipients' credits as operator profit or automatically subtract them from an already reconciled result.

| Performance metric | Definition | Round / daily / cumulative |
|---|---|---|
| Economic win rate | positive audited economic delta / audited trading transactions | |
| Execution/inclusion rate | sent / independently eligible signals; included / sent | |
| Quote capture | actual trade surplus / matched quoted gain, if quoted gain > 0 | |
| Borrow utilization | deployed principal / borrowed principal in consistent units | |
| Gas / surplus | native gas / same-unit realized trade surplus | |
| Physical pool swaps / router calls / wrapper events | separate counts with event-type mapping | |
| P50/P95 latency | detection→quote→simulation→send→inclusion | |
| Shared-state and metadata coverage | ambiguous pool IDs, missing pair mappings, incomplete tick pages | |

## Learning and changed-state handoff

Observed mistake and exact evidence: ______. Provisional explanation and counterexample: ______. Proposed reusable check: ______. Verification result: ______. Owner approval, if changing a procedure/rule: ______. Handoff only new receipts, corrected metrics and unresolved state needed next.

## Locked sentence

The next report must prove actual route, executed allocation and native economic result; recalling a lesson or printing a formula does not prove it was applied.
