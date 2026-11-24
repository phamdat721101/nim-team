# Engine delta — why still no potential (re-check at 14:15–14:30 UTC, Nov 16)

Builds on [why-no-potential (12:47 UTC)](../../all-defi-protocol/2026-11-16-why-no-potential-log-vs-ground-truth/01-findings.md). This was re-checked because the request was repeated, and the state had changed.

## What changed
- `fast-multicall-evm-sentinel.ts` (mtime 21:01 +07) and `sync-all-borrower-registries.ts` (20:58 +07) were edited outside this session, and the daemon restarted at **14:00:36 UTC** (PID 72013).
- The registry grew to 3,057 Base / 1,100 RH / 412 Arbitrum (+135 Base, +85 Arbitrum). The `marketListed: true` filter (B1) appears to have been lifted.

## Market ground truth
**0 Morpho liquidations on Base, Arbitrum or Robinhood between 12:00 and ~14:25 UTC** (`marketTransactions`). There was nothing to win in this window.

## New regression: junk unlisted markets now saturate the loop
Log since 14:00 UTC (892 s, [`evidence/sentinel-log-since-1400Z.log.gz`](./evidence/sentinel-log-since-1400Z.log.gz)):

| Pair (unlisted) | Alerts | Exact HF | Outcome |
|---|---:|---|---|
| Arb K/USDC | 626 | 0.0000–0.0001 | `liquidate` reverts (arithmetic) |
| Base USR/USDC, PT-USR, Arb wstUSR, RLP | ~1,060 | ≈0.012–0.015 | revert: the collateral is depegged and worthless (bad debt) |
| Base wbCOIN/USDC | 143 | 0.545–0.581 | revert: the `bCOIN/USD` oracle is live ($118.30), but the only exit pool holds **$1.2k** (wbCOIN/USDC 0.05%), so the flash swap can't close |
| TOSHI, KTA, xUSD, GVLT, PT-thBILL, … | ~200 | — | revert |

- **1,941 reverted simulations in 15 minutes.** The cooldown re-arms every ~60–75 s, so the same zombies are retried forever.
- **Back-to-back sequential simulations use 92% of the loop's wall-clock time** (2,005 sims, ~412 ms apart). A genuine target would be evaluated seconds late on chains with 0.1–0.2 s blocks.

**Fix (needed with B1):**
- Skip a position when exact HF < 0.90 (bad-debt zone), or when collateral value at the oracle is below repay ÷ LIF.
- Skip when the collateral has less than ~$5k of exit depth within the max slippage (quote before simulating).
- Put a revert counter per (market, borrower) on a 24 h skip list after 3 reverts.
- Run simulations concurrently and off the main loop.

## Still open from the 12:47 report
- B2/B3: the ratio-extrapolated HF and the shared oracle baseline.
- B4: the borrower arrays are frozen at startup. The restart refreshed them this time.
- B5: the "0 borrowers" log line.
- Host sleep.
