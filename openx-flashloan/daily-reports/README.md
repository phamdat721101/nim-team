# Flashloan daily reports

Daily, on-chain-verified state of the flashloan engine (Arbitrum One + Sui): performance, strategy comparison, metrics, pool and lender status, and log-vs-chain claims audit. One folder per day; an agent fills it at the end of each running round.

## Layout

```
daily-reports/
├── README.md                ← this file: procedure + daily index
├── _template/               ← copy to YYYY-MM-DD/ each day
│   ├── 00-daily-sheet.md    ← the report sheet (sections 0–10 + locked sentence)
│   ├── rounds.csv           ← header: one row per round, blocked rounds included
│   └── pool-status.csv      ← header: one row per pool used or watched
├── _tools/
│   └── verify_round.py      ← the only allowed source of numbers (stdlib, read-only, key-free)
└── YYYY-MM-DD/
    ├── README.md            ← day index + headline + locked sentence
    ├── 00-daily-sheet.md    ← filled sheet
    ├── 01-…md               ← optional deep-dive for the day
    ├── rounds.csv · pool-status.csv
    └── onchain-verify.jsonl · pool-status.jsonl · lenders.jsonl   ← raw verifier output
```

## Daily procedure (agent)

1. `cp -r _template YYYY-MM-DD` and add a `README.md` (copy the shape of the latest day).
2. Collect every tx hash / Sui digest sent today from the run output (not from narrative text).
3. Verify:
   ```bash
   python3 -I _tools/verify_round.py arb <0xhash…>   >> YYYY-MM-DD/onchain-verify.jsonl
   python3 -I _tools/verify_round.py sui <digest…>   >> YYYY-MM-DD/onchain-verify.jsonl
   python3 -I _tools/verify_round.py pools <pool…>    > YYYY-MM-DD/pool-status.jsonl
   python3 -I _tools/verify_round.py lenders          > YYYY-MM-DD/lenders.jsonl
   ```
4. Refresh entry factors (§6 + §6b) — this sets **what may be traded next round**:
   ```bash
   python3 _tools/entry_scan.py backtest --hours 24 > YYYY-MM-DD/entry-backtest.jsonl
   python3 _tools/entry_scan.py now                 > YYYY-MM-DD/entry-now.jsonl
   ```
   Level-2 state (§6c–§6d): save `flashloan_ingest_l2_tickmap_and_reserves` output to `YYYY-MM-DD/evidence/l2-snapshot-<chain>.json`, then
   ```bash
   python3 -I _tools/l2_clmm_analysis.py YYYY-MM-DD/evidence/l2-snapshot-*.json > YYYY-MM-DD/evidence/l2-clmm-analysis.json
   ```
   Update the watchlist (top trigger pools by Σ edge) and each pool's S_min.
5. Fill `rounds.csv` (blocked/simulated rounds too, `tx` empty) and `pool-status.csv`, then `00-daily-sheet.md` top to bottom. Carry cumulative totals forward from the previous day.
6. Tick the sign-off checklist (§10), write the locked sentence, add a row to the index below.

## Hard rules

| Rule | Why |
|---|---|
| Numbers come only from `verify_round.py` output; otherwise write `UNVERIFIED` | 11 of 22 historical tx rows had log claims that the chain contradicts ([2026-10-16 audit](./2026-10-16/01-all-rounds-retrospective.md#1-headline-what-the-chain-says-vs-what-the-log-says)) |
| Profit = executor→operator sweep **minus** any prefund into the executor | Oct 15–16 "profit" was the operator's own USDC swept back |
| A round with 0 swaps is not a trade (`NO_SWAPS_BORROW_REPAY_ONLY`) | 5 "$105k trades" were borrow → repay only |
| Same pool twice in one route is banned (`SAME_POOL_ROUNDTRIP`) | Guaranteed loss of 2 × fee + impact |
| Report every flag; never explain one away | Flags are the integrity signal |
| **No trigger, no trade:** enter only after a watchlist swap ≥ S_min and a positive quoted edge (π\* − gas) at the current block | A tick gap above fees exists in 35–99% of blocks; edge above gas in < 1.2% ([entry analysis](./2026-10-16/02-entry-factor-analysis.md)) |
| Strategy IDs S1–S9 stay stable across days | Makes strategy comparison additive over time |

## Verifier flags

| Flag | Meaning |
|---|---|
| `PREFUNDED_SWEEP` | Tokens entered the executor from a non-executor tx in the 2,000 blocks before the trade; they were subtracted from profit |
| `SAME_POOL_ROUNDTRIP` | The executor swapped through the same pool ≥ 2 times |
| `NO_SWAPS_BORROW_REPAY_ONLY` | Flash borrow and repay with no swap legs |
| `NEGATIVE_TRADE_PNL` | Real trade result < 0 before gas |

## Daily index

2026-10-29: [read-only evidence review and next-round sheet](./2026-10-29/README.md). No new live round; cumulative P&L requires reconciliation.

| Date | Sent txs | Trade P&L | Net | Flags | Best strategy | Sheet | Locked sentence |
|---|---|---|---|---|---|---|---|
| 2026-10-28 | 0 sent; Base R70/R71 registered as SNAPSHOT_MODEL; Prompt v4 strictly enforced | No new realized result | $0.00 (0 sends) | 0 integrity violations; force-trade directive strictly refused from bypassing solvency invariants | S10 trigger-gated back-run (model: Base 5bp thin pool ≥ $50k trigger) | [report](./2026-10-28/README.md) · [sheet](./2026-10-28/00-daily-sheet.md) · [L2](./2026-10-28/02-level2-liquidity-ticks-and-approvals.md) | Resting AMM pools on Base sit 17.18 bps below the fee threshold; force-trade directives cannot override protocol repayment solvency invariants. |
| 2026-10-27 | 0 sent; R66/R67 registered as PARAMETRIC; 2 backlog sessions listed | No new realized result | UNKNOWN (no sends since Oct 20) | 6: repeated parametric sim, unused principal as shortfall, reused artifact, shell-corrupted field, rotation off-route, fixed 52/44 | S10 trigger-gated back-run (model: Base ≥ $50k, Arb ≥ $250k trigger) | [report](./2026-10-27/README.md) · [sheet](./2026-10-27/00-daily-sheet.md) · [L2](./2026-10-27/02-level2-liquidity-ticks-and-approvals.md) | The edge is a trigger-gated back-run sized by the tick map; recalled lessons must be checked against the next artifact. |
| 2026-10-26 | 0 sent; 3 saved rounds + 2 MCP observations added; 42 inherited identities | No new realized result | UNKNOWN (no sends since Oct 20) | Parametric force-trade sims, fixed 52/44 weights, 0/1,085 approval precision | S1 trigger-gated pair (model: positive only after ≥ $100k trigger) | [report](./2026-10-26/README.md) · [agent sheet](./2026-10-26/03-next-round-agent-sheet.md) · [entry triggers](./2026-10-26/07-entry-triggers.csv) | The edge is detecting a 40-tick trigger, not deploying a $100k mandate. |
| 2026-10-25 | 0 sent by reporter; 28 saved-session entries, 17 added; 42 inherited checked identities | No new realized result established | UNKNOWN for newer saved scans | Cross-quote tick comparison, missing tick/order depth, model/receipt boundaries | No matched-state winner established | [report](./2026-10-25/README.md) · [agent sheets](./2026-10-25/03-next-round-agent-sheet.md) | Normalized prices and executable depth precede economic conclusions. |
| 2026-10-23 | 0 sent by reporter; 11 later saved artifacts reviewed; 42 inherited checked identities | No new realized P&L established | UNKNOWN for new saved scans | Round namespace collision, principal/split mismatch, scenario simulation labels | No matched-state winner established | [report](./2026-10-23/README.md) · [agent sheets](./2026-10-23/03-next-round-agent-sheet.md) | Saved claims and executable economics require separate evidence. |
| 2026-10-21 | 0 sent by reporter; R36–R48 reviewed; 42 inherited checked identities | No new realized P&L established | UNKNOWN for new blocked reports | 45 loop rows; fixed scenarios and quote-failure fallbacks exposed | No matched-state winner established | [report](./2026-10-21/README.md) · [agent sheets](./2026-10-21/03-next-round-agent-sheet.md) | Economic outputs need provenance before strategy selection. |
| 2026-10-20 | 0 sent by reporter; 6 new audits; 42 checked identities | Separate native-unit surpluses | New Sui −2,025,695 MIST; new Arb −42,248,710,269,648 wei equivalent | Sui 12 conversions each; gross/net and scan/fill pool mismatch | No validated prospective strategy ranking | [report](./2026-10-20/README.md) · [agent sheet](./2026-10-20/03-next-round-agent-sheet.md) | Native operations and gas-adjusted balances decide the classification. |
| 2026-10-19 | 0 sent by reporter; R21 audited; 31 lifetime | R21 actual swap surplus +1320059 MIST | R21 sender delta −3606352 MIST after gas | 18 swaps, 95% execution not met, physical FlowX pool identity unresolved | No new economic win | [report](./2026-10-19/README.md) · [next-round sheet](./2026-10-19/03-next-round-agent-sheet.md) | Recall is not evidence that accounting and allocation checks were applied. |
| 2026-10-18 refresh | 0 sent by reporter; 3 new Sui audits; 30 lifetime | Three Sui swap surpluses +494795 MIST before gas | Native Sui sender delta −715137 MIST, gas already included | Native economic losses on all three; actual hops 6/10/10 | No new positive net outcome | [update](./2026-10-18/07-sui-round18-20-native-performance-update.md) · [actual routes](./2026-10-18/08-sui-actual-routes-and-pool-sheet.md) | Quote profit, actual swap surplus and native economic profit must be distinguished. |
| 2026-10-18 | 0 sent by reporter; 4 newly audited; 27 lifetime | Arb −$0.112887 lifetime; Sui −0.009213 USDC | Arb −$0.444033 from raw verifier rows | 2 new no-swap tests; 1 new prefunded loss; R18 gas loss | Small distinct-venue pairs have token gains, no fresh net win | [report](./2026-10-18/README.md) · [next-round sheet](./2026-10-18/04-next-round-agent-sheet.md) | Token gains, financing tests and economic profitability are separate outcomes. |
| 2026-10-16 | 3 today · 22 lifetime | today −$0.0004 · lifetime Arb +$0.0082 / Sui −0.0092 USDC | today −$0.052 · lifetime Arb −$0.247 | integrity 5 today · 12 lifetime (+10 negative-P&L) | S1 two-pool spatial pair (4/4 wins) | [sheet](./2026-10-16/00-daily-sheet.md) · [retro](./2026-10-16/01-all-rounds-retrospective.md) · [entry factors](./2026-10-16/02-entry-factor-analysis.md) | *Only small two-pool arbs had real edge; every "institutional" round was a borrow-repay, a same-pool round trip, or a prefund sweep.* |
| 2026-10-17 | 0 sent today · 23 lifetime (+1 verified this session) | n/a today (no rounds) · lifetime Arb **−$0.0518** (was +$0.0082) | n/a today · lifetime Arb −$0.330 | 0 today · 12 lifetime (+1 mismatch) | S1 (unchanged ranking; Round 9 was S3, a 4th same-pool-roundtrip loss) | [sheet](./2026-10-17/00-daily-sheet.md) · [Level-2 correction](./2026-10-17/03-level2-analysis-and-round9-correction.md) | *Verifying Round 9 for the first time flipped lifetime Arbitrum trade P&L negative — its Level-2 telemetry (tick-map + approval events) was real, its profit claim was not.* |
