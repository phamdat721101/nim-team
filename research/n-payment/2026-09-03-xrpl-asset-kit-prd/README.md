# XRPL Asset Kit — n-payment SDK Upgrade PRDs

> **Session:** 2026-09-03 · **Topic:** Universal Asset Abstraction SDK for XRPL builders  
> **Status:** Draft PRDs for review  
> **Locked sentence:** n-payment ships a Universal Asset Kit (xrpl-asset-kit) that normalizes XRP/IOU/MPT interactions into a single `AssetClient` interface, integrates x402 protocol for AI-agent micropayments, and exposes clean DeFi primitives (vault, AMM, lending) — making n-payment the only agentic-payment SDK with full XRPL DeFi coverage.

## Takeaways

1. **XRPL has 3 incompatible token classes** (XRP, IOU Trustlines, MPTs) — developers must maintain separate logic for each. No existing SDK normalizes them.
2. **The asset-kit concept** is a TypeScript abstraction layer with unified `balanceOf()`, `transfer()`, `approve()` functions that auto-detect asset type.
3. **n-payment already has ~80% of the plumbing** (trust-line management, RLUSD payments, preflight checks) — asset-kit is a natural additive extension.
4. **x402 integration on XRPL** is proven (1M+ agentic payments) — the asset-kit wraps x402 settlement into the `AssetClient` for zero-config agent monetization.
5. **XLS-65/66 (Vault/Lending)** are in amendment voting — n-payment should ship vault/lending adapters now to be ready on activation.

## File Table

| # | File | Purpose |
|---|------|---------|
| 00 | [00-tldr.md](./00-tldr.md) | Executive summary |
| 01 | [01-xrpl-asset-kit-deep-research.md](./01-xrpl-asset-kit-deep-research.md) | Deep research: XRPL asset types, problems, and the asset-kit concept |
| 02 | [02-prd-asset-client-core.md](./02-prd-asset-client-core.md) | PRD: Universal AssetClient — unified balanceOf/transfer/approve |
| 03 | [03-prd-defi-primitives.md](./03-prd-defi-primitives.md) | PRD: DeFi Primitives — vault, AMM, lending, oracle adapters |
| 04 | [04-prd-x402-xrpl-integration.md](./04-prd-x402-xrpl-integration.md) | PRD: x402 + XRPL asset-kit integration for AI agent payments |
| 05 | [05-prd-builder-dx.md](./05-prd-builder-dx.md) | PRD: Builder DX — CLI, examples, docs, migration guide |

## Cross-references

- [n-payment SDK analysis](../2026-05-27-sdk-and-hackathons/01-n-payment-sdk-analysis.md)
- [n-payment AI-native upgrade](../../cross-product/2026-06-09-ai-native-upgrade-plan/05-n-payment-ai-native-upgrade.md)
- [XRPL trust-line deep dive](../../xrpl/2026-06-20-trust-lines-and-ai-deep-dive/05-n-payment-source-anchor.md)
- [n-payment MCP anatomy](../2026-06-02-mcp-base-competitive-intelligence/02-n-payment-mcp-anatomy.md)
