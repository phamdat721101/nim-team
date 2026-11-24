# 02 — Do price gaps open when liquidity moves? (Base, measured)

**Measured:** 2026-11-14 03:50–04:20 UTC. Read-only `eth_call` of `slot0`/`StateView.getSlot0` and `fee()` at historical blocks. Scripts: `evidence/scripts/gaps.py`, `replay.py`, `netgap.py`.

## 1. Steady state (one block, ~03:55 UTC)
Same pair across legacy Aerodrome Slipstream (1/2/3), Aero Slipstream, Uniswap v3 and v4:
| Pair | Pools | Widest gap | Comment |
|---|---|---|---|
| WETH/USDC | 10 | 177 bps | Only against a **2%-fee** legacy pool, so not tradeable. Excluding it, the gap is under 20 bps, which is less than the fees |
| cbBTC/USDC | 10 | 15.9 bps | Uni v3 0.3% pool is the outlier, below its fee |
| cbBTC/WETH | 9 | 14.7 bps | Inside fees |
| USDT/USDC, cbETH/WETH | 5 / 2 | 0.2 bps | Flat |
| WETH/USDT | 2 | 5.3 bps | Legacy pool has $80k TVL |

There is no standing gap. Stale legacy liquidity is priced correctly, because arbitrage still drags it along.

## 2. The stress test: the 2026-11-14 02:28 crash
Every 30 blocks (≈ 6 s; Base blocks are 0.2 s) from block 57164560 to 57165760, during the $417k Base liquidation cascade ([sentinel 07](../2026-11-13-sentinel-upgrade-log-analysis/07-base-cascade-missed-svr-oracle.md)):

**Raw gaps did open.**
- WETH/USDC: Aero 0.04% read 1885.72 while legacy Aerodrome 0.05% read 1878.94 and Uni v3 0.05% read 1878.52, at block 57164950. That is a raw gap of 36–38 bps.
- cbBTC/USDC: up to 18 bps.

**But the new pools raised their fees during the move.** `fee()` at each block, in pips (100 = 1 bp):
| Pool | Before (57164560) | In the crash (57164710–57164950) | After (57165200) | Now |
|---|---|---|---|---|
| Aero WETH/USDC ("0.04%") | 2216 = 0.22% | **4051 = 0.405%** | 3665 | 542 = 0.054% |
| Aero cbBTC/USDC ("0.149%") | 1310 | **2463 = 0.246%** | 1365 | 138 = 0.014% |
| Legacy Aerodrome WETH/USDC 0.05% | — | **up to 3500 = 0.35%** | — | — |

Legacy Aerodrome pools also had dynamic fees.

**Best pairwise gap after real fees, across the whole crash:**
| Pair | Best venue pair | Raw | Fees | Net |
|---|---|---|---|---|
| WETH/USDC | Uni v3 0.05% vs Uni v4 0.05% (block 57164620) | 11.8 bps | 5 + 5 | **+1.8 bps** |
| WETH/USDC | Legacy Aerodrome vs Uni v3 0.05% (57164650) | 40.3 bps | 35 + 5 | +0.3 bps |
| cbBTC/USDC | Uni v3 vs Uni v4 0.05% (57165400) | 9.2 bps | 5 + 5 | −0.8 bps |
| cbBTC/USDC | Aero 0.029% vs legacy 0.05% (57164950) | 17.7 bps | 17.2 + 6 | −5.5 bps |

## 3. What this means for "gap when liquidity moves"
1. **Dynamic fees take the gap.**
   - Aero and Aerodrome raise their fee 2–10× exactly when prices move, so the cross-venue gap stays inside the fee band.
   - The GeckoTerminal fee labels ("0.04%", "0.149%") are stale. **Always read `fee()` at the block before scoring a gap.** My first pass assumed static labels and showed a false +29 bps.
2. **The only near-positive gaps are between two static-fee venues** (Uni v3 vs v4, both 0.05%), and only about +2 bps at 6 s sampling. Anything larger lasted less than a block and went to bots already in the block.
3. **Stale float doesn't create free gaps.** Legacy pools hold about $78M with dynamic fees and are still arbitraged. The LPs who stayed lose to that arbitrage (LVR); the arbitrageur's edge is still only cents to a couple of bps.

Limits:
- 6 s sampling (30 blocks) misses gaps that close within a few blocks.
- Only Base and two pairs were replayed.
- In-range `liquidity()` history over 30 days was too noisy to measure migration (it moves with price), so volume share is the migration signal used here.
