# Level-2 performance: liquidity pattern, tick-map entry band, approval events

Fresh, bounded, read-only snapshots taken today through the flashloan skill's MCP tool `flashloan_ingest_l2_tickmap_and_reserves` (`execution: false`, signed HS256, 10-minute TTL). Each pool read covers 3 tick-bitmap words around the current tick; coverage is **incomplete by design** and any quote leaving it returns `HORIZON_EXHAUSTED`. All numbers come from [`_tools/l2_clmm_analysis.py`](../_tools/l2_clmm_analysis.py), which does exact Uniswap-v3 tick crossing on the saved snapshots.

| Chain | Block | Issued (UTC) | Content hash | Raw |
|---|---|---|---|---|
| Base | 53,140,237 | 2026-10-27 02:57:08 | `b7e126ef8d72…` | [l2-snapshot-base.json](./evidence/l2-snapshot-base.json) |
| Arbitrum | 518,622,655 | 2026-10-27 02:57:16 | `e6e6da888e8b…` | [l2-snapshot-arbitrum.json](./evidence/l2-snapshot-arbitrum.json) |

Not refreshed today: Sui and Robinhood. Their last state is in the [Oct 26 report](../2026-10-26/README.md).

## 1. Liquidity pattern detected

| Chain | Pool | Tick | Price (USDC/WETH) | Buy depth to +10 / +25 / +50 bp | Pattern |
|---|---|---|---|---|---|
| Base | 5 bp `0xd0b5…f224` | −198,862 | 2,311.93 | $22k / $56k / $110k | **DEEP_HIGH_FEE, 42.3×**: the 30 bp pool holds the book |
| Base | 30 bp `0x6c56…1372` | −198,837 | 2,317.82 | $952k / $2.38M / $4.76M | |
| Arbitrum | 5 bp `0xc696…08e0` | −198,867 | 2,310.94 | $89k / $222k / $448k | **DEEP_LOW_FEE, 5.7×**: the 5 bp pool holds the book |
| Arbitrum | 30 bp `0xc473…b57c` | −198,841 | 2,316.76 | $16k / $39k / $78k | |

The same pair has **opposite structure on the two chains**. That decides which leg carries slippage ([file 01 §5](./01-history-strategy-routes-and-hops.md#5-what-sets-the-number-of-hops-and-can-more-hops-reduce-slippage)) and how big a trigger must be.

Day over day: Base's gap went 15 (R66) → 24 (R67) → **25 ticks** today; the 30 bp pool's active liquidity rose ~25% (3.17e19 → 3.96e19). Arbitrum's gap moved from 6 ticks with the 30 bp pool lower ([Oct 26](../2026-10-26/operational-review/evidence/l2-analysis.json)) to **26 ticks** with the 30 bp pool higher. Both resting gaps sit just under the 35 bp round-trip fee.

## 2. Resting state

| Chain | Spot gap | Round-trip fee | Net at rest | Tradeable? |
|---|---|---|---|---|
| Base | 25 ticks / 25.46 bps | 35 bps | **−9.54 bps** | No |
| Arbitrum | 26 ticks / 25.20 bps | 35 bps | **−9.80 bps** | No |

A ~25-tick gap at rest is the normal equilibrium: arbitrageurs keep the two pools inside the fee band. Forcing a trade here (R63–R67) cannot repay any lender, at any fee.

## 3. Trigger → back-run grid (the entry point)

Model: an exogenous WETH sell of X USD hits one pool (each pool tested). We then buy WETH in that pool with S USDC and sell it into the other. S\* maximizes gross profit by exact tick crossing on today's maps. Gross is **before** lender fee and gas. Lender fee shown for Aave v3 (5 bps of S\*); Balancer v2 is 0 bp but its callback needs a separately capability-verified executor ([skill constraints](../../../.claude/skills/flashloan-agent/SKILL.md)).

| Chain | Triggered pool | Trigger | Gap after (bps) | S\* | Gross | − Aave fee | Before gas |
|---|---|---|---|---|---|---|---|
| Base | 5 bp (thin) | $25k | 36.9 | $3.7k | $0.34 | $1.86 | **< 0** |
| Base | 5 bp (thin) | $50k | 48.4 | $27.8k | $18.71 | $13.88 | **+$4.83** |
| Base | 5 bp (thin) | $100k | 72.0 | $84.7k | $138.86 | $42.35 | **+$96.51** |
| Base | 5 bp (thin) | $250k | 164.1 | $206.8k | $1,309.49 | $103.40 | +$1,206.09 |
| Base | 30 bp (deep) | $25k – $500k | −25 → −20 | — | $0 | — | never |
| Arbitrum | 5 bp (deep) | $100k | 36.5 | $1.9k | $0.13 | $0.95 | **< 0** |
| Arbitrum | 5 bp (deep) | $250k | 53.8 | $22.2k | $22.41 | $11.10 | +$11.31 |
| Arbitrum | 5 bp (deep) | $500k | 84.1 | $67.8k | $152.51 | $33.88 | +$118.63 |
| Arbitrum | 30 bp (thin) | $100k | 39.5 | $5.8k | $1.23 | $2.91 | **< 0** |
| Arbitrum | 30 bp (thin) | $250k | 140.5 | $132.3k | $693.74 | $66.17 | **+$627.57** |
| Arbitrum | 30 bp (thin) | $500k | 318.3 | $323.1k | $4,691.87 | $161.56 | +$4,530.31 |

Cross-check: the independent Oct 26 implementation ([`.nim/flashloan-daily-20261026-l2.py`], output [`evidence/l2-crosscheck-20261026-script.json`](./evidence/l2-crosscheck-20261026-script.json)) agrees on every gap and depth value. Gross profit agrees within ~1% (e.g. Arbitrum 30 bp $250k: $621.46 vs $627.57 net). S\* differs by up to ~±25% between the two grids because the profit curve is flat near its peak.

**Entry band (today):**
- **The trigger to watch is a sell into the *thin* pool.** A thin pool moves furthest per dollar, and the deep pool absorbs the back-run's exit almost free.
- **Base:** trigger ≥ ~$50k into the 5 bp pool, gap after ≥ ~45 bps. S\* ≈ 55–85% of the trigger. Sells into the deep 30 bp pool never open the gap (−25 → −20 bps at $500k).
- **Arbitrum:** trigger ≥ ~$250k into the **30 bp pool**: $627 net vs $11 for the same trigger into the 5 bp pool. The trigger first has to cancel today's opposite 25 bp gap, which is why $100k is not enough. Such flow is rare: an aggregator would not send $250k into a pool with $78k of depth to +50 bp. Expect few windows.
- Buy-side triggers (USDC → WETH) were not modeled. On Arbitrum a buy into the 30 bp pool would widen today's existing gap; this is the next test.
- The gap must be measured **after** the trigger, at the block we will land in. The resting gap is never the entry signal.
- This corrects R67's "S\* is $2k–$42k so $100k never fits". On Base today a $100k trigger supports an $85k back-run. S\* is a state output and differs by chain and by day.

Gas is not measured today (no native simulation), so every "before gas" figure stays a **model**, not an opportunity.

## 4. Approval events → next-state estimate

No new approval scan was run today. The memory rule caps live RPC scans at ~1 h unless the owner approves a longer backfill, and the last 1 h scan already showed the issue. Latest evidence ([Oct 26](../2026-10-26/evidence/approval-experiment-arbitrum.json), Arbitrum, 14,400 blocks, both pools above):

| Metric | Value |
|---|---|
| Swaps observed | 660 |
| Trigger-sized swaps (≥ $50k) | **0** |
| WETH/USDC approvals · large/unlimited | 3,225 · 1,431 |
| Precision (large approval → trigger swap within 1,200 blocks) | **0 / 1,085** |
| Recall | **UNDEFINED** (0 trigger swaps to recall) |
| 6 h follow-up file | `approval-experiment-arbitrum-6h.json` is **0 bytes**: a failed run saved as evidence |

Reading: an approval is permission to spend, not intent to trade. With 0 positives in the window, approvals carry no measured predictive value for the next pool state. Label limits: `tx.from` attribution only; Permit2 signatures, contract wallets, solvers and approvals older than the horizon are invisible. Approvals stay **DESCRIPTIVE**. A useful test needs ≥ 20 trigger-sized swaps, which on today's base rate means a ≥ 24 h labeled window. That is an owner-approved backfill, not a default.

What *does* estimate the next state better today: the tick map itself. The trigger size needed to open a tradeable gap ($50k Base / $250k Arbitrum) is a direct, measured forecast of which swap the agent should wait for.

## Locked sentence

Base and Arbitrum hold the same WETH/USDC pair with opposite depth, so a profitable back-run needs a ~$50k trigger on Base but ~$250k on Arbitrum. Approvals have no measured predictive value yet.
