# Base build map against the 13-product mirror

Source of product presence: [2026-11-13 mirror](../../../_brain/product-state.md). Every fit below is a **proposal**, not a shipped Base integration. Feature stages come from [the evidence ledger](./02-evidence-ledger.md).

| Product | Today | Candidate fit and next proof |
|---|---|---|
| n-payment | Present 0.31.0 | Add read-only capability/status discovery for Base payment assets; verify supported chain and signer flow in package before any settlement claim. |
| HyperMove | Present 0.1.0 | Expose a read-only Earn/stock-reference MCP tool with provenance, market hours and eligibility; benchmark response freshness. |
| OpenX | Present | List stage-aware Base asset/earn tools; verify provider API terms and no unintended transaction execution. |
| OpenX-S | Missing | Dependency: locate/recover repo before proposing an implementation. |
| Kinetic (signal) | Missing | Dependency: locate/recover repo; possible block-head and stock-reference signal research only. |
| openx-rollover | Present 0.1.0 | Study Morpho provider mechanics after public availability; simulate collateral/withdrawal paths, no preview API production assumption. |
| brain-skill | Missing | Dependency: locate/recover repo; possible source-provenance knowledge adapter. |
| openx-builder-skill | Missing | Dependency: locate/recover repo; potential stage-aware scaffolding. |
| payment-skill | Present 2.1.0 | Research read-only position presentation, with share-display semantics and reference-price warning. |
| agent-payment | Present 3.0.0 | Evaluate Base asset-discovery capability; check actual package interfaces first. |
| test-payment | Present 1.0.0 | Add scenario tests only after a concrete Base payment adapter is specified. |
| openx-deep-research-analyst | Missing | Dependency: locate/recover repo; potential source-stage monitor. |
| OverGuild Page | Present 0.0.0 | Publish a clearly labeled research summary, not an unsupported live integration claim. |

**Priority:** HyperMove/OpenX read-only status adapter → n-payment compatibility audit → separately tested execution. Owner approval is needed to make any prompt procedure canonical.
