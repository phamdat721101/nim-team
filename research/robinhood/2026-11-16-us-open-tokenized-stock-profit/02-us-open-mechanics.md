# How profit is (and isn't) possible at US market open for tokenized stocks

## 1. The oracle clock (RHNVDA / USD, 242 updates over 5 days — [`evidence/nvda-oracle-5d.json`](./evidence/nvda-oracle-5d.json))
- **Deviation-triggered at 0.5%, 24/5.** It updates overnight and in pre-market and is frozen on weekends. The week opens **Mon 01:00 UTC** (Sun 20:00 ET); today that print was a +2.17% weekend gap.
- **Update density peaks 13:00–16:00 UTC** (Thu Nov 12: 12 updates in the 13h hour, 22 in 14h, 14 in 15h). Most of the day's price discovery happens in pre-market plus the first hour.
- **Nov 12 case:**
  - NVDA slid 159.90 → 150.15 (−6.1%) between 13:11 and 14:30:42 UTC.
  - The bell then reversed it to 165.77 by 15:57 (+10.4%).
  - **The $249k Morpho liquidation (≈$20.7k profit) executed at 13:54:42, the same second as the 154.87 oracle tick.** The winner backran the oracle transmit on Robinhood's first-come sequencer; it was 36 minutes before the bell, not at it.
  - This corrects lesson `us-market-open-nvda-tokenized-stock-arbitrage-and-dynamic-oracle-ratio-20261113`, which places the event at 14:30.

## 2. Lane A — stock-collateral liquidations: big per event, rare, and the book is empty today
- 30 days of Robinhood liquidations ([`evidence/rh-liq30d.json`](./evidence/rh-liq30d.json)): 154 events. **The US cash session (14–20 UTC) produced only 0.7% of repaid value.** Two events dominate: NVDA $249k (Thu 13:54 UTC, pre-market) and USDe $250k (Sat Oct 24 13:50).
- Live book now ([`evidence/stock-positions-rh-base.json.gz`](./evidence/stock-positions-rh-base.json.gz)). The 62.5% LLTV (12.7–15% bonus) keeps borrowers far from liquidation:

| Collateral | Venue | First liquidation at | Debt within −10% |
|---|---|---|---:|
| NOTHING/USDG | RH | −3.1% | $124 |
| COIN/USDG | RH | −3.6% | $99 |
| ORBIT/SPCX | RH | −5.6% (LIF 2.6%) | $8,967 |
| NVDA, GOOGL, SPY, SPCX | RH | −13% to −16% | $0 |
| TSLA | RH | −29% | $0 |
| AAPLc, METAc, NVDAc, GOOGLc… | Base | −19% to −47% | $0 |
| wbCOIN/USDC | Base | already HF 0.55–0.58 | $2.7k bad debt, no exit liquidity |

**Verdict:** no stock-collateral liquidation is reachable at today's open unless a stock gaps more than 13%. When one does (as NVDA did on Nov 12), the winner is whoever backruns the oracle transmit, so the trigger must be the feed's `AnswerUpdated`/transmit, not a 300 ms poll.

## 3. Lane B — on-chain DEX arbitrage among stock pools: real, small, clustered at the bell
SPY/USDG v4 cluster (1 bps, 5 bps, 30 bps, dynamic-fee hook), 10-minute buckets. A "window" is a post-swap price gap above the summed fee band ([`evidence/open-window.mts`](./evidence/open-window.mts)):

| Bucket (UTC) | Thu Nov 12 swaps / windows / max excess | Fri Nov 13 swaps / windows / max excess | **Mon Nov 16 (today, live)** |
|---|---|---|---|
| 13:30 | 55 / 0 / −1.1 bps | 326 / 22 / **4.2** | 57 / 0 / −0.8 |
| 13:40 | 208 / 33 / **5.5** | 97 / 16 / 3.4 | 52 / 0 / −1.3 |
| 13:50 | 283 / 11 / **5.5** | 35 / 2 / 1.0 | 30 / 0 / −4.0 |
| 14:00–14:20 | 534 / 2 / 1.1 | 214 / 22 / 1.7 | 202 / 1 / 0.2 |
| **14:30 (bell)** | **840 / 49 / 4.0** | **687 / 63 / 5.7** | **1,162 / 106 / 2.4** |
| 14:40 | 544 / 16 / 2.2 | 378 / 0 / −0.4 | 406 / 84 / 1.9 |
| 15:00–15:20 | 852 / 20 / 1.1 | 1,227 / 54 / 3.9 | — |

- **Today, measured live:** pre-market was flat (no slide), with 0 windows from 13:30 to 14:20. At the bell, swaps went 16× (73 → 1,162 per 10 min) with 106 + 84 windows in 20 min, but the max excess was only +2.4 bps (sum ≈ 97 bps). ~~Worth about $10–15~~ **Corrected: exact optimal-size replay = $0.33 for 13:00–16:15 ([03](./03-flashloan-stock-arbitrage-exact.md)).** The engine logged no v4 alert before its 14:52 patch.
- Activity jumps 4–6× in the 14:30 bucket, and windows cluster there and around US macro releases (13:30 UTC = 08:30 ET).
- **Size of the prize:** excess of 1–6 bps against a 1 bps pool with ~$220k TVL supports a $2–5k backrun capturing about half the excess. ~~That is roughly $0.3–1.5 per window and ≈ $5–10 per open~~ **Corrected:** this linear estimate ignored price impact. Exact optimal sizes are $285–545, and the best window today was $0.10 ([03](./03-flashloan-stock-arbitrage-exact.md)). Gas is about $0.013.
- This is consistent with the [Nov 12 ground-truth session](../2026-11-12-tokenized-stock-flashloan-ground-truth/03-measured-opportunity.md) (+2.76 bps max per hour off-peak).

## 4. Why the running engine can't capture either lane
- **The v4 equity lane was a stub until 14:52 UTC** (since patched outside this session; see [03](./03-flashloan-stock-arbitrage-exact.md)). `scripts/lib/robinhood-v4-arb-engine.ts:126-130` sets `impliedPrice = extPrice; dislocationBps = 0`, so it never reads a pool price, and `isExecutable` (≥ 35 bps) can never be true. It also uses a hard-coded single pool key (fee 3000 / tick 60 / no hook) and static benchmarks (`HIMS: 18.92`).
- **The liquidation lane polls instead of backrunning.** Robinhood makes ~9 blocks/s, and since 14:00 UTC the loop spends 92% of its time on junk simulations ([01](./01-engine-delta-since-restart.md)).
- **The host sleeps** through the Mon 01:00 UTC weekend-gap print (it slept 19:08 → 01:08 UTC last night).

## 5. What would actually make money around the open (ranked)
1. **Oracle-transmit backrun for stock-collateral liquidations.**
   - Subscribe to the stock feeds' `AnswerUpdated` events (NVDA, TSLA, GOOGL, SPY, COIN, SPCX aggregators).
   - On each tick, recompute the exact HF for that feed's markets only, and send the liquidation in the next block.
   - Rare, but the only lane with five-figure events (Nov 12: ≈$20.7k).
   - Fire windows: Mon 01:00 UTC, 13:00–15:00 UTC on weekdays, and macro-release minutes.
2. **Swap-triggered backruns in the SPY/USDG cluster** (and NVDA/SPY, QQQ/SPY), using exact quotes on each `Swap` log. A few dollars per open; viable only if the profit floor is lowered to about $0.05 (needs owner approval) and the hook-fee pool is quoted correctly.
3. **Not viable:**
   - Atomic NAV arbitrage: there is no permissionless mint/redeem.
   - Base xStock lending: needs a −19% to −47% move.
   - wbCOIN: no exit liquidity.
   - A single-pool "open gap" without a second venue: the resting-AMM trilemma, already recorded as a lesson.
