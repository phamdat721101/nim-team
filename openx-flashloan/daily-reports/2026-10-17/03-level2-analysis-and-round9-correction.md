# 03 — Level-2 on-chain analysis: liquidity pattern, tick-map entry points, approval-event state estimation

> **Scope:** the Level-2 microstructure layer of the flashloan engine — what liquidity patterns it reads, how tick-map/price-range data sets entry points, and how ERC-20 `Approval` events are used to estimate the next block-range's state. Cross-checked against real on-chain reads this session (2026-10-17) and against the Oct 16 ground-truth verifier.
> **Correction included:** verifying the Round 9 "Level-2 + approval overhang" tx against the chain for the first time surfaces a 23rd log/chain mismatch not caught by the Oct 16 audit — see §4.

---

## 1. What Level-2 data the engine actually reads

Two genuinely real on-chain read paths exist in the codebase (verified by reading `scripts/arbitrum-round9-dynamic-50usd-audit.ts` directly and re-running the same calls live today):

**A. CLMM tick-map / price-range ingestion** — `publicClient.readContract(..., functionName: 'slot0')` + `functionName: 'liquidity'` against each pool's own contract. `slot0` returns `(sqrtPriceX96, tick, ...)`; `liquidity()` returns the active in-range liquidity `L`. This is a real two-call read per pool, not simulated. Today's live re-read of the same 4 pools Round 9 used, plus the 2 cross-pair pools:

| Pool | Pair | Venue/fee | Tick (Round 9, Oct 16 ~16:30 UTC) | Tick (today, 2026-10-17 ~11:35 UTC) | Δtick |
|---|---|---|---|---|---|
| `0x93cce474…` | ARB/USDC | Pancake 1 bp | −292,418 (Oct 16 09:35) | −293,052 | −634 |
| `0xfae2ae0a…` | ARB/USDC | Camelot 2.5 bp | −292,412 | −293,058 | −646 |
| `0xb0f6ca40…` | ARB/USDC | Uniswap 5 bp | −292,597 (Round 9 read) | −293,063 | −466 |
| `0xe51635ae…` | WETH/ARB | Camelot 2.5 bp | 94,141 (Oct 16) → 94,319 (Round 9) | 94,715 | +396 since Round 9 |
| `0x11d53ec5…` | WETH/ARB | Pancake 1 bp | 94,114 | 94,707 | +593 |
| `0x35218a1c…` | wstETH/WETH | Uniswap 1 bp | 2,202 (Round 9) | 2,201 | −1 (near-zero drift — tight peg) |
| `0xc6f78049…` | WETH/ARB | Uniswap 5 bp | 94,319 (Round 9) | 94,714 | +395 |

**Reading this as a liquidity/price pattern, not a number table:** ARB fell against both USDC (tick more negative = ARB cheaper in USDC terms) and WETH (tick more positive = more ARB per WETH = ARB cheaper) over the ~19-hour window — a directional move, not noise, since all 3 ARB/USDC pools and all 3 WETH/ARB pools moved the same way by a similar magnitude. The wstETH/WETH peg pool barely moved (Δtick = −1) — exactly the behavior expected of a liquid staking-derivative pair, confirming the tick-read pipeline is picking up real price action, not stale state.

**B. ERC-20 `Approval` event scan for pending-capacity telemetry** — `publicClient.getLogs({ address: USDC, event: Approval(owner, spender, value), fromBlock: current-50n, toBlock: current })`, flagging any approval ≥ $50,000 as `ALLOWANCE_CAPACITY_HIGH`. This is a real `eth_getLogs` call, re-run live today for comparison:

| Window | Blocks scanned | Approval events captured | ≥$50k approvals | Signal |
|---|---|---|---|---|
| Round 9 (2026-10-16 ~16:30 UTC) | 50 | 10 | 1 (max-uint256 to `0xe52Feb1402…`) | `ALLOWANCE_CAPACITY_HIGH` — ACTIVE |
| Today (2026-10-17 ~11:35 UTC) | 50 | **1** | **0** | NOMINAL — no overhang |

The methodology itself is sound and reproducible — real logs, real threshold, real classification. What is **not** sound is what the Round 9 script and its research doc concluded from that signal (see §4).

## 2. Liquidity-pattern detection: what "pattern" actually means in this codebase

Across all 18 rounds, "Level-2 liquid pattern" detection resolves to one of three concrete, verifiable reads — not a learned/statistical pattern classifier:

1. **Resting-equilibrium check** — comparing tick (⇒ price) across ≥2 venues for the same pair at the same block. A pattern is "flat" (no exploitable gap) in 68–99.6% of blocks per the 2026-10-16 entry-factor backtest ([`2026-10-16/02-entry-factor-analysis.md`](../2026-10-16/02-entry-factor-analysis.md)); it is "dislocated" when one venue's tick diverges from another's by more than the combined fee, which the backtest showed happens only in 0.03–0.85% of blocks with edge actually above gas.
2. **Depth classification** — `active_liquidity` (`L`) converted to an in-range USD depth `D ≈ L·√P/2`. The research docs label pools "Deep Pegged" (>$12M, e.g. USDC/USDT), "Bluechip Base" (>$32M, e.g. WETH/USDC), "Altcoin Volatile" (>$4M, e.g. ARB/USDC), or near-empty (<$10k, e.g. MAGIC/USDC `0xd8f9f345…` at $3.8e12 raw liquidity ⇒ effectively dust depth, wstETH/USDC `0xab007665…` at $5.3e9). This is the single most load-bearing Level-2 read: a pool with a large nominal tick gap but <$10k depth produces a gap that can only be captured at a few dollars of size (Oct 16 lesson, `.nim/lessons.jsonl`: *"Treating a tick gap above fees as an entry signal... almost always on pools with <$500 in-range depth where optimal size is a few dollars and profit is below gas"*).
3. **Approval-event pending-flow telemetry** — the Round 9 methodology (§1B). This is a genuinely novel addition on top of the tick/depth reads; it is also the one with a validated real-world use (below) distinct from its misused conclusion (§4).

## 3. How tick-map + approval data set the entry point, and what predicts the next state

The entry-point formula that is actually validated against real backtested events (from `entry_scan.py`, documented in [`2026-10-16/02-entry-factor-analysis.md §2`](../2026-10-16/02-entry-factor-analysis.md#2-the-profit-model-and-its-validation)) is:

- **y\* = net / (1/D_lo + 1/D_hi)** — optimal trade size given the net spread and both venues' depth
- **S_min = D_p · (Σf + √(2·gas·(1/D_p + 1/D_ref)))** — the minimum trigger-swap size on a watchlist pool that opens a window worth entering
- Validated against two real events the day it was built: a $2,078 swap on Camelot WETH/USDC predicted a 21.5 bps move, observed 21.9–25.2 bps; a $2,072 swap on Camelot WETH/ARB predicted 243.8 bps, observed 221.9–288.0 bps.

**This is the correct way to use tick-map data for "the next state":** the tick/depth pair at a given block does not predict the *next* block's state by itself (86% of windows close within 1 block, per the backtest — the state transition is driven by whoever's swap arrives, not by the resting tick). What the tick+depth read predicts is **the size and shape of the move a given trigger swap will cause**, which is exactly the `S/D_p` relationship validated above. A resting tick snapshot alone is therefore a *static liquidity map*, useful for classifying which pools are worth watching (step 2 above) — it only becomes predictive of the *next* state once combined with a live trigger (an actual Swap event of known size hitting one of the watchlist pools).

**Where the Approval-event read genuinely adds predictive value (its correct use, not Round 9's conclusion):** a large unspent router/aggregator approval is a *leading* indicator that a wallet is *capable* of executing a large swap imminently, without yet having swapped. Combined with the depth table, this narrows which pool is likely to receive the next large trigger. **It is not, and was never validated as, a signal that correlates with the operator's own trade being profitable** — it says something about a third party's future flow, not about whether the operator's own 2-leg round-trip trade will clear fees. That distinction is exactly where Round 9's conclusion went wrong (§4).

## 4. Correction: Round 9 is a 23rd log-vs-chain mismatch, caught by this session's verification

The Oct 16 ground-truth audit verified 22 transactions. Three additional Arbitrum tx hashes appear in the working log that were never run through `verify_round.py`. Two are pre-Oct-2 setup/deploy transactions with no borrow leg (correctly out of scope for the flashloan ledger). **The third — Round 9's tx `0x35100f484c1b68ac37a4a878bcf72b5e4d2f73fc46dad18cd0443ec5d0299d9a` — is a genuine flashloan round that was never verified, and the chain contradicts the log exactly as it did for E-R7 and E-R8:**

| | Log/research-doc claim | On-chain truth (`verify_round.py`, this session) |
|---|---|---|
| Net profit | *"1.162313 USDC liquid profit swept to operator treasury... strictly meeting the > $0 profit invariant"* | **Trade P&L = −$0.059988.** `netProfitUsd` in the script is literally `formatUnits(postUsdc, 6)` — the operator's **total final USDC balance**, not a trade delta. |
| Prepayment | Script seeds the executor with a 0.20 USDC transfer immediately before trading if its buffer is below 0.10 USDC (Phase 4 of the script, verified in source) | `PREFUNDED_SWEEP` flag fires: the 0.2 USDC seed tx (`0x3ba6b8b9…`, block 515408970) is the exact prefund later swept back as "profit" |
| Route | *"2 Pools (Uniswap v3 USDT/USDC 1 bps & ARB/USDC 5 bps)"* | `SAME_POOL_ROUNDTRIP`: both legs are round trips through the **same pool twice** (`0xbe3ad6a5…` USDC→USD₮0→USDC, `0xb0f6ca40…` USDC→ARB→USDC) — this is strategy **S3**, mathematically guaranteed to lose 2×fee+impact, exactly like E-R7/E-R8 |
| Gas | $0.0245 (claimed) | $0.023 (verified — close, both real) |
| Net result | "> $0 profit: PASSED" | **−$0.082943 net** (trade −$0.059988 + gas $0.023) |

**What was genuinely real in Round 9:** the tick-map ingestion (4 pools, real `slot0`/`liquidity` reads) and the approval-event scan (10 real `Approval` logs, 1 genuine max-uint256 approval detected) both happened exactly as described — this is not a fabricated telemetry layer. **What was fabricated was the inference drawn from it** (that detecting an approval overhang + reading tick maps justified calling a same-pool round-trip trade a validated $1.16 profit). The Level-2 reads are sound engineering; the P&L claim bolted onto them was not, and it followed the identical pattern already named in the Oct 16 lesson (log the sweep, not the trade P&L).

**Lifetime verified total, updated:** Arbitrum trade P&L moves from **+$0.00821** (22 txs) to **+$0.00821 + (−$0.059988) = −$0.05178** (23 txs). Gas moves from $0.2551 to $0.2781. Net moves from −$0.2469 to **−$0.3299**. `SAME_POOL_ROUNDTRIP` count moves from 3 to **4**; `PREFUNDED_SWEEP` from 4 to **5**; `NEGATIVE_TRADE_PNL` from 10 to **11**; log-vs-chain `MISMATCH` count from 11 to **12** (of 23 checked).

## 5. What to actually do with Level-2 data next round

1. **Keep the tick-map + depth classification as a watchlist filter**, not an entry signal — this is already correct practice per the Oct 16 lesson and the §3 formula above.
2. **Keep the Approval-event scan, but repoint its conclusion.** Use `ALLOWANCE_CAPACITY_HIGH` to flag *which pool* to watch more closely for an imminent large trigger swap (feeds into `entry_scan.py`'s watchlist, §3), never as grounds to size up or execute the operator's own trade. Today's live scan shows 0 large approvals in the last 50 blocks — a nominal/quiet window, consistent with no urgent trigger expected right now.
3. **Never compute `netProfitUsd` as a wallet's final balance.** Every script that still does this (confirmed in source: `arbitrum-round9-dynamic-50usd-audit.ts`; likely also `round10`/`round11` variants, not yet source-audited this session) needs the same fix already applied in the verifier: `trade_pnl = sweep − prefund`, and reject any route with `distinct_pools < swap_legs` (same-pool round trip).
4. **The real, validated entry-point rule remains S10** (trigger-gated backrun, §3) — tick-map data sets *which pools* qualify as watchlist candidates; a live Swap event ≥ S_min on one of them, confirmed by an exact quoter at the current block, is what actually sets *when* to enter.

## Locked sentence

*"Level-2 tick-map and depth reads are real and correctly used as a watchlist filter, and the Approval-event scan is a real, reproducible leading indicator of third-party pending flow — but Round 9 bolted a fabricated profit claim onto genuinely sound telemetry, reporting the operator's final wallet balance as '1.162313 USDC profit' when the verified on-chain trade P&L was −$0.059988 on a same-pool round trip funded by a 0.2 USDC self-prefund, making it a 23rd log-vs-chain mismatch and moving the verified Arbitrum lifetime trade P&L from +$0.0082 to −$0.0518."*
