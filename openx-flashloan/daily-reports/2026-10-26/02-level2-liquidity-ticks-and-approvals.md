# Level-2 performance: liquidity pattern, tick map, entry range, approval events

**What is new today:** this is the first report with a real, block-pinned tick map: the flashloan MCP's `flashloan_ingest_l2_tickmap_and_reserves`, which is read-only with `execution:false`. Reports up to Oct 25 had spot ticks only ([Oct 25 §tick map](../2026-10-25/02-level2-liquidity-ticks-and-approvals.md#tick-map-and-entry-range)). Pools: Uniswap v3 WETH/USDC 5 bp + 30 bp on Base (block 53,106,084) and Arbitrum (block 518,381,491), lender Aave v3 (5 bps flash fee). Analysis: [`.nim/flashloan-daily-20261026-l2.py`](../../../.nim/flashloan-daily-20261026-l2.py), a float model of exact V3 tick traversal (initialized ticks, liquidityNet crossings, input-side fee) that stops at the bitmap coverage edge. Raw: [Base snapshot](./evidence/l2-snapshot-base-weth-usdc.json) · [Arbitrum snapshot](./evidence/l2-snapshot-arbitrum-weth-usdc.json) · [results](./evidence/l2-tick-analysis.json). This is a model of the snapshot, not a native quote or an `eth_call`. The snapshot proof expired 10 minutes after issue, so no solver plan is claimed.

## 1. Pool state and liquidity pattern

| Chain | Pool | Fee | Tick | USDC/WETH | Active L | Init. ticks | $100k buy: avg cost / end move | $1M buy: avg cost / end move |
|---|---|---:|---:|---:|---:|---:|---|---|
| Base | `0xd0b5…f224` | 5 bp | −198836 | 2318.07 | 8.40e17 | 761 | 29.0 / 47.7 bps | 242 / 483 bps |
| Base | `0x6c56…1372` | 30 bp | −198841 | 2316.76 | 2.89e19 | 477 | 30.8 / 1.4 bps | 36.8 / 13.3 bps |
| Arbitrum | `0xc696…e8d0` | 5 bp | −198838 | 2317.63 | 3.70e18 | 767 | 10.6 / 11.2 bps | 59.8 / 108 bps |
| Arbitrum | `0xc473…b57c` | 30 bp | −198841 | 2316.74 | 6.41e17 | 357 | 62.3 / 64.4 bps | 381 / 815 bps |

**Liquidity pattern detected:** depth is *inverted* between chains. On Base, the 30 bp pool holds about 34× the active liquidity of the 5 bp pool: cheap fee, thin book; expensive fee, deep book. On Arbitrum, the 5 bp pool is the deep one. As a result:
- On Base, flow above about $50k moves the **5 bp** pool hardest, so that pool dislocates.
- On Arbitrum, the **30 bp** pool dislocates first.

That decides which pool to watch for triggers on each chain.

## 2. Tick map → entry range (the "no trigger, no trade" band)

| | Base | Arbitrum |
|---|---|---|
| Spot gap now (normalized, same quote, decimals) | 5.68 bps (5 ticks) | 3.86 bps (3 ticks) |
| Break-even gap, Aave flash (5 + 30 + 5 bps) | 40 bps ≈ **40 ticks** | 40 bps ≈ **40 ticks** |
| Break-even gap, zero-fee flash (Balancer/Morpho) | 35 bps ≈ 35 ticks | 35 bps ≈ 35 ticks |
| Best cycle at current state (any size $10–$10M) | −$0.03 at the smallest size, so **S\* = 0** | −$0.04, so **S\* = 0** |

**Entry rule:** enter only when |tick₅ − tick₃₀| exceeds about 40 ticks (Aave) or about 35 ticks (zero-fee lender), with the edge confirmed at the current block. The trigger sell sizes that open that band, from [the trigger scan](./evidence/l2-tick-analysis.json):

| Chain | Trigger (sell WETH into) | S_min (Aave) | Gap after | Optimal back-run | Net before gas |
|---|---|---|---|---|---|
| Base | 5 bp pool | **$100k** | 41.4 bps | $2.4k | +$0.17 (Aave) / +$4.03 at $13.3k (zero-fee) |
| Base | 5 bp pool | $250k | 126 bps | $133k | +$581 |
| Base | 30 bp pool | $2.5M | 41.5 bps | $2.4k | +$0.19 |
| Arbitrum | 30 bp pool | **$100k** (zero-fee: $50k) | 68.9 bps | $42k | +$52 |
| Arbitrum | 5 bp pool | $500k | 52.4 bps | $17.8k | +$9.72 |

Gas is an assumed $0.05, not measured. Triggers above about $2.5M on Base's 5 bp pool leave tick coverage, so they are reported `COVERAGE_BLOCKED`, not extrapolated.

**Readings:**
1. The optimal back-run is usually **smaller** than the trigger and far below the $100k mandate. At the threshold it is $2k–$42k.
2. Lender choice matters at the margin. On Base, Aave's 5 bps leaves $0.17 where a zero-fee lender leaves $4.03.
3. Once a trigger exceeds the break-even band, profit grows convexly with its size. The edge is entirely in **detecting the trigger**, not in sizing the borrow.

## 3. Approval events → next-state estimate (bounded live test)

[`.nim/flashloan-daily-20261026-approvals.py`](../../../.nim/flashloan-daily-20261026-approvals.py) reads Arbitrum over the last 14,400 blocks (about 1 hour) with a 1,200-block horizon, attributing by `tx.from`. Raw: [approval-experiment-arbitrum.json](./evidence/approval-experiment-arbitrum.json).

| Measure | Value |
|---|---|
| Swaps on the two WETH/USDC pools | 660 |
| Swaps ≥ $50k (trigger class) | **0** |
| WETH/USDC Approval events | 3,225 |
| Large (≥ $50k) or unlimited approvals | 1,431 (1,085 scorable) |
| Precision: large approval → ≥ $50k swap from the same owner within 1,200 blocks | 0 / 1,085 |
| Recall | undefined (0 positives) |

**Conclusion:** in this window the approval signal is noise at the trigger scale. About 1.4k large or unlimited approvals per hour appear (mostly Permit2 and router max-approvals), while trigger-sized swaps did not occur at all. Approvals cannot estimate the next pool state until there are enough positives. The base rate of trigger swaps comes first, and a bounded 1-hour sample shows it is low. The `tx.from` attribution misses Permit2 signatures, smart wallets and solver fills. A wider window is optional and was not run, to keep live reads short. Keep the Oct 17 use only: flag *which pool to watch*, never sizing.

## 4. Performance of Level-2 itself

| Capability | Status |
|---|---|
| Block-pinned tick map with initialized ticks | **Working** (MCP, 2 chains, 4 pools, ~360–770 ticks each, signed snapshot, 10-min TTL) |
| Normalized cross-pool price comparison | Working here; earlier rounds compared ticks across different quotes (ARB R18) |
| Entry range / S_min from depth | **First computed today** (table §2) |
| Trigger detection | Not live; this needs a Swap-event follower (`entry_scan.py backtest` or `l2-follow`) |
| Approval → next-state forecast | Not predictive in the 1h sample; unvalidated |
| Robinhood / Sui Level-2 | MCP `research:false` / verification required, so not available through this path |

## Locked sentence

Real tick maps put break-even at a ~40-tick cross-pool gap that only a $50k–$100k+ trigger swap creates, and none occurred in the sampled hour. The engine's job is to watch for that trigger, not to force size.
