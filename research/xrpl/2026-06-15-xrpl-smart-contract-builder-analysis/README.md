# XRPL Smart-Contract Builder Analysis — Gstack 15-Frame Across 5 Surfaces

> **Date:** 2026-06-15 · **Author:** Pham · **Methodology:** AutoResearch refresh + Gstack 15-frame per surface + cross-product mapping
>
> **Locked sentence:** *"The XRPL is no longer a single 'no-smart-contract' chain. It is FIVE smart-contract surfaces — Native Amendments (S1) + XLS-0101 ContractCall (S2, just shipped Apr 2026) + Xahau Hooks (S3) + XRPL EVM Sidechain (S4) + Smart Accounts (S5 via Flare). Each surface has a different builder pattern, audience, and Gstack profile. The right strategy is a layered one: ship on S1 today (we already do), prepare for S2 mainnet, monitor S3 + S5, deploy reference contracts on S4 to capture the EVM-developer crossover. The contrarian thesis: XRPL's protocol-orthogonal composability across all 5 surfaces is the structural moat — no other chain has this multi-surface programmability stack."*

## Files

| # | File | Purpose |
|---|---|---|
| 00 | [`00-tldr.md`](./00-tldr.md) | TL;DR + 5 surfaces ranked + recommended actions |
| 01 | [`01-five-surfaces.md`](./01-five-surfaces.md) | Each surface in detail (status, builder pattern, fees, examples) |
| 02 | [`02-gstack-per-surface.md`](./02-gstack-per-surface.md) | 15-frame Gstack scoring for each of the 5 surfaces |
| 03 | [`03-our-products-mapping.md`](./03-our-products-mapping.md) | How n-payment + OpenLoop + arb-loop + OpenX + Kinetic + bd-team map to each surface |
| 04 | [`04-decision-matrix.md`](./04-decision-matrix.md) | Where to invest engineering effort (priority + effort + return) |

## Cross-references

- Anchor sessions: [`../2026-06-15-xrpl-ecosystem-deep-dive/`](../2026-06-15-xrpl-ecosystem-deep-dive/) + [`../2026-06-12-mpt-asset-backed-tokenization/`](../2026-06-12-mpt-asset-backed-tokenization/) + [`../2026-06-11-xrpl-developer-ecosystem-pipeline/`](../2026-06-11-xrpl-developer-ecosystem-pipeline/)
- Codebase: `/Users/phamdat/payment/n-payment/src/xrpl/` (9 files, asset-layer S1 model)
- Sister analysis: [`../../flare/2026-06-15-flare-ecosystem-deep-dive/`](../../flare/2026-06-15-flare-ecosystem-deep-dive/) (S5 Smart Accounts substrate)
