# Flashloan Prompt Dynamic Pool Expansion Analysis — 2026-10-28

Takeaways: Proves why prompt v4 was trapped in static WETH/USDC research (static anchor packet requirement, hardcoded reviewed deployments, single-pair mathematical formulation, and missing pre-snapshot cluster filter); specifies the 5-stage Dynamic Pool Expansion Architecture using `flashloan_get_token_movers`, multi-venue clustering across Uniswap v3, Aerodrome, and PancakeSwap, indicative net spread ranking, and dynamic lender binding; demonstrates that multi-venue WETH/USDC indicative spreads reach **+91.58 bps** (exceeding the 40.13 bps fee toll by +51.46 bps); compiles `SPEC-2026-102856` with verified AST dependencies; provides a ready-to-deploy drop-in diff specification for `/prompt/flashloan-prompt.md`.

| File | Purpose |
|---|---|
| [00-tldr.md](./00-tldr.md) | Executive summary and core findings |
| [01-dynamic-pool-expansion-architecture.md](./01-dynamic-pool-expansion-architecture.md) | 5-stage dynamic pool expansion architecture and ranking mathematics |
| [02-prompt-v5-dynamic-pool-diff-spec.md](./02-prompt-v5-dynamic-pool-diff-spec.md) | Exact drop-in diff specification for /prompt/flashloan-prompt.md |
| [evidence/](./evidence/) | Discovered pools, token movers sample, cluster rankings, spec, recall, and verification receipts |

Cross-references: [Prompt v5 Analysis](../2026-10-28-flashloan-prompt-v5-upgrade-analysis/README.md), [Daily Report 2026-10-28](../../../openx-flashloan/daily-reports/2026-10-28/README.md), [Base R72](../../base/2026-10-28-base-round72-evidence-first-inventory/README.md).

Locked sentence: Dynamic mover discovery and multi-venue cluster ranking liberate the flashloan engine from static WETH/USDC equilibrium while strictly maintaining L2 proof bounds and atomic repayment solvency.
