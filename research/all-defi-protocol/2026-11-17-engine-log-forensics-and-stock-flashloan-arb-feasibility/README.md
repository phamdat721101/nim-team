# Engine log forensics + tokenized-stock flashloan arb feasibility

**Date:** 2026-11-17 · **Topic:** `all-defi-protocol` · **Status:** Complete (read-only; no code changed, no tx sent)

## Headline takeaways

- The engine sees "actionable" liquidations about 460 times a day, and all of them revert. The cause is 7 zombie positions: KTA, TOSHI, wbCOIN, WXRWA1, COPS (Base) and thBILL (Arbitrum).
- The executor call hardcodes `sellVenue 0 / fee 100` (`fast-multicall-evm-sentinel.ts:476-486`). The contract only swaps single-hop, so most targets route into empty or nonexistent pools.
- Even with correct routing the trades lose money. The KTA and TOSHI oracles sit 37–46% above DEX, so a $1,298.53 KTA repay returns only $937.45.
- In the Robinhood SPY v4 cluster, 21 net-positive windows appeared in 8.8 h. The best was +3.42 bps and the median life was 1 block. The sniper's 16–27 s tick and its unimplemented execution branch cannot capture them.
- The realistic stock + flashloan profit is gap-day liquidation of Robinhood Morpho stock loans: $1.79M of debt, with the nearest large loan (NVDA $380k) 17% from liquidation.

## Files

| File | Content |
|---|---|
| [`00-tldr.md`](00-tldr.md) | 2-minute summary + verdict |
| [`01-liquidation-lane-log-forensics.md`](01-liquidation-lane-log-forensics.md) | Log census, per-target revert root cause, DEX-quoted P&L, code bugs, fixes |
| [`02-stock-flashloan-arb-feasibility.md`](02-stock-flashloan-arb-feasibility.md) | Sniper log, SPY cluster replay, ranked stock-arb paths, what makes gap-day liquidation pay |
| [`03-us-open-delta.md`](03-us-open-delta.md) | Re-run across the US open: 65 real SPY windows (peak +8.04 bps, up to 18.5 s), but depth caps capture at about $0.31 per window and about $2 for the 105 min; engines log and never trade |

## 4-state matrix

- **Context:** 4 daemons running since 12:18 UTC. Logs: `scripts/logs/fast-multi-sentinel.log`, `us-equity-open-sniper.log`.
- **Signals:** on-chain quotes (Base publicnode; Robinhood official RPC), 2,831 replayed v4 swaps, live Morpho positions.
- **Impact:** zero-profit is mostly true market state. The engine wastes cycles on zombies and is too slow for stock micro-arb.
- **Build-with-products:** add a profit gate plus multi-hop `_swap` to the executor, add a stock-liquidation exit-depth sizer, and route via the n-payment/HyperMove agent surface only after a positive-EV fill is proven.

Corrects: the [running-jobs session](../2026-11-17-running-jobs-instant-profit-simulation/README.md) per-day projections.

## Locked sentence

*"The flashloan engine isn't missing profit. It keeps retrying seven liquidations whose oracles overprice collateral by up to 46%, and stock-token arbitrage on Robinhood exists only as one-block, roughly one-dollar slivers. The real stock + flashloan edge is gap-day liquidation of $1.79M in Robinhood stock loans that today sit 12–17% from the trigger."*
