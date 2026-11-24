# Session — Flashloan engine × Robinhood tokenized stocks: ground truth and upgrade

**Date:** 2026-11-12 (Thursday) · **Topic:** [Robinhood Chain](../README.md) · **Mode:** read-only. No signer, no transactions, daemon PID 14130 left untouched.

**Question:** How does the flashloan engine run today when it hunts instant profit, and how can it work better with Robinhood tokenized stocks?

## Headline takeaways

1. The running daemon's Robinhood lane is synthetic: constant prices, `×1.0045` "dislocation", the singleton balance read as a pool reserve, and 4 of its 5 "stocks" are memecoins. The real engine (`cycle-watch` v8) is sound, but it isn't running, and its installed CLI fails on a missing `@mysten/sui`.
2. Robinhood stock tokens come from one factory and beacon: **212 created, 202 live**, with pause, blocklist, role-gated mint/burn, and a `uiMultiplier` that carries splits (CRWD ×4) and dividends (PFE ×1.0101). There is no permissionless redeem, so no flash NAV arbitrage.
3. With exact quotes, HIMS is fee-locked (−61 bps; its 0.90% pool). The SPY-hub cluster sits at about −1 to −3 bps, and 1 hour of swaps produced **41 positive windows, max +2.76 bps**, all between the 1 bps v4 pool and a dynamic-fee hooked pool.
4. The better version is event-triggered backruns on stock-hub clusters with a chain-derived universe, local v4 key resolution, stock-aware token checks and a lane-specific floor. It is worth cents to about $1 per window and needs a shadow ledger first.

## Files

| # | File | What it covers |
|---|---|---|
| 0 | [00-tldr.md](./00-tldr.md) | 2-minute summary |
| 1 | [01-engine-running-process.md](./01-engine-running-process.md) | Daemon D6 call chain and defects; real `cycle-watch` pipeline; operational blockers |
| 2 | [02-tokenized-stock-ground-truth.md](./02-tokenized-stock-ground-truth.md) | Factory, beacon, implementation controls, `uiMultiplier`, liquidity map, corrections |
| 3 | [03-measured-opportunity.md](./03-measured-opportunity.md) | Three exact-quote runs and two 1-hour swap samples |
| 4 | [04-upgrade-design.md](./04-upgrade-design.md) | Seven-step upgrade, owner decisions, build-with-products |
| — | [evidence/](./evidence/) | Token registry, keyed inventories, cycle-watch JSONL, swap samples, scripts |

## 4-state coverage

- **Context:** [01](./01-engine-running-process.md), plus prior [2026-11-11 quad-chain](../2026-11-11-quad-chain-robinhood-expansion/README.md) and [today's pipeline audit](../../all-defi-protocol/2026-11-12-zero-capital-flashloan-strategy-map/06-sentinel-pipeline-audit.md).
- **Signals:** [02](./02-tokenized-stock-ground-truth.md) and [03](./03-measured-opportunity.md), all on-chain at blocks 112.63M–112.68M.
- **Impact:** [03 § Interpretation](./03-measured-opportunity.md#interpretation).
- **Build-with-products:** [04 § Build-with-products](./04-upgrade-design.md#build-with-products).

## Limits

- Swap samples cover 1 hour each (about 22:00–23:00 +07, US pre-market). Market open, overnight and weekend were not sampled.
- The DexScreener inventory is not exhaustive (MCP warning). Pools below $20k were excluded from Run 2.
- The backrun profit per window is an upper-bound estimate. Only negative cycles were exact-sized.
- HIMS event history: 9 of the 1M-block log ranges failed with "invalid parameters" (likely too many results), so no `updateMultiplier` event was read. Multipliers come from current state.

## Locked sentence

*"On Robinhood Chain the 202 tokenized stocks trade behind fee walls that defeat top-of-block flash arbitrage. The only measured instant profit is a few basis points that open right after retail swaps in the SPY-hub pools, so the engine wins only by triggering on events with exact quotes and multiplier-correct prices."*
