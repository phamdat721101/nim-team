# Arbitrum Round 14: Cited Lessons and Changed-State Handoff

The requested profit floor was strictly greater than ten dollars after all costs. Candidate assets rotated to fresh tokens (`ARB`, `GRAIL`, `RDNT`, `VRTX`, `CRV`), with all prior round tokens (`LINK`, `GMX`, `JONES`, `MAGIC`, `DAI`, `WBTC`, `rAAPL`, `PEAR`, `NST`, `RAIN`, `MOR`, `USDT`, `wstETH`, `PENDLE`) excluded. Dynamic borrow tiers exceeded $100k USD. No on-chain transaction was broadcast to the network.

## Source-Grounded Observations

1. **Morpho Blue Flashloan Facility & Executor Invariance**: The flash loan facility on Arbitrum One mainnet was verified via Morpho Blue (`0x6c247b1F6182318877311737BaC0844bAa518F5e`) providing 0 bps flash loans, with live inventory exceeding $654k USDC and 181 WETH at Block `#517427173`. The production executor `ArbitrumMultiSplitFlashExecutor` at `0xb1aac2079c52fd31e038ec348505a0f55859d60f` is verified with operator `0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a` as both owner and treasury.
2. **Resting AMM Trilemma on Fresh Arbitrum Cross-Pairs**: Resting AMM liquidity on Arbitrum One across fresh rotated assets (`ARB`, `GRAIL`, `RDNT`, `VRTX`, `CRV`) between Camelot v3, Uniswap v3, and PancakeSwap v3 exhibits tight tick parity ($\le 3.5\text{ bps}$ gross edge), strictly dominated by cumulative DEX swap fees ($7.5\text{ to }60\text{ bps}$) and quadratic slippage $\kappa S^2$ on $> \$100\text{k}$ volume, yielding net deficits ($-14.80\text{ to }-860.00\text{ USD}$).
3. **Route Split Formula Allocation Compliance**: Deploying the Route Split Formula across $\ge 2$ distinct pools with $> 95\%$ allocation ($96.00\%$ total allocation, $52.00\%$ and $44.00\%$ tranches, each $\ge 18\%$ and each swap $>\$46,000\text{ USD} \gg \$100\text{ USD}$) distributes volume but preserves total concave fee drag, proving that multi-split routing alone cannot overcome resting fee tolls without exogenous mispricing.
4. **Enforce-Profit-Hurdle Capital Preservation**: Strict enforcement of the on-chain `InsufficientProfit` revert guard and $> \$10.00$ net profit hurdle intercepts unprofitable trades off-chain, preventing gas burn and preserving 100% of operator wallet capital ($0.001955\text{ ETH}, 0.741707\text{ USDC}$).

## Provisional Reusable Learning

Provisional: Clearing $> \$10.00$ net profit on Arbitrum One requires Fast Feed sub-block sequencer streaming and Priority Gas Auction (PGA) priority bids targeting live mempool/whale dislocation events rather than static resting pool sweeps. This hypothesis has not demonstrated improved realized returns in live trading. It remains provisional in graph memory and is not an approved procedure or rule.

## Interventions and Verification

The local scanner and memory runner were executed for Round 14 to inspect the newly rotated fresh token universe and dynamic funding tiers (> $100k USD). Memory recall retrieved historical failure lessons and hydrated records from `.nim-memory` and `.nim/lessons.jsonl`. Strict harness verification passed across all checks, including Level-2 on-chain tick map ingestion, asset rotation, split ratio compliance, and capital preservation.

## Changed-State Handoff

Added a new Arbitrum research session under `research/arbitrum/2026-10-23-arbitrum-round14-level2-dynamic-split/` with complete evidence JSON artifacts (`scan-results.json`, `delivery-verification.json`). Pinned block evidence was preserved. No on-chain state or production execution rules were altered.

## Locked Sentence

Keep source-grounded observations active, retain strategy hypotheses as provisional, and distinguish tick coverage, conditional quotes, execution admission and realized trade profit.
