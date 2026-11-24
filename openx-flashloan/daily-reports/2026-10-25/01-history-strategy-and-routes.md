# Full working-history synthesis and route economics

This is an audit of available saved work, not a claim to have executed earlier runs. The [manifest](./evidence/source-manifest.json) indexes evidence; the [working-log index](./evidence/working-log-index.json) records log scope. Targeted review builds on the prior receipt audits. Missing/private sessions and complete wallet histories remain outside scope.

| Phase | What the agents did | Evidence and implication |
|---|---|---|
| Sep 30–Oct 1 | External flashloan forensics, lending health, Pendle and cross-venue allocation | Third-party success does not establish operator revenue |
| Oct 2–11 | Morpho pair cycles, runtime packaging, liquidation search, triangles and parallel branches | Micro token surplus often lost after gas; no verified operator liquidation revenue |
| Oct 13–17 | Sui DeepBook, fresh/screenshot/equity tokens, larger loan mandates and Level-2 scans | Prior audits exposed prefunds, no-swap loans and same-pool reversals |
| Global R18–R26 | Allowance/tick context and longer aggregator micro routes | R21 had eighteen swaps and −3,606,352 MIST sender change; route summaries hid native operations |
| Global R27–R35 | Two corridors, stable/LST and hub routes, large nominal loans | Six audited inclusions, two positive native changes; most borrowed capital idle |
| Global R36–R51 / chain-local Oct 23 | New asset rotations on four chains and repeated hurdle scans | Quotes, constants and failed preflights did not establish new realized results |
| Oct 23–25 later chain-local rounds | More borrow tiers, fixed 52%/44% splits, 3–4-hop templates, meme transfer checks | Latest saved scans report halt/revert; tick units, depth, capacity and simulation provenance remain material |

Sources: [October 20 full audit](../2026-10-20/01-history-performance-and-routes.md), [October 23 synthesis](../2026-10-23/01-history-strategy-and-routes.md), [saved-session CSV](./05-saved-rounds.csv), [inherited receipt CSV](./06-inherited-receipts.csv). Every original receipt identity is retained; imported numeric fields keep their original accounting limitations and are not summed into lifetime USD profit.

## Actual historical routes

| Identity | Native route | Audited selected result |
|---|---|---|
| Global ARB-R28 | WETH→USDC.e→WETH; WETH→ARB→WETH | Four swaps; −16,154,866,531,350 wei ETH/WETH equivalent |
| Global ARB-R29 | WETH→LINK→WETH; WETH→AAVE→WETH | Four swaps; −12,922,085,879,692 wei equivalent |
| Global ARB-R34 | WETH→wstETH→WETH; WETH→UNI→WETH | Four swaps; −13,171,757,858,606 wei equivalent |
| Global SUI-R27 | SUI→CERT→USDC→US→USDC→JUG_SUI→SUI; SUI→SWARM_NETWORK_TOKEN→USDC→FL_SUI→USDC→DEEP→SUI | Eleven swaps plus redemption; +955,024 MIST sender change, including gas rebate |
| Global SUI-R30 | SUI→ALKIMI→WAL→DEEP→NS→USDC→SUI; SUI→DEEP→BUCK→CERT→USDC→DEEP→SUI | Twelve swaps; −3,133,455 MIST |
| Global SUI-R31 | SUI→BLUB→FREEBIES→BUCK→CERT→COIN@5d4b3025→SUI; SUI→MYST→USDC→NAVX→CERT→WAL→SUI | Twelve swaps; +152,736 MIST |

Those three Arbitrum changes sum to −42,248,710,269,648 wei equivalent; those three Sui changes sum to −2,025,695 MIST. The selected two-of-six native-positive fraction is not a strategy hit rate. The dataset lacks complete discovery denominators, matched controls and consistent USD valuations.

## Latest candidate routes and asset selection

Base R62 lists WETH→AIXBT→USDC→WETH, WETH→CLANKER→ANON→WETH, WETH→LUNA→AEROBUD→AIXBT→WETH, and a two-venue AIXBT split (four swaps). Its pool file records token/WETH pools, but does not establish every intermediate route edge. These are candidate descriptions, not verified executed paths. The saved funding scenario is 45 WETH = $108,137.25 at its recorded $2,403.05/WETH; 52% and 44% tranches total $103,811.76 (96%). Those arithmetic predicates do not prove executable depth or an optimal split.

Arbitrum R18 lists BAL/weETH/USDe/WINR/ezETH and a USDC→WETH→weETH→USDC triangle (Error(SPL)); the pair executor reports a generic revert. Sui R20's best reported route is USDC→SUI (DeepBook)→USDC (Cetus), although its narrative rotates SBTC/LBTC/WUSDT/WETH/SOL. This mismatch means the best saved route does not demonstrate use of all fresh targets. Robinhood R54 rotates YMB/HYDX/EMPIREX/UHI/GOO and stores PoolManager token balances; no receipt establishes a completed route.

Funding/settlement assets were selected for lender and executor compatibility; WETH/SUI also settle native gas exposure. Stablecoins connect routes and simplify denomination. Correlated staking assets target relative pricing but add redemption/peg risk. Meme/governance/equity rotations satisfy candidate-universe constraints and broaden discovery. Novelty, anti-honeypot labels and large flash principal alone do not establish a positive edge. Full chain+token identity, decimals, executable connectivity and supported settlement determine actual suitability.

## Can more hops reduce slippage?

Yes, when a deeper indirect route gives better net output at the same input and state. More hops alone do not guarantee this. Connectivity, available depth, tick boundaries, fee tiers, gas, token behavior, adapter capability, redemptions and shared pools affect the useful hop count. Record branch hop count separately from total transaction swaps: two two-hop branches contain four swaps; an aggregator call may hide six native swaps.

For fixed input q and pinned state S, compare direct, distinct-venue cycle, triangle/hub and split by output after embedded pool fees, then deduct external funding and gas costs once. Extra-hop benefit = netOutput(indirect) − netOutput(reference). Price impact is size-dependent movement on the quoted curve; execution slippage is deterioration between the quote and fill. Keep them separate.

For independent concave routes, interior split allocations equalize marginal output after route costs. Shared pools require sequential state mutation, integer rounding and full-transaction simulation. Fixed 52/44 weights are not an optimizer. A 95% utilization floor can force a negative route; large idle borrowing also does not establish large executed size.

| Strategy | Potential benefit | Comparison still needed |
|---|---|---|
| Distinct-venue pair | Few operations and transparent accounting | Exact gas-adjusted return at matched size/state |
| Triangle/deeper hub | Better connectivity and deeper intermediate markets | Added fee/gas versus actual output improvement |
| Parallel split | Uses independent depth | Shared-pool interaction and per-branch marginal return |
| Stable/LST corridor | Correlated prices and potentially low fee tiers | Peg, redemption capacity and amount-aware quote |
| Liquidation | Protocol incentive can supply gross surplus | Eligible borrower, oracle/health/close factor, collateral unwind, exact simulation |

No universal resting-AMM impossibility theorem or profitable liquidation is proved by a finite losing scan. No lifetime Sharpe, matched strategy winner or approval forecast accuracy can be computed from this evidence.

## Locked sentence

Evidence provenance determines what the next agent can safely conclude.
