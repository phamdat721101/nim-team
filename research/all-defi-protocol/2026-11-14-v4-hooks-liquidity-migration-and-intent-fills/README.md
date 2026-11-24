# Session — Float liquidity, v2/v3 → v4 hooks migration, and intent fills

**Date:** 2026-11-14 · **Topic:** [All DeFi protocol](../README.md) · **Mode:** read-only (RPC reads, public APIs, bytecode fingerprinting). No signer, no transactions, no engine code changed.

**Question:**
1. Where is DEX liquidity moving as v2/v3 pools give way to v4 hooks, and do arbitrage gaps open while it moves?
2. Which new v4 LP patterns (tick shifting, off-chain intents) can be used to fill orders for instant profit?

## Headline takeaways
1. **Migration is real but uneven.**
   - Ethereum v4 is close to v3.
   - Base v4 doubled in 90 days, and the Aerodrome → Aero switch moved the flow: Aero Slipstream did $709M per 24h, while about $78M of stale legacy float earns little.
   - Arbitrum is shrinking.
2. **No tradeable gap while liquidity moves.** The new pools' dynamic fees rose up to 0.405% in the 02:28 crash. The best net gap was +1.8 bps.
3. **New LP designs close the taker window.** Over a full hour, hooked pools carry 58% of Base v4 swaps and 49% on Robinhood (the first ~6-minute sample said 21%). Liquidity is toggled on and off (Aero's manager, every 2–60 s) or added only during a swap (hook walls). One-sided adds are 54–63% of all adds ([04](./04-realtime-liquidity-and-lp-management.md)).
4. **Intent fills are closed to public fillers.** 100 of 100 UniswapX fills on Base and Arbitrum went to the RFQ-exclusive quoter inside the window.

## Files
| # | File | What it covers |
|---|---|---|
| 0 | [00-tldr.md](./00-tldr.md) | Summary |
| 1 | [01-where-liquidity-is-moving.md](./01-where-liquidity-is-moving.md) | TVL by version, Aero vs legacy Aerodrome volume, Base v4 hour census, hook fingerprints (REA → selector fallback) |
| 2 | [02-price-gaps-when-liquidity-moves.md](./02-price-gaps-when-liquidity-moves.md) | Steady-state gaps, block replay of the 02:28 crash, dynamic `fee()` per block, net gaps |
| 3 | [03-new-lp-patterns-and-intent-fills.md](./03-new-lp-patterns-and-intent-fills.md) | Tick-shift and launch patterns, signed-quote hook, UniswapX RFQ fill data, ranked profit routes, engine actions |
| 4 | [04-realtime-liquidity-and-lp-management.md](./04-realtime-liquidity-and-lp-management.md) | Real-time 1 h on Base, Arbitrum, Robinhood: liquidity flow by venue, the Aero-team manager toggling ~$4M of narrow bands every 2–60 s, JIT hook walls, Doppler/launchpad hooks, one-sided adds 54–63%; corrections (Base 0.2 s blocks, hooked share 58%, fake-symbol pricing) |
| — | [evidence/](./evidence/) | Raw logs, pool maps, price samples, hook bytecode, UniswapX orders, scripts |

## 4-state coverage
- **Context:**
  - [Sentinel 07](../2026-11-13-sentinel-upgrade-log-analysis/07-base-cascade-missed-svr-oracle.md) (the crash window reused here).
  - [Nami session](../2026-11-13-nami-integration-instant-profit-check/README.md) (Algebra hooks venue, same "0 of 120" result).
  - REA fallback recorded on Nov 13.
- **Signals:** [01](./01-where-liquidity-is-moving.md), [03 §2](./03-new-lp-patterns-and-intent-fills.md).
- **Impact:** [02](./02-price-gaps-when-liquidity-moves.md) §3, [03](./03-new-lp-patterns-and-intent-fills.md) §3.
- **Build-with-products:**
  - The hook classifier and per-block fee reads go into the flash-loan scanners.
  - Stranded legacy-Aerodrome LPs feed the [DECA LP Yield Router](../2026-11-13-deca-flashloan-engine-to-revenue-business/02-products-revenue-and-deca-test-plan.md) product.
  - The UniswapX fill log is the evidence step before any RFQ-quoter decision.

## Limits
- The first Base v4 log sample was 1,800 blocks. Base now makes a block every 0.2 s, so that is about 6 minutes, not the hour first stated. Correction 14:10 UTC; the real-time 1-hour pass is in [04](./04-realtime-liquidity-and-lp-management.md).
- Crash replay sampled every 30 blocks on two pairs.
- Arbitrum and Robinhood were added in [04](./04-realtime-liquidity-and-lp-management.md) (one hour each).
- Aero migration details come from news; the docs couldn't be fully read.
- The signed-quote hook's project is unidentified. The Doppler label is a selector-based guess.
- Bunni's closure has one source.
- UniswapX quoter margins weren't computed.

## Locked sentence
*"Liquidity is leaving v2/v3 and legacy Aerodrome for v4 and Aero, but the new pools charge dynamic fees that rose 8× during the Nov 14 crash and left at most a 2 bps net gap. The intent orders that could be filled for profit all go to RFQ-exclusive quoters, so the edge in this migration is market-making and LP services, not instant arbitrage."*
