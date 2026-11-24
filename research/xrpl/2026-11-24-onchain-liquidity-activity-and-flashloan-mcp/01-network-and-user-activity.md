# 01 — Network and user activity

**Window:** XRPL Mainnet, 125 validated ledgers sampled one in eight from ledgers 108,529,866–108,530,858 (2026-11-24 01:06–02:13 UTC). **Trend:** one validated ledger per day, 90 samples, 2026-08-29 → 2026-11-23. **Source:** public JSON-RPC (`xrplcluster.com`, `s1`/`s2.ripple.com`), rippled 3.4.1, head 108,530,803 (`80793B05…DF2D`). Capture script: [`.nim/xrpl-onchain-activity-20261124-capture.py`](../../../.nim/xrpl-onchain-activity-20261124-capture.py). The raw evidence is in `.nim/xrpl-onchain-activity-20261124-evidence.json`, which git ignores.

> Per-ledger counts are measured. Hourly and daily totals are those counts multiplied by the sampling step, so they are estimates.

## Network state

| Metric | Value |
|---|---|
| Ledger close interval | 4.07 s (measured over the window) |
| Load factor / open-ledger fee | 1 / 10 drops (no fee pressure; queue empty) |
| Base reserve / owner increment | 1 XRP / 0.2 XRP |
| XRP burned in the window | 50.89 XRP in 67 min, about 1,090 XRP/day |
| XRP burned over 86 days | 84,613 XRP (Aug 29 → Nov 23), about 950 XRP/day |

Fee burn is rising slightly and fees are still near the floor. Activity has not created fee pressure. Queue size was 0 and the open-ledger fee equalled the base fee.

## Transaction mix: last hour compared with the 86-day trend

| | Last hour (125 ledgers) | 86-day daily samples |
|---|---|---|
| Transactions per ledger | **214.5** | 113.8 mean, 69–88 median |
| Estimated transactions per hour | about 190k | — |
| Success (`tesSUCCESS`) | 84.8% | about 89–90% |
| OfferCreate | 40.1% | 30.0% |
| **Batch (outer)** | **28.2%** | 19.6%; 0% before Oct 15 |
| Payment | 23.1% | 31.8% |
| OfferCancel / TicketCreate / AccountSet | 3.2% / 2.3% / 1.2% | — |
| NFT offers + mint | 1.1% | 2.9% |
| AMMDeposit / AMMWithdraw / AMMVote | 5 transactions in total | 10 |
| OracleSet / Check* | 6 / 14 | — |

### By month (median tx per sampled ledger · Batch share · Payment share)

| Window | Median tx | Batch | Payment | OfferCreate | Median senders/ledger |
|---|---|---|---|---|---|
| Aug 29 – Sep 26 | 78 | 0% | 38.5% | 39.4% | 41.5 |
| Sep 26 – Oct 24 | 69 (mean 152) | 29.6% | 35.0% | 25.0% | 45 |
| Oct 25 – Nov 23 | 87.5 | 19.9% | 22.5% | 30.2% | 49.5 |

BatchV1_1 went live on Mainnet on Sep 29 (see the [Sep 26 daily](../2026-09-26-daily/README.md)). The first Batch transaction in the samples appears on Oct 15. Batch then arrives in **storms**, and these produce the daily peaks: Oct 16 (151 of 219 txs), Oct 19 (461 of 903), Oct 21 (322 of 612), Oct 24 (343 of 539), Nov 13 (163 of 423). The current hour is a storm too, with about 60 Batch transactions per ledger for the whole 67 minutes.

## User activity

| Metric | Last hour (sampled) | Note |
|---|---|---|
| Unique sending accounts | 4,061 | 3,094 of them sent a Batch |
| Unique payment destinations | 1,008 | |
| New accounts / deleted | 18 / 1 | about 130 new accounts per hour (estimate). Account creation is weak. |
| New trust lines | 180 | Mostly memecoin trust lines |
| New MPT holders | 0 | MPT exists, but no one adopted it in this window |
| Cross-currency (path) payments | 420 (6.8% of payments) | |

### Who generates the activity: sender concentration

| Type | Outer txs | Senders | Top-10 share | Top sender |
|---|---|---|---|---|
| OfferCreate | 10,621 | 343 | **77.9%** | `rBTwLga3…jah`: 6,363 (60%) |
| OfferCancel | 850 | 61 | 80.2% | `r3rhWeE3…96W` |
| Payment | 5,898 | 1,181 | 28.8% | `r9DW7jqM…G8V`: 439 |
| Batch | 7,562 | 3,094 | 2.8% | `rGk99J8m…qd1`: 75 |

**How to read it:** a few market-making bots run the order book; one account sends 60% of all offers. Batch traffic comes from about 3,000 accounts, each sending a few transactions. In the two ledgers probed (below), one account receives 90% of the inner payments. That fits a single operator spreading fees and sequence numbers across many accounts. Payments are the most organic flow, but only 1,181 senders made them in an hour.

## What the Batch storm is (two-ledger probe)

Probe of ledgers head−3 and head−40, 961 Batch transactions:

- 958 of 961 use `tfAllOrNothing` (flag 65536) and 3 use `tfIndependent`. Every one has **exactly 2 inner transactions**.
- The inner transactions are 1,898 Payments, 14 OfferCreates and 10 AccountSets. The typical pair is a **cross-currency self-payment** of an issued token (e.g. DROP `rszenF…`), followed by an XRP self-payment with an oversized `Amount`. That is an atomic path-arbitrage probe.
- The outer result is always `tesSUCCESS` and costs 40 drops. Across the hour, only **475 inner transactions executed out of about 15,100 submitted** (about 3%). When an AllOrNothing batch would not be profitable, its inner transactions do not apply, so the fee buys a free option.
- In the probe, 1,722 of 1,922 inner transactions are addressed to `rwG5huGC…iEa`.

**Implication:** atomic flash-style arbitrage without smart contracts is not a future idea on XRPL. It is already the **largest category by count after offers**. Searchers pay about 40 drops per attempt and mostly miss. The ledger is acting as their simulator. See [04](04-flashloan-mcp-upgrade.md) for what this means for Flashloan MCP.

## Limitations

- Sampling one ledger in eight (live) or one per day (trend) misses bursts. The trend's mean is driven by storms, so the median is the fairer measure.
- The daily sample's `amm_touches` field counts only AMM-object changes (deposit, withdraw, vote, bid), not swaps. Swap activity is measured only in the live window, through `AccountRoot.AMMID` modifications ([02](02-liquidity-and-products.md)).
- Labels for issued-token volume are nominal units. Memecoin "volume" in the billions of units is not USD liquidity.
- The Batch probe covers 2 ledgers. The 3% execution rate is the ratio of inner to outer transactions across the hour, not a per-batch measure.
