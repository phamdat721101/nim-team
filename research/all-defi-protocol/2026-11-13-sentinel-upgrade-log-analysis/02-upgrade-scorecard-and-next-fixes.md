# 02 — Upgrade scorecard and next fixes

Against the [fix plan from the zero-trades analysis](../2026-11-13-why-flashloan-engine-zero-trades/02-fix-plan.md):

| # | Planned fix | Status in the upgraded sentinel | Gap |
|---|---|---|---|
| 1 | Watch Robinhood Morpho | **Done in part**: `chainId_in` now includes 4663 (`:270`), new lane "Dimension 1C" (`:890`) | Same HF ≤ 1.08 / `first: 100` query, so **stock-collateral markets (HF 1.25–2) never enter the list** |
| 2 | Index borrowers by market; recompute HF on-chain at feed updates | **Not done**: `borrower-registry.json` is the same 100-row API result (Base 78, Arbitrum 11, Robinhood 11), refreshed on a timer | Needs a per-market borrower index (Morpho `Borrow`/`SupplyCollateral` events or a full API pagination) plus an `RH* / USD` feed-update trigger |
| 3 | Shadow ledger vs real winners | **Done in part**: `lib/shadow-ledger.ts` writes `WOULD_LIQUIDATE` rows | **No actual-winner fields** (liquidator, block, tx index), so it can't compute win rate. 0 rows so far |
| 4 | Remove or label synthetic lanes | **Done in part**: 140 lines tagged `SYNTHETIC BENCHMARK` | The Sui A-lane fixed numbers and the "$0.00 REVERT GUARANTEE" banner are still unlabeled |
| 5 | Split the daemon, persist logs, stop swallowing errors | **Logs persisted** (`logs/sentinel.log`) | Still one `Promise.all` loop (≈5.4 s per cycle, ~51 Robinhood blocks); `catch {}` remains |
| 6 | Engine hygiene (tax probe, `npm ci`, finder→sender) | Not done | — |
| 7 | Colocation | Not done | — |
| 8 | Live liquidator | Not done (correctly) | Gated on a shadow verdict and owner approval |

## Next fixes, ordered
1. **Cut the cycle time** before anything else. Run the Robinhood liquidation watcher as its own process, triggered by new blocks/feed events, with no `Promise.all` coupling to the Sui and Arcadia lanes. Target < 500 ms per evaluation.
2. **Replace the HF-band query with a per-market index** for the Robinhood stock markets (LLTV 0.625: NVDA, GOOGL, AAPL, TSLA, SPCX, INTC, MSTR, COIN, CRCL, SPY…). Recompute HF from on-chain state whenever an `RH* / USD` feed updates.
3. **Make the shadow ledger measurable:** subscribe to Morpho `Liquidate` events on 4663 and join them to our `WOULD_LIQUIDATE` rows (same borrower ± blocks). Record the winner's block/index/gas and our detection lag.
4. **Display only realizable numbers:** cap "bonus" by close-factor and exit liquidity (the NVDA receipt showed ≈4% slippage on $270k), and label the Sui fixed numbers and the revert banner as synthetic or remove them.
5. **Log errors instead of swallowing them** (one line per lane per failure class).

Until 1–3 are in place, the honest expectation stays **zero trades**. Even then, the Robinhood stock lane fires only on large stock moves, so judge it over weeks, not minutes.
