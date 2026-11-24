# Flashloan daily report — 2026-10-27

> Filled from the [upgraded template](../_template/00-daily-sheet.md) (new §0b, §6c–§6e, §9 recall check). No transaction was sent today, so §2–§5 carry no new realized numbers. Rows not measured today say `UNVERIFIED` or `n/a`.

## 0. Header

| Field | Value |
|---|---|
| Report date (UTC) | 2026-10-27 |
| Filled by (agent / host) | Claude Code (Opus 5.5) · bd-team local box |
| Chains in scope | Base (8453), Arbitrum One (42161); Sui and Robinhood not refreshed |
| Block range covered | Base 53,120,605 → 53,140,237 · Arbitrum 518,622,655 (snapshot) |
| Engine version | `UNVERIFIED` (not run; MCP research tools only) |
| Executors | none invoked |
| Operator wallet(s) | Base `0x2e06…6d4e`, 0 ETH per R67 log (`UNVERIFIED` today) |
| Risk config | not exercised |
| Previous report | [2026-10-26](../2026-10-26/README.md) |

## 0b. Evidence-class gate

| Round | Class | Artifact path | Result changed with block/tick? | Reused artifacts |
|---|---|---|---|---|
| base-R66 | **PARAMETRIC** | `research/base/2026-10-26-base-round66-…/evidence/` | **NO**: shortfall 1.8817920000000044 WETH at 15 ticks | — |
| base-R67 | **PARAMETRIC** | `research/base/2026-10-26-base-round67-…/evidence/` | **NO**: same shortfall at 24 ticks | `pool-discovery.json` = R66 (sha256 `ebd106283a7a0137…`) |
| L2 review today | SNAPSHOT_MODEL | [`evidence/l2-clmm-analysis.json`](./evidence/l2-clmm-analysis.json) | yes (block-pinned) | — |

## 1. Status at a glance

| Check | Status | Value / note |
|---|---|---|
| Engine / daemon running | 🔴 | not running; last sends Oct 20 |
| Operator gas balance | 🔴 | Base 0 ETH (R67 log, `UNVERIFIED`); nothing can be sent |
| Executor stray balance | `UNVERIFIED` | not queried |
| Unknown-P&L halt active | no | — |
| Today's net (verified) | n/a | 0 sends |
| Integrity flags today | 🔴 6 | `PARAMETRIC_FORCE_SIM_REPEATED`, `UNUSED_PRINCIPAL_BOOKED_AS_SHORTFALL`, `ARTIFACT_REUSED_ACROSS_ROUNDS`, `SHELL_INTERPOLATION_CORRUPTED_FIELD`, `ASSET_ROTATION_DECOUPLED_FROM_ROUTE`, `FIXED_SPLIT_52_44` |

## 2. Performance (verified only)

| Chain | Attempts | Sent | Success | Reverted | Preflight-blocked | Trade P&L | Gas | Net |
|---|---|---|---|---|---|---|---|---|
| Base | 2 saved (R66, R67) | 0 | 0 | 0 | 2 (claimed, parametric) | n/a | n/a | n/a |
| Arbitrum | 0 | 0 | — | — | — | n/a | n/a | n/a |
| **Cumulative** | | unchanged since [Oct 20](../2026-10-20/README.md) | | | | Arb −$0.112887 · Sui −0.009213 USDC ([Oct 18](../2026-10-18/README.md)) | | Arb −$0.444033 |

## 3. Rounds ledger

[`rounds.csv`](./rounds.csv): R66, R67 plus two previously unregistered Base sessions (backlog, not audited).

| Round | Strategy | Route | Hops | Notional | Verdict |
|---|---|---|---|---|---|
| base-R66 | S7 + S8 (fixed split, force) | WETH/USDC Uni v3 5 bp ↔ 30 bp | 2 × 2 tranches | $100.4k (model) | MISMATCH: state-independent shortfall |
| base-R67 | S7 + S8 | same | 2 × 2 | $100.2k (model) | MISMATCH: same shortfall, reused discovery |

## 4. Strategy comparison

| Strategy | Executed (lifetime) | Wins | Status | Why |
|---|---|---|---|---|
| S1 two-pool pair, small | 4 | 4 | **keep** | Only verified edge |
| S7 fixed 52/44 split ≥ $100k | 0 | 0 | **kill** | Weights are constants; serial tranches through the same pools add impact |
| S8 force trade | 0 | 0 | **kill** | Cannot repay any lender at rest; produced only parametric artifacts |
| S10 trigger-gated back-run | 0 | 0 | **test next** | Model positive after a sell into the thin pool: ≥ $50k into Base 5 bp; ≥ $250k into Arb 30 bp ($627 net vs $11 into Arb 5 bp) ([02 §3](./02-level2-liquidity-ticks-and-approvals.md#3-trigger--back-run-grid-the-entry-point)) |
| S2 parallel split | 0 | 0 | **conditional** | Only on a thin non-dislocated leg (Arb sell leg) ([01 §5](./01-history-strategy-routes-and-hops.md#5-what-sets-the-number-of-hops-and-can-more-hops-reduce-slippage)) |

## 5. Metrics

No executions today; realized edge, capture ratio, gas-to-profit and drift are `n/a`. Integrity counts today: `SAME_POOL_ROUNDTRIP` 0 · `NO_SWAPS_BORROW_REPAY_ONLY` 0 · `PREFUNDED_SWEEP` 0 · log-vs-chain mismatches **2** (R66, R67). Borrow utilization claimed 96% (model; 1.8 WETH idle).

## 6. Pool & lender status

[`pool-status.csv`](./pool-status.csv) (4 pools). Lenders from snapshots: Aave v3 Base USDC capacity 17,646,929 USDC; Aave v3 Arbitrum USDC capacity 49,945,093 USDC (raw `capacity` / 1e6). Balancer v2 Base WETH 84,395.52 per R67 (`UNVERIFIED` today).

## 6c. Level-2 state

| Chain · block | Pool (fee) | Tick | Price | Depth +10 / +25 / +50 bp | Pattern |
|---|---|---|---|---|---|
| Base 53,140,237 | 5 bp | −198,862 | 2,311.93 | $22k / $56k / $110k | DEEP_HIGH_FEE 42.3× |
| | 30 bp | −198,837 | 2,317.82 | $952k / $2.38M / $4.76M | |
| Arbitrum 518,622,655 | 5 bp | −198,867 | 2,310.94 | $89k / $222k / $448k | DEEP_LOW_FEE 5.7× |
| | 30 bp | −198,841 | 2,316.76 | $16k / $39k / $78k | |

| Chain | Spot gap | Round-trip fee | Net at rest | Break-even trigger |
|---|---|---|---|---|
| Base | 25 ticks / 25.46 bps | 35 bps | −9.54 bps | $25k–$50k sell into 5 bp (never via 30 bp) |
| Arbitrum | 26 ticks / 25.20 bps | 35 bps | −9.80 bps | $100k–$250k sell into 30 bp (best) or 5 bp |

Trigger → back-run grid: [file 02 §3](./02-level2-liquidity-ticks-and-approvals.md#3-trigger--back-run-grid-the-entry-point).

## 6d. Hops and split decision

| Question | Base | Arbitrum |
|---|---|---|
| Leg carrying the impact at $100k | buy leg, 5 bp: 22.3 bps | sell leg, 30 bp: 32.2 bps |
| Is that leg the dislocated pool? | **yes**: no hop can help; size is the lever | **no**: a split/extra hop on the sell leg can help |
| Alternative venues snapshotted | NONE | NONE (next: Pancake v3, Camelot, Uni 1 bp USDC/USDT) |
| Split solved at block, $100k | 100 / 0, gain 0 bps | 100 / 0, gain 0 bps |
| Final shape for S10 | 2 hops, 1 branch | 2 hops; sell leg split pending venue snapshots |

## 6e. Approval events

Reused [Oct 26 study](../2026-10-26/evidence/approval-experiment-arbitrum.json): 14,400 blocks; 0 trigger swaps; precision 0 / 1,085; recall UNDEFINED; 6 h file 0 bytes. Allowed use: **DESCRIPTIVE**.

## 7. Claims audit

| Claim | Verified value | Match? |
|---|---|---|
| R67 "Balancer shortfall −1.8818 WETH via local eth_call" | Parametric; no payload; 1.8 WETH is unused principal | ❌ |
| R67 "optimal back-run $2k–$42k" | Field reads `,000 to ,000 USD`; today's model: $85k at a $100k Base trigger | ❌ |
| R67 "fresh assets ALB, cbXRP, BTCB, axlUSDC, AYB" | Not in the route | ❌ |
| R67 "resting gap 24 ticks" | Signed snapshot confirms; today 25 | ✅ |

## 8. Decisions & next-round plan

| # | Action | Strategy | Pools | Size rule | Kill criterion |
|---|---|---|---|---|---|
| 1 | Watch the Base 5 bp pool for swaps ≥ $50k; on trigger, snapshot + exact quote at that block | S10 | Base 5 bp ↔ 30 bp | S\* from `l2_clmm_analysis.py` on the post-trigger snapshot | quoted edge after fee + gas ≤ 0 |
| 2 | Watch the Arbitrum 30 bp pool for sells ≥ $250k (rare); model buy-side triggers too | S10 | Arb 30 bp ↔ 5 bp | S\* from post-trigger snapshot | quoted edge after fee + gas ≤ 0 |
| 2b | Snapshot 2–3 more Arbitrum WETH/USDC(T) venues; test splitting the 30 bp exit leg for 5 bp-triggered back-runs | S10 + S2 exit leg | Arb 5 bp + alternatives | equal marginal output | gain < added fee + gas |
| 3 | Fund gas only after #1 yields a `NATIVE_SIM` with a positive result | — | — | — | — |
| 4 | Stop force-trade and token-rotation rounds; they only produce `PARAMETRIC` rows | — | — | — | owner decision on prompt |

## 9. Lessons / incidents

8 lessons committed to `.nim-memory` (6 active, 2 provisional) and mirrored to `.nim/lessons.jsonl`; 10 `contradicts` links to R64–R67 claims. Details: [file 03](./03-lessons-and-memory.md).

| Lesson recalled | Violated by this round's artifact? | Evidence | New id |
|---|---|---|---|
| `flashloan-report-parametric-sim-20261026` | **YES** (R66, R67) | [r66-r67-audit](./evidence/r66-r67-audit.json) | `flashloan-daily-20261027-recall-not-enforced` |
| `flashloan-ops-principal-basis-20261026` | **YES** | same | `…-unused-principal-shortfall` |

## 10. Sign-off checklist

- [x] §0b evidence class set; no `PARAMETRIC` number in §2–§5
- [x] §6c snapshot + `l2_clmm_analysis.py` output saved; §6d filled; §6e labeled `DESCRIPTIVE`
- [x] §9 recall-applied check filled; inferences committed provisional, no procedure activated
- [x] `rounds.csv` row for every round found (incl. 2 backlog sessions)
- [ ] `verify_round.py` on sent txs (n/a: none sent)
- [ ] `entry_scan.py backtest --hours 24`: not run (exceeds the ~1 h live-scan bound without owner approval)
- [x] Row added to [`../README.md`](../README.md) daily index

## Locked sentence

*"No trade was sent; R66 and R67 are parametric repeats of a lesson they had recalled. Today's tick maps show the only path to an edge is a trigger-gated back-run: ≥ $50k on Base, ≥ $250k on Arbitrum."*
