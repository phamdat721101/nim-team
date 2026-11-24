# 02 — Entry-factor analysis: what to follow daily instead of random trades

> **Question:** which measurable factors predict a two-pool flashloan arb worth taking, so that the daily task optimises *entry*, not luck?
> **Data:** 24 h replay of every Swap / Mint / Burn / Camelot-Fee event on 60 pools (7 pairs × Uniswap v3, PancakeSwap v3, Camelot v3) on Arbitrum, blocks 515,079,807 → 515,399,629 (149,912 events), plus live snapshots. Tool: [`_tools/entry_scan.py`](../_tools/entry_scan.py). Raw: [`entry-backtest.jsonl`](./entry-backtest.jsonl), [`entry-now.jsonl`](./entry-now.jsonl), [`entry-watchlist.jsonl`](./entry-watchlist.jsonl).
> **Assumptions:** gas $0.02 per 2-leg flash tx (measured, [00 §2](./00-daily-sheet.md)); depth from in-range liquidity (no tick crossing); "edge" = best-case profit at optimal size if captured first.

---

## 1. Why the current entries are random

The engine reacted to **tick gap > fees**. That condition is almost always true and almost never tradeable:

| Pair | Blocks with tick gap > fees | Blocks with edge > gas | Windows / 24 h | Σ max edge / 24 h |
|---|---|---|---|---|
| WETH/USDC | 77.5% | 0.74% | 374 | $22.16 |
| WETH/USDT0 | 96.3% | 0.35% | 55 | $1.97 |
| WETH/ARB | 99.5% | 0.03% | 11 | $35.94 |
| ARB/USDC | 99.6% | 0.35% | 48 | $1.29 |
| WBTC/WETH | 95.6% | 0.85% | 76 | $2.46 |
| USDC/USDT0 | 1.1% | 0% | 0 | $0 |
| wstETH/WETH | 67.9% | 0.69% | 3 | $0.60 |
| **Total** | | | **567** | **$64.42** |

At a random block, 52 pool combos show a positive net gap and **0** show positive edge (`entry-now.jsonl`). The big gaps (40–860 bps) all sit on pools with $0–$500 of depth: buying there at optimal size is a few dollars and earns a fraction of a cent. **A gap is only worth its depth.**

## 2. The profit model (and its validation)

For a buy pool *lo* and sell pool *hi*:

- net = P_hi / P_lo − 1 − fee_lo − fee_hi
- D = L·√P / 2 (in-range USD depth)
- **y\* = net / (1/D_lo + 1/D_hi)**
- **π\* = net² / (2·(1/D_lo + 1/D_hi))**
- **edge = π\* − gas**

A swap of size **S** on a pool of depth **D_p** moves its price by about **S / D_p**. When the other pool is much deeper (the reference), the gap it leaves is net ≈ S/D_p − Σf. Therefore the **trigger threshold** is:

  **S_min = D_p · (Σf + √(2·gas·(1/D_p + 1/D_ref)))**, and the size for $X of edge replaces gas with X + gas.

**Validation against real events (largest windows of the day):**

| Trigger swap | Pool depth D_p | Predicted move S/D_p | Observed gap |
|---|---|---|---|
| $2,078 on Camelot WETH/USDC | $968k | 21.5 bps | 21.9 – 25.2 bps |
| $2,072 on Camelot WETH/ARB | $85k | 243.8 bps | 221.9 – 288.0 bps |

The model predicts the gap from the trigger alone, before anyone arbs it. That is what makes entries deterministic.

## 3. What actually opens profitable windows

**By trigger size** (24 h, first event in the opening block):

| Trigger swap size | Windows | Σ edge | Median edge |
|---|---|---|---|
| < $500 | 362 | $11.45 | $0.015 |
| $500 – 2k | 151 | $7.83 | $0.019 |
| **$2k – 10k** | **35** | **$44.09 (68%)** | **$0.075** |
| ≥ $10k | 19 | $1.06 | $0.043 |
| Mint / Burn | 0 | $0 | — |

- Value is concentrated in **medium swaps ($2k–10k) on mid-depth pools**. Swaps of $10k+ mostly hit the deepest pools (Uniswap 5 bp), which barely move.
- **Liquidity Mint/Burn never opened a window** in 24 h; drop it as an entry trigger and keep it only as a depth update.
- **Fat tail:** the top 5 windows hold 58% of the day's edge, and one user trade of $2k through two Camelot pools produced $35.6.

**By trigger pool (the watchlist):**

| Trigger pool | Windows / 24 h | Σ edge | % closed by competitor atomic arb |
|---|---|---|---|
| Camelot WETH/ARB `0xe516…` | 8 | $35.62 | 25% |
| **Camelot WETH/USDC `0xb102…`** | **103** | **$10.15** | 18% |
| PancakeSwap 1 bp WETH/USDC `0x7fcd…` | 101 | $5.43 | 25% |
| Uniswap 1 bp WETH/USDC `0x6f38…` | 124 | $2.82 | 31% |
| Uniswap 5 bp WETH/USDC `0xc696…` | 26 | $2.36 | 23% |
| PancakeSwap 1 bp WBTC/WETH `0x4bfc…` | 56 | $1.92 | 45% |
| PancakeSwap 1 bp WETH/USDT0 `0x3899…` | 24 | $1.09 | **8%** |
| Uniswap 5 bp ARB/USDC `0xb0f6…` | 28 | $1.04 | **71%** |
| PancakeSwap 5 bp WETH/USDT0 `0x0bac…` | 11 | $0.63 | **0%** |

Mid-depth venues ($100k–$1M: Camelot and the 1 bp tiers) are where the flow shows up as gaps. The deepest pool on each pair serves as the reference/exit leg.

## 4. Can we reach them? (the competition and latency factor)

| Window lifetime | Windows |
|---|---|
| ≤ 1 event block | 488 (86%) |
| 2 – 4 blocks | 71 |
| 5 – 19 blocks | 4 |
| 20+ blocks | 4 |

Arbitrum produced 3.7 blocks/s in the window. The **median window lasts 0 s**: it is closed in the next active block. 28% of windows were closed by someone's atomic arb across both pools, which confirms bots already harvest this. **Reachable at ≥ 2 blocks with edge > $0.05: 35 windows, $4.28 / 24 h.**

The economics are therefore:

| Capture assumption | Expected max edge / day |
|---|---|
| Perfect, first in every window | ≤ $64 (upper bound; in-range depth overstates large windows) |
| Our current stack: public RPC polling, ≥ 1 block late | ≈ $4 |
| Random entries (what we did) | < 0 (verified, see [01](./01-all-rounds-retrospective.md)) |

**Conclusion:** trigger-gated entries turn a guaranteed-loss process into a positive but small one. Growing it beyond single-digit dollars a day needs **latency** (Arbitrum Fast Feed subscription, Timeboost express lane, a local node) or a **bigger event class**: liquidations (S7) and oracle-update dislocations, where one event pays $100+.

## 5. The daily factor set

Follow these every day, in this order. Each one is produced by `entry_scan.py` / `verify_round.py`.

| # | Factor | How measured | Decision it drives | Today |
|---|---|---|---|---|
| F1 | Pool depth map D_p | L·√P/2 per pool | Classify pools: thin (< $5k → ignore), mid ($50k–$5M → trigger), deep (reference) | see `entry-watchlist.jsonl` |
| F2 | Fees incl. Camelot dynamic fee | `fee()`, Algebra Fee events | Σf in S_min; Camelot fee moved ~1–2.5 bps today | 1–2.5 bps |
| F3 | **S_min per trigger pool** | formula §2 | **The entry gate** | table below |
| F4 | Trigger flow: swaps ≥ S_min per day per pool | backtest | Which pools stay on the watchlist | §3 |
| F5 | Windows/day and Σ edge per pool pair | backtest | Rank watchlist | $64 / 567 windows |
| F6 | Window lifetime + % competitor atomic closes | backtest | Prefer pools with low competition (WETH/USDT0 Pancake: 0–8%) | 86% ≤ 1 block |
| F7 | Gas per flash tx | receipts | gas term in S_min | $0.02 |
| F8 | Our capture latency | trigger block → our inclusion | Go / no-go for S10; infra priority | not yet measured |

**Today's watchlist** (live, reference = pool that minimises S_min):

| Pair | Trigger pool | Reference | D_p | Σf | S_min (edge > 0) | Swap size for $1 edge |
|---|---|---|---|---|---|---|
| WETH/ARB | Camelot | Uni 5 bp | $94.8k | 7.51 bp | **$134** | $517 |
| WETH/USDC | Camelot | Pancake 1 bp | $969k | 2.0 bp | $511 | $2,455 |
| WETH/USDC | Pancake 1 bp | Camelot | $611k | 2.0 bp | $322 | $1,548 |
| WETH/USDC | Uni 1 bp | Camelot | $242k | 2.0 bp | $158 | $834 |
| ARB/USDC | Pancake 5 bp | Uni 5 bp | $272k | 10 bp | $402 | $1,196 |
| ARB/USDC | Camelot | Uni 5 bp | $20.6k | 7.56 bp | $45 | $225 |
| WETH/USDT0 | Pancake 5 bp | Pancake 1 bp | $327k | 6.0 bp | $410 | $1,723 |
| WBTC/WETH | Pancake 1 bp | Camelot | $3.42M | 1.92 bp | $1,992 | $10,189 |

## 6. Entry rule (S10 — trigger-gated backrun) replacing random trades

1. Morning: `entry_scan.py backtest --hours 24` → refresh F1–F7, rank the watchlist, recompute S_min.
2. Live: subscribe to Swap events on watchlist pools (Fast Feed preferred; RPC polling only as fallback).
3. On a swap with |S| ≥ S_min on a watchlist pool: predicted net = S/D_p − Σf → y\* → **exact quoter at the current block** for both legs.
4. Send only if quoted edge > 0 after gas; size = y\* capped by the quote's marginal-zero point; borrow exactly y\* (Morpho 0%).
5. Log trigger tx, quote, our tx, inclusion delay (F8). Verify with `verify_round.py`; report capture ratio = captured ÷ backtest windows.
6. **No trigger, no trade.** S3 (same-pool round trip) and S5 (borrow-repay only) stay banned.

## 7. Limits of this analysis

- Depth is in-range only; the windows with the largest y\* (e.g. $1.8k) may cross ticks, so their edge is overstated. The exact quoter in step 3 corrects this per trade.
- A window that opens and closes inside the same block is invisible to a per-block replay, so true competition is higher than shown.
- 24 h is one day; the fat tail (one event = 55% of edge) means daily edge will swing. Keep a 7-day rolling view in §6b of each sheet.
- Camelot fee is direction-specific and seeded from the current block until its first Fee event.
