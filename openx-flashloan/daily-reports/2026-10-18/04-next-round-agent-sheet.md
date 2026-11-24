# Next-round agent worksheet

For Sui-native settlement, also fill the [R18–R20 worksheet additions](./07-sui-round18-20-native-performance-update.md#next-round-sheet-additions): actual router legs, shared pools, native sender delta, gas payer and quote-to-receipt drift.

Copy the tables into the next dated report. This is a reporting aid; the suggested decision criteria below are proposals awaiting owner approval. Unknown values are `UNVERIFIED` in prose and `null` in the [JSON template](./evidence/round-template.json), never zero. Existing approved execution policy remains authoritative.

## Round identity and provenance

| Field | Fill next round |
|---|---|
| report_date_utc / local_timezone | |
| chain / chain_id / round_id / attempt_id | |
| phase | SCAN / QUOTED / SIMULATED / BLOCKED / SENT / INCLUDED / REVERTED / AUDITED |
| host adapter / engine commit / config hash / ABI hash | |
| operator / executor / lender / callback capability | |
| block/checkpoint / block hash / RPC / observed_at_utc | |
| parent report / raw source paths / SHA-256 / exact lines | |
| hypothesis status | OBSERVATION / PROVISIONAL / OWNER_APPROVED_RULE |

## Candidate strategy comparison — include rejected alternatives

| Candidate / strategy | Asset-selection evidence | Ordered tokens and pool addresses | Hops per path / total swaps | Borrow / deploy / utilization | Exact-size output | Fees / impact / gas / loan fee | Expected net | Decision and evidence |
|---|---|---|---|---|---|---|---|---|
| | | | | | | | | |
| | | | | | | | | |

Record both directions, direct and deeper-hub alternatives where supported, and parallel splits when independently useful. Give every amount a token, decimals and timestamped valuation. Do not add impact twice if it is already included in exact quoted output. Expected net in settlement units is `quoted output − deployed input − loan fee − execution costs`; route swap fees and impact are ordinarily already embedded in output.

## Pool state and actual entry range — one row per pool

| Chain / venue / pool | token0/1 + decimals | Canonical block/hash | sqrtPriceX96 / current tick | Fee raw + denominator | Active L | Initialized lower/upper ticks | Bitmap words / completeness | Executable capacity by direction | Freshness / risk / status |
|---|---|---|---|---|---|---|---|---|---|
| | | | | | | | | | |

Attach exact initialized tick values and `liquidityNet`, not only tick counts. For Sui include object IDs, versions, tick-table pagination/cursor completion, dynamic fee mode and tick sign/scale. Distinguish `POOL_ABSENT`, `NO_ACTIVE_LIQUIDITY`, `COVERAGE_EXHAUSTED`, `STALE`, `ADAPTER_BLOCKED`, `QUOTABLE` and `UNVERIFIED`. A coverage failure is not a negative-profit quote.

| Entry scenario | Lower/upper human price | Direction and amount | Expected crossings / ending tick | Predicted output | Exact quote output | Difference / cause |
|---|---|---|---|---|---|---|
| | | | | | | |

## Approval and realized-flow tracking

| Token / owner / spender | Block/hash/log index | Raw allowance / decimals | Current allowance / owner balance | Finite capacity bound | Spender/pool attribution evidence | Scenario horizon | Actual later swap / size / pool | Prediction outcome |
|---|---|---|---|---|---|---|---|---|
| | | | | | | | |

Unlimited values are classified as unlimited rather than converted into a forecast. Approval-only scenarios remain provisional. If no approved predictive model exists, report descriptive telemetry without an automatic entry action.

## Preflight and execution

| Field | Fill next round |
|---|---|
| detection / quote / simulation / send / inclusion / audit timestamps | |
| quote block / age at send / permitted freshness | |
| exact calldata hash / per-hop minOut / price limits / deadline | |
| borrow asset / raw amount / financing fee from source | |
| ordered swap inputs / pools / fees / adapters | |
| simulation return / final settlement delta / gas estimate | |
| decoded error / transient-permanent classification / bounded retry count | |
| broadcast authorization and relevant approved policy | |
| transaction hash / receipt block / status / actual swap count | |
| principal repaid / trace evidence / residual inventory | |

Use the chain-specific fee adapter. For Status Network, the workspace requires `linea_estimateGas` with `from`, returned fees and fresh estimation near send time. No Status transactions are part of this report.

## Realized P&L and performance

| Quantity | Amount / unit | Evidence |
|---|---|---|
| Borrowed principal / deployed input | | |
| Executor opening inventory | | |
| Operator and external inflows, including prefund | | |
| Executor closing inventory / operator receipts | | |
| Trade economic delta excluding financing principal | | |
| Execution gas including L2 data component where applicable | | |
| Setup / approvals / prefund gas, allocated separately | | |
| Net economic P&L | | |
| Settlement asset USD mark / timestamp / source | | |
| Verifier flags and log-versus-chain differences | | |

When starting from verified zero executor inventory and complete inflow coverage, `sweep − prefund` can approximate trade delta. Otherwise reconcile opening/closing balances, all external flows and remaining inventory. Repeated sweeps must not be counted twice. On Sui report each sender token delta separately from net SUI gas and collateral movements.

| Aggregate metric | Definition | Round / day / cumulative |
|---|---|---|
| Eligible-signal execution rate | sent attempts / independently eligible signals | |
| Inclusion success rate | successful included txs / sent txs | |
| Trading token-gain rate | positive trade deltas / txs containing swaps | |
| Economic win rate | positive net economic deltas / audited trading txs | |
| Borrow utilization | deployed principal / borrowed principal, same units | |
| Quote capture | realized trade delta / matched expected trade delta; undefined when denominator ≤0 | |
| Latency P50/P95 | detection→quote, quote→simulation, simulation→send, send→inclusion | |
| Quote drift / slippage | realized output versus matched exact-size quote | |
| Coverage/revert rates | coverage failures or reverts / relevant attempted stage | |

## Learning and changed-state handoff

Record the observed mistake, exact evidence, counterexamples, affected identifiers, provisional inference and proposed reusable check. Ingest immutable source evidence, propose cited records, validate and commit observations. A proposed procedure or rule needs owner approval before activation. The handoff contains only new receipts, corrections, unresolved blockers and the next evidence needed.

## Locked sentence

Fill observations from source evidence, retain unknowns explicitly, and report borrowing, trading and gas-adjusted performance as separate outcomes.
