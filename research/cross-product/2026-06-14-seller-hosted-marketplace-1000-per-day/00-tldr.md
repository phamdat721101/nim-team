# 00 · TL;DR — Seller-hosted marketplace + $1000/day cash plan (2026-06-14)

## The single insight

`@phamnim/web3-webmcp` v0.1.0-alpha **shipped today** with 56/56 tests green. It is — already — the seller-hosted-agent SDK we need. The pivot is no longer engineering; it is **distribution + pricing + chain-rail prioritization**.

## The four ground-truth facts

1. **arb-mem** (Arbitrum-side OpenX) — 31 surfaces shipped, 7 arbloop contracts, gasless onboarding (PRD-19), permit-auth (PRD-18), `services/chat.ts` runs the inference today (system-hosted). To pivot: 6 file edits + 1 new contract `SellerEndpointRegistry.sol`.
2. **fhe-ai-context** (Sui-side OpenX) — sister monorepo, just migrated to Supabase Jun 14, MemWal + Walrus + Seal stack. Same pivot applies; cherry-pick the Sui side after arb-mem ships.
3. **web-mcp** — `@phamnim/web3-webmcp` v0.1.0-alpha shipped TODAY: 15 web3 primitives, 4 wallet adapters, 11 API endpoints, embedded-postgres for one-command dev, Docker Compose deploy, Privy auth, atomic x402 freemium ($5 USDC/mo via n-payment), 56/56 tests, ≤268 LOC per file. **Zero net-new code needed in web-mcp for this pivot.**
4. **Workspace** — 7 active research sessions stacked into ~$267K cash floor / ~$830K-with-pilots Q3 2026 weighted pipeline; the empty Vietnamese-language XRPL ambassador surface is uncontested; sqrDAO + APAC DAO + OverGuild HCMC + Cardano Vietnam Builder Series Series 1-8 = ~5 000 dev audience the seller plays into.

## The pivot in one paragraph

Stop hosting sellers' agents. The marketplace catalog (arb-mem + fhe-ai-context) registers seller-deployed `web-mcp` endpoint URLs, the buyer hits the seller's endpoint directly, x402-USDC payment lands at the seller's wallet (settled on XRPL/Flare for top-1, GOAT/Initia for top-2, Arbitrum/Sui for top-3), the marketplace earns from a Silver/Gold subscription tier for verification + discovery + ERC-8004 reputation. The seller pays for their own compute; the marketplace owns distribution and trust. This is **the AgentCash + BlockRun model with privacy mode (Fhenix CoFHE on EVM, Seal IBE + Walrus on Sui) and Vietnamese-builder distribution moat as differentiators**.

## The $1000/day math (honest)

$1000/day = $30K MRR = $365K ARR. **This is not week-1 achievable.** The realistic cash arrival schedule:

| Week | Window | Cash arrival (cumulative) | Drivers |
|---|---|---|---|
| 1 | Jun 16-22 | $600-2 500 | 3-5 lighthouse Silver sellers @ $50-200/mo + Substack #14 inbound + 1 partner DM signed |
| 2 | Jun 23-29 | $5-15K | **Jun 21 XRPL Japan Community Day demo prize ($10K achievable)** + 1 Pro tier upgrade in-bound + 5-10 Pro upgrades from Substack |
| 3 | Jun 30-Jul 6 | $10-25K | Wave 9 alpha submitted + 1 paid integration build kicked off + 10-20 Silver MRR cumulative |
| 4 | Jul 7-13 | **$30K cumulative** | Wave 9 partial disbursement (if approved) + first integration pilot delivered + 30+ Silver MRR |
| 8 | Aug 4-10 | **$30K MRR steady = $1000/day rate** | 100+ active Silver sellers + 5-10 Gold sellers + Wave 9 monthly tranches + 2-3 enterprise pilots |

**Therefore the honest answer to the user's prompt is: "$1000/day cash from next week" is a **stretch claim by 4 weeks**; the deliverable in this session is the path that gets us to $1000/day by Day-30 with a credible week-1 starting trajectory of $600-2 500.**

## Top-3 priority chains (locked)

| Rank | Chain pair | Why | Q3 weighted pipeline |
|---|---|---|---|
| **1** | XRPL + Flare | XLS-x402 Anchor A (44/45) + MPT v0.26 (45/45 single-play) + Tenity $200K + Wave 9 $50-200K + Flare grant $25-50K + XRPL Japan Demo Day Jun 21 ($10K) + empty Vietnamese ambassador slot + RLUSD/MPT institutional anchor | **$245K floor / $610K with pilots** |
| **2** | GOAT + Initia | `agent-payment` skill GOAT BTC lending tools shipped + Initia v0.23 iUSD self-funding loop in PRD + ~$100K Initia Foundation grant + LayerZero Mosaic $25K + Cabal/Echelon partner DMs queued | **$130K floor / $200K with pilots** |
| **3** | Arbitrum + Sui | arb-mem + fhe-ai-context already shipped — the marketplace itself runs here; not the cash priority but the platform substrate | (foundation, not cash-line) |

## Workflow review — 4 patterns to fix

1. **Research → ship gap** — we ship 1 research session/day but only 1 prod release per ~10 days; the bd-team brain is way faster than the 3 product brains. *Fix:* every Friday, lock 1 Monday-shippable Anchor inside that week's research session and put it on the PRD board with a Mon ship-day badge.
2. **Lighthouse-customer cadence** — we have ~5 000 audience touchpoints (sqrDAO + Cardano VN Series 1-8 + OverGuild + ai.overguild.com) but **zero paying lighthouse customer named in the last 30 days**. *Fix:* Day-1 of every week, 1 named outbound DM to a known builder asking for a 15-min Loom demo. Track in `_brain/sales/lighthouse-pipeline.md`.
3. **Weekly cash gate** — research-only sessions don't gate on cash anywhere. *Fix:* every session must end with 1 line under "Weekly cash impact: + $X / 0 / − $Y". Forces commercial-instinct weighting.
4. **AI-native Camcorder workflow installation** — the 2026-06-09 plan locked Camcorder + 5 named agents + bd-team brain as Day-1-7 install but is still partial. *Fix:* this session installs the bd-team `_brain/` folder + `lead-DM-replier` + `lighthouse-checkin` agents as part of Anchor 4 of this session's action list. Promote to Day-30 KPI.

## Locked sentence

> *"We have three monorepos: `arb-mem` is the Arbitrum-side marketplace catalog with 31 surfaces shipped, `fhe-ai-context` is the Sui-side sister with MemWal + Walrus, and `@phamnim/web3-webmcp` shipped today — 56/56 tests green — as the npm SDK that turns any seller's dApp into an agent-callable x402-paid endpoint. The pivot is to stop hosting sellers' agents and become the catalog that registers seller-deployed web-mcp endpoints, with XRPL + Flare as the top settlement rail because that's where the empty Vietnamese-language ambassador surface and the $245K weighted pipeline already sit. Three to five lighthouse sellers from sqrDAO + APAC DAO + OverGuild HCMC paying $50-200/mo Silver tier next week, plus winning the June 21 XRPL Japan Community Day demo prize, plus filing Wave 9 + Flare grants, gets us to $30K MRR by Day-30 — that's the $1000/day cash run-rate."*

## Read-next pointers

- 5-min: [`02-workflow-review.md`](./02-workflow-review.md) — what to change in how we work
- 10-min: [`05-seller-hosted-architecture.md`](./05-seller-hosted-architecture.md) — the technical pivot
- 15-min: [`07-1000-per-day-cash-plan.md`](./07-1000-per-day-cash-plan.md) + [`08-30-day-action-list.md`](./08-30-day-action-list.md) — the actual plan
