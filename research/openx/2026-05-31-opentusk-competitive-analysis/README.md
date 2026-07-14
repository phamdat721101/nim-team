# 2026-05-31 — OpenTusk Competitive Analysis & OpenX-Wins-on-Sui Plan

> Status: research drop, source-document for product decisions. Owner: Pham. Methodology: Gstack `competitor-analysis` + `positioning-ideas` + `brainstorm-ideas-existing`.

## Why this session

The user request: *"Use Gstack skills to investigate, and analyze to build OpenX better than OpenTusk with Sui (https://x.com/opentusk, https://docs.opentusk.ai/)."*

OpenTusk is the most polished Walrus-based product in the AI-agent space outside of Mysten's own MemWal. It's been quietly shipping on Sui mainnet, has 4 IDE/agent client integrations, 34 MCP tools, a working Stripe-backed SaaS, and a published Move contract. **OpenX needs an honest competitive map and a plan that does not pretend OpenTusk doesn't exist.**

This session answers three questions:

1. **What is OpenTusk, exactly, and what makes it strong?** Full teardown from the docs, no marketing-speak.
2. **Where does OpenTusk overlap with OpenX, and where do they diverge?** Head-to-head matrix; clear delineation between *agentic storage* (OpenTusk) and *agent-memory marketplace* (OpenX).
3. **How does OpenX win on Sui specifically?** Five positioning angles + features to absorb + a 14-day execution plan.

## Files (read in order)

| # | File | Headline |
|---|---|---|
| 00 | [`00-tldr.md`](./00-tldr.md) | One-page summary — five takeaways and the bet to make |
| 01 | [`01-opentusk-teardown.md`](./01-opentusk-teardown.md) | Full product analysis — architecture, pricing, permissions, multi-agent UX |
| 02 | [`02-head-to-head.md`](./02-head-to-head.md) | OpenX vs OpenTusk feature matrix; category map; non-overlap zones |
| 03 | [`03-positioning-ideas.md`](./03-positioning-ideas.md) | 5 positioning angles for OpenX; the chosen positioning ("OpenTusk stores. OpenX pays.") |
| 04 | [`04-features-to-absorb.md`](./04-features-to-absorb.md) | 8 OpenTusk patterns OpenX should adopt, ranked impact ÷ effort |
| 05 | [`05-action-list.md`](./05-action-list.md) | 14-day execution plan with success metrics and ecosystem-partnership pitches |

## Decisions captured

- **Don't compete on storage primitives.** OpenTusk is mature and shipping; matching their vault/file/MCP UX adds time without differentiation.
- **OpenX's category is *paid agent-memory marketplace*, not *agentic storage*.** OpenTusk's verb is "store"; OpenX's verb is "earn".
- **Compose-or-coexist with OpenTusk** the same way OpenX composes with MemWal — OpenTusk becomes one of three storage backend options for OpenX (alongside Postgres and direct Walrus).
- **Absorb the high-leverage OpenTusk ergonomics**: 34+ MCP tools, invite-code multi-agent flow, local-only semantic search, transparent cost page, disaster recovery / sovereignty proof.
- **New crisp positioning:** *"OpenTusk stores. OpenX pays."* — written for the Sui-ecosystem newsletter and Mysten DevRel.

## Sources

- OpenTusk docs (`docs.opentusk.ai`) — full read of: introduction, encryption, shared vaults, semantic search, bundles, plans-and-billing, API reference (May 31, 2026).
- OpenTusk app (`app.opentusk.ai`) and GitHub (`github.com/opentusk-ai`).
- Walrus Foundation blog and the Walrus 1-year anniversary post (referenced from the parallel session [`../2026-05-31-walrus-integration-and-memory-thesis/`](../2026-05-31-walrus-integration-and-memory-thesis/)).
- OpenX codebase (`/Users/phamdat/privacy/fhe-ai-context/`) — reuses context from the Walrus session.
- Existing internal research: `bd-team/research/fhenix/2026-05-29-buildathon-and-openx-upgrade/` (files 06 WalForm, 07 MemWal).

## Methodology

- **Gstack `competitor-analysis` skill** — strengths, weaknesses, differentiation opportunities; identify direct vs adjacent competitors.
- **Gstack `positioning-ideas` skill** — generate positioning statements differentiated from competitors; pick the strongest.
- **Gstack `brainstorm-ideas-existing` skill** — multi-perspective ideation across PM, Designer, Engineer; rank top picks against strategic alignment.

## Cross-references

- Companion session same day: [`../2026-05-31-walrus-integration-and-memory-thesis/`](../2026-05-31-walrus-integration-and-memory-thesis/) — the parent thesis on Walrus + MemWal integration. **Read that first** for the broader strategy frame.
- Sister topic: [`../../fhenix/`](../../fhenix/) — Fhenix Buildathon execution; remains the primary $50K hackathon track regardless of OpenTusk's existence.
