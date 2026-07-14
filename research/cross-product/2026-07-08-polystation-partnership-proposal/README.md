# PolyStation × Pham stack partnership proposal (2026-07-08)

**Session type**: cross-product BD analysis + partnership proposal + DM response draft
**Effort**: L (multi-file synthesis; ~2h analysis + 90 min drafting)
**Trigger**: user shared `~/Downloads/Teams and Agents Collaboration.md` — the PolyStation Profiles (1) product spec — asking to (a) analyze source code + latest context, (b) Gstack + AutoResearch the spec, (c) propose partnership, (d) draft DM response.

## The question this session answers

**How can Pham's OpenX + HyperMove + n-payment stack work with the PolyStation team to build the Profiles campaign AND unlock a deeper partnership on the core PolyStation workspace product?**

## The answer in one paragraph

**PolyStation is a pre-launch collaborative AI workspace ("teams and agents work together on projects/meetings/connected apps, built on company context"). Their pre-launch activation is Profiles — a viral RPG-style skill card generated from any Polymarket user's on-chain betting history. The Gstack review scores Profiles at 35/45 (solid marketing hook, thin defensibility) and PolyStation's workspace product at unknown/pre-launch. Pham's stack already ships 80% of what Profiles needs: `n-payment` handles the public API + wallet parsing patterns; `xrpl-builder` MCP shows how to expose paid tools to Claude/Cursor/Kiro; `openx-builder-skill` v0.1 (MIT 8-host installer) is the shipping template for how PolyStation's Skill Cards could be published as OpenX agents per-query paid; `brain-skill` handles the ingest layer. Three partnership paths locked: (A) Build-Sprint — ship Profiles engine in 4-6 weeks as sponsored work + credit; (B) Composition — position OpenX+HyperMove+n-payment as the agent-marketplace / dApp-callable / payment-rail layer PolyStation composes with; (C RECOMMENDED) — combine A+B: use Profiles as the 4-6 week wedge, convert momentum into deeper partnership. DM response drafted with 6-step framework (Hook → Value Stack → Offer → Proof → Ask → Follow-up); approval-required per `.claude/rules/communications.md`.**

## Files in this session

| # | File | Purpose | Lines |
|---|---|---|---|
| 0 | [`00-tldr.md`](./00-tldr.md) | 2-min TL;DR + top asks + locked one-liner | ~90 |
| 1 | [`01-polystation-product-context.md`](./01-polystation-product-context.md) | PolyStation spec + Profiles deep-dive + team surfaces (limited) | ~110 |
| 2 | [`02-gstack-review-of-profiles-spec.md`](./02-gstack-review-of-profiles-spec.md) | Gstack 15-frame review of Profiles spec + strengths/weaknesses | ~140 |
| 3 | [`03-pham-stack-mapping.md`](./03-pham-stack-mapping.md) | 7×6 mapping of Pham primitives to Profiles + workspace needs | ~150 |
| 4 | [`04-partnership-proposal-3-paths.md`](./04-partnership-proposal-3-paths.md) | Path A (build sprint) + Path B (composition) + Path C (recommended combined) | ~180 |
| 5 | [`05-dm-response-draft.md`](./05-dm-response-draft.md) | DM response templates (v1 verbose archived → v2 shortened → **v3 dev-team framing current**) | ~200 |
| 6 | [`06-dev-team-positioning.md`](./06-dev-team-positioning.md) | **⭐ NEW**: What PolyStation wants + Pham positions as independent dev team (not product founder) + DM v3 (~180 words, no product names, work-for-hire framing) | ~186 |
| 7 | [`07-technical-qa-snapshot-distribution.md`](./07-technical-qa-snapshot-distribution.md) | **⭐ NEW**: Ready-to-send answer to PolyStation's technical question "how to produce distribution curve" — 3-layer approach (leaderboard bootstrap + on-chain event indexing + parallel signal computation) + 7 follow-up Q&A prep for 30-min call | ~175 |

**Total**: 8 files (~1 245 lines) at `research/cross-product/2026-07-08-polystation-partnership-proposal/`

## Cross-references

- Product spec source: `~/Downloads/Teams and Agents Collaboration.md` (PolyStation Profiles (1); Notion-hosted at `app.notion.com/p/PolyStation-Profiles-1-367a0b921ebb80bda4cad093f59d0321`)
- Pham stack context: workspace `CLAUDE.md` — Core vision "OpenX = App Store for agents · HyperMove = iOS for agents"
- Prior sessions consumed for stack mapping:
  - [`../../openx/2026-06-28-openx-builder-skill-3k-24h/`](../../openx/2026-06-28-openx-builder-skill-3k-24h/) — MIT Anthropic Agent Skill shipping template
  - [`../../n-payment/2026-06-29-full-architecture-and-revenue-deep-dive/`](../../n-payment/2026-06-29-full-architecture-and-revenue-deep-dive/) — 27 chains × 14 protocols × 5 stablecoin rails
  - [`../../openx/2026-07-04-agent-marketplace-and-training-v2/`](../../openx/2026-07-04-agent-marketplace-and-training-v2/) — OpenX Agent Protocol (OAP) v2 + typed context + sub-agent hierarchy + auto-dream
  - [`../../xrpl/2026-06-11-xrpl-developer-ecosystem-pipeline/`](../../xrpl/2026-06-11-xrpl-developer-ecosystem-pipeline/) — XLS-x402-on-XRPL spec authoring
  - [`../../hypermove/2026-06-24-deep-research-and-prd-package/`](../../hypermove/2026-06-24-deep-research-and-prd-package/) — HyperMove Sprint 1-4 full PRD

## Locked sentence

*"PolyStation is a pre-launch collaborative AI workspace whose Profiles activation campaign — turn any Polymarket wallet into an OSRS-style RPG skill card — maps directly to primitives Pham has already shipped (n-payment public API + wallet parsing + xrpl-builder MCP + openx-builder-skill 8-host MIT installer + brain-skill ingest layer). The proposal: (A) ship the Profiles engine in a 4-6 week sponsored sprint (fast wedge; credit + cash); (B) simultaneously open the deeper partnership conversation positioning OpenX (agent marketplace where PolyStation users publish agents earning per-query USDC) + HyperMove (agent-callable dApp layer PolyStation calls through) + n-payment (agentic-payment rail underneath) as the three composition surfaces PolyStation's workspace product should sit on top of. Approval-required DM response drafted per communications.md. Combined Q3-Q4 pipeline uplift: +$45-80K weighted if Path C converts + $250K annual candidate MRR from PolyStation workspace-integration deal."*
