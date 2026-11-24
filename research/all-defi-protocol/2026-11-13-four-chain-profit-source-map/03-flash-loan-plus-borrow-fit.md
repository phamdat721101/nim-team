# 03 — How each profit source works with flash-loan and borrow funding

**Rule:** a flash loan lives for **one transaction**. It can only fund income that is realized inside that transaction. For anything that pays over time (LP rewards, funding, incentives, points), the flash loan is just an **assembly tool**: it builds a leveraged position in one tx, and the position is then funded by a **Morpho borrow against your own collateral**. That borrow costs interest every second and can be liquidated. So time-based sources need equity; only atomic sources work from ~$0.

Morpho rates below are from the Morpho API, Robinhood (4663), 2026-11-13 ≈12:50 UTC.

| Market | LLTV | Borrow APY | Utilization | Free liquidity |
|---|---|---|---|---|
| USDe/USDG | 0.915 | 4.52% | 90% | $36.1M |
| SPY/USDG | 0.77 | 4.04% | 91% | $13k |
| GOOGL/USDG | 0.77 | 4.04% | 91% | $3.4k |
| NVDA/USDG (market A) | 0.625 | 21.11% | 75% | $126k |
| NVDA/USDG (market B) | 0.625 | 1.15% | 89% | $28.6k |
| GOOGL/USDG | 0.625 | 20.18% | 78% | $75.7k |
| AAPL/USDG | 0.625 | 19.05% | 79% | $53.3k |
| wsNET/USDG | 0.625 | 24.09% | 68% | $450k |

No MSTR market with liquidity exists. NVDA market B's 1.15% may reflect a rate that hasn't been updated recently (provisional).

## Source by source
| Source | Pure flash loan ($0 equity)? | Flash loan + borrow (needs equity)? | One-tx shape |
|---|---|---|---|
| **A2 interest-drift liquidation (wsNET)** | **Yes.** Morpho `liquidate` already pays collateral *before* pulling the repay through the `onMorphoLiquidate` callback, so no separate flash loan is needed | — | `liquidate(params, borrower, seized, 0, data)` → callback: sell wsNET→…→USDG → approve repay. Profit ≈ 12.7% LIF on ≈$5.2k debt ≈ $660 gross, minus the NET 5% sell tax and slippage. Blocker: the exit route for wsNET (unmeasured) |
| **A1 stock-collateral liquidation** | **Yes**, same callback | — | Verified pattern: the NVDA $20.7k receipt |
| **B1 V4 stock-pair LP (Merkl 17–57%)** | **No.** Merkl pays per second of in-range liquidity. Flash-JIT liquidity (mint, swap, burn) needs same-block ordering, which Robinhood's first-come sequencer doesn't sell | **Yes, with equity:** hold SPY as collateral (LLTV 0.77, 4.04%), borrow USDG, buy SPY+NVDA, LP | Example: E = $10k in SPY, borrow $5k (LTV 0.5). LP $5k at 50.9% = +$2,545/yr, minus $202 interest ≈ **+$2.3k/yr (23% on E)**, plus SPY exposure. Small pools dilute fast: +$50k drops APR ~11%. SPY/USDG free liquidity is only $13k, so this caps the size |
| **C1 stock funding carry (Lighter)** | **No.** Funding accrues hourly, and the perp short sits on Lighter, which can't share a tx with Robinhood DeFi | **Weak:** leveraging the spot leg costs 19–24% on most stock markets, more than the ~10% NVDA funding (if 8 h) | Only market B NVDA (1.15%, $28.6k free) clears. Otherwise run it **unlevered**: spot token + perp short with your own equity |
| **B3 USDe loop (Merkl 5.2% on collateral, RH and Base)** | **No**, but this is the textbook flash-loan use | **Yes**: flash-borrow USDG → buy USDe → deposit → borrow USDG → repay flash, all in one tx (Morpho flash fee 0%) | Net APR on equity = 5.2%·L − 4.52%·(L−1). L=3: **6.6%** (depeg buffer 24%). L=5: **7.9%** (buffer 12.6%). L=8: **9.8%** (buffer 4.4%). Minus USDe↔USDG swap cost × L on entry and exit. Risk: USDe depeg; Merkl rate or reward-token price changes |
| D points (Lighter LIT, Arcus) | Flash volume doesn't earn points on perp venues (volume must sit on Lighter) | Equity-funded trading only | — |
| E relaying / keepers / launchpads | No | No | Needs inventory or is speculative |

## What this means for "$1 + flash loan"
- **$1 works only for A1 and A2.** There the flash loan (or Morpho's callback) supplies 100% of the capital, because the profit is realized before the transaction ends.
- **For B1, B3 and C1, borrowing multiplies equity but doesn't replace it.** At 5–10× leverage, $1 of equity earns cents a year. To reach $5k/yr at ~8–23% you need ≈ $22k–60k of equity, plus liquidation risk.
- The engine adds value in time-based lanes as a **monitor**: health factor of your own loop, depeg buffer, Merkl APR and TVL dilution, campaign end, funding sign flips. That is the same scanning code pointed at your own positions.

## Correction: the wsNET exit (measured 2026-11-13 ≈13:05 UTC)
- **What wsNET is:** "Wrapped Staked NET" (`0x63C1…86eA`). Total supply 7,082 wsNET (≈ $5M). It is not ERC-4626 (`asset()` reverts). The Morpho oracle price rises like a staking rate (+12.9%/yr).
- **Market vs oracle:** DexScreener shows wsNET trading at **$689–692**, while the Morpho oracle values it at **$728**, about **5.2% above market**. Liquidators get collateral priced at the oracle and must sell at the market, so the 12.7% bonus shrinks to ≈ 6.9% before slippage.
- **Exit depth:**

  | Pool | Liquidity | 24 h volume |
  |---|---|---|
  | wsNET/USDG | $44k | $3.5k |
  | wsNET/hOHM | $121k | — |

  No route through NET was found, so the earlier "NET 5% sell tax" assumption doesn't apply. The real constraint is depth.
- **Profit, assuming a constant-product $22k-per-side USDG pool** *(provisional: the pool type is not confirmed)*:
  - Full liquidation of the $5.2k position nets about **−$760**.
  - The best partial liquidation repays ≈ $700 and nets ≈ **$20**.
  - This matches history: 5 wsNET liquidations in 30 days earned $20 gross in total.
- **Verdict:** wsNET stays on the watchlist as a *timing* signal, not as a profit target. It pays only if the hOHM route adds depth or the market/oracle gap closes. A2 drops below B1/B3 in the ranking.
