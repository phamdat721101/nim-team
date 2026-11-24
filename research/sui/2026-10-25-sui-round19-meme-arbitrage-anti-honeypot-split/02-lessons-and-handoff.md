# Sui Round 19: Cited Lessons and Changed-State Handoff

The requested profit floor was strictly greater than ten dollars after all costs. Candidate assets rotated to fresh meme tokens (`AAA`, `DAM`, `SUIMAN`, `SUIB`, `MEMEFI`), with all 32 prior round tokens (`ALPHA`, `SSUI`, `FLX`, `SUIUSDE`, `USDZ`, `TURBOS`, `XYZ`, `USDSUI`, `HAEDAL`, `MAGMA`, `IKA`, `MIU`, `FDUSD`, `LOFI`, `FUD`, `BLUB`, `WBTC`, `JACKSON`, `NS`, `AUSD`, `HIPPO`, `vSUI`, `NAVX`, `haSUI`, `afSUI`, `suiUSDT`, `WAL`, `BUCK`, `SCA`, `CETUS`, `DEEP`, `USDB`) excluded. Dynamic borrow tiers exceeded $100k USD. No unprofitable on-chain transaction was broadcast to the network.

## Source-Grounded Observations

1. **SUI_R19_MEME_ANTI_HONEYPOT_GATE**: Phase 2 anti-honeypot pre-math bytecode checks on Sui Mainnet (Chain ID 4btiuiMPvEENsttpZC7CZ53DruC3MAgfznDbASZ7DR6S) successfully validated all 5 fresh candidate meme tokens (AAA, DAM, SUIMAN, SUIB, MEMEFI) against transfer locks, frozen caps, and hidden transfer fees (0.0% tax), permitting mathematical optimization and pool depth ingestion.
2. **SUI_R19_FRESH_MEME_RESTING_TRILEMMA**: Resting AMM pools across Sui Mainnet on fresh rotated meme assets (AAA, DAM, SUIMAN, SUIB, MEMEFI) exhibit compressed spread alpha (<= 4.2 bps), strictly dominated by cumulative DEX swap fees (15 to 65 bps across Cetus, Turbos, FlowX, Bluefin, DeepBook) and quadratic slippage on >$50k swaps, yielding net deficits (-$14.80 to -$945.00 USD).
3. **SUI_R19_CONVEX_SPLIT_INVARIANCE**: Convex Route Split Formula deployed across Sui PTBs reliably allocates 96.00% of borrow funding across 2 legs (52.00% and 44.00%), satisfying both the >95% funding utilization and >=18% per-swap floor (>$46k per swap) with mathematical invariance.
4. **SUI_R19_PREFLIGHT_SHIELD_PRESERVES_OPERATOR_BALANCE**: Strict enforcement of the on-chain MoveAbort(E_MIN_PROFIT_NOT_MET) revert guard and >$10.00 net profit hurdle intercepts unprofitable trades off-chain, preventing gas burn and preserving 100% of operator wallet capital (0.017007788 SUI, 1.050238 USDC).

## Provisional Reusable Learning

Provisional: Achieving >$10.00 pure profit on Sui requires streaming unconfirmed Mysticeti DAG transaction events to detect whale swaps before liquidity rebalancing, rather than passive resting AMM polling. This hypothesis has not demonstrated improved realized returns in live trading. It remains provisional in graph memory and is not an approved procedure or rule.

## Interventions and Verification

The local scanner and memory runner were executed for Round 19 following `/prompt/meme-prompt.md` to inspect the newly rotated fresh meme token universe (`AAA`, `DAM`, `SUIMAN`, `SUIB`, `MEMEFI`), multi-hop triangular routes, anti-honeypot bytecodes, and dynamic funding tiers (> $100k USD). Memory recall retrieved historical failure lessons and hydrated records from `.nim-memory` and `.nim/lessons.jsonl`. Strict harness verification passed across all checks, including DeepBook facility binding, state pinning at checkpoint #337983170, asset rotation, split ratio compliance, and capital preservation.

## Changed-State Handoff

Added a new Sui research session under `research/sui/2026-10-25-sui-round19-meme-arbitrage-anti-honeypot-split/` with complete evidence JSON artifacts (`identity-and-funding.json`, `anti-honeypot-audit.json`, `pool-reserves-and-depth.json`, `independent-split-quotes.json`, `independent-route-quotes.json`, `scan-summary.json`, `summary.json`, `delivery-verification.json`, `memory-recall.json`). Pinned checkpoint evidence was preserved. No on-chain state or production execution rules were altered.

Handoff target for next cycle:
```yaml
name: Sui
action: follow '/prompt/meme-prompt.md'
next_rotation_candidates:
  - SUI_COMMUNITY_MEMES
  - WALRUS_ECOSYSTEM_ASSETS
  - SCALLOP_COLLATERAL_COINS
```

## Locked Sentence

Keep source-grounded observations active, retain strategy hypotheses as provisional, and distinguish tick coverage, conditional quotes, execution admission and realized trade profit.
