# Across Protocol daily research · 2026-11-22

First dedicated Across briefing. Sunday catch-up and owner-triggered baseline.

- Across’s v1 API defines a route-aware quote and transfer-monitoring workflow. The public legacy registry gives a starting set of routes for fixtures.
- Across contracts v5.1.0 is marked latest. Solana V5 contracts v6.0.0-beta.5 is a separate engineering milestone with deployment and admission gates.
- Base → Arbitrum USDC is the first product slice. Arc stablecoin funding and Robinhood USDG treasury transfers are next candidates.

| File | Contents |
|---|---|
| [00-tldr.md](00-tldr.md) | Decisions, signal grading, and blockers |
| [01-market-and-tech-stack.md](01-market-and-tech-stack.md) | News, market data, trends, and feature support |
| [02-build-with-products.md](02-build-with-products.md) | All 13 products, pilot boundaries, and acceptance tests |
| [03-evidence-and-memory-handoff.md](03-evidence-and-memory-handoff.md) | Dated sources, gaps, and changed market-memory state |
| [Topic prompt](../00-daily-research-prompt.md) | AutoResearch v1.1 upgrade candidate |

## Cross-references

- [Cross-chain intent business and receipt design](../../cross-product/2026-11-18-cross-chain-intent-business/README.md)
- [Non-EVM intent support matrix](../../cross-product/2026-11-16-non-evm-cross-chain-intents-deep-dive/02-ecosystem-map.md)

## Locked sentence

Build a read-only USDC transfer monitor that verifies route identity and destination delivery before extending Across into agent wallet or treasury workflows.
