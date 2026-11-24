# Prompt Upgrade — 2026-10-25 (none → v1.00 bootstrap → v1.01)

## Why a bootstrap

The daily-research request pointed at "the prompt in the morpho folder," but **no `research/morpho/` topic existed**. Morpho had been covered piecemeal under `pendle`, `xrpl`, `openx`, `base`, `arbitrum`, and `robinhood`. This session created the topic ([`../README.md`](../README.md)) and a v1.00 prompt modeled on the Aave v1.01 / Arbitrum v1.03 structure (context → invariant rules → preflight → surfaces → report format → F2). v1.00 carried Rules #02 (listed/TVL scope) and #03 (Blue/Midnight/Vaults scope), which apply to any Morpho briefing. Live probes then produced Rules #01 and #04 → **v1.01**.

## New rules in v1.01

### Rule #01 (Per-Chain Singleton Address Gate): NEW, highest severity
**Trigger case (verified this session):** `api.morpho.org` `morphoBlues` lists 14 deployments, and `0xBBBB…EFFCb` is correct only on Ethereum and Base. `eth_getCode(0xBBBB…)` = 0 bytes on Arbitrum and OP. n-payment v0.31 `MorphoBlueAdapter` hardcodes `0xBBBB…` while accepting `arbitrum-one` / `optimism-mainnet`. Its `getLogs` path therefore returns `[]` without error, a silent "no liquidations" false negative. rollover-skill already handles per-chain addresses correctly.

### Rule #04 (Headline-Size vs On-Chain-Size + Incident Classification): NEW
**Trigger case:** The Oct 22 "Robinhood stock tokens as Morpho collateral" headline (with "$484M loans on Robinhood Chain") versus live API: the largest listed NVDA/USDG market has ~$50K borrowed, and the chain's loans are USDe/USDG and syrupUSDG/USDG carry. Incident classification (core / curator / collateral) uses the 2026 Resolv and AlphaUSDC Delta V2 baselines.

### Rule #02 refinement: unlisted markets
Base's top-5 by borrow included ≥3 `listed:false` HERMES/USDC markets (98% LLTV, 100% util, ~298,000% APY, ≥$537M). Filtering `listed:true` is now mandatory.

### Rule #03 refinement: flashloan cap
Morpho `flashLoan` can lend the singleton's entire token balance. The cap is `balanceOf(singleton)` per chain. Arbitrum baseline: 181.50 WETH / 746,661 USDC / 231,769 USDT0 / 72.18 WBTC.

## API schema note (for the next session)
`Market.uniqueKey` → **`marketId`**. Useful fields: `listed`, `warnings`, `badDebt`, `realizedBadDebt`, `preLiquidations`, `supplyingVaultV2s`, `state.fee`, `state.liquidityAssetsUsd`. Heavy queries (e.g. `warnings` over many markets) can time out with an empty body. Retry with fewer fields before treating it as an outage.

## Live probe recipe
```bash
G(){ curl -s -m 60 -H 'Content-Type: application/json' https://api.morpho.org/graphql -d "$1"; }
G '{"query":"{ morphoBlues { items { address chain { id network } } } }"}'
G '{"query":"{ markets(first:5, orderBy: BorrowAssetsUsd, orderDirection: Desc, where:{chainId_in:[8453], listed:true}) { items { marketId lltv loanAsset{symbol} collateralAsset{symbol} state{ borrowAssetsUsd liquidityAssetsUsd utilization borrowApy fee } } } }"}'
# Flashloan caps: run balanceOf(singleton) per token from a script FILE with args.
# Inline python one-liners inside zsh loops failed 3x this session (zsh does not word-split; py3.9 f-string quoting).
```

## New canonical surfaces
- `api.morpho.org/graphql` as a **daily live probe** (chains, singletons, listed top markets, fee)
- RPC `balanceOf(singleton)` on Arbitrum + Base (flashloan caps)
- `morpho.org/blog` monthly *Morpho Effect* (primary deposit/integration figures)
- `forum.morpho.org` (fee switch / governance)

## New metrics (baselines 2026-10-25)
Deposits >$17B (self-reported) · DefiLlama morpho-v1 TVL ~$11.04B · Base cbBTC/USDC $1,609.8M borrow · Arc cirBTC/USDC $178.4M · Robinhood NVDA/USDG ~$50K · Midnight >$100M (Morpho-said) · 14 chains · fee 0 on all sampled markets.

## Adoption plan
- The next Morpho daily runs v1.01.
- Rule #01's n-payment bug stays an open item until a fix lands (product-repo commit needs owner approval).
- If any official Morpho MCP/agent surface appears, raise a 🟡 Important item. It changes the HyperMove composition (#1 in [`01-build-with-all-products.md`](./01-build-with-all-products.md)).
