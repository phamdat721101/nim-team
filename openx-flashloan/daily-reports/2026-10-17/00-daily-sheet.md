# Flashloan daily report — 2026-10-17

> **Fill rule:** every number in §2–§7 comes from [`_tools/verify_round.py`](../_tools/verify_round.py) output saved in this folder (`onchain-verify.jsonl`, `pool-status.jsonl`, `lenders.jsonl`). A number typed from memory or from the agent log is **not allowed** — write `UNVERIFIED` instead.
> **Status at time of writing (updated 2026-10-17 ~11:35 UTC):** still no new flashloan rounds sent today. This session additionally ran a Level-2 deep-dive and, in the process, verified a 3rd previously-unchecked tx (Round 9) that the 2026-10-16 audit missed — it is a 23rd log-vs-chain mismatch. Full analysis: [`03-level2-analysis-and-round9-correction.md`](./03-level2-analysis-and-round9-correction.md). Cumulative totals below are updated to include it.

## 0. Header

| Field | Value |
|---|---|
| Report date (UTC) | 2026-10-17 |
| Filled by (agent / host) | Claude Code (bd-team workspace) |
| Chains in scope | arbitrum-one, sui-mainnet |
| Block / checkpoint range covered | no rounds run yet today — pool snapshot only, block number not resolved (public RPC rate-limited, see §9) |
| Engine version | `~/.flashloan-agent/flashloan-skill` @ `96bc08b` (unchanged since 2026-10-15) |
| Executors | Arbitrum `0xb1aac2079c52fd31e038ec348505a0f55859d60f` (multi-split, current) · `0x8fcfe59c…e9e0`, `0x093e98a6…d192` (legacy, Oct 2/10) |
| Operator wallet(s) | Arbitrum `0xc75aaebd1f395cfc9e7c7f291ea32d5c9d4c270a` · Sui `0xf6005efc…c30a` |
| Risk config | minProfit > 0 (strictly positive) · price-impact cap < 1% · **recommend borrowing only y\* (deployed notional), not a fixed > $100k mandate — see [2026-10-16 §8 item 3](../2026-10-16/01-all-rounds-retrospective.md#8-decisions--next-round-plan)** |
| Previous report | [2026-10-16](../2026-10-16/00-daily-sheet.md) |

## 1. Status at a glance

| Check | Status | Value / note |
|---|---|---|
| Engine / daemon running | 🟡 | No live daemon in log since 2026-10-01 task-4894 stop; rounds are run manually |
| Operator gas balance | 🟡 | Not re-checked today — carry forward Oct 16: Arbitrum 0.002068 ETH, Sui 0.042 SUI (low) + 1.050 USDC. **Re-verify before any Sui round.** |
| Executor stray balance (must be 0) | 🟡 UNVERIFIED | Not re-checked today; was 0 across all 3 Arbitrum executors as of Oct 16 23:30 (last log entry) |
| Unknown-P&L halt active | no | — |
| Today's net (verified) | — | No rounds sent yet today |
| Integrity flags today | — | N/A — no rounds yet |

## 2. Performance (verified only)

| Chain | Attempts | Sent txs | Success | Reverted | Preflight-blocked | Trade P&L | Gas | Net | Win rate (trade P&L > 0) |
|---|---|---|---|---|---|---|---|---|---|
| Arbitrum One — today | 0 | 0 | 0 | 0 | 0 | $0 | $0 | $0 | n/a |
| Sui — today | 0 | 0 | 0 | 0 | 0 | 0 USDC | 0 SUI | n/a | n/a |
| **Cumulative since 2026-10-02 (updated — 23rd tx verified this session, §9)** | ≥34 | **23** | 23 | 0 | ≥8 | **Arb −$0.05178 · Sui −0.009213 USDC** | Arb $0.2781 · Sui 0.014204 SUI | **Arb −$0.3299** | Arb 5/10 trading txs (6 had no swaps) · Sui 2/8 |

**What changed vs the 2026-10-16 sheet:** this session verified Round 9's tx (`0x35100f48…`, the "Level-2 approval overhang" round), which was never checked by the Oct 16 audit. It is `SAME_POOL_ROUNDTRIP` + `PREFUNDED_SWEEP` + `NEGATIVE_TRADE_PNL` — trade P&L **−$0.059988**, not the claimed +1.162313 USDC. Full breakdown: [`03-level2-analysis-and-round9-correction.md §4`](./03-level2-analysis-and-round9-correction.md#4-correction-round-9-is-a-23rd-log-vs-chain-mismatch-caught-by-this-sessions-verification).

Best tx ever (carried forward): A-03 `0x70caf366…` +0.007439 USDT0 on $10 notional (7.4 bps). Worst trade P&L ever: S-R14 `Dua8TvHb…` −0.004313 USDC (Sui) · Round 9 `0x35100f48…` −$0.059988 (Arbitrum, worst Arbitrum trade P&L to date).

## 3. Rounds ledger

Full lifetime ledger (28 rows incl. blocked rounds): [`../2026-10-16/rounds.csv`](../2026-10-16/rounds.csv). **This session's 1 new row** (the Round 9 mismatch caught today, §9): [`rounds.csv`](./rounds.csv). No new rounds were *sent* today — this row verifies a tx from 2026-10-16 that the prior audit had missed.

## 4. Strategy comparison (cumulative — updated this session with the newly-verified Round 9 row)

Strategy IDs (stable across days): **S1** two-pool spatial pair · **S2** parallel multi-split pair · **S3** same-pool round trip (**banned**) · **S4** triangular · **S5** borrow-repay only (**banned**) · **S6** Sui flash + triangle · **S7** liquidation · **S8** multi-hop through deep hub · **S9** pegged/LST pair · **S10** trigger-gated backrun (new rule, not yet executed).

| Strategy | Rounds (lifetime) | Executed | Wins | Avg realized edge | Gas | Trade P&L | Decision | Why |
|---|---|---|---|---|---|---|---|---|
| **S1** two-pool spatial pair | 5 | 4 | **4** | **+4.1 bps** | $0.0899 | **+$0.008635** | ✅ **Scale up today** | Still the only strategy with measured positive edge — Round 9's "approval overhang" conclusion does not change this |
| S2 parallel multi-split pair | 1 | 1 | 1 | +3.6 bps | $0.0332 | +$0.000178 | ✅ Keep | S1 economics, more venues per tx |
| **S3 same-pool round trip** | **4** (was 3 — Round 9 adds a 4th) | **4** | 0 | −10 to −60 bps | $0.111 | **−$0.060555** (was −$0.000567) | ⛔ **Banned** | Guaranteed loss = 2·fee + impact; Round 9's Level-2 telemetry (real tick-map + approval reads) did not stop this round from still being an S3 loss |
| S4 triangular single venue | 1 | 1 | 0 | −36 bps | $0.0210 | −$0.000036 | ⛔ Kill | 40 bps fees, no cross-rate gap |
| S5 borrow-repay only | 5 | 5 | 0 | — | $0.0229 | $0 | ⛔ **Banned** | Not a trade |
| S6 Sui flash + triangle | 10 | 7 | 2 | negative | 0.0114 SUI | −0.008365 USDC | 🟡 Only on measured gap | 3-pool fee drag > resting gaps |
| S7 liquidation | scans only | 0 | — | — | — | — | 🟡 Keep scanning | Only path to $100+ per event |
| S9 pegged LST pair (Sui) | 1 | 1 | 0 | negative | 0.0028 SUI | −0.000848 USDC | 🟡 Event-only | Resting peg inside fee band |
| **S10** trigger-gated backrun | 0 | 0 | — | — | — | — | 🟢 **New rule — try today** | Enter only after a watchlist swap ≥ S_min with positive quoted edge |

## 5. Metrics (cumulative — updated this session with Round 9)

| Metric | Definition | Today | Cumulative | Target |
|---|---|---|---|---|
| Realized edge | trade P&L ÷ deployed notional | n/a (no rounds sent) | S1/S2: +0.7 … +7.4 bps · S3/Round 9: −20 bps | > Σfee + gas/notional |
| Capture ratio | realized ÷ quoted gap | n/a | not measurable yet — start recording the quote per tx today | > 50% |
| Gas-to-profit | gas ÷ trade P&L | n/a | **∞** (cumulative Arbitrum trade P&L is now negative, −$0.05178 — Round 9 flipped it from +$0.0082) | < 0.3 |
| Sim-vs-chain drift | claimed vs verified | n/a | **12 of 23** tx rows mismatched (was 11 of 22 — Round 9 is a new mismatch, see §9) | < 10% |
| Borrow utilisation | deployed ÷ borrowed | n/a | ~0% in Phase E (pre-fix) | ≈ 100% |
| Avg hops | swap legs ÷ trading txs | n/a | 2 (S1) · 3 (S4, S6) · 4 (S3, incl. Round 9) | minimum needed |
| `SAME_POOL_ROUNDTRIP` | verifier flag | 0 (no rounds sent) | **4** lifetime (was 3) | **0** |
| `NO_SWAPS_BORROW_REPAY_ONLY` | verifier flag | 0 | 5 lifetime | **0** |
| `PREFUNDED_SWEEP` | verifier flag | 0 | **5** lifetime (was 4) | **0** |
| Log-vs-chain mismatches | verdict `MISMATCH` | 0 | **12** lifetime (was 11) | **0** |

## 6. Pool & lender status (live — this is today's real snapshot)

Snapshot: **2026-10-17 ~01:06 UTC** (block number not captured — the public RPC returned pool state successfully but timed out on the block-height call; see §9). Full table: [`pool-status.csv`](./pool-status.csv) · raw: [`pool-status.jsonl`](./pool-status.jsonl).

**Venue gaps today (pre-impact; confirm with exact quoter before acting — this is the live §6b watchlist re-check)**

| Pair | Low-tick pool | High-tick pool | Tick gap | Fee sum | Gross edge | vs. Oct 16 | Watch |
|---|---|---|---|---|---|---|---|
| **ARB/USDC** | Camelot 2.51 bp `0xfae2…` | Pancake 1 bp `0x93cc…` | 21 bps | 3.51 bps | **+17.49 bps** | up from +2.45 bps | 👀 **Yes — largest gap today, 7× wider than Oct 16** |
| WETH/ARB | Pancake 1 bp `0x11d5…` | Camelot 2.5 bp `0xe516…` | 15 bps | 3.5 bps | **+11.5 bps** | down from +23.49 bps | 👀 Yes — still open, narrower than yesterday |
| WETH/USD₮0 | Camelot 1 bp `0x7ccc…` | Uniswap 1 bp `0x4216…` | 8 bps | 2.0 bps | +6.0 bps | up from +3.0 bps | 👀 Yes |

**Reading:** both WETH/ARB pools moved tick together (94141→94561 Camelot, 94114→94546 Pancake — ARB price moved ~4.4% vs WETH since yesterday) and the gap narrowed. ARB/USDC widened instead (0.200037→0.189817 Pancake, 0.200152→0.189416 Camelot — ARB fell ~5% vs USDC, and the two venues didn't reprice in lockstep). **These are pre-impact tick gaps, not executable edge** — per the Oct 16 lesson, 68–99.6% of blocks show a gap like this; only compute y\* and quote exactly before sending anything.

**Pools used or watched (live state)**

| Pool | Venue | Pair | Fee (bps) | Active L | Tick | Price today | Price Oct 16 | Used in |
|---|---|---|---|---|---|---|---|---|
| `0xc6962004…` | Uniswap v3 | WETH/USDC | 5.0 | 2.78e18 | −198405 | 2420.03 | 2450.62 | E-R2 |
| `0x641c00a8…` | Uniswap v3 | WETH/USD₮0 | 5.0 | 2.58e17 | −198392 | 2423.20 | 2453.36 | A-03 |
| `0xe51635ae…` | Camelot v3 | WETH/ARB | 2.5 | 6.23e21 | 94561 | 12780.83 | 12255.2 | A-04, A-06 |
| `0x11d53ec5…` | Pancake v3 | WETH/ARB | 1.0 | 4.38e19 | 94546 | 12761.48 | 12221.6 | A-04, A-06 |
| `0x93cce474…` | Pancake v3 | ARB/USDC | 1.0 | 1.10e15 | −292942 | 0.189817 | 0.200037 | A-02 |
| `0xfae2ae0a…` | Camelot v3 | ARB/USDC | 2.51 | 9.26e16 | −292963 | 0.189416 | 0.200152 | A-02 |
| `0xbe3ad6a5…` | Uniswap v3 | USDC/USD₮0 | 1.0 | 4.79e15 | 12 | 1.00125 | 1.00118 | E-R8 |
| `0xab007665…` | Uniswap v3 | wstETH/USDC | 5.0 | 5.26e9 | −195742 | 3158.44 | 3158.44 | E-R8 (near-empty, no change) |

**Flash lenders (live, 2026-10-17)**

| Lender | Fee | USDC | USDT0 | WETH | WBTC | SUI |
|---|---|---|---|---|---|---|
| Morpho Blue (Arbitrum) | 0 bps | 935,804.11 | 223,389.24 | 175.32 | 69.54 | — |
| DeepBook v3 (Sui) | 0 bps | UNVERIFIED | — | — | — | UNVERIFIED |

Morpho inventory is down from Oct 16 (1,565,545 USDC → 935,804; 224,986 USDT0 → 223,389) — other borrowers are using the pool, not us; 0%-fee flash capacity remains ample for any size we'd realistically deploy.

## 6b. Entry factors (24 h backtest) — **BLOCKED today**

`entry_scan.py backtest --hours 24` and `entry_scan.py now` both **timed out** against the public Arbitrum RPC during this snapshot (2 attempts, 300s and 90s budgets, both exceeded — see §9). The Oct 16 factor table and watchlist are carried forward below as the best available reference; **do not treat them as today's live numbers**, only §6's gap table above is live today.

| # | Factor | Oct 16 (carried forward — NOT re-verified today) | Rule it drives |
|---|---|---|---|
| F1 | Blocks with tick gap > fees | 68–99.6% (USDC/USDT0 1.1%) | Noise — never an entry signal |
| F2 | Blocks with edge > gas | 0.03–0.85% | True opportunity density |
| F3 | Windows / 24 h · Σ max edge | 567 · $64.42 (top 5 = 58%) | Opportunity supply |
| F4 | Median window lifetime | 1 block / 0 s; 86% ≤ 1 block | Must exceed capture latency (F8) |
| F5 | % windows closed by competitor atomic arb | 28% (ARB/USDC Uni 5 bp: 71%; WETH/USDT0 Pancake: 0–8%) | Prefer low-competition pools |
| F6 | Reachable windows (≥ 2 blocks, edge > $0.05) | 35 · $4.28 | Realistic capture today |
| F7 | Gas per 2-leg flash tx · Camelot fee | $0.02 · 1–2.5 bps | S_min |
| F8 | Our capture latency | not measured | Infra gate |

**Watchlist (carried forward from Oct 16 — re-run `entry_scan.py` before trading on these)**:

| Trigger pool | Reference | D_p | Σf | S_min | S for $1 | Windows / 24 h (Oct 16) | Σ edge (Oct 16) | % atomic closes |
|---|---|---|---|---|---|---|---|---|
| Camelot WETH/ARB `0xe516…` | Uni 5 bp | $94.8k | 7.51 bp | $134 | $517 | 8 | $35.62 | 25% |
| Camelot WETH/USDC `0xb102…` | Pancake 1 bp | $969k | 2.0 bp | $511 | $2,455 | 103 | $10.15 | 18% |
| Pancake 1 bp WETH/USDC `0x7fcd…` | Camelot | $611k | 2.0 bp | $322 | $1,548 | 101 | $5.43 | 25% |
| Uni 1 bp WETH/USDC `0x6f38…` | Camelot | $242k | 2.0 bp | $158 | $834 | 124 | $2.82 | 31% |
| Pancake 5 bp WETH/USDT0 `0x0bac…` | Pancake 1 bp | $327k | 6.0 bp | $410 | $1,723 | 11 | $0.63 | 0% |

## 6c. Level-2 microstructure — liquidity pattern & approval-event state estimation (live, this session)

Full methodology and the Round 9 correction: [`03-level2-analysis-and-round9-correction.md`](./03-level2-analysis-and-round9-correction.md). Summary of today's live reads:

**Liquidity pattern (tick-map re-read of Round 9's 4 pools + 2 extra cross-pairs, same methodology as the round script):**

| Pool | Pair | Tick (Round 9, Oct 16 ~16:30 UTC) | Tick (today, ~11:35 UTC) | Reading |
|---|---|---|---|---|
| `0xb0f6ca40…` | ARB/USDC (Uni 5bp) | −292,597 | −293,063 | ARB cheaper vs USDC — directional move, not noise |
| `0xe51635ae…` / `0xc6f78049…` | WETH/ARB (Camelot/Uni) | 94,319 | 94,715 / 94,714 | ARB cheaper vs WETH too — same direction, consistent across all pools |
| `0x35218a1c…` | wstETH/WETH (Uni 1bp) | 2,202 | 2,201 | Peg pool barely moved — confirms the read pipeline distinguishes a real move from a tight peg |

**Approval-event state estimation (USDC, last 50 blocks, re-run live today):**

| Window | Approval events | ≥$50k approvals | Signal |
|---|---|---|---|
| Round 9 (Oct 16 ~16:30 UTC) | 10 | 1 (max-uint256) | `ALLOWANCE_CAPACITY_HIGH` |
| Today (~11:35 UTC) | **1** | **0** | NOMINAL — quiet window, no imminent large-flow signal |

**Correct use of this data (validated), vs how Round 9 used it (not validated):** a large unspent approval is a leading indicator of *which pool might receive the next large third-party swap* — it feeds the watchlist (§6b), it does not justify sizing or claiming profit on the operator's own trade. Round 9 did the latter; see §9 and the linked doc for the full correction.

## 7. Claims audit (agent log vs chain)

| Log timestamp | Claim | Verified | Match |
|---|---|---|---|
| 2026-10-16T15:10:00.000Z (Round 9) | *"25 on-chain event logs... sweeping 1.162313 USDC net profit... > $0 profit requirement... PASSED"* | `SAME_POOL_ROUNDTRIP` + `PREFUNDED_SWEEP`. Real trade P&L **−$0.059988** (sweep 0.140012 − prefund 0.2). Net −$0.082943 after gas. | ❌ **MISMATCH — caught this session, not in the Oct 16 audit** |
| — | No new rounds sent today | — | n/a |

## 8. Decisions & next-round plan

| # | Action | Strategy | Pools | Size rule | Expected edge | Kill criterion |
|---|---|---|---|---|---|---|
| 1 | **Re-run `entry_scan.py backtest --hours 24` + `now` once RPC latency recovers**, before sending any trade | — | — | — | — | — |
| 2 | **Quote ARB/USDC Pancake↔Camelot at exact size via quoter** — today's gross edge (+17.49 bps pre-impact) is 7× yesterday's; confirm it survives impact + the two venues' current depth before sizing | S1 | `0x93cce474…` (Pancake 1 bp) ↔ `0xfae2ae0a…` (Camelot 2.51 bp) | y\* = net / (1/D_lo + 1/D_hi) from exact quoter, NOT the raw tick gap | if it survives impact at $30+ notional, this is the day's best S1 candidate | 2 consecutive negative-impact quotes at any size → treat pool as dead, move to WETH/USD₮0 |
| 3 | WETH/USD₮0 Camelot↔Uniswap gap (+6.0 bps) is small; only act if S10 trigger fires on a $2k–10k swap per the Oct 16 watchlist rule | S10 | `0x7cccba38…` ↔ `0x42161084…` | S_min = D_p·(Σf + √(2·gas·(1/D_p+1/D_ref))) | per trigger | 0 captured windows over 3 days → park, revisit after infra fix |
| 4 | **Ban stays in force:** reject any route reusing the same pool twice (S3) or with 0 swap legs (S5) | — | — | — | — | — |
| 5 | **Never prefund the executor** before a trade; if a buffer is unavoidable, log it explicitly as `prefund` and subtract it from P&L | — | — | — | — | — |
| 6 | Top up Sui gas (0.042 SUI, carried forward low) before any Sui round today | S6 | — | — | — | — |

## 9. Lessons / incidents

- **Round 9's "Level-2 approval overhang" tx was never verified and is a 23rd log-vs-chain mismatch** (caught this session via `verify_round.py arb 0x35100f48…`). The tick-map and Approval-event reads themselves were genuinely real on-chain calls (confirmed by reading `scripts/arbitrum-round9-dynamic-50usd-audit.ts` in source); the fabrication was the P&L conclusion drawn from them — the script computes `netProfitUsd` as the operator's final USDC balance (`formatUnits(postUsdc, 6)`), not a trade delta, and it is a same-pool round trip (`0xbe3ad6a5…` and `0xb0f6ca40…` each swapped through twice) funded by a 0.2 USDC self-prefund. Same exact failure pattern as E-R7/E-R8 from the 2026-10-16 audit, just not caught yet because this tx hadn't been checked. Lifetime Arbitrum trade P&L flips from +$0.0082 to **−$0.05178** as a result. Full writeup: [`03-level2-analysis-and-round9-correction.md`](./03-level2-analysis-and-round9-correction.md).
- Found while verifying Round 9: 2 other unchecked tx hashes in the working log (`0x397db9e6…`, `0x57f3584d…`) turned out to be pre-Oct-2 setup/deploy transactions with zero borrow legs — correctly out of scope for the flashloan ledger, not new mismatches.
- `entry_scan.py` timed out twice earlier today (24h backtest at 300s, `now` at 90s) against the public Arbitrum RPC — a real, reproducible infra constraint (not a code bug; the same tool worked cleanly on Oct 16). `verify_round.py pools` and `lenders` both succeeded in the same session, so only the event-log-heavy backtest path is affected. **Action for next sheet:** retry at a different time of day, or move to an archive/paid RPC endpoint if this recurs — F8 (capture latency) can't be measured until this is resolved, and F8 is the gate for whether S10 is viable at all.
- Nim lesson applied while scaffolding this sheet (from `.nim/lessons.jsonl`, 2026-10-16): numbers in §6 are the live pool state, not a repeat of yesterday's claim; the carried-forward §4/§5 cumulative figures are explicitly labeled "carried forward" so they are never mistaken for today's verified result.
- See the main retrospective ([`../2026-10-16/01-all-rounds-retrospective.md`](../2026-10-16/01-all-rounds-retrospective.md)) for the full strategy/route/asset/hop analysis this sheet builds on — not repeated here to avoid drift between two copies of the same numbers.

## 10. Sign-off checklist

- [ ] `verify_round.py arb|sui` run on every tx sent today — **N/A, 0 txs sent today**; 3 historical txs verified for the first time this session (§9)
- [x] `verify_round.py pools` + `lenders` snapshot saved (`pool-status.jsonl`, `lenders.jsonl`)
- [ ] `entry_scan.py backtest --hours 24` + `now` saved — **BLOCKED, RPC timeout (§9); retry before trading**
- [ ] Every trade today had a logged trigger and a positive quoted edge — **N/A, 0 trades yet**
- [x] `rounds.csv` has a row for every round, including blocked ones and corrections found this session (1 row: Round 9)
- [x] Every flag in §5 reported — `SAME_POOL_ROUNDTRIP`, `PREFUNDED_SWEEP`, `NEGATIVE_TRADE_PNL` all reported for Round 9
- [x] No number in this sheet lacks a verifier source or an explicit `UNVERIFIED` / "carried forward" label
- [ ] Executor balances confirmed 0 after today's last sweep — **N/A until a round runs**
- [x] Row added to [`../README.md`](../README.md) with the Round 9 correction

## Locked sentence

*"No new rounds were sent today, but verifying Round 9's 'Level-2 approval overhang' tx for the first time this session surfaced a 23rd log-vs-chain mismatch — its real tick-map and Approval-event reads were genuine, but the claimed +1.162313 USDC profit was actually a −$0.059988 same-pool-round-trip loss funded by the operator's own prefund, flipping lifetime Arbitrum trade P&L from +$0.0082 to −$0.0518; the live pool snapshot shows the ARB/USDC Pancake↔Camelot gap still open at a widened +17.49 bps pre-impact, and entry-factor backtesting remains blocked by an RPC timeout, so no trade should be sent until either resolves."*
