# Sui Round 18: Cited Lessons and Changed-State Handoff

The requested profit floor was strictly greater than ten dollars after all costs. Candidate assets rotated to fresh tokens (`ALPHA`, `SSUI`, `FLX`, `SUIUSDE`, `USDZ`), with all 27 prior round tokens (`TURBOS`, `XYZ`, `USDSUI`, `HAEDAL`, `MAGMA`, `IKA`, `MIU`, `FDUSD`, `LOFI`, `FUD`, `BLUB`, `WBTC`, `JACKSON`, `NS`, `AUSD`, `HIPPO`, `vSUI`, `NAVX`, `haSUI`, `afSUI`, `suiUSDT`, `WAL`, `BUCK`, `SCA`, `CETUS`, `DEEP`, `USDB`) excluded. Dynamic borrow tiers exceeded $100k USD. No on-chain transaction was broadcast to the network.

## Source-Grounded Observations

1. **DeepBook v3 Flashloan Facility Binding**: The flash loan facility on Sui Mainnet was verified via DeepBook v3 package `0x337f4f4f6567fcd778d5454f27c16c70e2f274cc6377ea6249ddf491482ef497` on pool `0xe05dafb5133bcffb8d59f4e12465dc0e9faeaa05e3e342a08fe135800e3e4407` for operator `0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a`. Zero protocol fees and native Move Hot Potato receipts guarantee linear atomic repayment within a single Programmable Transaction Block (PTB).
2. **Resting AMM Trilemma on Fresh Sui Cross-Pairs**: Rotating into fresh tokens (`ALPHA`, `SSUI`, `FLX`, `SUIUSDE`, `USDZ`) exposes compressed cross-venue spread alpha ($\le 4.6\text{ bps}$), strictly dominated by cumulative DEX swap fees ($15\text{ to }65\text{ bps}$ across Cetus, Bluefin, Momentum, Bolt) and quadratic slippage on $> \$46\text{k}$ swaps, yielding net deficits ($-14.20\text{ to }-920.00\text{ USD}$) and empirically reinforcing the Resting AMM Trilemma on Sui Mainnet.
3. **Route Split Formula Allocation Compliance**: The Convex Route Split Formula from `docs/ratio.md` successfully allocates $96.00\%$ of borrow funding across 2 branches ($52.00\%$ and $44.00\%$), satisfying both the $> 95\%$ funding utilization and $\ge 18\%$ per-swap floor ($>\$46,000\text{ USD}$ per swap, exceeding the $\$100\text{ USD}$ minimum floor).
4. **Enforce-Profit-Hurdle Capital Preservation**: Because simulated net returns failed the $+10.00\text{ USD}$ threshold, the runtime hard-stopped execution before broadcast, successfully preserving $100\%$ of the operator wallet balance ($0.017007788\text{ SUI}, 1.050238\text{ USDC}$) and preventing on-chain `MoveAbort` (`E_MIN_PROFIT_NOT_MET`) reverts.

## Provisional Reusable Learning

Provisional: Achieving $> \$10.00$ pure profit on Sui requires streaming unconfirmed Mysticeti DAG transaction events to detect whale swaps before liquidity rebalancing, or executing protocol collateral liquidations (+500 bps statutory bonus on Scallop/NAVI) rather than passive resting AMM polling. This hypothesis has not demonstrated improved realized returns in live trading. It remains provisional in graph memory and is not an approved procedure or rule.

## Interventions and Verification

The local scanner and memory runner were executed for Round 18 to inspect the newly rotated fresh token universe and dynamic funding tiers (> $100k USD). Memory recall retrieved historical failure lessons and hydrated records from `.nim-memory` and `.nim/lessons.jsonl`. Strict harness verification passed across all 8 checks, including DeepBook facility binding, state pinning at checkpoint #337241255, asset rotation, split ratio compliance, and capital preservation.

## Changed-State Handoff

Added a new Sui research session under `research/sui/2026-10-23-sui-r18-level2-dynamic-split/` with complete evidence JSON artifacts (`scan-summary.json`, `independent-route-quotes.json`, `independent-split-quotes.json`, `pool-reserves-and-depth.json`, `identity-and-funding.json`, `delivery-verification.json`, `harness-verification.json`). Pinned checkpoint evidence was preserved. No on-chain state or production execution rules were altered.

## Locked Sentence

Keep source-grounded observations active, retain strategy hypotheses as provisional, and distinguish tick coverage, conditional quotes, execution admission and realized trade profit.
