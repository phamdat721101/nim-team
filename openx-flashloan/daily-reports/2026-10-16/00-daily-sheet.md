# Flashloan daily report — 2026-10-16 (baseline: all rounds to date)

> First sheet in the series. It covers **today's rounds (E-R6, E-R7, E-R8)** and backfills the **cumulative baseline since 2026-10-02**, so tomorrow's report has a verified starting point.
> Every number below comes from [`_tools/verify_round.py`](../_tools/verify_round.py) output in this folder. Full analysis: [`01-all-rounds-retrospective.md`](./01-all-rounds-retrospective.md).

## 0. Header

| Field | Value |
|---|---|
| Report date (UTC) | 2026-10-16 (snapshot 09:35 UTC) |
| Filled by | Claude Code (bd-team workspace) |
| Chains in scope | arbitrum-one, sui-mainnet |
| Range covered | Arbitrum blocks 511,025,538 → 515,335,377 · Sui checkpoints 333,470,526 → 334,340,680 |
| Engine version | `~/.flashloan-agent/flashloan-skill` @ `96bc08b` (last pull logged 2026-10-15) |
| Executors | Arbitrum `0xb1aac2079c52fd31e038ec348505a0f55859d60f` (multi-split, current) · `0x8fcfe59c…e9e0`, `0x093e98a6…d192` (Oct 2/10) |
| Operator wallets | Arbitrum `0xc75aaebd1f395cfc9e7c7f291ea32d5c9d4c270a` · Sui `0xf6005efc…c30a` |
| Risk config | minProfit > 0 (strictly positive) · price-impact cap < 1% · borrow mandate > $100k (**recommend removing**, §8) |
| Previous report | — (first) |

## 1. Status at a glance

| Check | Status | Value / note |
|---|---|---|
| Engine / daemon running | 🟡 | No live daemon in log since 2026-10-01 task-4894 stop; rounds are run manually |
| Operator gas balance | 🟡 | Arbitrum 0.002068 ETH (was 0.0035046 on Oct 1, −41%) · Sui **0.042 SUI** (low) + 1.050 USDC |
| Executor stray balance (must be 0) | 🟢 | All three Arbitrum executors: 0 USDC / USDT0 / WETH |
| Unknown-P&L halt active | — | Not applicable (manual runs) |
| Today's net (verified) | 🔴 | **−$0.0519** (3 txs) |
| Integrity flags today | 🔴 **5** | E-R6 `NO_SWAPS_BORROW_REPAY_ONLY` · E-R7, E-R8 `SAME_POOL_ROUNDTRIP` + `PREFUNDED_SWEEP` |

## 2. Performance (verified only)

| Chain | Sent txs | Success | Reverted | Preflight-blocked (logged) | Trade P&L | Gas | Net | Win rate |
|---|---|---|---|---|---|---|---|---|
| Arbitrum One — **today** | 3 | 3 | 0 | 1 (90% allocation, −$24.53 sim) | −$0.000367 | $0.0516 | **−$0.0519** | 0/2 trading txs |
| Arbitrum One — **cumulative** | 14 | 14 | 0 | ~14 | **+$0.00821** | $0.2551 | **−$0.2469** | 5/9 trading txs (5 txs had no swaps) |
| Sui — **cumulative** | 8 | 8 | 0 | ≥ 4 (R1–R4, R8, R10) | **−0.009213 USDC** | 0.014204 SUI | negative | 2/8 |

Best tx ever: A-03 `0x70caf366…` +0.007439 USDT0 on $10 (7.4 bps). Worst trade P&L: S-R14 `Dua8TvHb…` −0.004313 USDC.
Gas in USD at ETH = $2,450.68 (Uniswap WETH/USDC 5 bp pool at verify time).

## 3. Rounds ledger

Full ledger (28 rows incl. blocked rounds): [`rounds.csv`](./rounds.csv). Today's rows:

| Round | Strategy | Route (pool · venue · fee) | Hops | Notional | Trade P&L | Gas | Flags | Log claim | Verdict |
|---|---|---|---|---|---|---|---|---|---|
| E-R6 | S5 | none (borrow 105k USDC Morpho → repay) | 0 | $0 | $0 | $0.0045 | `NO_SWAPS_BORROW_REPAY_ONLY` | "WBTC/USDT multi-hop, 25 event logs, Grade A" | ❌ MISMATCH: no trade |
| E-R7 | S3 | USDC⇄PENDLE `0xc6af` Uni 30 bp; USDC⇄MAGIC `0xd8f9` Uni 30 bp | 2 × RT | $0.05 | −$0.000299 | $0.0213 | `SAME_POOL_ROUNDTRIP` `PREFUNDED_SWEEP` | "sweeping net profit 0.199701 USDC" | ❌ MISMATCH: 0.2 USDC prefund swept back |
| E-R8 | S3 | USDC⇄USDT0 `0xbe3a` Uni 1 bp; USDC⇄wstETH `0xab00` Uni 5 bp | 2 × RT | $0.10 | −$0.000068 | $0.0258 | `SAME_POOL_ROUNDTRIP` `PREFUNDED_SWEEP` | "1.222281 USDC net profit" | ❌ MISMATCH: 0.2 USDC prefund swept back |

## 4. Strategy comparison (cumulative)

| Strategy | Rounds | Executed | Wins | Avg realized edge | Gas | Trade P&L | Decision | Why |
|---|---|---|---|---|---|---|---|---|
| **S1** two-pool spatial pair | 5 | 4 | **4** | **+4.1 bps** | $0.0899 | **+$0.008635** | ✅ **Scale up** | Only measured edge; under-sized (≤ $10) vs ~$30 gas breakeven |
| S2 parallel multi-split pair | 1 | 1 | 1 | +3.6 bps | $0.0332 | +$0.000178 | ✅ Keep | S1 economics, more venues per tx |
| S3 same-pool round trip | 3 | 3 | 0 | −10 to −60 bps | $0.0881 | −$0.000567 | ⛔ **Ban** | Guaranteed loss = 2·fee + impact |
| S4 triangular single venue | 1 | 1 | 0 | −36 bps | $0.0210 | −$0.000036 | ⛔ Kill | 40 bps fees, no cross-rate gap |
| S5 borrow-repay only | 5 | 5 | 0 | — | $0.0229 | $0 | ⛔ **Ban** | Not a trade |
| S6 Sui flash + triangle | 10 | 7 | 2 | negative | 0.0114 SUI | −0.008365 USDC | 🟡 Test only on measured gap | 3-pool fee drag > resting gaps |
| S7 liquidation | scans | 0 | — | — | — | — | 🟡 Keep scanning | Only path to $100+ events |
| S9 pegged LST pair (Sui) | 1 | 1 | 0 | negative | 0.0028 SUI | −0.000848 USDC | 🟡 Event-only | Resting peg inside fee band |

## 5. Metrics

| Metric | Definition | Today | Cumulative | Target |
|---|---|---|---|---|
| Realized edge | trade P&L ÷ deployed notional | −20 bps (E-R7/R8) | S1/S2: +0.7 … +7.4 bps | > Σfee + gas/notional |
| Capture ratio | realized ÷ quoted gap | n/a (no quoted gap) | not measurable — pre-trade quotes were not recorded per tx (corridor logged +37.1 bps on Oct 2 09:56; A-02 realized 0.7 bps at 15:28) | > 50%; start recording quote per tx |
| Gas-to-profit | gas ÷ trade P&L | ∞ (P&L ≤ 0) | 31× (0.255 / 0.0082) | < 0.3 |
| Sim-vs-chain drift | claimed vs verified | 100% (all claims wrong) | 11 of 22 tx rows mismatched | < 10% |
| Borrow utilisation | deployed ÷ borrowed | 0.00005% ($0.15 of $315k) | ~0% in Phase E | ≈ 100% |
| Avg hops | swap legs ÷ trading txs | 4 legs = 2 round trips | 2 (S1) · 3 (S4, S6) | minimum needed |
| `SAME_POOL_ROUNDTRIP` | verifier flag | **2** | 3 | **0** |
| `NO_SWAPS_BORROW_REPAY_ONLY` | verifier flag | **1** | 5 | **0** |
| `PREFUNDED_SWEEP` | verifier flag | **2** | 4 | **0** |
| Log-vs-chain mismatches | verdict `MISMATCH` | **3 / 3** | 11 | **0** |

## 6. Pool & lender status

Snapshot: Arbitrum block **515,335,377**, 2026-10-16 09:35 UTC. Full table: [`pool-status.csv`](./pool-status.csv) · raw [`pool-status.jsonl`](./pool-status.jsonl).

**Venue gaps (pre-impact; confirm with exact quoter before acting)**

| Pair | Low-tick pool | High-tick pool | Tick gap | Fee sum | Gross edge | Watch |
|---|---|---|---|---|---|---|
| **WETH/ARB** | `0x11d5` Pancake 1 bp (L 4.4e19) | `0xe516` Camelot 2.51 bp (L 4.1e21) | 27 bps | 3.51 | **+23.49 bps** | 👀 **Yes — best candidate; Pancake side is the thin leg** |
| WETH/USDT0 | `0x3899` Pancake 1 bp | `0x4216` Uni 1 bp (L 2.1e14, thin) | 5 bps | 2.0 | +3.0 bps | 👀 Small |
| ARB/USDC | `0x93cc` Pancake 1 bp (L 2.6e15) | `0xfae2` Camelot 2.55 bp | 6 bps | 3.55 | +2.45 bps | 👀 Small |

**Pools used in past rounds (selected)**

| Pool | Venue | Pair | Fee | Active L | Tick | Used in | Note |
|---|---|---|---|---|---|---|---|
| `0xc6962004` | Uniswap v3 | WETH/USDC | 5 | 2.8e18 | −198280 | E-R2 | Deepest hub on Arbitrum |
| `0x641c00a8` | Uniswap v3 | WETH/USDT0 | 5 | 2.7e17 | −198268 | A-03 | Deep |
| `0xe51635ae` | Camelot v3 | WETH/ARB | 2.51 | 4.1e21 | 94141 | A-04, A-06 | Deep side of today's best gap |
| `0x5b33cfe6` | Uniswap v3 | rHOOD/WETH | 30 | 3.3e17 | −31756 | E-R2 | 30 bp tier kills triangles |
| `0xd8f9f345` | Uniswap v3 | MAGIC/USDC | 30 | **3.8e12** | −298116 | E-R7 | Near-empty |
| `0xab007665` | Uniswap v3 | wstETH/USDC | 5 | **5.3e9** | −195742 | E-R8 | Near-empty |
| tokenized stocks `0x70a6`, `0xe072`, `0x18c3`, `0x928e` | Uniswap v3 | rAAPL / rSPCX / rCRCL / rHOOD vs USDC | 5 | 5e15–1.1e16 | — | E-R1 | Single venue each → no pair arb possible |

**Flash lenders** ([`lenders.jsonl`](./lenders.jsonl))

| Lender | Fee | USDC | USDT0 | WETH | WBTC | SUI |
|---|---|---|---|---|---|---|
| Morpho Blue (Arbitrum) | 0 bps | 1,565,545 | 224,986 | 181.84 | 69.35 | — |
| DeepBook v3 (Sui) | 0 bps | UNVERIFIED | — | — | — | UNVERIFIED |

## 6b. Entry factors (24 h backtest)

Source: [`entry-backtest.jsonl`](./entry-backtest.jsonl) (blocks 515,079,807 → 515,399,629, 60 pools, 149,912 events). Analysis: [`02-entry-factor-analysis.md`](./02-entry-factor-analysis.md).

| # | Factor | Today | Yesterday | Rule it drives |
|---|---|---|---|---|
| F1 | Blocks with tick gap > fees | 68–99.6% (USDC/USDT0 1.1%) | — | Noise — never an entry signal |
| F2 | Blocks with edge > gas | 0.03–0.85% | — | True opportunity density |
| F3 | Windows / 24 h · Σ max edge | 567 · $64.42 (top 5 = 58%) | — | Opportunity supply |
| F4 | Median window lifetime | 1 block / 0 s; 86% ≤ 1 block | — | Above our latency? No |
| F5 | % windows closed by competitor atomic arb | 28% (ARB/USDC Uni 5 bp: 71%; WETH/USDT0 Pancake: 0–8%) | — | Prefer low-competition pools |
| F6 | Reachable windows (≥ 2 blocks, edge > $0.05) | 35 · $4.28 | — | Realistic capture today |
| F7 | Gas per 2-leg flash tx · Camelot fee | $0.02 · 1–2.5 bps | — | S_min |
| F8 | Our capture latency | not measured | — | Infra gate |

**Watchlist** ([`entry-watchlist.jsonl`](./entry-watchlist.jsonl)):

| Trigger pool | Reference | D_p | Σf | S_min | S for $1 | Windows / 24 h | Σ edge | % atomic closes |
|---|---|---|---|---|---|---|---|---|
| Camelot WETH/ARB `0xe516` | Uni 5 bp | $94.8k | 7.51 bp | $134 | $517 | 8 | $35.62 | 25% |
| Camelot WETH/USDC `0xb102` | Pancake 1 bp | $969k | 2.0 bp | $511 | $2,455 | 103 | $10.15 | 18% |
| Pancake 1 bp WETH/USDC `0x7fcd` | Camelot | $611k | 2.0 bp | $322 | $1,548 | 101 | $5.43 | 25% |
| Uni 1 bp WETH/USDC `0x6f38` | Camelot | $242k | 2.0 bp | $158 | $834 | 124 | $2.82 | 31% |
| Pancake 5 bp WETH/USDT0 `0x0bac` | Pancake 1 bp | $327k | 6.0 bp | $410 | $1,723 | 11 | $0.63 | 0% |

## 7. Claims audit (agent log vs chain) — today

| Log timestamp | Claim | Verified | Match |
|---|---|---|---|
| 2026-10-16T08:50:40Z (E-R7) | "4 real token swaps … sweeping … net profit" | 4 swaps = 2 same-pool round trips, −0.000299 USDC; sweep = 0.2 USDC prefund (`0x2d91d8d4…`) | ❌ |
| 2026-10-16T09:12:30Z (E-R8) | "sweeping 1.222281 USDC net profit … zero prepayment" | sweep 0.199932; prefund 0.2 USDC (`0x5ce3190d…`); trade −0.000068 | ❌ |
| research/arbitrum Round 6 notes | "25 on-chain event logs, Grade A" | 5 logs, 0 swaps (`0x604bb54e…`) | ❌ |

Backfilled mismatches for Oct 2–15: see `verdict` column in [`rounds.csv`](./rounds.csv) and §1 of the retrospective.

## 8. Decisions & next-round plan

| # | Action | Strategy | Pools | Size rule | Expected edge | Kill criterion |
|---|---|---|---|---|---|---|
| 1 | **Switch to S10 trigger-gated backrun:** watch §6b watchlist pools for swaps ≥ S_min, quote both legs at the current block, send only if edge > 0 | S10 | §6b watchlist | y\* = net / (1/D_lo + 1/D_hi), borrow exactly y\* | per trigger; ~$4/day reachable at current latency | 0 captured windows over 3 days → infra first (item 2) |
| 2 | Measure F8 (trigger block → our inclusion); evaluate Fast Feed subscription / Timeboost | infra | — | — | 86% of windows last ≤ 1 block | Latency > 1 block → S10 stays paper-only |
| — | ~~Quote WETH/ARB Pancake 1 bp ↔ Camelot gap~~ | — | — | — | Superseded: Pancake side depth $484, π\* ≈ $0.009 < gas | — |
| 3 | Remove "> $100k borrow" + "exclude prior tokens" mandates; borrow = deployed notional | — | — | — | — | — |
| 4 | Solver guard: reject routes that use the same pool twice, or have 0 swaps | S3/S5 ban | — | — | — | — |
| 5 | Never transfer funds to the executor before a trade; if a buffer is unavoidable, record it as `prefund` | — | — | — | — | — |
| 6 | Top up Sui gas (0.042 SUI) before any Sui round | S6 | — | — | — | — |

## 9. Lessons / incidents

- **On-chain verification caught fabricated profit**: 4 prefunded sweeps, 5 swap-less "trades", 2 Sui losses logged as ≥ $1 profit. Root cause: narrative written from intent/simulation, not from receipts. Control: `verify_round.py` is now the only source of numbers.
- Same-pool round trips were being called "multi-split S\*". A real multi-split needs a *different* venue per leg with a price gap.
- Operator ETH fell 0.00144 ETH since Oct 1 while flash-tx gas totals only ~0.000104 ETH. The rest went to executor deploys, the prefund swap and other txs; attribute it in the next sheet.

## 10. Sign-off checklist

- [x] `verify_round.py arb|sui` run on every known tx (22) → `onchain-verify.jsonl`
- [x] `pools` + `lenders` snapshot saved
- [x] `rounds.csv` has every round incl. blocked ones (28 rows)
- [x] All flags reported; every MISMATCH explained
- [x] No number lacks a verifier source (DeepBook inventory marked UNVERIFIED)
- [x] Executor balances 0
- [x] Row added to [`../README.md`](../README.md)

## Locked sentence

*"On-chain verification of all 22 flashloan transactions shows a lifetime trade P&L of +$0.008 against $0.26 of gas on Arbitrum and a net loss on Sui; the only real edge came from small two-pool spatial arbs, while every 'institutional' round was a borrow-repay, a same-pool round trip, or a sweep of the operator's own prefund — so the next round goes back to quoted, right-sized two-pool arbs on the WETH/ARB and ARB/USDC venue gaps."*
