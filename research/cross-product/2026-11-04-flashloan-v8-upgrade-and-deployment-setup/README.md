# Flashloan v8 upgrade and deployment setup — 2026-11-04

Takeaways: latest upstream installed across 57 discovered paths, verified live contract bindings, preserved owner settings. New native V4 contracts require their own ABI and host integration. Trading remains not-admitted.

| File | Purpose |
|---|---|
| [00-tldr.md](00-tldr.md) | Changed state and verification |
| [01-contract-setup-analysis.md](01-contract-setup-analysis.md) | Chain and ABI setup, dependencies and limitations |
| [evidence/](evidence/) | Hash parity, RPC, build, tests and compiled dependency evidence |

Cross-references: [previous setup analysis](../2026-10-28-flashloan-full-executor-and-env-setup-analysis/README.md), [topic index](../README.md).

Locked sentence: The device uses verified v8 skill payloads; deployed native V4 contracts remain separate from portable execution and require their own authenticated admission.
