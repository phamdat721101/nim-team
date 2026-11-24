# 03 — Ranked plan and corrections

## Ranked lanes for a $1 wallet

| Rank | Lane | Why | First build step (read-only) |
|---|---|---|---|
| 1 | **Robinhood stock-collateral liquidations** (Morpho, LLTV 0.625, 12.7% LIF) | First-come ordering, ≈$0.01–0.30 gas, a verified $20.7k realized hit, $1.6M open stock borrow | Index all Morpho RH borrowers in the stock markets; recompute HF on every `RH* / USD` feed update; shadow-log "would liquidate" and compare with the actual winner |
| 2 | Robinhood SPY-cluster backruns | First-come, proves the execution pipeline end to end | Shadow listener from [hit-trade 02](../2026-11-13-flashloan-hit-trade-integration-and-1usd-ladder/02-hit-trade-integration-upgrade.md) |
| 3 | Arbitrum Fluid WBTC crumbs | ≈$0.17 net per win, 11/h, $0.06 gas | Shadow only; check whether 3 bots leave room |
| 4 | Base Morpho leftovers | ≈$0.03–0.10 net | Not worth building first |
| — | Base cascades, Arbitrum SVR, Suilend | Won by bids of $12–90 per tx or SVR auctions | Revisit once profits fund a bid budget, or join SVR as a searcher (needs registration) |
| ✗ | NAV/PSM/LST, Compound buyCollateral, UniswapX, spot DEX cycles, Sui NAVI/Scallop/Alpha | Measured dead or ≈$0 | — |

Robinhood rank-1 specifics:
- **Exit liquidity:** NVDA routes measured in the receipt (two NVDA→WETH→USDG paths, Uniswap v4, direct) absorbed $270k with about 4% slippage. Size the liquidation to the depth.
- **Risks:** a stock token can be paused or block an address (`paused`, `isBlocked`). The `uiMultiplier` must be applied when valuing collateral against a reference price. The feed can update during the 24/5 session while DEX depth is thin overnight.
- **Executor:** Morpho `liquidate` with the `onMorphoLiquidate` callback (no flash loan needed). Your deployed RH executors are swap-route executors, so a small liquidator contract is new code. It needs review and owner approval before deployment.

## Corrections to workspace documents

| Document claim | Measured |
|---|---|
| [hit-trade 04](../2026-11-13-flashloan-hit-trade-integration-and-1usd-ladder/04-cross-network-execution-beyond-robinhood-base-arbitrum-sui.md): mega-tx "+$78,065 net" | Net to the liquidator contract **47.37 WETH ≈ $94.5k**, gas $62 at 15 gwei (a fee-auction win) |
| Same doc: Arbitrum `0x3cba7e…` "+$1,984.59 net at $0.18 gas" | Debt and gas confirmed; gross bonus **$1,839**. The liquidator kept ≈0.0008 ETH, and ≈0.894 ETH went out (SVR bid); the oracle update was in the same tx |
| Same doc: Sui "+$4,686 NAVI whale bounty pool" | NAVI liquidations are dust (median $0.01, max $2). An earlier live check found 3 of 4 hardcoded targets have no position |
| Same doc: "Simulation shield (0 revert cost)" | A lost race still pays gas; Suilend bots fail 48–86% and Scallop's top bot fails 94% |
| Same doc: "Robinhood should be deprecated" | Robinhood's **stock-collateral liquidation** lane is the best $1 fit found; only the stock-token *backrun* lane is small |
| Workspace Sui code using `fullnode.mainnet.sui.io` JSON-RPC | **Deprecated**: every method returns `-32601`. Use `graphql.mainnet.sui.io`. Suilend package/market IDs in the hint code differ from the real ones |
