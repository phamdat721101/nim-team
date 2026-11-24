# Fillable next-round report and metric dictionary

Status: **DRAFT REPORTING TEMPLATE; NO EXECUTION AUTHORITY.** This sheet requests evidence; it does not authorize strategy changes or override the operator. CSV files have headers only; blank means unknown, not zero or success. The JSON packet uses nulls. Store raw amounts as decimal integer strings and keep asset address/decimals with them.

## Round identity and provenance

| Field | Agent fills |
| --- | --- |
| Namespace, chain ID, round ID, UTC start/end | |
| Stable prompt version/hash and config version | |
| Source/tool request IDs, source paths, memory refs | |
| Evidence class: discovery / canonical state / formula / quote / native simulation / receipt | |
| Block/checkpoint number + hash/digest; snapshot content hash; proof expiry | |
| Pool/adapter/lender/executor capability gate | |
| Decision and exact blocking reason; next action | |

## Strategy, assets and routes

| Field | Agent fills |
| --- | --- |
| Strategy hypothesis and observed dislocation | |
| Borrow/settlement asset address, raw principal and cap | |
| Why these assets: lender, independent venues, depth, behavior and adapter support | |
| Full pool-address path and token-address path per branch | |
| Branch count; sequential hops per branch; total native swaps and redemptions | |
| Same-state 2-hop, triangle and split control at identical input | |
| Marginal-depth sizing method, search bounds/evaluations, boundary hits | |
| Allocation in bps, deployed amount, unused principal; fixed versus optimized weights | |
| Extra-hop output gain minus added fees/gas; reason for accepting/rejecting hop | |

## Pool and entry-state evidence

Fill [pool sheet](./11-next-round-pools.csv) per pool: normalized orientation/decimals; slot0 tick/sqrt-price; active L; initialized-tick count; bitmap horizon; liquidityNet at crossed boundaries; executable depth for proposed size; age and coverage gaps. Distinguish static concentration from observed Swap/Mint/Burn events. Attach pre/post event state, event identity and reorg handling.

| Entry field | Agent fills |
| --- | --- |
| Current comparable spot gap and exact fee-only screen | |
| Trigger transaction/log and measured amount/direction, or NO_TRIGGER | |
| Size-dependent entry band and min-out; source of every cost | |
| Counterfactual trigger-grid size versus actually observed trigger | |
| Tick coverage exhaustion / shared-pool sequencing flags | |

## Simulation, cash flow and settlement

| Field | Agent fills |
| --- | --- |
| Native simulator, executor address/mode, calldata/PTB hash and raw result path | |
| Fixture/mock overrides and omitted execution behavior | |
| Terminal balance basis: before/after repayment; includes unused principal? | |
| Principal + lender fee; output after embedded swap fees/impact | |
| Network cost (including L1 data fees where applicable), valuation source/time | |
| Simulated net raw and USD, with unknowns retained | |
| Exact simulation outcome / revert data, proof TTL and freshness | |
| Broadcast identity if authorized and sent; receipt status/finality | |
| Operator prefund, sweep, token deltas and gas; realized net reconciliation | |

Do not infer a simulation from a formula sweep, a send from a hash-shaped block field, or profit from borrowed funds/returned prefund. No send means no realized trade P&L; a modeled shortfall is not a realized loss. Separate transaction completion from economic success.

## Per-round performance and strategy comparison

| Metric | Definition / denominator |
| --- | --- |
| Discovery conversion | Unique connected state-evaluable candidates / unique discovered candidates |
| Coverage rate | Fully observed route edges / required route edges at the proposed size |
| Quote validity | Complete quotes / requested quotes, with bounds and failures |
| Simulation pass rate | Exact simulation successes / actual exact simulations |
| Admission, broadcast and inclusion | Separate admitted/candidate, sent/admitted, finalized/sent |
| Economic win rate | Net-positive reconciled finalized trades / all reconciled finalized trades |
| Throughput / latency | Counts per measured wall time; acquisition/solve/simulation p50/p95 only with samples |
| Staleness | Decision time minus source-state observation time |
| Impact versus slippage | Curve movement at size versus quote-to-fill deterioration |
| Predicted error | Native simulation versus receipt delta at the same accounting basis |
| Approval precision/recall/lift | Correctly labeled approvals / scorable approvals; captured positives / all positives; compare base rate |
| Capital preservation | Actual operator deltas and gas, not a blocked scenario estimate |
| Source integrity | Complete source/hash/provenance fields and missing-evidence count |

Compare strategies only at matched block hash, principal and asset; record independent/shared liquidity, gas basis, sample size and reasons for exclusions. Do not declare a winner from unmatched historical states or successful cherry-picked trades. See [strategy CSV](./12-next-round-strategies.csv), [attempt CSV](./10-next-round-attempts.csv), [approval CSV](./13-next-round-approval-labels.csv) and [JSON packet](./evidence/next-round-template.json).

## Verification and memory handoff

- [ ] Required state hashes, source evidence, decimal normalization and timing are present.
- [ ] Unknown fields remain blank/null; no formula row is labeled native simulation or receipt.
- [ ] Unused principal, lender fee, prefund, embedded swap fees and gas reconcile exactly once.
- [ ] Extra hops and splits improve same-state net output; coverage is sufficient.
- [ ] Approval labels use fully observed horizons and event order; forecasts remain provisional until tested.
- [ ] Strict verification outcome is saved and workrule checked; actual interventions logged.
- [ ] Ingest evidence, propose exact citations, validate and commit observations; leave inferences provisional.
- [ ] Record success/failure episodes; reusable procedures/rules need owner approval and verified successful evidence.
- [ ] Hand off changed state only: new round/pool evidence, decision, unresolved gate, new lesson refs and next action.

Recall with identifier-aware BM25 over `.nim/agent-support-log.md` and `.nim/lessons.jsonl`, then `nim-skill memory query 'flashloan operational review unused principal bounded search approvals' --budget 1400` and hydrate returned IDs one at a time. Preserve a stable instruction prefix and append dynamic evidence. The older TypeScript report-sheet validator accepts only Sui/Arbitrum and mandates filled economic values; it is not a validator for this nullable multi-chain template. Do not force blanks to zero to pass it.

## Locked sentence

Evidence class, accounting basis, and state freshness determine what the next agent may conclude.
