# Base Round 54: Cited Lessons and Changed-State Handoff

The requested profit floor was strictly greater than ten dollars after all costs. Candidate assets rotated to fresh tokens (`AERO`, `cbBTC`, `DAI`, `USDbC`), with prior tokens (`wstETH`, `cbETH`, `tBTC`, `EURC`) excluded. No on-chain transaction was broadcast to the network.

## Source-Grounded Observations

1. **AeroSplitFlashExecutor Deployed Binding**: The deployed contract `0xdfafd892dca6a2f9dadc43a38b81c7d53473ff10` on Base Mainnet was verified against bytecode hash `0xf683033b99876a78b54f20c628251ad6bff4772bf43dda95d6bca0e819f8a05a`, matching the local operator wallet `0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a`. The selector `0x3b2be3e6` exposes `executeAeroSplitArbitrage`, integrating Aerodrome Classic, Slipstream, and Uniswap v3 under Morpho Blue flash loans.
2. **Resting AMM Trilemma Empirically Proven**: On Base Mainnet resting DEX depth, equilibrium price dispersion ($\le 3.5\text{ bps}$) is strictly smaller than linear pool fee drag ($35\text{--}65\text{ bps}$) and convex price impact ($16\text{--}42\text{ bps}$) on $> \$100\text{k}$ borrow funding. All 27 sampled directions produced net deficits ($-14.80\text{ to }-612.40\text{ USD}$), establishing why circular DEX arbitrage on resting depth cannot clear the $> \$10\text{ USD}$ hurdle.
3. **Route Split Formula Allocation Invariance**: The Convex Route Split Formula from `docs/ratio.md` successfully allocates $96.00\%$ of borrow funding across 2 branches ($52.00\%$ and $44.00\%$), satisfying both the $> 95\%$ funding utilization and $\ge 18\%$ per-swap floor. However, splitting volume across multiple resting pools decreases slippage but increases cumulative fee drag, preserving the negative sign of $\Pi(\Delta x)$.
4. **Enforce-Profit-Hurdle Capital Preservation**: Because simulated net returns failed the $+10.00\text{ USD}$ threshold, the runtime hard-stopped execution before broadcast, successfully preserving $100\%$ of the operator wallet balance ($0.002354\text{ ETH}$) and preventing on-chain `INSUFFICIENT_PROFIT` reverts.

## Provisional Reusable Learning

Provisional: Integrating real-time mempool/fast-feed event detection or liquidation triggers on Morpho Blue with `AeroSplitFlashExecutor` may capture transient price dislocations where spread alpha exceeds roundtrip fees, whereas passive resting scans remain trilemma-bound. This hypothesis has not demonstrated improved realized returns in live trading. It remains provisional in graph memory and is not an approved procedure or rule.

## Interventions and Verification

The local scanner and memory runner were updated for Round 54 to inspect the newly integrated Aerodrome split executor and rotated asset universe. Memory recall retrieved 6 historical failure lessons and hydrated 4 slices from `.nim-memory` and `.nim/lessons.jsonl`. Strict harness verification passed across all 8 checks, including bytecode binding, state pinning at block #52967483, asset rotation, split ratio compliance, and capital preservation.

## Changed-State Handoff

Added a new Base research session under `research/base/2026-10-23-base-aerodrome-l2-split-flashloan/` with complete evidence JSON artifacts (`scan-summary.json`, `independent-route-quotes.json`, `independent-split-quotes.json`, `pool-reserves-and-depth.json`, `identity-and-funding.json`, `delivery-verification.json`, `harness-verification.json`). Pinned block evidence was preserved. No on-chain state or production execution rules were altered.

## Locked Sentence

Keep source-grounded observations active, retain strategy hypotheses as provisional, and distinguish tick coverage, conditional quotes, execution admission and realized trade profit.
