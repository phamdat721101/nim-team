# TL;DR — Flashloan engine × Robinhood tokenized stocks: ground truth and upgrade

**Session:** [README](./README.md) · **Measured at:** Robinhood Chain blocks 112,634,659 – 112,675,866 (2026-11-12, ~22:00–23:00 +07) · **Mode:** read-only. No signer was loaded and no transaction was sent.

## What the running engine actually does on Robinhood

There are two "engines", and only one of them computes anything real.

| Process | What it does on Robinhood | Verdict |
|---|---|---|
| `scripts/unified-tri-chain-sentinel.ts --daemon` (PID 14130, running since 20:36) | D6 "Lever 2/3 + v4 equity + CEX-DEX" lane | **Synthetic.** Prices are hardcoded (`HIMS: 18.92`). The "dislocation" is `extPrice * 1.0045 // simulated dislocation`. It reads the "reserve" as `balanceOf(PoolManager)` (the v4 singleton's total balance, not a pool reserve) and uses a fixed 200 bps "opening gap". The market-open timer is a local 21:30 clock with no DST/weekend/holiday logic. It only logs and never sends. This confirms D6 in [today's pipeline audit](../../all-defi-protocol/2026-11-12-zero-capital-flashloan-strategy-map/06-sentinel-pipeline-audit.md). |
| `~/.flashloan-agent/flashloan-skill` `cycle-watch` (v8) | Exact per-block quotes for V3/V4/Solidly, cycle search, fold-seed sizing, token-behavior probe | **Real**, but not running. The installed CLI also **cannot start**: `@mysten/sui` is missing from its `node_modules`. |

The daemon's "tokenized stock" set is also wrong. Of HIMS, SEASON, UNFOLD, HEXROBO and Neura, **only HIMS is a stock token**. The other four are memecoins or Virtuals agent tokens that the code prices as "Pre-IPO baskets".

## Ground truth, measured on-chain

- **Issuance:** one factory `0x4783…c046` deploys beacon proxies on beacon `0xe10b…1b00` (impl `0xb354…5aE2`). It has created **212 stock tokens, 202 of them live**, including SPY, QQQ, NVDA, TSLA, AAPL, MSFT, GOOGL, META, AMZN, COIN, MSTR and PLTR.
- **Token controls:** `pause`, `isBlocked`, role-gated `mint`/`burn`, `uiMultiplier` and `updateMultiplier(uint256,uint256)`. **No permissionless mint/redeem exists, so there is no atomic NAV arbitrage.**
- **Corporate actions use the multiplier.** 56 tokens have `uiMultiplier > 1`, for example CRWD ×4, SOXX ×3 and WEEK ×2 (splits), PFE ×1.0101 and SCHD ×1.0055 (dividends). The fair price of one raw token is `P_stock × uiMultiplier`.
- **Liquidity:** 95 stock-universe pools hold at least $20k across Uniswap v3/v4, Ramses, Aero, Metric, Up and Giga. **SPY is a hub asset**, with QQQ/SPY, NVDA/SPY, GOOGL/SPY, AAPL/SPY, PLTR/SPY and TSLA/SPY pools on v4.
- **Flash supply:** 47.83M USDG sits in Morpho (prior sessions said $55–59M), and 22.0M USDG sits in the v4 PoolManager.

## Measured opportunity (the engine's exact quotes, not provider hints)

| Universe | Pools | Cycles | Best edge | Verdict |
|---|---|---|---|---|
| HIMS only (11 venues) | 11 | 29 | **−61.4 bps** | Dead. The main HIMS/USDG v4 pool charges **0.90%**. Over 108 swaps in 1 h, the max v4↔v3 gap was 85 bps against a 120 bps fee band. |
| Top-11 stocks + hubs | 89 | 1,574 | **−0.77 bps** (−2.9 bps a few blocks later) | Near break-even. All the best routes sit in the **SPY/USDG venue cluster** (1 bps v4, Ramses, Giga, Aero, $1M dynamic-fee hooked v4). |
| SPY/USDG v4 cluster, 1 h of swaps | 4 | — | **41 positive windows, max +2.76 bps excess** | Real but small. Every window was between the 1 bps pool and the hooked dynamic-fee pool, triggered by $160–$940 swaps, and closed within 1–2 blocks. Gas is about $0.013. |

**Bottom line:** polling top-of-block will not hunt instant profit on Robinhood stocks. The current lane cannot see the opportunity at all, because it has no quotes and the wrong tokens. The real edge is **event-triggered backruns on low-fee stock-hub pools** (SPY/USDG, QQQ/SPY, NVDA/SPY), priced with exact quotes. It runs from cents to low single dollars per window, which is below the engine's $10 `minProfitUsd` default. Bigger edges (splits, dividends, market-open repricing against `P × uiMultiplier`) need inventory, not flash loans, because AMMs never reprice on their own and no permissionless redeem exists.

## Upgrade, in order

1. Remove the synthetic D6 lane, or relabel it `SYNTHETIC` so it can't be mistaken for signal.
2. Build the stock universe from the factory events (212 tokens, refreshed incrementally) instead of a hand list.
3. Resolve v4 pool keys locally (brute-force the standard keys, then `Initialize` by indexed id), because the MCP resolver returned `ARCHIVE_UNAVAILABLE`.
4. Trigger on `Swap` logs of the hub-cluster pools and run `cycle-watch`'s exact evaluator on the touched cluster only.
5. Read the stock-token controls in `token-behavior` (`paused`, `isBlocked(executor)`, `isBlocked(pool)`). The probe currently returns `UNKNOWN` for every stock token.
6. Use a per-lane profit floor with owner approval (for example $0.05 net after measured gas), and keep a shadow ledger before any live send.

Details: [01 engine process](./01-engine-running-process.md) · [02 stock ground truth](./02-tokenized-stock-ground-truth.md) · [03 measured opportunity](./03-measured-opportunity.md) · [04 upgrade design](./04-upgrade-design.md)
