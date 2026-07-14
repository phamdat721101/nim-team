# 2026-06-29 — n-payment full architecture, market intelligence, and revenue deep dive

> Mon Jun 29 2026 session. Re-scans n-payment v0.29.1 source state, refreshes the v0.28 strategic plan (Jun 17) with 12 days of new evidence, locks the next revenue play and the next architecture upgrade list.

## Session goal

Three deliverables, in order:

1. **Market intelligence refresh** — what changed in the web3 agentic market between Jun 17 (v028 plan) and Jun 29. Identify the gaps to build next for n-payment SDK.
2. **Architecture & security review** — what to upgrade to make the SDK simple-to-use for any project and any AI agent, post-v0.29.1.
3. **Use-case revenue deep-dive** — enumerate every payment rail n-payment exposes, rank by (cash margin × volume × defensibility × time-to-revenue), lock 1 primary + 2 fast-follower revenue plays.

## Methodology

- **Source-grounded.** Every claim about n-payment ties to a file in `/Users/phamdat/payment/n-payment/src/` or `docs/`. Every claim about a competitor or market signal ties to a dated source (most within last 30 days).
- **Gstack 15-frame** (Garry Tan / Capital Flows playbook, cross-product 2026-06-03) applied to score plays.
- **AutoResearch** (8-segment sweep) refreshed for Jun 17 → Jun 29 deltas only — full sweep last performed Jun 17 in `docs/v028/01-market-intelligence.md`.
- **Pre-mortem** stress-tests the locked play with 5 Tigers + 5 Paper Tigers + 5 Elephants.

## Files (read in order)

| # | File | Purpose | Lines |
|---|---|---|---|
| 0 | [`00-tldr.md`](./00-tldr.md) | One-screen executive summary — what to ship next, in what order, why. | ~200 |
| 1 | [`01-source-code-context.md`](./01-source-code-context.md) | What n-payment IS today (chains × protocols matrix, public surface, npm state, lighthouse customer). The "learn-the-product" deliverable for any new agent or operator. | ~300 |
| 2 | [`02-market-intelligence-jun-29-update.md`](./02-market-intelligence-jun-29-update.md) | 12-day delta refresh on top of v028 plan. 15 new signals stacked. Three trend calls upgraded. | ~350 |
| 3 | [`03-architecture-security-review.md`](./03-architecture-security-review.md) | What's still broken vs v028 audit, post v0.29.1. New gaps surfaced by the 12-day deltas. Surgical upgrade list. | ~350 |
| 4 | [`04-use-case-revenue-deep-dive.md`](./04-use-case-revenue-deep-dive.md) | 14 payment rails × top-3 use cases each × revenue thesis × GMV math. Ranked. | ~400 |
| 5 | [`05-locked-revenue-plays-and-30-60-90.md`](./05-locked-revenue-plays-and-30-60-90.md) | Primary play locked. 2 fast-followers locked. 30/60/90-day sprint plan with bite-sized tasks. | ~350 |
| 6 | [`06-gstack-15-frame-scoring.md`](./06-gstack-15-frame-scoring.md) | 15-frame scoring on the locked primary; 5 frames at 3/3, path to 45/45 by Day-180. | ~250 |
| 7 | [`07-pre-mortem.md`](./07-pre-mortem.md) | 5 Tigers + 5 Paper Tigers + 5 Elephants stress test on the locked play. | ~250 |

**Total**: ~2 450 lines across 8 markdown files.

## TL;DR sentence

> *"n-payment v0.29.1 is the only chain-agnostic agentic-payment SDK in production with 27 chains × 14+ protocols and 672 passing tests, but the v0.28 strategic-upgrade plan (Jun 17) defined 3 wedges (real cryptographic AP2 signatures + multi-marketplace publish primitive + AdapterRegistry refactor) that did NOT ship in v0.28.0 / v0.29.0 / v0.29.1 — those releases shipped XRPL T54 wire-format compliance instead. The 12-day window Jun 17→29 has produced 15 new signals (Coinbase agentic-checkout default-on all Payments APIs, OpenAI AgentKit sunset Nov 30 2026 = T-155 day migration cohort, Stripe Sessions 2026 declared agentic-checkout the consensus stack, OPAQUE 3.0 Confidential MCP, XLS-66d validator vote 20% in 2 days, RLUSD-XRPL flippened Ethereum at $804M, Toku 1124 agents sustained, Privy+Coinflow card-to-USDC live at Moreta) that sharpen the wedge. The Jun 29 locked play is **`paid-mcp.phamnim.dev` — a Multi-Marketplace Federator + Paid-MCP Catalog Hybrid** — which combines the v028 S1 publish primitive (`paidTool({...}).publishTo([...])`) with a hosted Tier-1 catalog (cross-listing to Smithery + Coinbase App Store + Circle Marketplace + Anthropic Skills + Cursor MCP + Kiro + Anthropic Plugin Marketplace at once), priced as a 2-sided rake ($19/mo Pro + 0.5% on routed volume + $499/mo white-label for ecosystem partners). Two fast-followers: (B) `@n-payment/onramp-coinflow` Buyer-side fiat onramp adapter wrapping Coinflow+Privy as the card-to-USDC primitive every dApp now needs (proven by OpenX PRD-K Jun 29 reducing buyer drop-off 74% → 11%), and (C) Hosted AP2 + ERC-8004 dual-emit attestation service (the v028 S2 use case sharpened by OPAQUE 3.0 + Stripe Sessions agentic-checkout consensus). Combined 90-day weighted pipeline ~$140-280K cash; Day-30 KPI: 25 paid tools cross-listed via `publishTo`. The primary uniquely passes Gstack 14/15 frames at 3/3 because it is the only revenue play where the OSS distribution moat (~765 weekly npm DLs, 27 chains, 14 protocols, 36 npm versions, HyperMove + GOAT + XRPL + Flare + Stellar + Celo + Initia warm relationships) becomes a marketplace-level network effect rather than just a per-rail integration."*

## Forward references

- **Builds on**: [`docs/v028/`](../../../../../payment/n-payment/docs/v028/) — the Jun 17 strategic plan that defined the wedges this session re-prioritizes
- **Builds on**: [`research/n-payment/2026-06-18-gtm-onboarding-plan/`](../2026-06-18-gtm-onboarding-plan/) — the Jun 18 GTM cadence locked post-HyperMove ratification
- **Cross-links**: [`research/openx/2026-06-29-non-tech-buyer-flow-upgrade/`](../../openx/2026-06-29-non-tech-buyer-flow-upgrade/) — same-day OpenX PRD-K that proves the fiat-onramp gap (74% → 11% drop-off math)
- **Cross-links**: [`research/hypermove/2026-06-24-deep-research-and-prd-package/`](../../hypermove/2026-06-24-deep-research-and-prd-package/) — `hypermove.dev` is the existing canonical surface that this session's primary play sits underneath
- **Cross-links**: [`research/cross-product/2026-06-15-bd-team-agent-os-upgrade/`](../../cross-product/2026-06-15-bd-team-agent-os-upgrade/) — Studio-pattern bd-team upgrade that ships the agents this session monetizes
