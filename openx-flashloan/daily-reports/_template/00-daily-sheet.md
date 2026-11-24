# Flashloan daily report — YYYY-MM-DD

> **Fill rule:** every number in §2–§7 comes from [`_tools/verify_round.py`](../_tools/verify_round.py) output saved in this folder (`onchain-verify.jsonl`, `pool-status.jsonl`, `lenders.jsonl`). A number typed from memory or from the agent log is **not allowed** — write `UNVERIFIED` instead.
> Copy this folder: `cp -r _template YYYY-MM-DD`, then fill top to bottom. Replace every `‹…›`.

## 0. Header

| Field | Value |
|---|---|
| Report date (UTC) | ‹YYYY-MM-DD› |
| Filled by (agent / host) | ‹agent name + host› |
| Chains in scope | ‹arbitrum-one / sui-mainnet› |
| Block / checkpoint range covered | ‹first› → ‹last› |
| Engine version | ‹`~/.flashloan-agent/flashloan-skill` commit› |
| Executors | ‹address(es)› |
| Operator wallet(s) | ‹address(es)› |
| Risk config | minProfit ‹…› · max gas ‹…› · daily loss cap ‹…› · price-impact cap ‹…› |
| Previous report | [‹YYYY-MM-DD›](../‹YYYY-MM-DD›/00-daily-sheet.md) |

## 0b. Evidence-class gate (fill before any number)

Every round row gets exactly one class. Only `RECEIPT` rows count as performance; `NATIVE_SIM` rows count as simulations; everything else is a claim.

| Class | Required artifact in this folder | Counts as |
|---|---|---|
| `RECEIPT` | tx hash/digest + `verify_round.py` row | realized P&L |
| `NATIVE_SIM` | executor address + calldata/PTB hash + raw `eth_call`/revm/dry-run result | simulation result |
| `SNAPSHOT_MODEL` | signed L2 snapshot + `_tools/l2_clmm_analysis.py` output | modeled opportunity |
| `PARAMETRIC` | formula sweep, constants, no payload | **claim only** |

| Round | Class | Artifact path | State-dependence check: did the result change when the block/tick changed? | Artifacts reused from another round (sha256)? |
|---|---|---|---|---|
| ‹R-n› | ‹› | ‹› | ‹yes / NO → PARAMETRIC› | ‹none / file + hash› |

## 1. Status at a glance

| Check | Status | Value / note |
|---|---|---|
| Engine / daemon running | ‹🟢/🟡/🔴› | ‹task id or "stopped"› |
| Operator gas balance | ‹🟢/🟡/🔴› | ‹ETH› · ‹SUI› |
| Executor stray balance (must be 0) | ‹🟢/🔴› | ‹token: amount› |
| Unknown-P&L halt active | ‹yes/no› | ‹reason› |
| Today's net (verified) | ‹🟢/🔴› | ‹$› |
| Integrity flags today | ‹🟢 none / 🔴 count› | ‹flags› |

## 2. Performance (verified only)

| Chain | Attempts | Sent txs | Success | Reverted | Preflight-blocked | Trade P&L | Gas | Net | Win rate (trade P&L > 0) |
|---|---|---|---|---|---|---|---|---|---|
| Arbitrum One | ‹› | ‹› | ‹› | ‹› | ‹› | ‹$› | ‹$› | ‹$› | ‹%› |
| Sui | ‹› | ‹› | ‹› | ‹› | ‹› | ‹USDC› | ‹SUI› | ‹› | ‹%› |
| **Cumulative since 2026-10-02** | | ‹prev + today› | | | | ‹› | ‹› | ‹› | |

Best tx today: ‹hash› (‹$›). Worst tx today: ‹hash› (‹$›).

## 3. Rounds ledger

One row per round in [`rounds.csv`](./rounds.csv) (blocked/simulated rounds included, `tx` empty). Inline summary:

| Round | Strategy | Route (pool · venue · fee) | Hops | Notional | Trade P&L | Gas | Flags | Log claim | Verdict |
|---|---|---|---|---|---|---|---|---|---|
| ‹R-n› | ‹S1…S9› | ‹› | ‹› | ‹$› | ‹› | ‹› | ‹› | ‹what the agent log says› | ‹OK / MISMATCH: … / loss / blocked› |

## 4. Strategy comparison

Strategy IDs (keep stable across days): **S1** two-pool spatial pair · **S2** parallel multi-split pair · **S3** same-pool round trip (banned) · **S4** triangular · **S5** borrow-repay only (banned) · **S6** Sui flash + triangle · **S7** liquidation · **S8** multi-hop through deep hub · **S9** pegged/LST pair · **S10** trigger-gated backrun (S1 entered only after a watchlist swap ≥ S_min, §6b).

| Strategy | Attempts | Executed | Wins | Avg realized edge (bps) | Avg gas | Net | Keep / test / kill | Why |
|---|---|---|---|---|---|---|---|---|
| ‹S1› | ‹› | ‹› | ‹› | ‹› | ‹› | ‹› | ‹› | ‹› |

## 5. Metrics

| Metric | Definition | Today | 7-day | Target |
|---|---|---|---|---|
| Realized edge | trade P&L ÷ deployed notional (bps) | ‹› | ‹› | > Σfee + gas/notional |
| Capture ratio | realized edge ÷ pre-trade quoted gap | ‹› | ‹› | > 50% |
| Gas-to-profit | gas ÷ trade P&L | ‹› | ‹› | < 0.3 |
| Sim-vs-chain drift | |simulated P&L − verified P&L| | ‹› | ‹› | < 10% |
| Preflight block rate | blocked ÷ attempts | ‹› | ‹› | informational |
| Borrow utilisation | deployed notional ÷ borrowed | ‹› | ‹› | ≈ 100% (borrow only what you deploy) |
| Avg hops | swap legs ÷ executed | ‹› | ‹› | minimum the cycle needs |
| `SAME_POOL_ROUNDTRIP` count | from verifier | ‹› | ‹› | **0** |
| `NO_SWAPS_BORROW_REPAY_ONLY` count | from verifier | ‹› | ‹› | **0** |
| `PREFUNDED_SWEEP` count | from verifier | ‹› | ‹› | **0** (or disclosed + subtracted) |
| Log-vs-chain mismatches | rows with verdict `MISMATCH` | ‹› | ‹› | **0** |

## 6. Pool & lender status

Snapshot: block ‹›, ‹UTC time›. Source: `verify_round.py pools …` → [`pool-status.csv`](./pool-status.csv).

**Entry candidates now** (`entry_scan.py now`, ranked by edge = π\* − gas; a tick gap alone is NOT a candidate):

| Pair | Buy pool → sell pool | Gap (bps) | Net of fees (bps) | Depth buy / sell ($) | y\* ($) | π\* ($) | Edge ($) |
|---|---|---|---|---|---|---|---|
| ‹› | ‹› | ‹› | ‹› | ‹› | ‹› | ‹› | ‹› |

Net-positive gaps: ‹n› · edge-positive: ‹n› (expected ≈ 0 at rest — gaps on thin pools are dead).

**Pools used or watched**

| Pool | Venue | Pair | Fee (bps) | Active L | Tick | Price | Used in rounds | Change vs yesterday |
|---|---|---|---|---|---|---|---|---|
| ‹› | ‹› | ‹› | ‹› | ‹› | ‹› | ‹› | ‹› | ‹L ↑/↓, tick Δ› |

**Flash lenders** (`verify_round.py lenders`; Sui DeepBook manually):

| Lender | Fee | USDC | USDT0 | WETH | WBTC | SUI |
|---|---|---|---|---|---|---|
| Morpho Blue (Arbitrum) | 0 bps | ‹› | ‹› | ‹› | ‹› | — |
| DeepBook v3 (Sui) | 0 bps | ‹› | — | — | — | ‹› |

## 6b. Entry factors (24 h backtest — the daily optimisation loop)

Source: `entry_scan.py backtest --hours 24` → `entry-backtest.jsonl`. Method and formulas: [2026-10-16/02](../2026-10-16/02-entry-factor-analysis.md).

| # | Factor | Today | Yesterday | Rule it drives |
|---|---|---|---|---|
| F1 | Blocks with tick gap > fees (% , per pair) | ‹› | ‹› | Noise level — never an entry signal |
| F2 | Blocks with edge > gas (%) | ‹› | ‹› | True opportunity density |
| F3 | Windows / 24 h · Σ max edge ($) | ‹› | ‹› | Opportunity supply |
| F4 | Median window lifetime (blocks / s) | ‹› | ‹› | Must exceed our capture latency (F8) |
| F5 | % windows closed by atomic arb (competitors) | ‹› | ‹› | Competition pressure per pool pair |
| F6 | Reachable windows (≥ 2 blocks, edge > $0.05) | ‹› | ‹› | What we can realistically capture |
| F7 | Gas per 2-leg flash tx ($) · Camelot dynamic fee (bps) | ‹› | ‹› | Raises S_min |
| F8 | Our capture latency (trigger block → our inclusion, blocks) | ‹› | ‹› | Infra gate; compare with F4 |

**Watchlist** (top trigger pools by Σ edge, keep ≤ 5):

| Trigger pool | Reference pool | Depth D_p ($) | Σ fee (bps) | S_min for edge > 0 ($) | S for $1 edge ($) | Windows / 24 h | Σ edge ($) | Median life (blocks) | % atomic closes |
|---|---|---|---|---|---|---|---|---|---|
| ‹› | ‹› | ‹› | ‹› | ‹› | ‹› | ‹› | ‹› | ‹› | ‹› |

S_min = D_p · (Σf + √(2 · gas · (1/D_p + 1/D_ref))). Entry rule for S10: a Swap on a watchlist pool with |S| ≥ S_min → compute y\* → exact quote at the current block → send only if quoted edge > 0. **No trigger, no trade.**

## 6c. Level-2 state per pair (tick map → liquidity pattern → entry band)

Source: `flashloan_ingest_l2_tickmap_and_reserves` snapshot saved to `evidence/l2-snapshot-<chain>.json`, then `python3 -I _tools/l2_clmm_analysis.py evidence/l2-snapshot-*.json > evidence/l2-clmm-analysis.json`. Coverage outside the snapshot's tick words is `HORIZON_EXHAUSTED`, never extrapolated.

| Chain · block | Pair | Pool (fee) | Tick | Price | Active L | Buy depth to +10 / +25 / +50 bp ($) | Liquidity pattern |
|---|---|---|---|---|---|---|---|
| ‹› | ‹› | ‹› | ‹› | ‹› | ‹› | ‹› | ‹`DEEP_HIGH_FEE` / `DEEP_LOW_FEE` / `BALANCED`; ratio of depths› |

| Chain | Spot gap (ticks / bps) | Round-trip fee (bps) | Net at rest (bps) | Break-even gap (ticks) |
|---|---|---|---|---|
| ‹› | ‹› | ‹› | ‹› | ‹first trigger row with gross > lender fee + gas› |

**Trigger → backrun grid** (exogenous sell of X into the low-fee pool, then buy there / sell in the other pool; exact tick crossing, before gas and lender fee):

| Chain | Trigger $ | Gap after (ticks) | Optimal backrun $ (S\*) | Gross $ | Lender fee $ | Gas $ | Net $ |
|---|---|---|---|---|---|---|---|
| ‹› | ‹› | ‹› | ‹› | ‹› | ‹S\* × fee bps› | ‹› | ‹› |

## 6d. Hops and split decision (per proposed trade)

| Question | Value |
|---|---|
| Which leg carries the impact? (`impact_only_bps` of each leg at S\*) | ‹› |
| Is the high-impact leg the dislocated pool itself? (then no hop/split can help: it is the edge) | ‹yes/no› |
| Alternative venues for the other leg, with their own snapshot | ‹pool list or NONE› |
| Split weights solved at this block (equal marginal output) vs single pool, gain (bps) | ‹w / gain› |
| Extra serial hop: impact saved (bps) − added fee (bps) − added gas (bps of S\*) | ‹must be > 0 to accept› |
| Final hops / branches / swaps | ‹› |

## 6e. Approval events → next-state estimate

| Field | Value |
|---|---|
| Window (blocks / hours) — keep ≤ 1 h unless the owner approves a longer backfill | ‹› |
| Pools · trigger threshold ($) | ‹› |
| Trigger-sized swaps observed (base rate per horizon) | ‹› |
| Large/unlimited approvals scored | ‹› |
| Precision: approvals followed by a trigger swap within horizon | ‹k / n› |
| Recall: trigger swaps preceded by an approval from the same sender | ‹k / n or UNDEFINED (0 swaps)› |
| Label limits (Permit2, contract wallets, solvers, approvals older than horizon) | ‹› |
| Allowed use | `DESCRIPTIVE` until precision and recall are measured on ≥ 20 trigger swaps; never an entry signal by itself |

## 7. Claims audit (agent log vs chain)

| Log timestamp | Claim (quote) | Verified value | Match? |
|---|---|---|---|
| ‹› | ‹› | ‹› | ‹✅/❌› |

## 8. Decisions & next-round plan

| # | Action | Strategy | Pools | Size rule | Expected edge | Kill criterion |
|---|---|---|---|---|---|---|
| 1 | ‹› | ‹› | ‹› | Δx\* from exact quoter | ‹bps› | ‹e.g. 3 consecutive negative trade P&L› |

## 9. Lessons / incidents

- ‹what broke, what was caught, which nim primitive fired›

**Recall-applied check** (recall alone is not evidence a lesson was used):

| Lesson id recalled | Did this round's artifact violate it? | Evidence | New lesson / reinforcement id |
|---|---|---|---|
| ‹› | ‹no / YES → repeated mistake› | ‹path› | ‹› |

## 10. Sign-off checklist

- [ ] `verify_round.py arb|sui` run on **every** tx sent today; output saved to `onchain-verify.jsonl`
- [ ] `verify_round.py pools` + `lenders` snapshot saved
- [ ] `entry_scan.py backtest --hours 24` + `now` saved; §6b watchlist and S_min refreshed
- [ ] Every trade today had a logged trigger (watchlist swap ≥ S_min) and a positive quoted edge
- [ ] §0b evidence class set for every round; no `PARAMETRIC` number in §2–§5
- [ ] §6c snapshot + `l2_clmm_analysis.py` output saved; §6d filled for every proposed trade; §6e labelled `DESCRIPTIVE` unless validated
- [ ] §9 recall-applied check filled; lessons proposed via `nim-skill memory propose` (not committed as procedure without owner approval)
- [ ] `rounds.csv` has a row for every round, including blocked ones
- [ ] Every flag in §5 reported; every `MISMATCH` explained in §7
- [ ] No number in this sheet lacks a verifier source
- [ ] Executor balances are 0 after the day's last sweep
- [ ] Row added to [`../README.md`](../README.md) daily index

## Locked sentence

*"‹One or two sentences: today's verified net, best strategy, and the decision for tomorrow.›"*
