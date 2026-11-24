# Session — Why the flashloan engine hit zero trades in 3 days

**Date:** 2026-11-13 · **Topic:** [All DeFi protocol](../README.md) · **Mode:** read-only. No signer, daemon untouched.

**Question:** The flashloan engine has been running to hunt profit. Why has it not executed a single trade in three days?

## Headline takeaways
1. Verified zero attempts: operator nonces are flat, and the last transactions were deployments (Base Nov 11, Robinhood Nov 4).
2. The daemon doesn't watch Robinhood Morpho (`chainId_in: [8453, 42161]`), the only measured first-come high-incentive lane.
3. Its Morpho filter (HF 1.00–1.08, first 100 of 4,737, 30 s refresh) drops positions exactly when they become liquidatable. The 506 positions below 1.00 are $0-collateral broken markets.
4. Base and Arbitrum liquidations are won inside oracle-update transactions (Atlas/SVR) or with large gas bids, and measured arbitrage is ≈ $0. Zero trades is the expected outcome of the current design.

## Files
| # | File | What it covers |
|---|---|---|
| 0 | [00-tldr.md](./00-tldr.md) | Summary |
| 1 | [01-root-causes.md](./01-root-causes.md) | Verification table and per-lane causes with evidence |
| 2 | [02-fix-plan.md](./02-fix-plan.md) | Eight ordered fixes and their gates |
| — | [evidence/](./evidence/) | `morpho-positions-below.json`, `morpho-positions-watched.json`, `lastsend.mts`, `lasttx.mts` |

## 4-state coverage
Context: [audit 06](../2026-11-12-zero-capital-flashloan-strategy-map/06-sentinel-pipeline-audit.md) and the sessions of 11-12 and 11-13. Signals: [01](./01-root-causes.md). Impact: [01 causal chain](./01-root-causes.md#the-causal-chain-in-one-line). Build-with-products: [02](./02-fix-plan.md); the shadow ledger doubles as a read-only liquidation feed for OpenX/HyperMove.

## Limits
- The Arbitrum last-send time is unknown (archive RPC failures).
- Daemon console output was not inspected, because it isn't persisted. This analysis is from code, on-chain state and APIs.
- The Sui gRPC path was not tested.

## Locked sentence
*"The flashloan engine made zero trades in three days because it watches auction-won markets on Base and Arbitrum, drops each position the moment it becomes liquidatable, and never looks at Robinhood's first-come stock-collateral market, the one lane where a small bot has measured room to win."*
