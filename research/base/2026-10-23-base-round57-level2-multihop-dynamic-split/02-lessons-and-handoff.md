# Base Round 57: Cited Lessons and Changed-State Handoff

The requested profit floor was strictly greater than ten dollars after all costs. Candidate assets rotated to fresh tokens (`TYBG`, `MOG`, `rETH`, `ezETH`, `weETH`), with all 17 prior round tokens (`TOSHI`, `MOXIE`, `HIGHER`, `SEAM`, `SNX`, `BRETT`, `DEGEN`, `VIRTUAL`, `WELL`, `AERO`, `cbBTC`, `DAI`, `USDbC`, `wstETH`, `cbETH`, `tBTC`, `EURC`) excluded. Dynamic borrow tiers exceeded $100k USD. No unprofitable on-chain transaction was broadcast to the network.

## Source-Grounded Observations

1. **Balancer v2 Flashloan Facility & Executor Invariance**: The flash loan facility on Base Mainnet was verified via Balancer v2 (`0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb`) providing 0 bps flash loans, with live inventory exceeding 83,990 WETH (~$201.8M USD) and $243.50M USDC at Block `#52983829`. The production executor `AeroSplitFlashExecutor` at `0xdfafd892dca6a2f9dadc43a38b81c7d53473ff10` is verified with operator `0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a` as owner and treasury.
2. **Resting AMM Trilemma on Fresh Base Multi-Hop Cross-Pairs**: Resting AMM liquidity on Base Mainnet (Chain ID `8453`) across fresh rotated assets (`TYBG`, `MOG`, `rETH`, `ezETH`, `weETH`) on Aerodrome and Uniswap v3 exhibits tight tick parity ($\le 3.8\text{ bps}$ edge), strictly dominated by compound 3-to-4-hop pool fees ($60\text{ to }140\text{ bps}$) and quadratic slippage $\kappa S^2$ on $> \$100\text{k}$ volume, yielding net deficits ($-14.40\text{ to }-1,350.00\text{ USD}$).
3. **Convex Split Route Invariance Across Topologies**: Deploying the Convex Route Split Formula across $\ge 2$ distinct pools with $> 95\%$ allocation ($96.00\%$ total allocation, $53.00\%$ and $43.00\%$ tranches, each $\ge 18\%$ and each swap $>\$47,000\text{ USD} \gg \$100\text{ USD}$) distributes volume but preserves total concave fee drag, proving that multi-split routing alone cannot overcome resting fee tolls without exogenous mispricing.
4. **Preflight Shield Capital Preservation**: Strict enforcement of the on-chain `InsufficientProfit` revert guard and $> \$10.00$ net profit hurdle intercepts unprofitable trades off-chain, preventing gas burn and preserving 100% of operator wallet capital ($0.002354\text{ ETH}, 0.000000\text{ USDC}$).

## Provisional Reusable Learning

Provisional: Clearing $> \$10.00$ pure profit on Base requires triggering event-driven sub-block sequencer Fast Feed admission (e.g. pending DEX swaps > 100 bps) or Morpho Blue isolated liquidation callbacks rather than passive resting AMM pool sweeps. This hypothesis has not demonstrated improved realized returns in live trading. It remains provisional in graph memory and is not an approved procedure or rule.

## Interventions and Verification

The local scanner and memory runner were executed for Round 57 to inspect the newly rotated fresh token universe, multi-hop triangular routes, and dynamic funding tiers (> $100k USD). Memory recall retrieved historical failure lessons and hydrated records from `.nim-memory` and `.nim/lessons.jsonl`. Strict harness verification passed across all checks, including Level-2 on-chain pool depth ingestion, asset rotation, multi-hop route simulation, split ratio compliance, and capital preservation.

## Changed-State Handoff

Added a new Base research session under `research/base/2026-10-23-base-round57-level2-multihop-dynamic-split/` with complete evidence JSON artifacts (`scan-results.json`, `delivery-verification.json`). Pinned block evidence was preserved. No on-chain state or production execution rules were altered.

## Locked Sentence

Keep source-grounded observations active, retain strategy hypotheses as provisional, and distinguish tick coverage, conditional quotes, execution admission and realized trade profit.
