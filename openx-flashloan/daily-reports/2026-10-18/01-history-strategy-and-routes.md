# History, strategy comparison and actual routes

## What the working history records

The phases below synthesize the [Oct 16 receipt-backed retrospective](../2026-10-16/01-all-rounds-retrospective.md), its [round ledger](../2026-10-16/rounds.csv), the [Oct 17 correction](../2026-10-17/03-level2-analysis-and-round9-correction.md), and subsequent round findings. Claims from narrative-only scans remain observations about those reports, not independently reconstructed fills.

| Phase | Work performed | Evidence and outcome |
|---|---|---|
| Sep 30–Oct 1: discovery | Third-party transaction forensics; Aave health-factor, DEX spread and Pendle monitoring; profit thresholds reduced | No operator execution established by that phase's retrospective; third-party gains excluded from operator P&L |
| Oct 2: micro pair arbitrage | Morpho-funded ARB/USDC, WETH/USDT0 and WETH/ARB across two venues; small size ladder | Real positive token gains in checked receipts; gas exceeded gains |
| Oct 4–9: runtime and liquidation scanning | Packaged flashloan runtime and multiple lending protocol scans | No captured liquidation in the available history; scan capability is not realized liquidation revenue |
| Oct 10–11: multi-asset and split routing | Multi-asset lender tests, parallel pair cycles, larger 3–4 hop candidate matrices | Small executed gains, negative large-size simulations; aggregate audit rows do not supply attempt-level latency or exact denominators |
| Oct 13–15: Sui | DeepBook-funded triangles across AMMs; USDB, DEEP, CETUS, WAL, suiUSDT, LSTs, NAVX and NS | Eight checked transactions: six negative USDC changes and two small gains before SUI gas |
| Oct 15–16: asset rotation and large-borrow mandates | Tokenized stocks, fresh altcoins and high flash notional with very small swap tranches | Prior audits found prefund sweeps, same-pool cycles and five no-swap borrow/repay tests; ARB-R9 added a missed loss |
| ARB-R11–R13: later local records | Fresh-asset and Level-2 claims, AST-compiled specs | New receipt checks show two more no-swap tests and one prefunded losing cross-pool trade |
| ARB-R15–R16 | Formal tick-aware sizing, AAVE/LDO/COMP and TBTC/GNS/STG routes; live preflight | Findings report no profitable size; route validation and price-limit errors diagnosed; no broadcast reported [R15](../../round15-level2-scan/round15-findings.md), [R16](../../round16-level2-scan/round16-findings.md) |
| Sui R16–R17 | Fresh-token coverage, Cetus tick decoding and Bluefin config/version diagnosis | Secondary venue integration remains blocked; some lender-only simulations succeed; full trade repayment does not [R16](../../round16-sui-level2-scan/round16-sui-findings.md), [R17](../../round17-sui-level2-scan/round17-sui-findings.md) |
| ARB-R18 | Oversized triangles rejected; tiny two-venue WETH/USDT0 execution | Receipt proves two real swaps and token gain; reporting session establishes loss after gas [evidence](./evidence/onchain-verify.jsonl) |

Round IDs are namespaced by chain. They are not a globally unique sequential attempt counter. Some earlier audit rows bundle multiple simulations; no precise lifetime attempt total is justified.

## Strategies and route topology

| Strategy | Concrete route or behavior | Evidence-based performance | What would justify another trial |
|---|---|---|---|
| S1 two-venue pair | USDC → ARB, Pancake `0x93cc…`; ARB → USDC, Camelot `0xfae2…` | A-02 gained 0.000339 USDC before gas | Fresh exact quotes showing positive net value at deployable size |
| S1 two-venue pair | USDT0 → WETH, Uni `0x641c…`; WETH → USDT0, Camelot `0x7ccc…` | A-03 gained 0.007439 USDT0; gas still exceeded gain | Current same-block depth and quoted cost, not extrapolating its historical 7.4 bps |
| S1 later micro pair | WETH → USDT0, Uni `0x42161084d0672e1d3f26a9b53e653be2084ff19c`; reverse, Pancake `0x389938cf14be379217570d8e4619e51fbdafaa21` | R18 gain 1.70232510258e−7 WETH before 7.395e−6 ETH gas | Positive gas-adjusted quote; size optimization rechecked with current tick coverage |
| S2 parallel pair cycles | A-06 splits WETH into independent ARB and USDT0 cycles; four swaps, four pools | +$0.000178 at historical valuation, before ~$0.0332 gas | Each subroute economically useful after its incremental execution cost |
| Same-pool reversal | USDC → X → USDC in the identical pool | Prior prefunded losses; not a cross-venue price gap | No demonstrated arbitrage rationale in these runs |
| Cross-pool split, R12 | USDC → DAI `0xd5d1…` → USDC `0x7cf8…`; USDC → WBTC `0x843a…` → USDC `0x0e48…` | −0.061516 USDC before gas despite four distinct pools | Distinct pools are necessary for this hypothesis, not a profitability test |
| Triangle | USDC → WETH → rHOOD → USDC; fees 5+30+5 = 40 bps | E-R2 negative; reported sweep included prefund | Actual cross-rate discrepancy exceeding all costs |
| Deep-hub multi-hop | USDC → WBTC → tBTC → WETH → USDC, tested in earlier audits | Candidate route, no independently proven profitable fill | Exact quote at each size and full state coverage |
| Sui triangle | USDC → DEEP/CETUS/NAVX/NS → SUI → USDC | Historical total USDC change negative, with SUI gas additional | Verified package compatibility, coins/repayment and positive sender economic delta |
| Borrow/repay only | Principal enters and leaves; zero swap legs | Lender integration test; trade P&L zero, gas negative | Label as test; exclude from trade hit rate |
| Liquidation / event response | Repay eligible debt and seize collateral, or quote after a real dislocation | No captured liquidation or validated prospective event model in this sample | Protocol-specific eligibility, executable repayment and collateral exit quote |

Historical route figures: [Oct 16 ledger](../2026-10-16/rounds.csv). Newly decoded routes: [current receipt evidence](./evidence/onchain-verify.jsonl). Trade token gain and gas-adjusted profitability must be counted separately; neither has a reliable opportunity-level hit-rate denominator in the logs.

## Why the assets were selected

1. Borrowable inventory and callback support made USDC, USDT0, WETH, WBTC and Sui lender assets operationally reachable. Inventory is dated; availability is rechecked before preparation.
2. ARB/USDC and WETH/USDT0 had measured two-venue gaps in the small successful token-gain sample. Evidence supports investigating these corridors, not automatic scaling.
3. Low fees and executable depth motivated correlated and LST corridors. Correlation is neither a peg guarantee nor an independent profit source.
4. User-directed freshness, screenshots, tokenized stocks and >$100k borrowing broadened scans but often selected single-venue or thin markets. A novelty filter is a research constraint, not measured edge.
5. R16's TBTC routes tested several fee tiers; R17's HAEDAL/Momentum/Bluefin investigation exposed second-venue and package-compatibility limits. USDY's yield accrual means a price above $1 is not automatically mispricing. These are conclusions of the dated findings, not new on-chain price checks.

## Hop count and slippage

Count a hop as an actual swap. Borrow and repayment are financing steps. Two parallel two-hop cycles have four total swaps but two hops per path. An executor event's `legsExecuted` may count paths, not swaps.

Hop count follows the location of mispricing, token connectivity, pool depth at size, fee tiers, available executor adapters, tick crossings, gas, intermediate-token risk and the age of every pool observation. A thin middle pool can dominate the entire cycle. Raw `liquidity()` integers are not comparable USD depth across assets and decimals.

For normalized notional q, a local approximation to execution cost is `q × sum(f_i) + q² × A + G`, where `A` is a direction-specific impact coefficient calibrated to the actual route, and G is execution cost in the same settlement unit. Replacing a direct pool with a deeper two-hop path helps if `q²(A_direct − A_via) > q(f_via − f_direct) + G_via − G_direct`. This is an illustrative local model, not a validated sizing formula for these receipts.

For profit `q × e − A q² − G`, the stationary size is `q* = e/(2A)` only under this exact coefficient convention, positive e, fixed fees and adequate tick coverage. Earlier notes use different D definitions and sometimes omit the factor of two: do not copy a `y*` expression without defining its units and coefficients. Exact tick-crossing quotes decide the executable optimum.

Additional hops can reduce impact even for unpegged assets if the deeper path wins on total cost. This is not exclusive to pegged corridors, and a fixed “97.2% improvement” is not supported here. More hops do not create a price discrepancy. Splitting q across equal independent pools may reduce the quadratic impact component toward 1/N, but each path pays fees and extra gas; heterogeneous venues require marginal-cost optimization and shared-state simulation.

R18 used only `0.001 / 45 = 0.002222…%` of borrowed WETH. Its token edge was about **1.7023 bps** of deployed WETH, while gas consumed about **73.95 bps** at that size. A larger idle principal did not improve these economics. These ratios derive from [receipt line 4](./evidence/onchain-verify.jsonl), without a USD price assumption.
