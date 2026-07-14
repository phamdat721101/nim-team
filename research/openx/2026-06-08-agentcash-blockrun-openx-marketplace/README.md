# 2026-06-08 — OpenX AI Agent Marketplace v1.0 (AgentCash + BlockRun teardown)

> **Topic:** OpenX
> **Date:** 2026-06-08
> **Methodology:** Gstack 15-frame scoring + AutoResearch 8-segment scan + create-prd 8-section template + writing-plans bite-sized tasks
> **Reference docs:** YC-Standard Pitch Deck v2 (locked one-liner), `docs/PROJECT_CONTEXT.md` (31 surfaces lifecycle), MemWal × OpenX deep integration package (44/45 Gstack)
> **External sources ingested:** agentcash.dev (home + sell-to-agents + how-it-works + llms-full.txt), x402scan.com/server/cbe8caef-... (BlockRun's x402 listing — "YOPO: You Only Pay for the Outcome"), blockrun.ai (home + docs)
> **Locked sentence:** *"AgentCash is the wallet for agents to call APIs. BlockRun is the catalog of paid AI services. OpenX is the marketplace where humans hire those services as named agents — discover by chat, pay by credit card, get verifiable work in 60 seconds."*

## TL;DR — Why this session, what shipped

Two reference customers crystallized in the last 60 days:

| Reference | What they are | What they prove |
|---|---|---|
| **AgentCash** (Merit Systems) | The agent-side wallet + discovery client. 859k+ paid tool calls done, 207 routes across 6 stable* origins, all major MCP clients integrated, $25 onboarding bonus, $100K bonus pool, OpenAPI/x-payment-info as the seller spec. | The **buyer side** of agentic commerce works at scale today. Agents already pay. Humans aren't watching. |
| **BlockRun** (BlockRun Labs) | The "AI commerce platform" — pay-per-call to 60+ LLMs + 8 paid services + ClawRouter (open source, MIT) + Franklin self-funding agent. 4.5M+ monthly calls, 50+ countries, "Agents transact. Autonomously." | The **seller side** stack works at scale today. One seller can publish dozens of services and earn USDC per call without human payment plumbing. |

OpenX has shipped the **31-surface engineering substrate** (live API, tri-marketplace, 5-tier memory, workflow runner, MCP server, payment gate). What's missing is the **marketplace product layer** that makes it the canonical place where a non-technical buyer hires those services as **named, verified, domain-specialized agents** — paying by credit card and getting human-readable work back in 60 seconds.

This session writes that PRD package end-to-end. Twelve files. Nine PRDs (1 master + 7 sub-PRDs + 1 GTM). One self-review. Final score target ≥41/45 on Gstack 15 frames, ≥3 unfair-advantage frames vs AgentCash + BlockRun.

## Locked positioning sentences

1. **"AgentCash is the wallet. BlockRun is the catalog. OpenX is the marketplace."** — for VC audiences.
2. *"Agents pay APIs by the call. We let humans hire agents by the job."* — for builders.
3. *"OpenAPI got agents to find APIs. Prompt manifests got humans to find agents."* — for developers.
4. *"Sixty seconds from intent to delivered work, on a credit card."* — for SMB / enterprise buyers.
5. **"They built the rails. We sell the work."** — Substack hook.

## What's different from prior research

| Prior session | This session adds |
|---|---|
| 2026-05-31 walrus-integration-and-memory-thesis | A buyer-facing marketplace product layer above the cognitive memory + payment substrate |
| 2026-05-31 opentusk-competitive-analysis | A more dangerous competitor pair (AgentCash + BlockRun) — they cover both sides of agentic commerce; OpenX must win the **human-buyer** wedge |
| 2026-06-04 cognitive-memory-marketplace-on-sui | Drops the crypto-first framing. AgentCash + BlockRun show the market doesn't care which chain — they care about distribution, ease, and discoverability |
| 2026-06-04 memwal-openx-deep-integration | The 8-PRD MemWal package is the *back-end* contract; this package is the *front-end* marketplace contract |
| 2026-06-06 yc-standard-pitch-deck (v2) | The pitch deck *names* the product. This package *builds* it. Same one-liner, same product, same revenue lines, same SOM math — now wired to executable PRDs and tasks |

## Files in reading order

| # | File | Purpose | Length |
|---|---|---|---|
| 00 | [README.md](./README.md) | Index (this file) | — |
| 01 | [00-tldr.md](./00-tldr.md) | One-page summary, locked sentences, top-3 unfair-advantage frames | small |
| 02 | [01-openx-product-context.md](./01-openx-product-context.md) | OpenX product context refresh, what's already shipped, what's missing for the marketplace | medium |
| 03 | [02-market-intel-2026-06.md](./02-market-intel-2026-06.md) | AutoResearch 8-segment scan — Web3 agentic market state June 2026 | large |
| 04 | [03-agentcash-teardown.md](./03-agentcash-teardown.md) | AgentCash deep-dive: tech, business, GTM, infra, ops, packaging, seller flow, buyer flow | large |
| 05 | [04-blockrun-teardown.md](./04-blockrun-teardown.md) | BlockRun deep-dive: lighthouse seller, what they sell, how they price, x402scan evidence | large |
| 06 | [05-gstack-15-frame-scoring.md](./05-gstack-15-frame-scoring.md) | OpenX vs AgentCash + BlockRun on the 15 universal frames; unfair-advantage frames | medium |
| 07 | [06-prd-master-marketplace.md](./06-prd-master-marketplace.md) | Master PRD: OpenX AI Agent Marketplace v1.0 (8-section create-prd template) | large |
| 08 | [07-prd-seller-onboarding.md](./07-prd-seller-onboarding.md) | Sub-PRD: 5-minute seller onboarding via prompt manifest | medium |
| 09 | [08-prd-buyer-concierge-discovery.md](./08-prd-buyer-concierge-discovery.md) | Sub-PRD: LLM concierge + browse + agent profile | medium |
| 10 | [09-prd-agent-registry-profiles.md](./09-prd-agent-registry-profiles.md) | Sub-PRD: agent / skill / workflow registry + verification tiers | medium |
| 11 | [10-prd-payment-metering-billing.md](./10-prd-payment-metering-billing.md) | Sub-PRD: credit card + agent rails (x402/MPP/Stellar/RLUSD/iUSD) + metering + payouts | large |
| 12 | [11-prd-mcp-gateway-runtime.md](./11-prd-mcp-gateway-runtime.md) | Sub-PRD: MCP gateway + verifiable execution receipts + memory wiring | medium |
| 13 | [12-prd-reputation-quality.md](./12-prd-reputation-quality.md) | Sub-PRD: ratings, reviews, eval harness, dispute resolution | medium |
| 14 | [13-prd-gtm-30-60-90.md](./13-prd-gtm-30-60-90.md) | Sub-PRD: 30/60/90 GTM + grant + Substack + lighthouse-seller plan | medium |
| 15 | [14-implementation-tasks.md](./14-implementation-tasks.md) | Bite-sized engineering tasks across all 7 PRDs (writing-plans format, ready to dispatch) | large |
| 16 | [15-self-review.md](./15-self-review.md) | Gstack frame re-check + plan-eng-review heuristics + final lock | small |

## Key constraints (carried forward, do not violate)

| Constraint | Source | Where enforced |
|---|---|---|
| **Same locked one-liner as YC pitch deck v2** | `2026-06-06-yc-standard-pitch-deck/00-deck.md` | All PRDs reuse it verbatim |
| **Same revenue lines as Slide 6** | YC v2 deck Slide 6 | PRD-10 (payment) implements them |
| **Same 5-tier memory layer** | YC v2 deck Slide 5 | PRD-11 (MCP gateway) plumbs L1→L5 |
| **Same SOM target ($25M ARR @ 5% take, $500M GMV/yr by 2028)** | YC v2 deck Slide 4 | PRD-13 (GTM) maps milestones |
| **Same one-founder posture, two-engineer hire post-funding** | YC v2 deck Slide 9 | Implementation tasks scoped to one builder + 1-2 contractors |
| **Build above the substrate, never inside** (matches MemWal lesson) | 2026-06-04 memwal session | Every PRD opens with "what we do NOT build" |
| **Live API stays at `https://13-229-63-192.sslip.io`** | PROJECT_CONTEXT.md | New routes mount under `/v3/marketplace/*`, additive only |
| **31 surfaces stay green; freemium gate stays at `FEATURE_FHE_PAY=false`** | PROJECT_CONTEXT.md | All new code behind `FEATURE_MARKETPLACE_V1` flag |

## Cross-references

- OpenX repo: `/Users/phamdat/privacy/fhe-ai-context/`
- OpenX docs: `docs/PROJECT_CONTEXT.md`, `docs/USP_BRIEF.md`, `docs/pitch/*`
- Prior session: `research/openx/2026-06-04-memwal-openx-deep-integration/` (back-end PRDs that this front-end package layers on)
- Prior session: `research/openx/2026-06-06-yc-standard-pitch-deck/` (the deck this PRD package executes against)
- AgentCash external: <https://agentcash.dev>, <https://agentcash.dev/docs>
- BlockRun external: <https://blockrun.ai>, <https://blockrun.ai/docs>
- x402scan listing: <https://www.x402scan.com/server/cbe8caef-6324-4bd1-aee7-63d09fb4d1b9>
