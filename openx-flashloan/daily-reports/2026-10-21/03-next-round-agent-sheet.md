# Next-round agent report sheets

Reporting contract for the next agent. Fill one round sheet for every scan/decision, including blocks and failures; one route row per size alternative; one pool row per physical pool; one outcome row per prediction. Use `null` / `UNKNOWN` when evidence is absent, `NOT_APPLICABLE` when a chain feature does not apply. Preserve the exact native amount as a decimal string and attach the source path plus line/event position. Proposed execution-selection improvements remain advisory pending owner approval. These sheets do not authorize execution.

## Sheet 1 — Round state and stage metrics

| Field | Fill next round | Evidence / definition |
|---|---|---|
| Report date / timezone / round / chain | UNKNOWN | Namespaced round identity; UTC and local dates |
| Session / agent / runtime version / config hash | UNKNOWN | Installed package and immutable config identity; omit secrets |
| Start/end block or checkpoint / hash or digest | UNKNOWN | Canonical pin; provisional feed state and reconciliation status separately |
| Candidate universe / discovered / eligible | UNKNOWN | Unique opportunities and reasoned eligibility; tier count is not route count |
| Quoted / quote failed / coverage blocked / simulated / sent / included / reverted | UNKNOWN | Counts on same cohort; retain failure codes |
| Borrow asset/type / lender / available / borrowed | UNKNOWN | Full address/type, decimals, exact atoms, state; distinguish tested tier from actual funding |
| Deployed input / idle borrow / utilization | UNKNOWN | Sum of initial branch inputs; utilization=deployed/borrowed in common units; no intermediate-turnover double count |
| Allocation predicate / minimum leg input / maximum total swaps | UNKNOWN | Record comparator (`>` versus `>=`) and actual value; no inferred rule change |
| Strategy / selected route / alternatives rejected | UNKNOWN | State, q and reason with source |
| Branch hops / total swaps / redemptions / router calls | UNKNOWN | Native operations; do not use one generic “hop count” |
| Quote gross / financing / external fees / native gas | UNKNOWN | Define what output already embeds; preserve source valuation/time |
| Actual token surplus / prefund / inventory change | UNKNOWN | Owner-attributed changes; wider wallet/setup scope disclosed |
| Net economic change / settlement unit / USD value | UNKNOWN | Token output minus deployed input and external costs; sender delta already includes sender gas |
| Tx hash/digest / inclusion / canonical status | UNKNOWN | Receipt/effects, code/config/state hashes and operation reconciliation |
| Final decision and reason | UNKNOWN | SCAN_ONLY / BLOCKED / SIMULATED / SENT / INCLUDED / REVERTED / UNKNOWN |
| Pool status / stale or missing evidence | UNKNOWN | Refer to pool sheet; include negative evidence and unknowns |
| Next input needed | UNKNOWN | Changed state only, concrete artifact needed |

Record timestamps `detectedAt`, `statePinnedAt`, `quoteStartedAt`, `quoteEndedAt`, `simulationStartedAt`, `simulationEndedAt`, `sentAt`, `includedAt`, `verifiedAt`. Compute quote age and detection→inclusion only when both endpoints share a clock definition. P50/P95 require enough real stage samples; report n and missing counts. Five loop timestamps alone do not measure execution latency.

Report inclusion rate=included/sent; economic-positive rate=positive-net/included-with-known-net; opportunity capture=included-eligible-trades/independently-defined-eligible-opportunities. Keep zero denominators unknown. Profit factor and drawdown require complete ordered net observations in common valued units; do not derive them from blocked scenarios or mix MIST with wei.

## Sheet 2 — Matched strategy and route comparison

| State hash | Route/strategy | q and unit | Exact ordered pool IDs + direction | Branch hops / total swaps / redemptions | Output / embedded fees | Added gas + financing | Net / source class | Decision + evidence |
|---|---|---|---|---|---|---|---|---|
| UNKNOWN | Direct distinct-venue pair | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN |
| Same pin | Triangle / deep hub | Same q | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN |
| Same pin | Multi-pool split | Same total q | UNKNOWN; carry shared-pool state | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN |
| Separate position pin | Liquidation + exit | Eligible repay q | Borrower + collateral exit | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN |

`sourceClass` is one of OBSERVED_RECEIPT, RAW_SIMULATION, PINNED_QUOTE, UNPINNED_QUOTE, ASSUMPTION, FALLBACK or UNKNOWN. Save exact error data when a quote fails; never replace an error with a measured-looking loss. Compare common costs consistently. A direct-route baseline unavailable at that state is missing, not a counterfactual profit estimate. Report negative marginal branches and whether removing them changes net economics. Approval of a trading procedure is separate from a reporting comparison.

## Sheet 3 — Physical pool and entry state

| Field group | Required entries |
|---|---|
| Identity | chain/genesis; venue/version; pool address or v4 pool key/id; code hash; token0/token1 or coin types; decimals; transfer behavior; hook/fee adapter |
| State and timing | exact block/hash or object version/checkpoint; source; capturedAt; observation age; canonical/provisional reconciliation |
| Depth | sqrt price; tick; active L; tick spacing; fee; bitmap word bounds; initialized tick indices and liquidityNet; traversal completeness; V2 reserves if applicable |
| Price and sizing | token orientation; spot price; nearest valid lower/upper boundaries; boundary prices; exact q/direction; expected tick crossings; minOut; range exhausted? |
| Flow | window length; swaps/buy/sell counts and volume; mint/burn/liquidity change; warm-up flag; pattern label; raw references |
| Funding/admission | lender actual balance; eligible borrow; callback path; code/capability verification; exact simulation pin and result |
| Status | HISTORICAL / STALE / COVERAGE_INCOMPLETE / QUOTE_FAILED / EMPTY_ACTIVE_RANGE / SIMULATED / UNKNOWN; explain source |

## Sheet 4 — Approval and conditional forecast

| Observation | Conditional scenario | Later outcome | Validation |
|---|---|---|---|
| owner/token/spender, Approval value, tx/log index, canonical pin, current balance/allowance, permit path, observedAt | if q,d,p at S then S′; q source, horizon, confidence and baseline | attributed swap or no swap, actual q/d/p and S′; revocation/failure; outcomeAt | held-out error, precision/recall with denominators, incremental net versus baseline; no outcome means UNKNOWN |

For Sui replace the permission section with object/coin versions, owner/capability, transaction dependencies and effects. Do not synthesize ERC-20 events.

## Sheet 5 — Failure, learning and handoff

| Field | Fill next round |
|---|---|
| Exact failing action / source error / class | UNKNOWN |
| Recovery, attempts and verification | UNKNOWN |
| Prior record IDs queried → graph → hydrated | UNKNOWN |
| What reused evidence changed in this review | UNKNOWN; avoid claiming improved trading without outcomes |
| Cited new observation / provisional inference | UNKNOWN |
| Successful verification evidence for any proposed procedure | UNKNOWN |
| Owner approval record for procedure/rule activation | NONE unless explicit and applicable |
| Changed state / unresolved dependency / next safe input | UNKNOWN |

The companion [JSON template](./evidence/next-round-template.json) keeps these domains machine-readable without inventing numeric defaults. Daily folder convention: `openx-flashloan/daily-reports/YYYY-MM-DD/`, with a research index under `research/cross-product/YYYY-MM-DD-<session>/`.

## Locked sentence

Every reported metric should identify its cohort, units, state, evidence class and missing inputs.
