# History, strategy and route selection

## What the working history shows

The [previous synthesis](../2026-10-20/01-history-performance-and-routes.md) follows the available logs from September 30 through R35. The [manifest](./evidence/source-manifest.json) indexes current working logs and available round artifacts. Index coverage is not a claim that every historical byte was manually reviewed. This reporting session read targeted recalled sections, prior audited summaries, newer round outputs and their relevant implementations. Logs are evidence of prior claims; receipts/effects support included execution.

| Phase | Work performed and strategy | Evidence outcome |
|---|---|---|
| Sep 30–Oct 1 | Third-party arbitrage forensics; lending health factors, Pendle and route allocation | External examples do not establish operator revenue |
| Oct 2 | Morpho-financed ARB/USDC and WETH/USDT0 pair cycles | Small token surplus exceeded by gas in audited cases |
| Oct 4–11 | Runtime packaging, liquidation scans, multi-asset borrowing, parallel branches and triangles | Broader search universe; no verified liquidation revenue from this history |
| Oct 13–17 | Sui DeepBook routes; tokenized equities; fresh-target searches and large borrow tests | Prefund sweeps, no-swap tests and native operation counts required correction |
| R18–R26 | Tick/allowance context, tiny deployed tranches, longer aggregator paths | Arbitrum gains often lost after gas; Sui R21 had eighteen actual swaps and a negative sender delta |
| R27–R35 | Two target corridors, large idle loans; broader triangles and low-fee routes | Six new inclusions brought checked identities to 42; three Arbitrum inclusions lost after gas |
| R36 | Arbitrum LRT/stable candidates ezETH, rsETH, weETH, crvUSD, FRAX | Saved blocked preflight; numerical deficit claims partly embedded in reporting code |
| R37–R40 | Sui afSUI/AUSD and later afSUI/USDT paths, triangles, split sizing | Aggregator quotes and simulation calls exist; saved micro gross returns below $10; no new checked receipt |
| R41–R45 | Base AERO/cbBTC through tBTC/DOLA; thresholds $10, $1, then $0.0001 | Mixed quote estimates, fixed scenarios and failure fallbacks; all saved decisions blocked |
| R46–R48 | Robinhood non-USDC tokens and equity/index candidates | Fixed economic scenarios with five telemetry records per round; reported block, no execution proof |

Sources: [R36](../../round36-arbitrum-level2-scan/out-round36-preflight-audit.json), [R37](../../round37-sui-level2-scan/out-round37-audit-report.json), [R40](../../round40-sui-level2-scan/out-round40-audit-report.json), [R41](../../round41-base-level2-scan/out-round41-audit-report.json), [R45](../../round45-base-level2-scan/out-round45-audit-report.json), [R48](../../round48-robinhood-level2-scan/out-round48-audit-report.json). Per-round detail: [register](./05-round-register.md).

## What actually traded and what was only proposed

| Round | Route | Native expansion / outcome |
|---|---|---|
| SUI-R27 | SUI → CERT → USDC → US → USDC → JUG_SUI → SUI; SUI → SWARM_NETWORK_TOKEN → USDC → FL_SUI → USDC → DEEP → SUI | Eleven swaps and one staking redemption; +955,024 MIST sender delta including storage/gas effects |
| ARB-R28 | WETH → USDC.e → WETH; WETH → ARB → WETH | Four swaps; −16,154,866,531,350 wei equivalent after gas |
| ARB-R29 | WETH → LINK → WETH; WETH → AAVE → WETH | Four swaps; −12,922,085,879,692 wei equivalent after gas |
| SUI-R30 | SUI → ALKIMI → WAL → DEEP → NS → USDC → SUI; SUI → DEEP → BUCK → CERT → USDC → DEEP → SUI | Twelve swaps; −3,133,455 MIST sender delta |
| SUI-R31 | SUI → BLUB → FREEBIES → BUCK → CERT → COIN@5d4b3025 → SUI; SUI → MYST → USDC → NAVX → CERT → WAL → SUI | Twelve swaps; +152,736 MIST sender delta |
| ARB-R34 | WETH → wstETH → WETH; WETH → UNI → WETH | Four swaps; −13,171,757,858,606 wei equivalent after gas |
| BASE-R45 candidate | WETH → tBTC → WETH; WETH → DOLA → WETH; WETH → tBTC → DOLA → WETH | Candidate pair/triangle descriptions; no executed route proved |
| RH-R47 candidate | WETH → RELV → NDOF → WETH; WETH → SPCX → COINBOT → WETH | Three-swap descriptions; −$18.35 is a fixed scenario |
| RH-R48 candidate | WETH → NVDA → AAPLH → WETH; WETH → MUSK4 → XSPC → WETH | Three-swap descriptions; −$19.90 is a fixed scenario; pool connectivity unproved |

Actual identities and ordered native leg details remain in [yesterday's route ledger](../2026-10-20/06-actual-route-legs.csv) and [effects summary](../2026-10-20/evidence/new-rounds.json). Aggregator pool identifiers require venue-specific reconciliation. Candidate asset labels are not verified pool edges. The same ticker on different chains is not the same token identity.

## Why assets were selected

WETH and SUI supplied supported financing/settlement paths. USDC/USDT0 and ARB initially offered detectable cross-venue differences. LST/LRT assets offered correlated pricing and possible low-fee exits. Governance tokens, meme tokens and tokenized equities expanded the candidate universe. Recent rounds explicitly emphasize fresh targets and avoidance of USDC; those are search constraints, not evidence of superior expected return.

R37 selected afSUI/AUSD/CETUS/haSUI; R40 focused afSUI and USDT. Base R41 selected AERO/cbBTC/VIRTUAL/TOSHI/DEGEN; R42 BRETT/DEGEN/SNX; R43 TOSHI/HIGHER/SEAM/MOXIE; R44 MOG/USDbC/STG/EXTRA; R45 tBTC/DOLA/EURC/DAI. R47 selected RELV/NDOF and SPCX/COINBOT corridors; R48 described NVDA/AAPLH and MUSK4/XSPC. Broader listed universes must be distinguished from assets actually quoted or traded. Reusing DEGEN/TOSHI across Base candidate lists also qualifies a global zero-reuse claim.

The expected benefit of correlated assets is smaller relative volatility, not guaranteed redeemability or a guaranteed peg. Token address, decimals, transfer behavior, lender capacity, connected venues and executor capability remain prerequisites to any size comparison.

## What changes the hop count

Connectivity determines whether a direct corridor exists. Depth and fee tiers determine its marginal cost. Supported adapters, callback semantics, minOut rules, native redemptions and gas budget constrain realizable paths. An aggregator can expand one high-level call into many native swaps, shared pools and a redemption. Count maximum sequential swaps per branch, total transaction swaps, redemptions, financing callbacks and router calls separately. A two-branch split with two swaps each has branch hops=2 and total swaps=4; R27 has twelve conversions but eleven swaps.

More hops may reduce price impact if they use deeper markets. They improve economics only if the saved impact and improved pricing exceed added pool fees, gas, financing changes, rounding and other execution costs. A rough screening example, **hypothetical**, is a direct path losing $8 to impact and $2 to fees/gas versus an indirect path losing $2 to impact and $5 to fees/gas: the latter saves $3. A matched quote must establish that difference on actual state.

For each route, calculate settlement output at q, carry changed shared-pool state forward in execution order, and subtract initial deployed input and costs not already embedded in output. Pool fees are usually embedded in quotes; do not subtract twice. Compare direct, triangle, deeper hub and split at the same q, time and state. Choose q by net economics under existing constraints; a bigger loan alone cannot create edge.

| Strategy | Potential advantage | Observed evidence / missing control |
|---|---|---|
| Distinct-venue pair | Fewer operations and easier accounting | Historical four-swap splits lost after gas; no current advantage established |
| Parallel split | Allocates across different marginal depth | Needs negative-branch removal and shared-pool accounting; 95% borrowed allocation was often not executed |
| Triangle / deeper hub | Reaches connected, deeper alternatives | Native Sui paths often far longer than summaries; no matched direct-route control |
| Low-fee stable / LST | Smaller fee drag under adequate depth | Peg/redemption, fees and capacity still need validation |
| Liquidation | Protocol incentive can supply gross margin | New +$48.49/+ $3,950.09 scenarios omit an actual eligible borrower and exact unwind; no realized return proved |

## Performance measurement limits

The previous checked set contains financing-only tests and third-party examples; it is not a clean strategy denominator. New blocked rounds add no realized P&L. Repeated identical constants add no independent economic samples. Source iteration spacing can describe saved timestamps but cannot establish detection-to-inclusion latency. Opportunity hit rate, rejection quality, Sharpe, lifetime USD drawdown, strategy superiority and approval forecast accuracy remain unavailable.

Historical initial deployment was 0.012/50,000 SUI in R27, 0.020/50,000 in R30, 0.070/50,000 in R31, and 0.0001/45 WETH in the three audited Arbitrum rounds. Each was far below 95%. New 95% scenarios are planned sizing, not fills; exactly 95% does not satisfy a strict >95% predicate. R46 reports only 26.719577336494359554 WETH at Morpho while listing 40–50 WETH tiers; that reported balance does not establish those tiers as fundable. Re-read lender availability at the proposed execution state.

## Locked sentence

Asset novelty and route length are search variables; only matched executable net economics can justify a candidate.
