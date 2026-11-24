# Level-2 performance, liquidity pattern, entry bands and approvals

## Observed state and bounded solver results

| Network | Canonical block | Spot gap magnitude bps | Exact fee-only threshold bps / ticks (Aave 5 bp) | MCP solver |
| --- | --- | --- | --- | --- |
| arbitrum | 518471094 | 6.0136 | 40.1254 / 40.0471 | INCONCLUSIVE |
| base | 53118616 | 13.8994 | 40.1254 / 40.0471 | NO_OPPORTUNITY |

Signed source envelopes and block hashes: [Arbitrum](./evidence/l2-snapshot-arbitrum.json), [Base](./evidence/l2-snapshot-base.json). Two of two requested state reads succeeded in this review, covering four selected pools. This is acquisition success for this sample, not service uptime or universe coverage. Source proof signatures are retained but not independently cryptographically verified by this report. Raw block timestamps and expiry are preserved; saved snapshots are historical and must be refreshed before any next-round use.

Arbitrum's solver stopped after 100 evaluations at its evaluation budget: **INCONCLUSIVE**, not no opportunity. Base completed a bounded grid after 128 evaluations: **NO_OPPORTUNITY** within its tested grid, not a global optimum proof. Both used USDC principal capped at 100,000 units, 100-bp impact bound, min-profit of one raw USDC unit, and zero network cost strictly as a **pre-gas feasibility screen**. Deployment/branch minimums were relaxed for this analytic control, not as an operational rule change. No plan was returned, so no native simulation was attempted. Host timings were not instrumented; latency percentiles remain unknown. [Arbitrum solver](./evidence/solver-arbitrum.json), [Base solver](./evidence/solver-base.json).

## Liquidity pattern actually observed

| Pool | USDC per WETH | Active tick | Initialized ticks | Nearest initialized-boundary price band | Observed bitmap price horizon |
| --- | --- | --- | --- | --- | --- |
| arbitrum 5 bp | 2317.273018 | -198839 | 767 | 2316.9692–2319.2873 | 1649.18–3554.23 |
| arbitrum 30 bp | 2315.880347 | -198845 | 357 | 2303.1097–2316.9692 | 458.56–45970.99 |
| base 5 bp | 2319.855691 | -198828 | 761 | 2319.2873–2321.6076 | 1649.18–3554.23 |
| base 30 bp | 2316.635711 | -198842 | 477 | 2303.1097–2316.9692 | 458.56–45970.99 |

This is a **static concentration pattern**: two fee tiers have different liquidity and boundary spacing. It is not evidence of a just-detected large order, liquidity injection/removal, or next-block flow. The [pool CSV](./06-observed-pools.csv) stores active L, word limits and largest absolute liquidityNet changes. A large liquidityNet boundary signals a change in marginal depth when crossed; it is not automatically resistance, support, whale intent or total TVL. Bitmap horizon prices are coverage bounds, not forecasts or full usable depth.

## Entry price bands and size dependence

Using token0 WETH/token1 USDC with 18/6 decimals, P= sqrtPriceX96² / 2^192 × 10^12 USDC/WETH. The **exact infinitesimal fee-only ratio** for the two pools is R=(1+flashFee)/((1-feeBuy)(1-feeSell)); threshold bps=(R-1)×10,000 and ticks=ln(R)/ln(1.0001). The familiar sum 5+30+5≈40 bps is an approximation. It is not exactly 40 ticks and does not include gas or impact.

For each direction, a necessary screen is buyPrice < sellPrice/R, or sellPrice > buyPrice×R. Both direction-specific numeric bounds are exported in [entry bands](./07-entry-bands.csv). These are not sufficient entry prices: finite-size quote, gas, lender capacity, token behavior, execution latency and ordering must still pass. A fresh positive post-cost exact simulation is required before any execution decision.

The existing float tick-traversal model was reproduced over the new snapshots. [Analysis](./evidence/l2-analysis.json), [hypothetical trigger grid](./08-hypothetical-trigger-grid.csv), and [size-dependent split comparison](./09-size-dependent-split-comparison.csv) expose size and coverage. Trigger rows simulate an external WETH sell then a back-run; they are **counterfactual models**, not detected swaps. Gas $0.05 and USDC=$1 are explicit assumptions, not measured economics. Grid sizes are coarse; the first sampled profitable trigger is an upper bound on a possible continuous threshold, not a solved minimum. Native integer rounding and execution are not modeled exactly, so small modeled profits are not actionable. The inherited split helper omitted coverage checks; this export filters every allocation through observed coverage before comparing it.

## Strategy comparisons and entry scenarios at the refreshed state

The directional split grid uses the same state and input per comparison, with an unconstrained 1% weight grid and explicit coverage checks. It does not impose the operator's 18% branch minimum, prove a global optimum, or demonstrate closed-cycle profit.

| Network | Input USDC (USD assumed) | Pool A / B allocation | Directional output WETH |
| --- | --- | --- | --- |
| arbitrum | 10,000 | 100% / 0% | 4.31301560 |
| arbitrum | 100,000 | 100% / 0% | 43.10824356 |
| arbitrum | 1,000,000 | 88% / 12% | 429.20889923 |
| base | 10,000 | 100% / 0% | 4.30742048 |
| base | 100,000 | 26% / 74% | 43.04039710 |
| base | 1,000,000 | 5% / 95% | 430.10544402 |

Pool A is the 5-bp pool and B the 30-bp pool. Concentrating all input in one venue can beat splitting at small sizes; the allocation changes as depth is consumed. This refutes treating a fixed 52/44 split as optimizer output. Weight rows below 18% are analytic controls, not admitted execution plans.

| Network / lender model | First profitable trigger sampled | Back-run size on grid | Modeled net after assumed gas |
| --- | --- | --- | --- |
| arbitrum / Aave 5bp | 100,000 USD-equivalent sell | 42,169.65 USDC | 60.9302 USD assumed |
| arbitrum / hypothetical zero-fee | 50,000 USD-equivalent sell | 4,216.97 USDC | 0.6335 USD assumed |
| base / Aave 5bp | 250,000 USD-equivalent sell | 133,352.14 USDC | 447.8750 USD assumed |
| base / hypothetical zero-fee | 250,000 USD-equivalent sell | 133,352.14 USDC | 514.5510 USD assumed |

The new Base first-profitable sampled trigger is $250k, compared with $100k in the earlier same-day model. These snapshots differ: never promote a prior trigger size to a timeless rule. The 133k USDC modeled Base back-run also exceeds this review's separate MCP solver cap of 100k; it is not that solver's result. Tiny counterfactual positive returns, including the zero-fee Arbitrum row, may fail the $10 prompt hurdle and need measured costs and native validation.

## Approval events and estimation of next state

The existing nominal 1-hour Arbitrum study ended at block **518382585**, using a 14,400-block window and 1,200-block horizon. It contains **660 swaps**, **0 swaps ≥$50k**, and **0 / 1085** scorable large/unlimited approvals followed by such a swap. This is a saved sample, not a new scan. The empty six-hour output is excluded as incomplete evidence.

Observed conditional hit fraction is zero in this sample; recall is undefined because there are no positive trigger labels. This does **not** demonstrate that all approvals are noise or estimate future accuracy. Repeated approvals and addresses are dependent; a naive IID confidence interval would overstate evidence. Current allowance is permission, not a committed order, direction, timing, amount, pool or route. Old allowances, Permit2/permit signatures, smart wallets and relayed fills may be missed by tx.from attribution.

Approval-only next state is therefore **unknown**. A provisional forecast pipeline would join approval owner/spender with an actual order or swap, pin pre-state, infer amount/direction only from that evidence, apply curve math, and score predicted versus realized ticks at a fixed future horizon. Retain event ordering (block hash, transaction index, log index), censored horizons, negative controls, base-rate lift and held-out time windows. No minimum-positive-count heuristic alone certifies a model. Pending orders are uncertain; sequencer activity is not necessarily a public mempool. [Approval-label sheet](./13-next-round-approval-labels.csv).

## Level-2 capability and performance gaps

Native reviewed MCP research is available here for Base/Arbitrum; current Robinhood and Sui flags require verification and report research unavailable. Do not promote saved Sui object identities to full order-book/CLMM depth or treat arbitrary manager token balances as pool liquidity. Missing metrics include live follower lag, order-flow labels, usable-depth coverage ratio, quote/simulation error, measured gas and inclusion outcomes. Collect them rather than filling zeros. [Capabilities](./evidence/capabilities.json).

## Locked sentence

Evidence class, accounting basis, and state freshness determine what the next agent may conclude.
