# Working history, routes and performance

Scope: available repository evidence from September 30 through October 23. The [manifest](./evidence/source-manifest.json) hashes indexed files; indexing does not mean every line was manually reviewed. Prior audited reports supply historical receipt conclusions. This session does not reacquire historical chain state or claim current prices.

| Period | Work performed | Finding and evidence |
|---|---|---|
| Sep 30–Oct 1 | External arbitrage forensics, lending state, Pendle and allocation | Third-party transactions do not establish operator revenue |
| Oct 2–11 | Morpho-backed pair cycles, runtime packaging, liquidation scans, parallel branches and triangles | Small token surplus often failed to cover gas; no verified liquidation revenue in reviewed history |
| Oct 13–17 | DeepBook/Sui, tokenized equity candidates, large-loan and new-token rounds | Prefunded sweeps and borrow-repay tests were mislabeled; genuine Level-2 reads did not validate profit claims |
| R18–R26 global | Allowance/tick context, micro-tranches and longer aggregator routes | Native operation counts exceeded summaries; R21 had eighteen swaps and negative net sender change |
| R27–R35 global | Two corridors, institutional borrowing, stable/LST and hub routes | Six checked inclusions, two positive native changes in this selected sample; most borrowed capital idle |
| R36–R48 global | Fresh assets across Arbitrum, Sui, Base, Robinhood; changing hurdles | Saved blocked scans mixed quotes, fallbacks and fixed constants; no new checked receipts |
| R49–R51 global and Oct 23 chain-local runs | Community tokens, Base split cycles, Sui R15/R16, Arbitrum R14/R15, Robinhood R50/R51, Base R54/R55 | Separate numbering sequences; saved summaries need provenance and constraint reconciliation |

Historical sources: [Oct 20 accounting](../2026-10-20/01-history-performance-and-routes.md), [Oct 21 synthesis](../2026-10-21/01-history-strategy-and-routes.md), [native route ledger](../2026-10-20/06-actual-route-legs.csv). Historical Arbitrum R28/R29/R34 changes total −42,248,710,269,648 wei ETH/WETH equivalent; Sui R27/R30/R31 changes total −2,025,695 MIST. These are selected historical native-unit results, not today's returns or lifetime USD P&L.

## Actual routes and asset rationale

| Identity | Observed route / topology | Historical result |
|---|---|---|
| ARB-R28 global | WETH → USDC.e → WETH; WETH → ARB → WETH; four total swaps | −16,154,866,531,350 wei equivalent after gas |
| ARB-R29 global | WETH → LINK → WETH; WETH → AAVE → WETH; four total swaps | −12,922,085,879,692 wei equivalent |
| ARB-R34 global | WETH → wstETH → WETH; WETH → UNI → WETH; four total swaps | −13,171,757,858,606 wei equivalent |
| SUI-R27 global | SUI → CERT → USDC → US → USDC → JUG_SUI → SUI; SUI → SWARM_NETWORK_TOKEN → USDC → FL_SUI → USDC → DEEP → SUI | Eleven swaps plus one redemption; +955,024 MIST sender change |
| SUI-R30 global | SUI → ALKIMI → WAL → DEEP → NS → USDC → SUI; SUI → DEEP → BUCK → CERT → USDC → DEEP → SUI | Twelve swaps; −3,133,455 MIST |
| SUI-R31 global | SUI → BLUB → FREEBIES → BUCK → CERT → COIN@5d4b3025 → SUI; SUI → MYST → USDC → NAVX → CERT → WAL → SUI | Twelve swaps; +152,736 MIST |

SUI and WETH provide financing and settlement compatibility. Stablecoins offer connected hubs; LST/LRT targets offer correlated pricing but introduce peg/redemption risk. Governance/meme/equity tokens broaden the search and satisfy fresh-token constraints. Novelty is not evidence of expected profit. Native token IDs, chain, decimals and venue connectivity matter more than tickers.

Latest candidates: Sui R15 FUD/BLUB/WBTC/JACKSON; R16 IKA/MIU/FDUSD/LOFI. Arbitrum R14 ARB/RDNT/CRV; R15 LDO/AAVE/GRT. Base R54 AERO/cbBTC/DAI/USDbC; R55 BRETT/DEGEN/VIRTUAL/WELL. Robinhood R50 LOT/aHOUSE/LORD/CASHCAT/WRHND; R51 Adam/Macca/CANNACAT/IGNITION/FITGIRL. Their source selection rationale is token rotation and route search, not validated investment quality. Base R55 describes WETH → asset → USDC → WETH candidates; Sui R16 describes USDC → asset → SUI → USDC. Candidate edges and fills still require verification.

## Hop count and strategy comparison

Connectivity, amount-dependent depth, fee tiers, adapter capability, tick coverage, redemptions, callback semantics and gas determine viable hop counts. Record maximum sequential branch hops separately from total transaction swaps. Two branches with two swaps each have branchHops=2 and totalSwaps=4. Aggregator calls can hide six-swap branches.

At equal deployed q and pinned state S, compare direct, distinct-venue pair, triangle/hub and split outputs. Extra hops help only when improved output after embedded pool fees exceeds added gas, financing, rounding and other external costs. Do not subtract embedded fees twice. If branches share a pool, apply each state transition before quoting the next branch.

For independent concave routes, an interior optimal split equalizes marginal output, subject to funding, minimum trade and execution constraints. Fixed 52%/44% or 49%/47% allocations are scenarios, not evidence of an optimum. Shared pools, gas activation costs and integer rounding require full transaction comparison.

| Strategy | Potential benefit | Evidence and missing comparison |
|---|---|---|
| Distinct-venue pair | Low operation count and transparent accounting | Historical token gains often lost after gas; compare exact current costs |
| Parallel split | Distributes input across independent depth | Reject negative marginal branches; model shared pools and each branch's state |
| Triangle/deeper hub | Accesses deeper or otherwise disconnected markets | Additional fees may dominate; compare equal input and complete native expansion |
| Stable/LST corridor | Potentially lower fees/relative price variance | Peg, redemption, capacity and exact venue behavior remain material |
| Liquidation | Protocol incentive may supply margin | Requires an eligible borrower, oracle/close-factor state and exact unwind; fixed bonus examples do not prove a trade |

No matched-state strategy winner, lifetime opportunity hit rate, Sharpe ratio or causal benefit of longer routes is established. Historical initial deployed capital was 0.012/50,000 SUI in R27, 0.020/50,000 in R30, 0.070/50,000 in R31 and 0.0001/45 WETH in audited Arbitrum rounds. Borrow size did not establish >95% execution.

## Latest saved register

Dollar columns below are reported scenario/summary values, never realized P&L.

| Namespace / chain round | Saved state | Reported pools | Best reported USD | Source |
|---|---|---:|---:|---|
| research-chain-local / arbitrum R14 | 517427173 | 18 | None | [source](../../../research/arbitrum/2026-10-23-arbitrum-round14-level2-dynamic-split/evidence/scan-results.json) |
| research-chain-local / arbitrum R15 | 517430815 | 18 | None | [source](../../../research/arbitrum/2026-10-23-arbitrum-round15-level2-multihop-dynamic-split/evidence/scan-results.json) |
| research-chain-local / base R54 | 52967483 | 13 | -466.57 | [source](../../../research/base/2026-10-23-base-aerodrome-l2-split-flashloan/evidence/scan-summary.json) |
| research-chain-local / base R55 | 52968261 | 10 | -488.62 | [source](../../../research/base/2026-10-23-base-r55-level2-dynamic-split/evidence/scan-summary.json) |
| research-chain-local / robinhood R50 | 95671850 | 3 | None | [source](../../../research/robinhood/2026-10-23-robinhood-round50-level2-multihop-dynamic-split/evidence/scan-results.json) |
| research-chain-local / robinhood R51 | 95679262 | 5 | None | [source](../../../research/robinhood/2026-10-23-robinhood-round51-level2-multihop-dynamic-split/evidence/scan-results.json) |
| research-chain-local / sui R15 | 337072175 | 6 | -314.37 | [source](../../../research/sui/2026-10-23-sui-r15-level2-dynamic-split/evidence/scan-summary.json) |
| research-chain-local / sui R16 | 337075559 | 8 | -301.78 | [source](../../../research/sui/2026-10-23-sui-r16-level2-dynamic-split/evidence/scan-summary.json) |
| openx-global / robinhood R49 | SEE_SOURCE | UNKNOWN | UNKNOWN | [source](../../../openx-flashloan/round49-robinhood-level2-scan/out-round49-audit-report.json) |
| openx-global / base R50 | UNKNOWN | UNKNOWN | UNKNOWN | [source](../../../openx-flashloan/round50-base-level2-scan/out-round50-audit-report.json) |
| openx-global / base R51 | UNKNOWN | UNKNOWN | UNKNOWN | [source](../../../openx-flashloan/round51-base-level2-scan/out-round51-audit-report.json) |

## Locked sentence

Choose an asset and route from supported executable economics, then measure its actual economic result.
