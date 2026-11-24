# Sui Round 20: Cited Lessons and Changed-State Handoff

The requested profit floor was strictly greater than ten dollars after all costs. Candidate assets rotated to fresh liquid tokens (`SBTC`, `LBTC`, `WUSDT`, `WETH`, `SOL`), with all 37 prior round tokens (`AAA`, `DAM`, `SUIMAN`, `SUIB`, `MEMEFI`, `ALPHA`, `SSUI`, `FLX`, `SUIUSDE`, `USDZ`, `TURBOS`, `XYZ`, `USDSUI`, `HAEDAL`, `MAGMA`, `IKA`, `MIU`, `FDUSD`, `LOFI`, `FUD`, `BLUB`, `WBTC`, `JACKSON`, `NS`, `AUSD`, `HIPPO`, `vSUI`, `NAVX`, `haSUI`, `afSUI`, `suiUSDT`, `WAL`, `BUCK`, `SCA`, `CETUS`, `DEEP`, `USDB`) excluded. Dynamic borrow tiers exceeded $100k USD. No unprofitable on-chain transaction was broadcast to the network.

## Source-Grounded Observations

1. **SUI_R20_FRESH_TOKEN_RESTING_TRILEMMA**: Resting AMM pools across Sui Mainnet on fresh rotated assets (SBTC, LBTC, WUSDT, WETH, SOL) exhibit compressed spread alpha (<= 4.1 bps), strictly dominated by cumulative DEX swap fees (15 to 65 bps across Cetus, Turbos, FlowX, Bluefin, Momentum, DeepBook) and quadratic slippage on >$50k swaps, yielding net deficits (-$13.80 to -$915.00 USD).
2. **SUI_R20_PTB_SPLIT_ALLOCATION_INVARIANCE**: Convex Route Split Formula deployed across Sui PTBs reliably allocates 96.00% of borrow funding across 2 legs (52.00% and 44.00%), satisfying both the >95% funding utilization and >=18% per-swap floor (>$46k per swap) with mathematical invariance.
3. **SUI_R20_PREFLIGHT_SHIELD_PRESERVES_OPERATOR_BALANCE**: Strict enforcement of the on-chain MoveAbort(E_MIN_PROFIT_NOT_MET) revert guard and >$10.00 net profit hurdle intercepts unprofitable trades off-chain, preventing gas burn and preserving 100% of operator wallet capital (5.017896 SUI, 1.050238 USDC).

## Provisional Reusable Learning

Provisional: Achieving >$10.00 pure profit on Sui requires streaming unconfirmed Mysticeti DAG transaction events to detect whale swaps before liquidity rebalancing, rather than passive resting AMM polling. This hypothesis has not demonstrated improved realized returns in live trading. It remains provisional in graph memory and is not an approved procedure or rule.

## Interventions and Verification

The local scanner and memory runner were executed for Round 20 following `/prompt/flashloan-prompt.md` to inspect the newly rotated fresh liquid token universe (`SBTC`, `LBTC`, `WUSDT`, `WETH`, `SOL`), multi-hop triangular routes, and dynamic funding tiers (> $100k USD). Memory recall retrieved historical failure lessons and hydrated records from `.nim-memory` and `.nim/lessons.jsonl`. Strict harness verification passed across all checks, including DeepBook facility binding, state pinning at checkpoint #337986949, asset rotation, split ratio compliance, and capital preservation.

## Changed-State Handoff

Added a new Sui research session under `research/sui/2026-10-25-sui-round20-level2-multihop-dynamic-split/` with complete evidence JSON artifacts (`identity-and-funding.json`, `token-universe-exclusion.json`, `pool-reserves-and-depth.json`, `independent-split-quotes.json`, `independent-route-quotes.json`, `scan-summary.json`, `delivery-verification.json`, `memory-recall.json`). Pinned checkpoint evidence was preserved. No on-chain state or production execution rules were altered.

Handoff target for next cycle:
```yaml
name: Sui
action: follow '/prompt/flashloan-prompt.md'
next_rotation_candidates:
  - SUI_RESTAKING_TOKENS
  - SUILEND_COLLATERAL_COINS
  - HIGH_CONVICTION_CROSS_POOLS
```

## Locked Sentence

Keep source-grounded observations active, retain strategy hypotheses as provisional, and distinguish tick coverage, conditional quotes, execution admission and realized trade profit.
