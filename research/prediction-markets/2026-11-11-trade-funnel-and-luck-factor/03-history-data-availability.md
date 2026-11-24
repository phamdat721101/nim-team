# 03: What history data exists for a backtest (checked 2026-11-11)

Question: can the strategy be backtested from history instead of live rounds?

| Data | Exists? | Measured | Usable for |
|---|---|---|---|
| Binance 1m klines | **Yes**, 30 days ETH on disk (`.nim/price-action-stats-20261111/data/ethusdt-1m.jsonl`), more fetchable | 8,639 ETH 5m windows already in the stats book | **Signal backtest** (direction and fair value q per cell). Already done ([stats book](../2026-11-11-price-action-pattern-stats/01-dux-stats-book-and-decision-upgrade.md), [walk-forward](../2026-11-07-eth5m-quant-walkforward/)) |
| Limitless historical order book | **No.** The orderbook API is live-only ([REA 02](../2026-11-07-limitless-rea-profit-opportunities/02-limitless-system-reconstruction.md)) | — | — |
| Limitless market outcome and token IDs | Yes, `GET /markets/{slug}` for resolved markets | `winningOutcomeIndex`, `tokens.yes/no`, `volumeFormatted` | Labels only |
| On-chain fills (`OrderFilled` on CTFExchange `0x05c748E2…`, Base) | **Yes** | **Corrected later on 2026-11-11:** Base produces 0.2 s blocks (3,600 blocks = 720 s, measured). A correct 1-hour window (18,000 blocks) shows **189 `OrderFilled` + 93 `OrdersMatched`** across the venue. The first count ("4 in 2 h") covered only 12 minutes | A fill tape exists for active markets. Reconstructing fills per market (tokenId → slug) is feasible; the book (resting orders) still is not |
| Our own live reads | Yes | 176 reads, 15 actions, 2 fills ([01](01-end-to-end-funnel-and-root-causes.md)) | Already replayed; n too small |

## Market activity (API `volumeFormatted`, 24 hourly samples per market)

| Market | Windows with volume > 0 | Total | Max |
|---|---|---|---|
| ETH 5m | **2 / 23** (and 45/48 zero in a half-hourly sample) | 3.43 | 2.43 |
| BTC 5m | 5 / 24 | 163.49 | 100.0 |
| ETH 15m | 9 / 24 | 128.55 | 63.14 |
| BTC 15m | **20 / 24** | 870.29 | 345.73 |

- The r20 market's whole lifetime volume was **0.505**, which is our own fill.
- ~~The API volume does not reconcile with the on-chain tape.~~ **Retracted:** that check used 2 s blocks. The "450-block range" was really 90 s, and it sat outside the BTC 15m window `1794395700`. API-vs-chain reconciliation is untested.

## What this means

1. **ETH 5m has almost no takers.** The 0.14-spread book is market-maker quotes, and the only counterparty for our bid is the quoter or an informed trader. That fits the [fill-vs-outcome table](01-end-to-end-funnel-and-root-causes.md#3-did-we-get-filled-and-did-the-side-win-all-15-entry-attempts) (filled 0/2 won, unfilled 10/13). It is the strongest structural reason the live process felt like luck: there was barely anyone to trade with.
2. **A full execution backtest is impossible from existing Limitless history, because the book was never stored.** The chain fill tape (corrected: ~189 fills per hour venue-wide) can show where trades printed in active markets, but not resting quotes or queue position. The recorder in [02](02-optimized-pipeline.md) *is* the backtest dataset, and should start with BTC 15m, the only market that trades in most windows.
3. **A signal-only backtest is possible today**, but it can only say what fair value is. The live check already showed the book quotes at or above fair.
4. Polymarket runs comparable crypto up/down markets and has a price-history API, but it returned no HTTP response from this host (`HTTP 000`). It is unverified as a data source.
