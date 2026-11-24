# Evidence — upgraded sentinel log analysis (2026-11-13)

| File | Contents |
|---|---|
| `sentinel-log-snapshot.log` | Copy of `scripts/logs/sentinel.log` from 07:55:23 to 08:14:20 UTC (daemon PID 83758, started 14:56 +07) |
| `borrower-registry-snapshot.json` | Copy of `scripts/logs/borrower-registry.json`: 100 rows (Base 78, Arbitrum 11, Robinhood 11), the HF ≤ 1.08 API result |
| `rh-morpho-positions.json` | Morpho API: 500 lowest-HF Robinhood positions (1,124 total), used for the stock-collateral HF distribution |
| `morpho-liquidations-since-upgrade.json` | Morpho API `marketTransactions` (Liquidation) since 07:55 UTC: Robinhood 0, Base 2, Arbitrum 0 |
| `base-liquidations-24h.json` | Base liquidations, last 24 h (≥2,000 rows, page cap): cbBTC/USDC cascade |
| `fast-watcher-log-snapshot.log` | `scripts/logs/fast-watcher.log` at 12:20 UTC (last line 08:44:04) |
| `shadow-ledger-snapshot.jsonl` | `scripts/logs/shadow-ledger.jsonl` at 12:20 UTC (1 hardcoded startup row) |
| `sui/sui-liquidations-nov12-13.json` | 535 Sui liquidation events (NAVI, Suilend, Scallop, AlphaLend), Nov 12 00:00 → Nov 13 14:00 UTC, priced (NAVI/Scallop at event oracle prices; Suilend/AlphaLend at DefiLlama current; Scallop BTC rows mis-scaled, excluded from totals) |
| `sui/sui-largest-liquidation-txs.json` | Gas price, checkpoint and PTB commands for the 7 largest liquidations |
| `sui/fetch.py`, `analyze.py`, `txs.py` | Read-only GraphQL scripts that produced the above (need `gql.py` from the [census evidence](../../2026-11-13-one-dollar-flash-strategy-census-four-chains/evidence/sui/)) |
| `new-daemons/` | Snapshots at 15:50 UTC: `snipe-0x3c0.log`, `fast-sui-sentinel.log`, last 400 lines of `fast-multi-sentinel.log`, and the 45 Base addresses the sentinel flagged (all HF 1.0044–1.0079 in the Morpho API) |
| `base-cascade-nov14/` | Base cascade 2026-11-14 02:20–02:40 UTC: Morpho API `marketTransactions` (293 liquidations, block + txIndex), the sentinel log for 02:25–02:36, and the read-only scripts (`gt14.py` ground truth, `casc_tx.py` per-tx grouping, `sui-0203.py` Sui event count) |
| `radar-relayer-nov14/` | Files 08–09: Morpho Base liquidations 02:40–11:08 UTC; all-protocol liquidation events in the two cascade windows (Base gz, Arbitrum); Across `FilledRelay` last hour on Base, Arbitrum, Robinhood; scripts `liq_radar.py`, `liq_value.py`, `across_fills.py`, `rpc.py` |
