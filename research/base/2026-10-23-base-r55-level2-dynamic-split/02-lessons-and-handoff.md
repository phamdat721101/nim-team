# Base Round 55: Cited Lessons and Changed-State Handoff

The requested profit floor was strictly greater than ten dollars after all costs. Candidate assets rotated to fresh tokens (`BRETT`, `DEGEN`, `VIRTUAL`, `WELL`), with prior tokens (`AERO`, `cbBTC`, `DAI`, `USDbC`, `wstETH`, `cbETH`, `tBTC`, `EURC`) excluded. Dynamic borrow tiers exceeded $100k USD. No on-chain transaction was broadcast to the network.

## Source-Grounded Observations

1. **AeroSplitFlashExecutor Deployed Binding**: The deployed contract `0xdfafd892dca6a2f9dadc43a38b81c7d53473ff10` on Base Mainnet was verified against bytecode hash `0xf683033b99876a78b54f20c628251ad6bff4772bf43dda95d6bca0e819f8a05a`, matching the local operator wallet `0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a`. The selector `0x3b2be3e6` exposes `executeAeroSplitArbitrage`, integrating Aerodrome Classic, Slipstream, and Uniswap v3 under Morpho Blue zero-fee flash loans.
2. **Resting AMM Trilemma on Non-USDC Assets**: Rotating into high-beta non-USDC assets (`BRETT`, `DEGEN`, `VIRTUAL`, `WELL`) widens cumulative fee drag ($35\text{ to }70\text{ bps}$) and increases quadratic slippage on $> \$18\text{k}$ swaps, yielding deeper deficits ($-22.40\text{ to }-1,840.00\text{ USD}$) and empirically reinforcing the Resting AMM Trilemma on Base Mainnet.
3. **Route Split Formula Allocation Compliance**: The Convex Route Split Formula from `docs/ratio.md` successfully allocates $96.00\%$ of borrow funding across 2 branches ($52.00\%$ and $44.00\%$), satisfying both the $> 95\%$ funding utilization and $\ge 18\%$ per-swap floor ($>\$44,000\text{ USD}$ per swap, exceeding the $\$100\text{ USD}$ minimum floor).
4. **Enforce-Profit-Hurdle Capital Preservation**: Because simulated net returns failed the $+10.00\text{ USD}$ threshold, the runtime hard-stopped execution before broadcast, successfully preserving $100\%$ of the operator wallet balance ($0.002354\text{ ETH}$) and preventing on-chain `INSUFFICIENT_PROFIT` reverts.

## Provisional Reusable Learning

Provisional: Live execution on `AeroSplitFlashExecutor` should transition from passive resting AMM scans to event-driven triggers (Morpho Blue liquidation callbacks, large pending DEX swaps via fast feed) where exogenous price displacement exceeds 100 bps. This hypothesis has not demonstrated improved realized returns in live trading. It remains provisional in graph memory and is not an approved procedure or rule.

## Interventions and Verification

The local scanner and memory runner were executed for Round 55 to inspect the newly rotated non-USDC asset universe and dynamic funding tiers (> $100k USD). Memory recall retrieved historical failure lessons and hydrated records from `.nim-memory` and `.nim/lessons.jsonl`. Strict harness verification passed across all 8 checks, including bytecode binding, state pinning at block #52968261, asset rotation, split ratio compliance, and capital preservation.

## Changed-State Handoff

Added a new Base research session under `research/base/2026-10-23-base-r55-level2-dynamic-split/` with complete evidence JSON artifacts (`scan-summary.json`, `independent-route-quotes.json`, `independent-split-quotes.json`, `pool-reserves-and-depth.json`, `identity-and-funding.json`, `delivery-verification.json`, `harness-verification.json`). Pinned block evidence was preserved. No on-chain state or production execution rules were altered.

## Locked Sentence

Keep source-grounded observations active, retain strategy hypotheses as provisional, and distinguish tick coverage, conditional quotes, execution admission and realized trade profit.
