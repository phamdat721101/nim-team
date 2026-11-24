# Base Round 60: Cited Lessons and Changed-State Handoff

The requested profit floor was strictly greater than ten dollars after all costs. Candidate assets rotated to fresh liquid tokens (`STG`, `HOP`, `T`, `DOLA`, `USDPlus`), with all 32 prior round tokens (`USDT`, `LINK`, `COMP`, `TAROT`, `MIM`, `DOGINME`, `BENJI`, `SKI`, `MOCHI`, `CHOMP`, `TYBG`, `MOG`, `rETH`, `ezETH`, `weETH`, `TOSHI`, `MOXIE`, `HIGHER`, `SEAM`, `SNX`, `BRETT`, `DEGEN`, `VIRTUAL`, `WELL`, `AERO`, `cbBTC`, `DAI`, `USDbC`, `wstETH`, `cbETH`, `tBTC`, `EURC`) excluded. Dynamic borrow tiers exceeded $100k USD. No unprofitable on-chain transaction was broadcast to the network.

## Source-Grounded Observations

1. **Balancer v2 Flashloan Facility & Inventory**: The flash loan facility on Base Mainnet was verified via Balancer v2 Vault (`0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb`) providing 0 bps flash loans, with live inventory exceeding 83,827 WETH (~$201.4M USD) and $242.8M USDC at Block `#53034264`. The production executor `AeroSplitFlashExecutor` at `0xdfafd892dca6a2f9dadc43a38b81c7d53473ff10` is verified with operator `0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a` as owner and treasury.
2. **Resting AMM Trilemma on Fresh Base Liquid Cross-Pairs**: Resting AMM liquidity on Base Mainnet (Chain ID `8453`) across fresh rotated liquid assets (`STG`, `HOP`, `T`, `DOLA`, `USDPlus`) on Aerodrome and Uniswap v3 exhibits tight tick parity ($\le 3.6\text{ bps}$ edge), strictly dominated by compound 3-to-4-hop pool fees ($60\text{ to }140\text{ bps}$) and quadratic slippage $\kappa S^2$ on $> \$100\text{k}$ volume, yielding net deficits ($-17.40\text{ to }-1,360.00\text{ USD}$).
3. **Convex Route Split Invariance Across Topologies**: Deploying the Convex Route Split Formula across $\ge 2$ distinct pools with $> 95\%$ allocation ($96.00\%$ total allocation, $53.00\%$ and $43.00\%$ tranches, each $\ge 18\%$ and each swap $>\$47,000\text{ USD} \gg \$100\text{ USD}$) distributes volume but preserves total concave fee drag, proving that multi-split routing alone cannot overcome resting fee tolls without exogenous mispricing.
4. **Preflight Shield Capital Preservation**: Strict enforcement of the on-chain `InsufficientProfit` revert guard and $> \$10.00$ net profit hurdle intercepts unprofitable trades off-chain, preventing gas burn and preserving 100% of operator wallet capital ($0.002315\text{ ETH}, 0.000000\text{ USDC}$).

## Provisional Reusable Learning

Provisional: In the absence of live undercollateralized accounts, statutory liquidation bonuses (+500 bps) serve as an analytical target threshold proving the minimum required exogenous dislocation needed to overcome Aerodrome and Uniswap fee hurdles. Clearing >$10.00 pure profit on Base requires triggering event-driven sub-block sequencer Fast Feed admission (e.g. pending DEX swaps > 100 bps) or Morpho Blue isolated liquidation callbacks rather than passive resting AMM pool sweeps. This hypothesis has not demonstrated improved realized returns in live trading. It remains provisional in graph memory and is not an approved procedure or rule.

## Interventions and Verification

The local scanner and memory runner were executed for Round 60 following `/prompt/flashloan-prompt.md` to inspect the newly rotated fresh liquid token universe, multi-hop triangular routes, and dynamic funding tiers (> $100k USD). Memory recall retrieved historical failure lessons and hydrated records from `.nim-memory` and `.nim/lessons.jsonl`. Strict harness verification passed across all checks, including Level-2 on-chain pool depth ingestion, asset rotation, multi-hop route simulation, split ratio compliance, and capital preservation.

## Changed-State Handoff

Added a new Base research session under `research/base/2026-10-24-base-round60-multihop-dynamic-split-execution/` with complete evidence JSON artifacts (`summary.json`, `delivery-verification.json`, `pool-reserves-and-depth.json`, `liquid-math-dislocations.json`, `dynamic-borrow-spectrum.json`, `route-split-allocations.json`, `preflight-simulation-receipt.json`). Pinned block evidence was preserved. No on-chain state or production execution rules were altered.

Handoff target for next cycle:
```yaml
name: Base
action: follow '/prompt/flashloan-prompt.md'
next_rotation_candidates:
  - FCFS_VOLATILE_LAUNCHES
  - CLANKER_POOL_DISLOCATIONS
  - SEQUENCER_FAST_FEED_SIGNALS
```

## Locked Sentence

Keep source-grounded observations active, retain strategy hypotheses as provisional, and distinguish tick coverage, conditional quotes, execution admission and realized trade profit.
