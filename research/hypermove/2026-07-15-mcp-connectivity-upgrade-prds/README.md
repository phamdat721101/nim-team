# HyperMove MCP v3.0 — "The Web3-Builder Output Gateway" (research + full PRD package)

**Date:** 2026-07-15 (Wed) · **Topic:** HyperMove · **Owner:** Pham
**Method:** nim-skill-enforced deep research (guard → refuse-fabricate · verify → source-label) + AutoResearch (8-segment, ≥9/15 scoring) + Gstack 15-frame + pre-mortem
**Instrument:** every claim in this package is either (a) read from HyperMove source, (b) grounded in verified workspace research (XRPL v4.14 / Flare v3.16 / GOAT v3.8, all Jul 13-15), or (c) source-labeled from a live web fetch this session. Nothing ships unverified — see `_nim-memory/nim-skill-effectiveness.md` for the enforcement trace.

## The one-sentence thesis

> HyperMove MCP is a cross-chain **read** gateway today (EVM + Stellar + shallow XRPL). v3.0 turns it into the web3-builder **output** gateway: three tiers of connectivity — **Read → Synthesize → Pay** — producing decision-ready builder output across the three chains HyperMove is structurally bound to (XRPL via n-payment + T54, Flare via the free 1000-feed FTSO oracle, GOAT its own funder), plus the missing builder-brief synthesis primitive and settlement-asset choice, all cache-optimized (nim-cache) and verify-gated (nim-enforcer).

## Document map

| # | File | What it covers |
|---|------|----------------|
| 00 | [`00-tldr.md`](./00-tldr.md) | 2-minute executive summary + the 3-tier model + Gstack score + pipeline |
| 01 | [`01-source-and-gap-map.md`](./01-source-and-gap-map.md) | Current HyperMove MCP v2.0 source state (read from `src/lib/mcp/`) + the 6-gap map |
| 02 | [`02-mcp-for-web3-builders-overview.md`](./02-mcp-for-web3-builders-overview.md) | **Research task 3** — how MCP connectivity generates output for web3 builders (the 3-tier model, resources/prompts/tasks, token economics) |
| 03 | [`03-xrpl-valuable-output.md`](./03-xrpl-valuable-output.md) | **Research task 4** — 7 XRPL-specific builder-valuable outputs |
| 04 | [`04-flare-valuable-output.md`](./04-flare-valuable-output.md) | **Research task 5** — 7 Flare-specific builder-valuable outputs (biggest greenfield) |
| 05 | [`05-goat-valuable-output.md`](./05-goat-valuable-output.md) | **Research task 6** — 7 GOAT-specific builder-valuable outputs + the missing GOAT rail |
| 06 | [`06-gstack-and-premortem.md`](./06-gstack-and-premortem.md) | **Task 7** — Gstack 15-frame scoring + 5-Tiger pre-mortem verify |
| 07 | [`07-prd-master-and-subprds.md`](./07-prd-master-and-subprds.md) | **Task 8** — master PRD-MCP3 + 6 sub-PRDs (M1-M6) with full implementation data |
| 08 | [`08-implementation-tasks.md`](./08-implementation-tasks.md) | **Task 8 detail** — bite-sized task list T-001 → T-0NN with file paths + acceptance |

## Verified source anchors (this session)

- MCP spec state: modelcontextprotocol.io (2025-06-18 stable + 2026-07-28 RC) · eco.com "MCP and Payments 2026" · synvestable (28% F500 MCP adoption)
- XRPL: ripple.com/insights/xrpl-ai-starter-kit · xrpl.org/docs/agents/agentic-payments-x402 · docs.t54.ai · xrpl-x402.t54.ai
- Flare: dev.flare.network/ftso (feeds + read-feeds-offchain + FTSOv2 1000 feeds) · dev.flare.network/fassets (settings + agent details)
- GOAT: goat.network/news/the-goat-stack · goat.network/news/meet-hypermove · docs.goat.network/docs/agents/overview
- Workspace research (verified, dated): XRPL v4.14, Flare v3.16, GOAT v3.8 (see top-level README)

## The locked sentence

*"HyperMove MCP today answers 'what is the raw ledger state?' for EVM + Stellar + a shallow XRPL. v3.0 answers the question a web3 builder actually asks — 'given the live state, what should I build, on which chain, settled in which asset, and can I pay for it right now?' — by adding a deep XRPL adapter (MPT + vault + lending + settlement-asset choice), a from-scratch Flare adapter fronting the free 1000-feed FTSO oracle + FXRP + FCC, a from-scratch GOAT adapter + settlement rail (its own funder's chain, currently absent), and one builder.brief synthesis primitive per chain that composes raw reads + curated corpus + news into decision-ready output. The static corpus is prompt-cached via nim-cache (45-80% input-cost cut) and every synthesized brief passes an unbypassable nim-enforcer verify gate so no fabricated on-chain claim ever ships. Ripple's XRPL AI Starter Kit is docs + skills + x402 on one chain; HyperMove v3.0 is live-state + synthesis + settlement across three, and it dogfoods GOAT — the chain that funds it."*
