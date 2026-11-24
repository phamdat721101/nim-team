# Public x402 flashloan MCP and skill

Research date: 2026-10-29. Scope: a public paid research service and a separately controlled execution skill for Base, Arbitrum and native XRP Ledger (XRPL). This is an implementation plan, not proof of a deployed paid product.

## Takeaways

1. Ship paid, bounded research first. Payment does not authorize trading; execution remains a separate local or explicitly authorized signing path.
2. Base and Arbitrum can use EVM flash loans after lender, liquidity, executor and network-specific simulation are verified. Native XRPL research is available, but a native flash-loan provider and compatible atomic mechanism remain unverified.
3. The existing HyperMove research worker and installed flashloan skill offer substantial reuse, but their integration, current deployment and payment readiness require tests.

| File | Contents |
| --- | --- |
| [00-tldr.md](./00-tldr.md) | Decision and blockers |
| [01-architecture-and-chain-analysis.md](./01-architecture-and-chain-analysis.md) | Evidence, components, payment flow, chain distinctions |
| [02-delivery-plan-and-verification.md](./02-delivery-plan-and-verification.md) | Dependency-ordered requirements, tests and launch gates |

Cross-references: [prior skill remediation](../2026-10-26-flashloan-skill-remediation-prd/README.md), [flashloan prompt](../../../prompt/flashloan-prompt.md), [local skill](../../../.claude/skills/flashloan-agent/SKILL.md), [product state](../../../_brain/product-state.md). The HyperMove source lives outside this repository at `/Users/phamdat/hypermove/hypermove-app`; its local documentation was inspected, not a deployment audit.

**Locked sentence:** Offer verifiable paid analysis on three networks, and admit real flash-loan execution only where chain-native funding, atomic repayment, exact simulation, and explicit signing authority have been established.
