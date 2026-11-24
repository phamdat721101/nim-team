# Working-history retrospective, performance and route selection

## Scope and evidence

This report indexes the available round artifacts, prior daily reports, and root/scripts nim working logs in the [hashed manifest](./evidence/source-manifest.json). It hydrates relevant findings and independently fetches six later receipts/effects. Indexing does not mean every byte was manually reviewed. Private or absent working sessions and complete wallet history are outside the evidence. Round IDs are namespaced by chain; “R35” is not a lifetime attempt denominator. This reporting agent audited prior agents' work; it did not execute those trades.

The [previous ledger](../2026-10-19/evidence/all-verified-rounds-through-r26.jsonl) supplies 36 checked identities. The [new effects summary](./evidence/new-rounds.json) adds six distinct identities, reaching 42. Earlier results retain their original accounting limitations; a lifetime combined USD P&L is not available.

## What happened from the first working rounds

| Phase | Strategy and route development | What the evidence supports |
|---|---|---|
| Sep 30–Oct 1 | Third-party flashloan forensics, lending health factors, DEX gaps, Pendle monitoring | Third-party outcomes are not operator earnings |
| Oct 2 | Morpho-funded two-venue ARB/USDC and WETH/USDT0 micro cycles | Small token gains, exceeded by gas |
| Oct 4–9 | Runtime packaging and liquidation scans | No captured operator liquidation revenue established |
| Oct 10–11 | Multi-asset loans, parallel pair cycles, triangles and deep-hub candidates | Larger route universe; insufficient attempt-level timing and denominator data |
| Oct 13–17 | DeepBook-funded Sui routes; screenshot/fresh-token and tokenized-stock searches; larger borrow mandates | Aggregator paths, prefund returns, same-pool reversals and no-swap lender tests need distinct classifications |
| ARB-R11–R18 | Later Level-2 claims, tick-aware sizing, route/adapter diagnosis | Prior receipt audits corrected no-swap and prefund claims; R18 token gain lost after gas |
| SUI-R16–R21 | Fresh tokens, package/version fixes, increasingly indirect routes | Earlier native-effect updates remain necessary; R21 lost 3,606,352 MIST after eighteen swaps |
| ARB-R22/R23, SUI-R24–R26 | Tiny WETH tranches and many-hop fresh targets | All five lost after gas; R23 rETH branch and R24 BTC branch lost before gas |
| SUI-R27; ARB-R28/R29; SUI-R30/R31 | Two intended target corridors, large idle borrowing, aggregator-selected micro routes | Six new inclusions audited below; topology claims corrected |
| SUI-R32, ARB-R33 | $10-hurdle preflight reports, no broadcast reported | Saved simulation summaries; not realized P&L |
| ARB-R34 | wstETH and UNI micro cycles | Four actual swaps, positive WETH sweep, economic loss |
| ARB-R35 | Broader token/triangle/low-fee scans, hard-block report | Latest local audit; no executed revenue |

Sources for earlier phases: [full-history synthesis](../2026-10-18/01-history-strategy-and-routes.md), [R21](../2026-10-19/01-round21-performance-strategy-and-level2.md), [R22–R26](../2026-10-19/05-round22-26-performance-and-routes.md). Latest reports: [R32](../../round32-sui-level2-scan/out-round32-audit-report.json), [R33](../../round33-arbitrum-level2-scan/out-round33-audit-report.json), [R34](../../round34-arbitrum-level2-scan/round34-arbitrum-findings.md), [R35](../../round35-arbitrum-level2-scan/out-round35-preflight-audit.json).

## Newly reconciled performance

| Round | Swap/conversion surplus before native gas | Native gas | Final economic change | Executed conversion count |
|---|---:|---:|---:|---:|
| SUI-R27 | 286,723 MIST | −668,301 MIST | **+955,024 MIST** | 11 swaps + 1 redemption |
| ARB-R28 | 620,153,468,650 wei WETH | 16,775,020,000,000 wei ETH | **−16,154,866,531,350 wei equivalent** | 4 swaps |
| ARB-R29 | 367,554,120,308 wei WETH | 13,289,640,000,000 wei ETH | **−12,922,085,879,692 wei equivalent** | 4 swaps |
| SUI-R30 | 1,081,719 MIST | 4,215,174 MIST | **−3,133,455 MIST** | 12 swaps |
| SUI-R31 | 614,939 MIST | 462,203 MIST | **+152,736 MIST** | 12 swaps |
| ARB-R34 | 59,774,601,394 wei WETH | 13,231,532,460,000 wei ETH | **−13,171,757,858,606 wei equivalent** | 4 swaps |

Source: [raw receipts and effects referenced by the summary](./evidence/new-rounds.json). Arbitrum gas is gasUsed × effectiveGasPrice from the raw receipt, without the older verifier's rounding. No transaction fee estimation is performed. WETH and ETH are compared by denomination, not realized conversion. The prefund check covers only 2,000 preceding blocks; older inventory and deployment/setup gas remain outside totals. Sui sender deltas already include sender-paid gas and storage effects. Surplus is independently reconciled as delta + net gas; other owners' balances are not credited to the operator.

Three new Arbitrum changes total **−42,248,710,269,648 wei equivalent**. Three new Sui changes total **−2,025,695 MIST**. Do not add unlike units. The six-receipt economic-positive rate is **2/6**; inclusion is **6/6** for this deliberately selected included sample. Neither measures opportunity hit rate. Matched stage timestamps, independently eligible opportunities, rejected-route denominators, prediction outcomes and historical valuations are missing, so P50/P95 latency, Sharpe, lifetime drawdown, causal strategy ranking and predictive precision cannot be calculated.

## Actual route details

The [route CSV](./06-actual-route-legs.csv) retains ordered legs and full pool/type identities. Sui `pool_id` from an aggregator remains metadata until reconciled to the native physical pool; a repeated ID across different coin pairs is not proof of one pool.

| Round / corridor | Executed asset path | Count |
|---|---|---:|
| SUI-R27 / US | SUI → CERT → USDC → US → USDC → JUG_SUI → SUI | 5 swaps + redemption |
| SUI-R27 / flSUI | SUI → SWARM_NETWORK_TOKEN → USDC → FL_SUI → USDC → DEEP → SUI | 6 swaps |
| SUI-R30 / DEEP | SUI → ALKIMI → WAL → DEEP → NS → USDC → SUI | 6 swaps |
| SUI-R30 / CERT | SUI → DEEP → BUCK → CERT → USDC → DEEP → SUI | 6 swaps |
| SUI-R31 / BUCK | SUI → BLUB → FREEBIES → BUCK → CERT → COIN@5d4b3025 → SUI | 6 swaps |
| SUI-R31 / NAVX | SUI → MYST → USDC → NAVX → CERT → WAL → SUI | 6 swaps |
| ARB-R28 | WETH → USDC.e → WETH; WETH → ARB → WETH | 2 + 2 swaps |
| ARB-R29 | WETH → LINK → WETH; WETH → AAVE → WETH | 2 + 2 swaps |
| ARB-R34 | WETH → wstETH → WETH; WETH → UNI → WETH | 2 + 2 swaps |

For R34 the actual pool order is `0xb93f8a075509e71325c1c2fc8fa6a75f2d536a13`, `0xdeb89de4bb6ecf5bfed581eb049308b52d9b2da7`, `0xad198ad5f32cba24bcafa6e9ffece312c2ddcd6f`, `0xff96d42dc8e2700abab1f1f82ecf699caa1a2056`. Do not attach the [R33 candidate table](../../round33-arbitrum-level2-scan/round33-arbitrum-findings.md) to these fills. Execution state and pool identity differ.

R27 spent 0.012 SUI of a 50,000-SUI loan (**0.000024%**). R30 spent 0.020 (**0.000040%**); R31 spent 0.070 (**0.000140%**). Each new Arbitrum trade deployed 0.0001 of 45 WETH (**0.000222222%**). These are initial branch inputs, not the sum of all intermediate turnover. Large flash borrowing did not satisfy a 95% execution-allocation target.

## Why these assets and strategies were selected

Borrow assets WETH/SUI were reachable through supported lender/callback paths. Earlier USDC/USDT0 and ARB corridors had observed small cross-venue gaps; later rounds broadened to LSTs, governance tokens, fresh tokens and low-fee correlated pairs. R27 selected US/flSUI, R28 USDC.e/ARB, R29 LINK/AAVE, R30 DEEP/CERT, R31 BUCK/NAVX, R34 wstETH/UNI. These are the dated reports' freshness/quote/connectivity rationales, not evidence that novelty causes profit. Intermediate paths reintroduced CERT, USDC, DEEP and other previously used assets; “fresh targets” does not imply zero reuse across the whole route.

| Strategy | Practical benefit | Observed comparison and limitation |
|---|---|---|
| Two-venue pair | Minimal connectivity and fewer execution steps | New Arbitrum four-swap splits all lose after gas |
| Parallel pair split | Tests several dislocations in one financing callback | Can hide negative marginal branches; per-branch net costs needed |
| Deeper-hub multi-hop | Can route around shallow direct liquidity | New Sui paths have twelve conversions; no matched direct-route baseline |
| Triangle | Tests inconsistency among three exchange rates | R35 summary reports negative $1,000 triangle output; no new realized triangle win |
| Low-fee stable/LST | Reduces fee drag if sufficient depth exists | Correlation and low fees do not establish arbitrage |
| Borrow/repay-only | Verifies lender plumbing | Integration test; zero trading revenue and gas expense |
| Event-driven liquidation or dislocation | Quotes after actual eligibility/state change | No verified prospective liquidation or next-state edge in this sample |
| Hurdle-blocked preflight | Avoids a recorded sub-threshold send | R32/R33/R35 report blocking; owner mandate provenance and raw simulation coverage must travel with the decision |

## Can more hops reduce slippage?

Yes, a deeper indirect route can have less price impact than a shallow direct pool. Its advantage must exceed added pool fees, gas, intermediate exposure, rounding and stale/shared-state effects. At the same input q and pinned state, compare exact final output minus total external costs. A local illustrative test is `q²(A_direct−A_via) > q(f_via−f_direct) + (G_via−G_direct)`, where A is the direction-specific impact coefficient, f the fee rate and G gas in the settlement unit. This is not an exact CLMM sizing model or verified trade rule.

Hop count follows graph connectivity, target/settlement token, fee tier, executable depth, tick crossings, venue/adapter support, swap-count constraints and freshness. Splitting across independent deep pools can reduce impact; reusing shared pools requires ordered state updates and can erase independently quoted gains. More hops do not create the original mispricing. These runs do not establish that increasing hop count improved gas-adjusted performance.

## Locked sentence

Successful borrowing and positive swept tokens are separate from profitable trading, and four aggregator calls are separate from the native conversions they execute.
