# Fillable next-round agent report

Use the [attempt CSV](./07-next-round-attempts.csv), [pool CSV](./08-next-round-pools.csv), [strategy CSV](./09-strategy-comparison.csv) and this document together. One row per attempt, per physical conversion and per candidate. Include rejections. Empty means unknown; explicit `NOT_APPLICABLE` is different from zero. This is a reporting template; execution-policy changes require owner approval.

## Session identity and decision

| Field | Next agent fills |
|---|---|
| Report date/timezone; UTC started/ended; session/attempt/chain-qualified round ID | |
| Engine commit; skill version; config/ABI hashes; explicit host adapter | |
| Canonical block/hash or checkpoint/digest; provisional source position | |
| Operator, executor, lender, settlement asset/type/decimals; gas payer | |
| User mandate source; hurdle/currency; requested allocation; per-swap minimum; count limit | |
| Stage SCAN / QUOTED / SIMULATED / BLOCKED / SENT / INCLUDED / AUDITED | |
| Decision and exact error/rejection; raw evidence path/hash | |

## Matched-state strategy comparison

| Candidate | Selection evidence | Borrow / deployed | Actual path, venue and pool per leg | Total conversions / swaps / redeems | Quote and simulation state | Output / fees / gas / expected net | Constraint result / decision |
|---|---|---|---|---|---|---|---|
| Direct pair | | | | | | | |
| Deeper-hub route | | | | | | | |
| Split route | | | | | | | |
| Triangle | | | | | | | |

Record token identity using address/type, not only symbol. Compare the same q, valuation timestamp and state. Report initial deployed principal separately from intermediate turnover. A $100k borrow with $0.03 deployed is not $100k liquidity absorption. Provide every branch's incremental output/cost and replay shared pools in order. Target freshness and intermediate-token freshness are different constraints.

## Pool state, tick-map and entry worksheet

| Required field | Next agent fills |
|---|---|
| Leg index; router call index; operation swap/redeem; canonical physical pool; router metadata ID | |
| Full token0/token1 identity and decimals; input/output direction; AMM model | |
| Block/hash or object version/digest; source timestamp; observed age at simulation/send | |
| Fee numerator/denominator; active tick; sqrtPrice scale; active L or full reserves | |
| Bitmap word bounds; initialized ticks; pagination completeness; nearest reachable lower/upper tick | |
| Decimal-adjusted range prices; exact input capacity to each boundary; remaining input | |
| Requested q; exact quoted output; tick crossings; minOut; limit/deadline; impact baseline | |
| Label; warm-up/coverage warnings; actual flow sample/horizon; status/source | |

Suggested pool-status vocabulary: UNVERIFIED, STALE, NO_POOL, NO_ACTIVE_LIQUIDITY, COVERAGE_EXHAUSTED, ADAPTER_BLOCKED, QUOTABLE, HISTORICAL_EXECUTION_OBSERVED. QUOTABLE alone does not mean economically eligible.

## Approval / ownership and next-state scenario

| Evidence | Next agent fills |
|---|---|
| ERC-20 owner/token/spender; canonical Approval tx/block/hash/log index | |
| Current allowance/balance at pinned state; permit/revocation/consumption coverage | |
| Sui object IDs/versions, ownership/capability, gas payer, delegation | |
| Hypothesized q/direction/pool and attribution confidence; unknowns | |
| Conditional predicted S′ and output; venue model and complete state | |
| Realized follow-up within fixed horizon; no-trade/false-positive outcome | |

Do not turn allowance into a guaranteed next swap. Separate provisional sequencer state from canonical inclusion and record rollback/reconciliation.

## Outcome and metric definitions

| Metric | Definition / required evidence | Next value |
|---|---|---|
| Trade surplus | Output−initial deployed input−financing/routing fees, same units; avoid fee double counting | |
| Economic delta | All operator asset changes valued at a pinned mark, less externally paid costs not already in deltas | |
| Native Sui gas | computationCost+storageCost−storageRebate; may be negative | |
| Sui sender delta | Canonical balance change, already gas-inclusive when sender pays; separate gas payer otherwise | |
| Arbitrum gas | Receipt gasUsed×effectiveGasPrice; reconcile any separately charged L1 component without double counting | |
| Prefund adjustment | Sweep minus attributable existing operator inventory, with lookback/balance scope | |
| Utilization | Sum of initial branch principal / borrowed principal; not aggregate hop turnover | |
| Economic-positive rate | Positive audited trading outcomes / all audited trading outcomes; exclude lender-only tests | |
| Opportunity conversion | Sent / independently eligible signals, with explicit eligibility denominator | |
| Inclusion rate | Included / sent, including reverts in included count and status separately | |
| Quote capture / drift | Actual surplus / positive matched quote surplus; actual−quoted output; same size/state policy | |
| Gas/surplus | Gas / same-unit positive trade surplus; report negative rebates separately | |
| Latency | Detection→quote→simulation→send→inclusion; timestamps plus P50/P95 sample count | |
| Prediction quality | Held-out precision/recall, horizon, baseline, false positives and incremental economic result | |
| Pool coverage | Resolved physical conversions / all conversions; complete state/ticks / required state | |

Record borrowed/repaid amounts, every operator asset delta, native gas/rebate, unrelated recipients separately, setup/funding costs, source hashes and accounting exclusions. Keep historical valuation distinct from a collection-time mark. Keep “hurdle met,” “transaction included,” “repayment passed” and “net positive” as independent fields.

## Verification, learning and changed-state handoff

Attach exact simulation request/response and state identity, executed calldata/PTB, receipt/effects and complete event pages. Count native operations from venue semantics; match wrapper/router legs without counting settlement twice. Record the strict verification outcome and failures, workrule check, recalled memory IDs and version hashes, cited new observation, provisional explanation, proposed experiment and owner approval reference if a procedure changes.

Handoff only new/changed state: new attempt/receipt IDs, corrected metrics, unresolved gaps, applicable evidence references and the next test. A recalled lesson is not proof that it was applied or that future profit improved.

## Locked sentence

The next report must reconcile mandate, actual physical operations, pinned state and full economic result before labeling a trade a success.
