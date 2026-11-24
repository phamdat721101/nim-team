# Flashloan Prompt Multi-Pool Arbitrage Upgrade Analysis — 2026-10-28

Takeaways: Prompt v4 failed to trade because it restricted analysis to 2 pools on the same DEX (40 bps fee hurdle) and halted under missing parameters; Prompt v5 upgrades the system to 1-token multi-pool arbitrage across distinct venues (Aerodrome, Uniswap, PancakeSwap), reducing fees to 6-11 bps and unlocking dynamic split solver and REVM simulation.

| File | Purpose |
|---|---|
| [00-tldr.md](./00-tldr.md) | Executive summary and upgrade scorecard |
| [01-multi-pool-arbitrage-mechanics-and-gap-analysis.md](./01-multi-pool-arbitrage-mechanics-and-gap-analysis.md) | 1-token multi-pool mechanics, fee barrier math, and root cause analysis |
| [02-flashloan-skill-v5-2-multi-pool-features.md](./02-flashloan-skill-v5-2-multi-pool-features.md) | Catalog of latest v5.2 features (executors, solver, REVM simulation) |
| [03-upgraded-prompt-v5-specification.md](./03-upgraded-prompt-v5-specification.md) | Complete specification and drop-in prompt v5 draft |
| [04-lessons-and-memory.md](./04-lessons-and-memory.md) | Institutional lessons, memory proposals, and workrule compliance |
| [evidence/](./evidence/) | Spec compilation, verification checks, and memory receipts |

Locked sentence: Upgrading the flashloan prompt from static 2-pool screening to 1-token multi-pool routing collapses fee hurdles from 40 bps to 6 bps and activates dynamic split sizing.
