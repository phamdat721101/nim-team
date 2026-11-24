# OpenX Flashloan — Automated DEX Bridge PRD

## Takeaways

- The present runtime can observe finalized Aave/Morpho state and can execute an already-formed plan, but it does not autonomously connect those two capabilities.
- The upgrade is a block-bound bridge: enrich a liquidation observation, request exact venue quotes, value every amount from live sources, construct calldata, simulate, and only then let the existing private-relay executor decide.
- Pure circular DEX arbitrage is not the primary channel. The initial production channel is liquidation collateral `→` debt-token unwind; standalone DEX-arbitrage discovery remains a separate, opt-in strategy.
- This package is implementation-ready but not a claim that the engine is production-ready. Live broadcast remains blocked until the E2E gates in `04-e2e-delivery-contract.md` pass.

## Files

| File | Purpose |
|---|---|
| [00-tldr.md](./00-tldr.md) | Decision, scope, and locked outcome |
| [01-evidence-and-gap-audit.md](./01-evidence-and-gap-audit.md) | Verified current behavior and missing bridge components |
| [02-target-architecture-and-data-contracts.md](./02-target-architecture-and-data-contracts.md) | Data flow, schemas, formulas, and ownership boundaries |
| [03-implementation-prd.md](./03-implementation-prd.md) | Functional requirements and module-level implementation plan |
| [04-e2e-delivery-contract.md](./04-e2e-delivery-contract.md) | Nim-deliver System Map, E2E tests, and acceptance gates |
| [05-gstack-review.md](./05-gstack-review.md) | Gstack 15-frame review and decision |
| [06-pre-mortem.md](./06-pre-mortem.md) | Tigers, Paper Tigers, and Elephants |
| [07-roadmap-and-go-no-go.md](./07-roadmap-and-go-no-go.md) | Sequenced work and irreversible-action gates |
| [08-automated-dex-bridge.spec.json](./08-automated-dex-bridge.spec.json) | Source-anchored, compile-verified implementation contract |

## Cross-references

- [2026-10-04 review and audit](../2026-10-04-flashloan-review-audit-and-prd/README.md)
- [Installed runtime feature brief](/Users/phamdat/.flashloan-agent/flashloan-skill/docs/features/flashloan-agent-skill.md)
- [Installed runtime System Map](/Users/phamdat/.flashloan-agent/flashloan-skill/docs/features/flashloan-agent-skill-map.md)

## Locked sentence

**OpenX earns the right to send a flash-loan transaction only when a live, liquidatable position has a fresh exact route, conservative oracle valuation, a successful final simulation, and a measured net profit of at least $50.**
