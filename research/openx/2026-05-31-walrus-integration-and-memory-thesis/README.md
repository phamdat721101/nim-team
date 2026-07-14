# 2026-05-31 — Walrus Integration & Memory Thesis

> Status: research drop, source-document for product decisions. Owner: Pham. Methodology: AutoResearch + Gstack ideation (`brainstorm-ideas-existing`).

## Why this session

The user request:
1. **Refresh OpenX project context** — re-analyze source code to lock current state.
2. **Full market intelligence** on the web3 agentic market and memory-for-agents segment.
3. **Deep-dive Walrus** — business + technical, with a specific lens on *how Walrus enables agent memory and saves tokens*.
4. **Brainstorm** how Walrus can compose with OpenX (the codebase at `../privacy/fhe-ai-context`).

This session is the answer to all four, written so a new collaborator can pick up the strategy in one read.

## Files (read in order)

| # | File | Headline |
|---|---|---|
| 00 | [`00-tldr.md`](./00-tldr.md) | One-page summary — five takeaways and the bet to make |
| 01 | [`01-openx-product-context.md`](./01-openx-product-context.md) | What OpenX is today (post-Arkiv-cleanup, dual-tier with Sui mocked) |
| 02 | [`02-market-intelligence.md`](./02-market-intelligence.md) | Full AutoResearch report — agent-memory market 2026, standards war, competitive landscape |
| 03 | [`03-walrus-deep-dive.md`](./03-walrus-deep-dive.md) | Walrus business + technical update, MemWal teardown, **token-savings math** |
| 04 | [`04-walrus-openx-gap-and-fit.md`](./04-walrus-openx-gap-and-fit.md) | Head-to-head map: what each side has, what each side needs, where they compose |
| 05 | [`05-brainstorm-integration-ideas.md`](./05-brainstorm-integration-ideas.md) | 15 ideas (PM × Designer × Engineer) → top 5 ranked |
| 06 | [`06-action-list.md`](./06-action-list.md) | Concrete next actions, ranked impact-÷-effort, with success metrics |

## Decisions captured

- **Walrus is OpenX's storage substrate, not a competitor.** Compose, don't compete.
- **MemWal's 4-verb API (`Remember / Recall / Analyze / Ask`) is now the canonical agent-memory API of 2026.** OpenX's facade SDK adopts these names verbatim.
- **The Trustless tier (Sui + Walrus + Seal) ships as a parallel track, not a Fhenix replacement.** Two tiers, one codebase, two ecosystems, two grant pools.
- **Token-savings is real and quantifiable.** At OpenX scale, Walrus + Quilt is 5–100× cheaper than the Postgres-on-Supabase status quo, and 10–100× cheaper than Filecoin.

## Sources

- OpenX codebase (read fresh): `../privacy/fhe-ai-context/`. Key files: `README.md`, `docs/PROJECT_CONTEXT.md`, `docs/USP_BRIEF.md`, `docs/V3_PROPOSAL.md`, `packages/sdk/src/**`.
- Existing Fhenix research:
  - [`../../fhenix/2026-05-29-buildathon-and-openx-upgrade/06-walform-teardown-sui-walrus.md`](../../fhenix/2026-05-29-buildathon-and-openx-upgrade/06-walform-teardown-sui-walrus.md)
  - [`../../fhenix/2026-05-29-buildathon-and-openx-upgrade/07-memwal-deep-dive-via-brain-skill.md`](../../fhenix/2026-05-29-buildathon-and-openx-upgrade/07-memwal-deep-dive-via-brain-skill.md)
- Walrus Foundation blog ("Walrus is one. The agentic web is what's next.", Mar 27, 2026; "Predictable Pricing in USD", May 13, 2026; "Quilt", Apr 2026; "MemWal long-term memory", Apr 2026).
- MemWal docs (`docs.memwal.ai`) — beta SDK; `MystenLabs/MemWal` GitHub.
- Mem0 *State of AI Agent Memory 2026* + Vectorize.io 2026 frameworks roundup.
- Coverage of Walrus storage costs vs Filecoin/Arweave/IPFS (Binance Square, Beluga, Securities.io).

## Methodology

- **AutoResearch skill** (`/Users/phamdat/.kiro/skills/autoresearch/SKILL.md`) — 8-segment market scan, scored ≥9/15 on Recency × Reliability × Actionability for inclusion.
- **Gstack ideation** (`brainstorm-ideas-existing`) — multi-perspective ideation across PM, Designer, Engineer; top 5 selected by impact + alignment + feasibility.
- **brain-skill ingests** — relevant Walrus/MemWal source material previously ingested under `../../fhenix/2026-05-29-.../_ingest/` (referenced, not duplicated).
