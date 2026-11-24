# 04 — Why the upgraded engine logged no potential points (07:55–12:27 UTC)

**Method:** read-only. Inputs were the engine's own logs, the watcher code, the Morpho API (`marketTransactions`, type `Liquidation`) as ground truth, and direct `cast` reads on Robinhood and Base. Nothing was signed or sent, and no process was touched. This file **corrects the "fully resolved" claims in [00](./00-tldr.md) and [03](./03-implementation-and-resolution-proof.md)**.

## 1. What is actually running
| Process | State at 12:20 UTC | Log evidence |
|---|---|---|
| `unified-tri-chain-sentinel.ts` | **Not running.** Last cycle 08:43 UTC; a one-shot "downturn audit" wrote at 10:02 | `sentinel.log`: 3,554 lines, last 10:03:05 |
| `fast-morpho-strike-watcher.ts --daemon` (PID 87918) | Running since 08:44 UTC | `fast-watcher.log`: **last line 08:44:04 ("Watcher started")**. Heartbeats go only to `console.log`, i.e. a terminal (`/dev/ttys002`) and not the file, so 3.5 h of operation is unobservable |
| Shadow ledger | 1 row: a **hardcoded** `IMMINENT_BUFFER` entry written at startup (`fast-morpho-strike-watcher.ts:121`) | 0 `WOULD_LIQUIDATE`, 0 competitor wins |

The first 5 watcher runs (08:38) failed with `Cannot read properties of undefined (reading 'multicall')`, then ran as 5-cycle tests before the daemon started. There is no on-disk evidence for the "294 ms per cycle" figure in 03.

## 2. Ground truth: what the market offered since the upgrade
Morpho API, all liquidations with `timestamp ≥ 07:55 UTC` ([evidence](./evidence/morpho-liquidations-since-upgrade.json)):

| Chain | Liquidations | Repaid |
|---|---|---|
| Robinhood (4663) | **0** (the last two were WETH at ≈05:35 UTC, before the upgrade) | $0 |
| Base (8453) | **2** (WETH/USDC $38, USDC/LCAP $0) | $38 |
| Arbitrum (42161) | **0** | $0 |

The API indexer was fresh: newest indexed tx was 25 s old on both chains. **The main reason for "no potential points" is that the market produced almost none.** The engine did not miss a profitable event in this window.

## 3. The events that did happen were before the logs started
Base, last 24 h ([evidence](./evidence/base-liquidations-24h.json); ≥2,000 rows, at the API page cap):
- **$30.25M repaid, ≈$1.44M gross bonus.** Of that, cbBTC/USDC (LLTV 0.86) was 1,563 liquidations, $27.8M repaid and $1.26M gross.
- **Timing:** bursts at 00:20–00:30, 02:10–03:50 and 05:00–06:00 UTC, all before the upgraded sentinel's first log line (07:55).
- **Winners:** one liquidator, `0x9cBb…00005`, took 563 liquidations and **$1.12M (78%)**.
  - 524 of its 563 sat at **tx index 2**, the first slot after Base's system deposit txs.
  - It paid **15 gwei priority**, about $70–99 per tx, and batched up to 40 liquidations per tx.

**Verdict on Base:** a polling bot cannot win this. The winner buys the top-of-block slot with priority fee and a batched executor. A 294 ms (or 5.4 s) poll that sends a single liquidation after seeing HF < 1 lands behind it. This repeats the [niches 01](../2026-11-13-defi-income-niches-reverse-engineered/01-reverse-engineered-winning-bots.md) result with today's numbers.

Coverage: the Base registry holds 41 cbBTC positions with $6.6M debt, lowest HF 1.016. The watcher's Base "hot-10" list is mostly dust:

| Position | Debt |
|---|---|
| mBASIS / yoUSD / weETH positions | $0–$840 each |
| wstETH/WETH | $36k (the only real one) |

The cascade market isn't in the hot-10 at all. Neither of the 2 positions liquidated since the upgrade was in the registry.

## 4. Robinhood: why the new watcher can never fire on a fresh crossing
Read in `fast-morpho-strike-watcher.ts:362-401`:
1. **Price fetched, never used.** The lane multicalls every oracle `price()` into `rhOraclePriceCache`, then sets `currentHf = b.lastUpdatedHf`. That value is the Morpho API health factor stored in the registry, refreshed every 10 min by `syncBorrowerRegistry`. The 250 ms loop re-reads a 10-minute-old API number, so feed-driven detection does not exist.
2. **Frozen borrower set.** `rhBorrowers` and `baseHotWatchlist` are filtered once at startup. Background syncs update HF in place (`shadow-ledger.ts:121-136`), but new borrowers never enter the scan.
3. **Null HF becomes 1.0.** `sync-all-borrower-registries.ts:127,185,239` stores `p.healthFactor || 1.0`. Zero-collateral bad-debt rows (e.g. `0x6D2c…` $50, `0x842c…` $44) show "HF 1.0000" and pollute the "closest" line.
4. **No Base event join.** Only Robinhood `Liquidate` logs are tracked (`:476-520`), despite the "Base and Robinhood listeners" claim in 00/03.
5. **Mislabelled chain.** The 10:02 audit table prints the Robinhood USDe/USDG $26.5M position as "Arbitrum", along with a "$1.53M bounty pool" that is not realizable (stable-carry, needs a depeg, no exit depth).

## 5. The one real Robinhood "potential point": interest drift on wsNET
Live `cast` reads at 12:26 UTC, market `0xaa58…0589` (wsNET/USDG, LLTV 0.625):

| Borrower | Debt | Collateral | **On-chain HF** | Drop to liquidation |
|---|---|---|---|---|
| `0x8ddB…7F34` | $5,207 | $8,354 | **1.00267** | 0.27% |
| `0x25Ea…5E1e` | $5,960 | $9,611 | 1.00780 | 0.78% |

- The wsNET oracle is a monotonic rate: 726.84 → 728.09 over 4.85 days, ≈ +12.9%/yr.
- Borrow APY is **24.1%** (utilization 67.5%).
- The net HF decay of ≈11%/yr crosses the first borrower's 0.27% buffer in roughly **8–9 days, around Nov 21–22** *(provisional: the adaptive IRM rate can move, and the borrower can repay)*.
- This is a **time-predictable, first-come** liquidation. Morpho accrues interest inside `liquidate()`, so the crossing second is computable.
- Gross bonus: LIF ≈ 12.7%, ≈ $660 on full repay.
- The exit sells wsNET → NET → USDG. NET carries the measured 5% pair sell tax ([float-liquidity session](../2026-11-13-float-liquidity-unclaimed-funds/README.md)), so the net is ≈ $300–370 before slippage *(provisional: wsNET exit depth not yet measured)*.

## 6. Why no potential points: ranked
1. **Calm market in the window.** 0 Robinhood liquidations and $38 on Base in 4.5 h. Stock markets were pre-open (Friday, US open 14:30 UTC).
2. **The value happened earlier and elsewhere.** Base's $1.44M/24 h went to a top-of-block priority bidder before logging started. It is unwinnable by polling.
3. **The Robinhood detector is not a detector** (§4.1). Even in a stock crash it would see the drop only after Morpho's API and the 10-min sync.
4. **The engine is unobservable.** The heartbeat isn't in the file, the shadow ledger is seeded with a fake row, and the main sentinel stopped at 08:43.

## 7. Fixes, ordered (code not changed; awaiting owner)
1. In the Robinhood lane, compute HF from `rhOraclePriceCache` plus the `position`/`market` multicall (the Base lane already does this, `:197-256`). Re-read the borrower set after each sync.
2. Map `healthFactor: null` to "skip", not 1.0.
3. Write the heartbeat (cycle ms, closest HF per chain) to `fast-watcher.log` every N cycles, and drop the hardcoded startup shadow row.
4. Add a **predicted-crossing scheduler** for rate-oracle collateral (wsNET first). It needs the oracle growth rate, the IRM borrow rate and the buffer, giving an ETA per borrower. Shadow-log the predicted vs actual crossing and the actual winner.
5. Treat Base as **measure-only**: join Base `Liquidate` logs to show the winner's tx index and priority fee. Don't compete without a batched executor and a priority-fee budget.
