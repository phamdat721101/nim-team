# 03 — Measured opportunity: what the engine sees with exact quotes

Every number here comes from `cycle-watch` (installed skill `dist/`, run from a scratch copy, read-only) or from raw `Swap` logs. Swap-log windows were kept to about 1 hour, under the operator's bounded-run rule (no multi-hour backfills unless asked).

## Run 1 — HIMS only (block 112,645,762)

- 11 pools (3 v4 with resolved keys, 8 v3/solidly), 18 edges, 29 cycles, **best edge −61.36 bps**, 0 positive, scan 5.4 s.
- 4 CL quote failures (small Ramses/Up/Alandale pools). Token-behavior: HIMS `UNKNOWN`, SPY `UNKNOWN`.

1 h of swaps (blocks 112,615,624 → 112,651,287, 9.91 blocks/s):

| Venue | Fee | Swaps |
|---|---|---|
| v4 HIMS/USDG `0x68d4…` | 90 bps | 27 |
| v3 HIMS/USDG `0xc8c9…` | 30 bps | 33 |
| v3 HIMS/WETH `0xd10e…` | 100 bps | 48 |

The max v4↔v3 USDG gap was **85.2 bps against a 120 bps fee band**, so the trade never crossed. v3 consistently traded about 0.7% above v4 while price walked up from about 20.04 to 20.24. Three-venue swaps in consecutive blocks (for example 112,651,046 / 047 / 048) point to an existing router or arb bot already working these pools.

**Verdict:** HIMS is fee-locked. The deep pool's 0.90% fee keeps any cross-venue spread under about 120 bps unexploitable.

## Run 2 — top-11 stocks + hubs (blocks 112,670,151 and 112,674,420)

- Inventory: SPY, NVDA, TSLA, CRCL, MSTR, COIN, QQQ, AAPL, GOOGL, PLTR, HIMS. 95 pools ≥ $20k, 89 classified, 6 `NO_TOKENS` (non-standard venues). 41 v4 pools, 178 edges, **1,574 cycles**.
- Best edge **−0.771 bps** at 112,670,151 and −2.92 bps at 112,674,420. Scan time 36.6 s, which is too slow for backrunning at about 10 blocks/s.
- With the size floor at −5 bps, the 10 sized cycles are **all SPY/USDG venue pairs**:

| Route | Edge | Net @ best size |
|---|---|---|
| Giga v3 → v4 1 bps | −2.92 bps | −$0.015 |
| v4 1 bps → Giga v3 | −3.08 | −$0.015 |
| Ramses v3 → v4 1 bps | −3.20 | −$0.016 |
| v4 1 bps → v4 dyn-hook ($1.02M) | −4.29 | −$0.056 |

Gas model is $0.0129 per 2-leg route.

## Run 3 — SPY/USDG v4 cluster, 1 h of swaps (blocks 112,640,166 → 112,675,866)

- 1,336 swaps on 4 v4 pools, about $759k volume: 1 bps pool 668 swaps / $146k, 5 bps 259 / $299k, 30 bps 241 / $267k, dyn-hook 168 / $48k (its fee read from `Swap.fee` ≈ 4.25 bps).
- Pairwise post-swap gaps above the summed fee band: **41 windows per hour**, max excess **+2.76 bps**, every one between the **1 bps pool and the dynamic-fee hooked pool**.
- Triggers were ordinary retail swaps of $160–$940. Windows close in 1–2 blocks (for example 112,670,910 → 911 → 912), so someone already competes for them.

Rough value: a +2.76 bps excess across a 1 bps pool with $223k TVL supports a backrun of about $2–5k, which captures about half the excess. That's **about $0.30–$0.70 gross per window**, minus about $0.013 gas. This is an upper-bound estimate, not an exact quote. Exact sizing should come from `evaluateCycle` at the trigger block.

## Interpretation

1. Top-of-block polling finds nothing positive. Run 1 and Run 2 at random blocks were negative.
2. Positive windows exist only right after a swap, in the cheapest-fee hub cluster. They are small and short-lived.
3. The hooked dynamic-fee pool is in every positive pair. Its fee can change per swap, so a live route through it needs the V4StateQuoter path (hook fee counted) and an owner-reviewed hook allowlist entry (`hookAdmission`, EDGE-10).
4. At the engine's default `minProfitUsd = 10`, **zero** of the 41 windows would pass. The lane only makes sense with a separate, owner-approved floor plus a shadow ledger that measures win rate against the competing bot.

Not measured: weekend and overnight sessions, US market open, and split/dividend effective blocks. A follow-up 1-hour sample across 09:30 ET (21:30 +07 while US is on EST) is the obvious next run.
