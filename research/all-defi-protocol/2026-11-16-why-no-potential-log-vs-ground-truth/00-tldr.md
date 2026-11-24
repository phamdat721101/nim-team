# TL;DR — Why the flashloan engine found no potential (log vs on-chain ground truth)

**Window:** 2026-11-15 00:00 UTC → 2026-11-16 12:47 UTC (~37 h)
**Method:** sentinel log census, plus every Morpho liquidation on Base, Arbitrum and Robinhood in the window (`marketTransactions`). Each event was diffed against `scripts/logs/borrower-registry.json`, the log, `pmset` sleep windows and the market's `listed` flag.

## The numbers

| Window | Liquidations | Repaid USD | Engine state |
|---|---:|---:|---|
| Nov 15 01–03 Z cascade | 540 | $11.98M | **Host asleep** (known, see [14-host-sleep](../2026-11-13-sentinel-upgrade-log-analysis/14-host-sleep-missed-23m-cascade.md)) |
| Nov 15 03 Z → now, **unlisted** markets | 5 | $10,698 | **Not in the registry by design** (`marketListed: true` filter) |
| Nov 15 03 Z → now, listed markets | 5 | $396 | 1 in the registry (WETH $350, fired during sleep); the rest were dust or not indexed |

## Why there were no points (ranked)

1. **The market was empty.** After the cascade, the three chains liquidated only $11.1k in 34 h. The engine could not have caught anything the market did not produce.
2. **96% of what remained sat in markets the engine excludes.** The biggest miss was AERO/USDC (unlisted, LLTV 62.5%, ~12.7% LIF): $10,479 repaid at 01:43 Z Nov 16, 35 min after the host woke. The gross bonus was about $1.3k, and that user was never in the registry.
3. **Host sleep, again.** The $12M cascade and the one in-registry listed position (WETH/USDC $350, 00:43 Z) both fell inside the Nov 15 19:08 → Nov 16 01:08 Z sleep.
4. **Latent false-negative bugs in the HF estimator.** These didn't decide this window, but they would in the next one; see [01-findings](./01-findings.md) §B.
5. The log is misleading: `Expanded to 0 total borrowers` is a field-name bug, not an empty registry. Sui writes nothing to file since 01:09 Z because its heartbeat goes to stdout only.
