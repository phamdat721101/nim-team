# Why no potential: sentinel logs vs on-chain ground truth

**Date:** 2026-11-16 · **Topic:** `all-defi-protocol` · **Status:** analysis complete; code fixes proposed, not applied

## Headline takeaways

- In 37 h, Morpho on Base, Arbitrum and Robinhood liquidated $12.0M, but 99.9% of it came from the Nov 15 01–02 Z cascade while the host was asleep.
- After the cascade only $11.1k was liquidated, and 96% of that ($10.7k) was in **unlisted** markets that the registry sync excludes. The single real miss with the engine awake was AERO/USDC ($10.5k repaid, ~$1.3k bonus).
- Code review found the HF estimator double-counts price moves (B2), and today's baseline patch freezes every other borrower on a shared oracle (B3). Borrowers added by sync are never scanned until a restart (B4).
- Corrects the previous session ([forensic-job-analysis](../2026-11-16-forensic-job-analysis-and-quad-chain-huntable-positions/README.md)): its "patched" baseline fix is incomplete, and "quiet Asian session" was not the main cause.

## Files

| File | Content |
|---|---|
| [`00-tldr.md`](./00-tldr.md) | Numbers + ranked causes |
| [`01-findings.md`](./01-findings.md) | Process state, log census, code defects B1–B6, ground-truth table, upgrade order |
| [`evidence/liq-diff.py`](./evidence/liq-diff.py) | Reproducible Morpho `marketTransactions` → registry/log diff |
| [`evidence/morpho-liquidations-since-2026-11-15.json`](./evidence/morpho-liquidations-since-2026-11-15.json) | Raw API pull (550 events) |

Prior context: [14-host-sleep](../2026-11-13-sentinel-upgrade-log-analysis/14-host-sleep-missed-23m-cascade.md), [07-SVR oracle miss](../2026-11-13-sentinel-upgrade-log-analysis/07-base-cascade-missed-svr-oracle.md).

## Locked sentence

*"The engine found nothing because there was almost nothing to find while it was awake. The one real prize after the $12M cascade was a $10.5k AERO liquidation in an unlisted market, which its own sync filter had made invisible."*
