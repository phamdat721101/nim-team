# 04 — Real-time check: how liquidity is moving and how LP positions are managed now (Base, Arbitrum, Robinhood)

**Measured:** 2026-11-14, one full hour per chain, ending ≈ 06:50 UTC (Base blocks 57225417–57243417; Arbitrum 524075922–524087176; Robinhood 113943044–113974687). Read-only `eth_getLogs` + `eth_call`.

**Captured:**
- Every v4 PoolManager `Swap`/`ModifyLiquidity` event.
- Every v3-style `Mint`/`Burn` from any pool (Uniswap v3, Aero/Aerodrome Slipstream, PancakeSwap, SushiSwap, Ramses, Up, Nami), with the venue identified by `factory()`.

**Not measured:** Algebra-v1-style events (e.g. Camelot) use a different signature and aren't captured.

Scripts and outputs are in `evidence/realtime/`.

> **Corrections to files 00–03, found in this pass:**
> 1. **Base produces a block every 0.2 s** (18,000 blocks = 3,600 s). The "1-hour" Base v4 sample in 01/03 was really about 6 minutes, and the crash replay in 02 sampled every ~6 s, not 60 s.
> 2. Over a full hour, **hooked pools carry 58% of Base v4 swaps**, not 21%. The 6-minute sample was unrepresentative.
> 3. Token symbols are faked on launchpad chains. Robinhood has many tokens named "USDG". USD values here use only whitelisted token *addresses*. An earlier pass priced by symbol and showed a false $1.5B.

## 1. Where liquidity is moving right now (1 hour)
"Gross" counts every add, so capital that cycles in and out is counted many times. The "working capital" column is the sum, over each (owner, pool), of the median add size, which approximates the dollars actually deployed.

| Chain | Venue | Pools active | Adds / removes | Gross add $ | Net $ (adds − removes) | Working capital ≈ |
|---|---|---|---|---|---|---|
| **Base** | **Aero Slipstream** | 127 | 10,615 / 10,550 | **$1.19B** | −$2.3M | **$4.07M** |
| | Uniswap v3 | 60 | 1,122 / 1,034 | $13.4M | −$41k | $205k |
| | v4 hooked / hookless | 180 / 44 | 1,108 / 104, 39 / 26 | $25k / $33k | +$20k / −$57k | ≈ $39k |
| | Aerodrome Slipstream (legacy) | 17 | 54 / 51 | $22k | −$4k | — |
| **Arbitrum** | Uniswap v3 | 29 | 94 / 57 | $0.90M | +$36k | $324k |
| | Aero Slipstream (Arbitrum) | 7 | 258 / 246 | $3.07M | +$62k | $42k |
| | SushiSwap v3 / PancakeSwap v3 | 5 / 4 | 6 / 5, 4 / 5 | $217k / $139k | +$149k / −$3k | $109k / $69k |
| | v4 (all) | 13 | 11 / 10 | $6k | ≈ 0 | ≈ $3k |
| **Robinhood** | **v4 hooked** | 140 | 1,889 / 622 | $38.7M | −$41k | **$3.56M** |
| | Uniswap v3 | 137 | 652 / 555 | $13.2M | −$25k | $2.96M |
| | Aero Slipstream (Robinhood) | 28 | 466 / 406 | $9.9M | **+$261k** | $161k |
| | v4 hookless | 154 | 239 / 184 | $0.56M | −$17k | $552k |
| | Ramses v3, Up v3, Nami | 14 / 20 / 7 | — | small | Ramses −$45k (removes only) | — |

**Swap activity in v4** (from `hooks_rt.py`):
| Chain | v4 swaps/h | Hooked share | Dynamic-fee share | Hooks |
|---|---|---|---|---|
| Base | 11,197 | **58%** | 18% | 69 |
| Robinhood | 16,101 | **49%** | 21% | 106 |
| Arbitrum | 1,124 | 3% | 1% | 7 |

**What is moving:**
- **Base:** fresh flow sits in **Aero**, where the Aero team's manager cycles about $4M through 127 pools. Uniswap v4 on Base is busy with hooked launchpad pools, but almost no capital is added there. Legacy Aerodrome is nearly idle (54 adds/h).
- **Robinhood:** **v4 with hooks is the main venue.** 955,472 v4 pools have been created to date, and 1,078 were active this hour. Aero on Robinhood is the only venue with clear net inflow (+$261k/h). Ramses v3 only had removals.
- **Arbitrum:** liquidity mostly stays in Uniswap v3. Aero Arbitrum is small (7 pools), and v4 is nearly idle.

## 2. How LP positions are managed now (what the logs show)
| Pattern | Base | Arbitrum | Robinhood |
|---|---|---|---|
| One-sided adds (outside the price at add time = limit-order style) | **63%** of adds | 54% | 58% |
| Median range width | **0.6%** (p25 0.1%, p75 2%) | 1.0% | 0.75% |
| Full-range adds | 411 | 0 | 174 |
| Remove + add in the same tx ("rebalance") | 1,421 | 24 | 721 |
| Remove in one tx, add again in a later tx | **≈ 10,000 / 8,900** | 285 / 214 | 993 / 681 |

The old model (a wide range, rebalanced now and then by swapping to the right mix) is now a minority. Five patterns dominate:

### A. Toggle a narrow band on and off (active market-making by the protocol)
- **Who:** `0x4857db57…c60b`. The same contract runs on Base, Arbitrum and Robinhood (24,516 bytes).
- **Owner:** a 3-signature Safe `0x42255e3C…4cE0`, which is also `owner`/`swapFeeManager`/`unstakedFeeManager` of the Aero Slipstream factory. So this is a liquidity manager controlled by the Aero team. *Provisional:* that it is Aero's "protocol liquidity" product is an inference from ownership.
- **Pattern:**
  - It keeps a **fixed narrow band**: 10–200 ticks, i.e. 0.1%–2%, and 20 ticks on tokenized stocks (TSLAc, MSFTc, SPCXc).
  - It **removes** the band, then **re-adds the same band** in a later transaction.
  - The cycle is every 2–3 s on WETH/USDC and WETH/cbBTC on Base (1,164 re-adds/h on one WETH/USDC pool), and 10–60 s on long-tail pools.
  - On Arbitrum it re-adds every ~13–45 s (40–140 blocks at 0.32 s). It doesn't shift the band; it switches liquidity off and on.
- **Scale:** about $3.1M of working capital across 121 Base pools, cycled into $2.37B of gross adds per hour.
- **Why it matters:** liquidity is present only when the operator wants it. This is the market-maker behaviour that lets Aero's dynamic fee and MEV tax ([02](./02-price-gaps-when-liquidity-moves.md)) work: the operator pulls liquidity when flow looks toxic.

### B. JIT "walls" inside a hook (liquidity exists only during the swap)
- **Example:** Robinhood hook `0xbef9c77e` on the ETH/UNIWALL pool (`UNIWALL`; LP fee 10%; genesis range [-887220, 177900]).
- **In every swap transaction:**
  1. Collect fees on the genesis range.
  2. **Add two 60-tick walls** at [136200, 136260] and [137100, 137160].
  3. Run the swap.
  4. **Remove both walls.**

  This repeats inside one tx (tx `0x3d549672`: add walls → swap → poke → swap → remove walls).
- **The walls:**
  - They sit above the current tick (≈ 134,500), so they hold only ETH: buy-side support funded by fees (`pendingWall` ≈ 5.35 ETH).
  - Every `ROUND_SECONDS` = 284 s, `poke()` moves `anchorTick` (130,168) toward `referenceTick` (135,895, from `REFERENCE_ROUNDS` = 6) by at most `ANCHOR_MAX_STEP_TICKS` = 1,177 per round.
- **Why it matters:** between swaps the pool shows no wall liquidity at all. A scanner that reads pool `liquidity()` misses it, and this is the JIT the earlier 6-minute check didn't see.

### C. Fixed band cycled in and out by a vault or locker
- **Examples:**
  - Robinhood `0xcf870700` (11.7 kB) cycles ETH/HBTC [87240, 87420] (180 ticks, ≈ 1.8%) about $2.9M per cycle, 12 times in the hour, on a hook pool.
  - `0x57fbcd21` and others do the same on WETH/PONS [95400, 95600] on Uniswap v3 Robinhood (≈ $2.95M per cycle).
- **Pattern:** the same range each time, remove + add in one tx. These are deposit/withdraw or compounding cycles, not price moves.

### D. Classic shift with a swap (the textbook rebalance, now rare)
- **Examples:** Arbitrum Uniswap v3 WETH/USDC `0x8db5940c` moved [-202390, -198890] → [-200630, -198890]. The range narrowed from 3,500 to 1,740 ticks and the lower edge moved up 1,760 ticks to follow the price ($230k, tx `0x8277ed65`). Sushi and Pancake show the same (WETH/USDC $149k, WBTC/USDC $132k).
- **Where:** almost only Arbitrum's older ALMs. 24 such rebalances in the hour.

### E. Launchpad and hook-native liquidity (many pools, little capital)
- **Doppler confirmed:** Robinhood hook `0x4e346895` exposes `setDopplerHook`, `airlock()`, `getBeneficiaries`, `exitLiquidity`. Base's `0xbdf93814` has the same interface: **2,578 swaps/h across 49 Base pools**.
- **Other launch hooks:**
  - Robinhood `0xe5e70264` (198 pools): buyback/burn, creator tax, `maxInternalPriceImpactBps`.
  - Base `0x4391346e`: launchpad fee hook with `openLiquidity`, 1,475 swaps/h in one pool.
- **Permissioned pool:** Robinhood `0x0c13e790` on WETH/CSI. Only `liquidityOperators` can add or remove, and only `authorizedRouters` can swap. 1,077 swaps/h.
- **Range vault inside a hook:** Robinhood `0x06a88987`. `deposit(key, tickLower, tickUpper, …)`, `rangeState`, ERC-6909-style `transfer(address,uint256,uint256)`, dynamic `currentFee`. LPs deposit into ranges the hook manages.
- **Main ETH/USDG v4 pool on Robinhood:** hook `0x987e330f`, dynamic fee, tick spacing 1. 1,402 swaps/h; it gates add, remove and swap.

## 3. What this means for "how the rebalance completes" ([03](./03-new-lp-patterns-and-intent-fills.md) §1, chat Q&A)
- **The token mix is rarely fixed with a swap now.** Managers place one-sided bands (63% of Base adds) and let traders fill them, or toggle a band whose mix the market has already set.
- **Liquidity is increasingly present only on demand.** Aero's manager is in and out on a 2–60 s cycle, and hook walls exist only within one swap. Snapshot depth (`liquidity()`, GeckoTerminal TVL) overstates or understates what a trade will meet.
- **For a taker:**
  - Edges come from (a) the few remaining swap-based rebalances (Arbitrum v3 ALMs; backrun the price impact), and (b) knowing when a toggled band is *off*: that is when the pool is thinnest and its price can lag. Both are races inside one block (0.2 s Base, 0.32 s Arbitrum, 0.11 s Robinhood).
  - Launchpad and hook pools hold little capital per pool and often charge 1–10% fees. They aren't arbitrage venues.

## 4. Engine actions (read-only, no code changed)
1. **Price by token address**, never by symbol (fake "USDG"/"WETH" exist).
2. **Model Base at 0.2 s blocks** in every window, cooldown and latency budget (sentinel 07's "60 s cooldown" is 300 blocks).
3. **Depth must come from a fresh quote**, not from `liquidity()`, because of toggled bands and hook walls.
4. **Watch list:** Aero manager `0x4857db57` remove events (thin-pool windows); Arbitrum v3 ALM rebalances with swaps (backrun candidates).

## Limits
- One hour per chain, Saturday morning UTC.
- USD only for whitelisted tokens (ETH/WETH/USDC/USDT/USDG/cbBTC/WBTC/cbETH), so long-tail value is undercounted.
- v4 USD amounts are computed from liquidity and the last swap price in the window.
- 64 of 1,078 active Robinhood v4 pools and 297 of 11,197 Base swaps weren't resolved.
- Hook projects are named from selectors and ownership; none were confirmed with the team.
- REA's EVM tool is Linux-only, so the selector fallback was used.
