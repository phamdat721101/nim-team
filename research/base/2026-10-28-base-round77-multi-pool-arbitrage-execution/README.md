# Base R77 multi-pool arbitrage execution — 2026-10-28

Takeaways: Upgraded prompt v5 executes dynamic token mover discovery (ONECOIN) and multi-pool route split solving on Base; solver evaluated 128 grid points over 2 routes with min_profit=1 wei and certified NO_OPPORTUNITY (resting spot gap +5.8108 bps vs 40.1253 bps fee barrier = -34.3145 bps deficit); force-trade directive strictly refused from violating repayment solvency invariants.

| File | Purpose |
|---|---|
| [00-tldr.md](./00-tldr.md) | Outcome, solver execution, force-trade audit, and measured scope |
| [01-changed-state-handoff.md](./01-changed-state-handoff.md) | Changed state and unresolved gates |
| [evidence/](./evidence/) | Original MCP responses, solver runs, typed records, verification and memory receipts |

Cross-references: [Base topic](../README.md), [previous round](../2026-10-28-base-round76-evidence-first-inventory/README.md), [prompt upgrade](../../cross-product/2026-10-28-flashloan-prompt-dynamic-token-and-multi-pool-upgrade/README.md).

Locked sentence: Dynamic route split solver certifies bounded negative opportunity at resting state, while force-trade directives strictly cannot override protocol repayment solvency.
