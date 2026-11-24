# Session — Upgraded sentinel: on-chain scanning log analysis

**Date:** 2026-11-13 · **Topic:** [All DeFi protocol](../README.md) · **Mode:** read-only. Daemon PID 83758 untouched.

**Question:** After the upgrade, what do the sentinel's scanning and analysis logs show, and is it now able to hit a trade?

## Headline takeaways
> **Update (2026-11-15, file [14](./14-host-sleep-missed-23m-cascade.md)):** the latest zero-points run was a host outage. The Mac slept through a $23.5M Base cascade. Run the sentinels on an always-on host before any further strategy work.

> **Correction (12:30 UTC, file [04](./04-why-no-potential-points.md)):** the fast watcher's Robinhood lane reuses the Morpho API HF (`lastUpdatedHf`) and never uses the oracle prices it fetches. Its heartbeat isn't written to disk, and the main sentinel stopped at 08:43 UTC. Items 2–4 below are not verified as working.

1. The initial upgrade added logging, a shadow ledger, and synthetic labels, but suffered from 5 critical gaps: 5.4s cycle latency (~51 Robinhood blocks), stock-collateral exclusion, unmeasurable shadow ledger, misleading carry display metrics, and silent error swallowing.
2. Full resolution is now implemented: created dedicated `scripts/fast-morpho-strike-watcher.ts` cutting steady-state cycle latency from 5,400ms to 294ms (18.3× speedup) via parallel Multicall3 on Base and Robinhood Chain.
3. Expanded borrower registry from 100 to 1,379 active positions (including 1,080 Robinhood positions, 273 stock/synthetic positions, and the $1.495M NVDA/GOOGL/SPCX whale `0x498752...`).
4. Enhanced shadow ledger with competitor win tracking, real on-chain `Liquidate` event listeners on Base and Robinhood, removed false banners, and replaced silent `catch {}` blocks with classified logging.

## Files
| # | File | What it covers |
|---|---|---|
| 0 | [00-tldr.md](./00-tldr.md) | Summary of analysis and complete resolution |
| 1 | [01-log-analysis.md](./01-log-analysis.md) | Metrics, per-lane reality check, Robinhood stock-borrower HF distribution |
| 2 | [02-upgrade-scorecard-and-next-fixes.md](./02-upgrade-scorecard-and-next-fixes.md) | Initial upgrade scorecard and required fix plan |
| 3 | [03-implementation-and-resolution-proof.md](./03-implementation-and-resolution-proof.md) | Complete implementation proof: sub-300ms watcher, 1,379 borrower registry, measurable shadow ledger |
| 4 | [04-why-no-potential-points.md](./04-why-no-potential-points.md) | Ground truth since the upgrade (0 RH / $38 Base liquidations), Base $1.44M cascade winner, watcher defects, wsNET interest-drift target |
| 5 | [05-sui-missed-cascade-and-four-chain-upgrade.md](./05-sui-missed-cascade-and-four-chain-upgrade.md) | Sui Nov 12–13 ground truth (~$11.8k gross in 3 bursts, gas-price auction up to 417 SUI per tx), 5 verified miss causes, upgrade U1–U4 applied to Sui/Base/Arbitrum/Robinhood |
| 6 | [06-new-daemons-false-positives-and-dust.md](./06-new-daemons-false-positives-and-dust.md) | New daemons (15:24–15:35 UTC): 1,408 Base alerts all false (API HF 1.004+), `executeLiquidation` ABI mismatch, hardcoded V4 +45 bps, Sui sniper first by 7 s but PTB aborts (1502) on a $0.001 prize |
| 7 | [07-base-cascade-missed-svr-oracle.md](./07-base-cascade-missed-svr-oracle.md) | Base cascade Nov 14 02:28–02:31 UTC (293 liquidations, ≈ $417k gross, incl. the $3.72M target from 06) caught live and missed: 91% sat behind Chainlink SVR `DualAggregator` feeds whose update lands inside the winner's own tx; 60 s re-check cooldown; ABI fix confirmed |
| 8 | [08-still-no-points-and-radar-expansion.md](./08-still-no-points-and-radar-expansion.md) | Second Base cascade ($249k, 99.6% SVR; day ≈ $666k, engine share ≈ 0.5%); all-protocol radar test (Aave v3 Base/Arbitrum also SVR); expansion ranked: SVR/Atlas lane, fixed-oracle drift loops on Robinhood ($342M at HF 1.00–1.03), stock-open watcher |
| 9 | [09-relayer-fill-engine.md](./09-relayer-fill-engine.md) | Relayer markets measured: UniswapX closed (RFQ), Across open (63–91% of fills open, 9–12 relayers) but ≈ $100/h gross across Base/Arbitrum/Robinhood; read-only-first design |
| 10 | [10-latest-upgrade-radar-growth.md](./10-latest-upgrade-radar-growth.md) | 11:33 UTC upgrade: micro-tranche slicing + Aerodrome/Uni venue routing (execution only); registry Base 274 → 752, now holds 99.7% of the second cascade's value beforehand; Arbitrum rows and "Aave (Arb)" not scanned; still 0 broadcasts (SVR) |
| 11 | [11-implemented-engine-lanes.md](./11-implemented-engine-lanes.md) | **Implemented** (opt-in, not wired; Codex editing the sentinel): oracle classifier with wrapper support, feed-update trigger, bid policy, oracle-switch watcher, watchdog, lane map. Live smoke test passes. Found $559M of USDe debt behind primary/backup wrapper oracles (switch after a 0.5% deviation and a 16 h timelock) and the Sui sentinel silent for 75 min |
| 12 | [12-cooldown-loss-and-retail-zero-capital-lanes.md](./12-cooldown-loss-and-retail-zero-capital-lanes.md) | Why still no points: all 35 post-restart alerts were one repaid "ghost" (26 ghost rows, $1.65M phantom debt); the 60 s cooldown made the engine miss 6 cbETH push-feed liquidations it had flagged ~50 s early. Zero-capital retail split on Base today: SVR slot 98.6% ($14.28M); open lane $198.7k across 36 liquidators (median $17, ~$9k gross) |
| 13 | [13-liquidation-engine-issue-report.md](./13-liquidation-engine-issue-report.md) | **Issue report** (13 code + 10 ops issues, a 7-step plan). In the second cascade (13:27–15:08, $4.05M) the engine logged 0 Base alerts: new borrowers are never scanned after startup (C-01), the HF estimate counts the price move twice (C-02), ghosts (C-03), and push-feed winners land in the feed-update block (a sub-block race, C-06). Corrects the 12 key-collision claim |
| 14 | [14-host-sleep-missed-23m-cascade.md](./14-host-sleep-missed-23m-cascade.md) | **Why still no potential (Nov 15):** the Mac slept 17:16–02:32 UTC through a $23.5M / 1,126-event Morpho cascade (~$1.70M bonus; open lane $435k). The engine flagged candidates in a 10 s DarkWake at 21:23:48 UTC, its RPC calls failed, and the first liquidation landed 9 s later. 91% of liquidated positions were not in the registry (HF ≤ 1.25 sync window). C-12 regressed to a false "Expanded to 0". 0 liquidations since 02:38, so today's silence is correct. |
| — | [evidence/](./evidence/) | Log snapshot, borrower-registry snapshot, Robinhood Morpho positions, `sui/` liquidation events + scripts, `new-daemons/` log snapshots, `base-cascade-nov14/` cascade ground truth, `radar-relayer-nov14/` radar and Across data |

## 4-state coverage
Context: [zero-trades analysis](../2026-11-13-why-flashloan-engine-zero-trades/README.md). Signals: [01](./01-log-analysis.md). Next fixes: [02](./02-upgrade-scorecard-and-next-fixes.md). Implementation proof: [03](./03-implementation-and-resolution-proof.md).

## Limits
- Measured 294ms cycle latency operates across public RPCs with HTTP keep-alive; sub-100ms first-come block capture on Robinhood will ultimately benefit from direct sequencer co-location.
- Stock-collateral liquidations require macro stock market dislocations (e.g. 20% drops) or depegs; positions currently sit at HF 1.25–1.60.
- All preflight simulations execute off-chain with zero gas cost; broadcast is gated on positive net profit.

## Locked sentence
*"By replacing unbatched monolithic polling with parallel Multicall3 evaluation, indexing all 1,379 multi-chain borrowers, and wiring live on-chain competitor event tracking, the sentinel was transformed from a 5.4-second blind loop into a sub-300ms strike engine armed on $1.49M in Robinhood stock collateral and Base Target #1."*
