# Proposed Base daily prompt upgrade — 2026-11-13

**State: candidate only.** Keep [the canonical prompt](../00-daily-research-prompt.md) unchanged until the owner approves a procedure/rule change.

1. Add a feature-stage table for `live`, `developer preview`, `early access`, `coming soon`, and `planning`; require a direct official source per stage. Evidence: [Base Earn](https://docs.base.org/sdks/base-earn/overview) and [Everest](https://docs.base.org/upgrades/everest/overview).
2. For tokenized equities, separate reference price from executable quote; capture market-hours staleness, jurisdiction, and `balanceOfUI`. Evidence: [Tokenized Stocks API](https://docs.base.org/sdks/tokenized-stocks/overview).
3. For Denim, measure chain-head cadence and separately measure confirmation and RPC delay; never infer guaranteed transaction latency from the 200 ms block target. Evidence: [Denim](https://docs.base.org/upgrades/denim/overview) and [sample](./02-evidence-ledger.md).

**Validation before adoption:** replay one daily run, check that preview/planned features never become “live” in the summary, and have the owner approve the canonical edit.
