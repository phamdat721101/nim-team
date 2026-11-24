# 00 — TL;DR

- **Uptime is still the main reason for "no potential."** On Nov 21 the host slept through about 35 gaps before 12:21Z, and then for 9 h 35 min straight (17:06Z → 02:41Z).
- **Lane 4 lost money.** It made 18 live Arbitrum broadcasts (13 landed, 5 reverted). Net result: +$0.032 USDC earned against $0.248 of gas, so **−$0.22**.
- **The lane-4 signal is a phantom.** It compares mid ticks of thin fee-100/500 side pools. Exact round trips lose 4–74 bps at $15 and 179–1,901 bps at $1k.
- **No liquidation landed.** There were 10,499 insolvency lines and 6,461 sim reverts. Base sims mostly revert with "position is healthy". Arb Aave sims revert with `SpecifiedCurrencyNotBorrowedByUser`, which is still open.
- **Flashloan MCP today:**
  - `discover_arbitrage_pools` v3 works. It returned 161 Arbitrum pools across 14 tokens.
  - movers v2 and the watchlist return 0 tokens, because every pool is flagged `CANONICALITY_UNVERIFIED`. On Base, every discovery source failed.
  - Proven sizing only accepts 4 reviewed pools.
- **Wider universe at rest:** 0 of 10 exact round trips on the MCP-found multi-venue pairs were positive. Any edge would only appear briefly after a large swap.
- **Upgrade plan:**
  1. A 15-minute MCP universe builder.
  2. A Swap-log trigger.
  3. Exact quote sizing with a gas-aware `minProfit`.
  4. A 24 h detect-only shadow as the go/no-go.
- **G0 needs owner approval:** set lane 4 to detect-only now.
