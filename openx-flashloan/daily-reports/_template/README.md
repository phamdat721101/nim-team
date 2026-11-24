# _template — copy for each day

`cp -r _template YYYY-MM-DD`, then fill in `00-daily-sheet.md`, `rounds.csv` and `pool-status.csv`, and add a day `README.md` shaped like [`../2026-10-16/README.md`](../2026-10-16/README.md). The procedure and hard rules are in [`../README.md`](../README.md). A filled reference example is [`../2026-10-16/00-daily-sheet.md`](../2026-10-16/00-daily-sheet.md).

`rounds.csv` columns, in order: `date, round_id, chain, phase, strategy (S1–S9), route, deployed_notional, tx, block_or_checkpoint, status, swap_legs_or_events, distinct_pools, borrow, swept, prefund, trade_pnl_usd, gas, net_usd, flags, log_claim, verdict, evidence_class, hops, branches, split_weights, artifact_path` (the last five appended 2026-10-27; older days keep the 21-column header). `evidence_class` is `RECEIPT`, `NATIVE_SIM`, `SNAPSHOT_MODEL` or `PARAMETRIC` (sheet §0b). The `verdict` values are `OK: real edge`, `loss`, `MISMATCH: <reason>`, and `no on-chain effect`.

`pool-status.csv` gained `chain, depth_10bp_usd, depth_25bp_usd, depth_50bp_usd, liquidity_pattern, coverage_complete, snapshot_hash` on 2026-10-27, filled from `_tools/l2_clmm_analysis.py` output.
