# Flashloan retrospective through the latest locally recorded round

**Update:** three subsequent Sui runs have now been audited. The [current update](./07-sui-round18-20-native-performance-update.md) extends coverage to 30 receipts and establishes −0.000715137 SUI combined after-gas loss for Sui R18–R20. The ARB-R18 discussion below is the earlier baseline.

The newest checked trade is real but unprofitable after gas. At block **515980848**, ARB-R18 borrowed **45 WETH**, deployed **0.001 WETH**, and traversed Uniswap v3 WETH/USDT0 → PancakeSwap v3 USDT0/WETH. Its gain was **170,232,510,258 wei WETH**, or approximately **$0.000407**, before **$0.0177** gas. The verifier reports **−$0.017285 net** using its collection-time ETH price. [Fresh receipt evidence, line 4](./evidence/onchain-verify.jsonl)

Three other newly checked receipts correct the working narrative:

| Round | Receipt result | Interpretation |
|---|---|---|
| ARB-R11, block 515660831 | $105,000 USDC borrow; zero swaps | Borrow/repay test, not an arbitrage fill |
| ARB-R12, block 515665337 | Four swaps across four pools; sweep 0.088484 USDC; prefund 0.15 USDC | **−0.061516 USDC trade P&L**, approximately −$0.088227 after gas |
| ARB-R13, block 515673996 | 110 USDC borrow; zero swaps | Borrow/repay test, not a trade |

Source: [fresh receipt evidence, lines 1–3](./evidence/onchain-verify.jsonl). The ARB-R12 route really used distinct pools: that alone did not make its economics positive.

The historical positive token gains cluster in small two-venue pair trades. Multi-hop routes, token novelty and large flash-loan headline amounts have not demonstrated superior net performance in the checked sample. This is a descriptive result, not a claim that two-hop routes always win. [History and route comparison](./01-history-strategy-and-routes.md)

More hops can reduce price impact when replacing a thin direct pool with deeper intermediate pools, but their added fees, gas and state risk must also be paid. Parallel splits only improve cost when their marginal execution costs beat the alternatives. [Hop analysis](./01-history-strategy-and-routes.md#hop-count-and-slippage)

Approval events show authorization, not a promised future swap. Current tick and active liquidity do not constitute a complete tick map. The next sheet therefore captures bitmap coverage, initialized boundaries, exact quote freshness and actual flow separately. [Level-2 analysis](./02-level2-liquidity-ticks-and-approvals.md)

Scope: available workspace evidence, including earlier source-backed audits; not an exhaustive exchange, wallet or daemon archive. Historical USD conversions use different collection-time prices. Sui gas remains in SUI unless a dated conversion is supplied. Pool reads made during this session are sequential and unpinned, so they cannot establish an executable same-block spread. No fresh approval scan or complete tick-map capture was performed.
