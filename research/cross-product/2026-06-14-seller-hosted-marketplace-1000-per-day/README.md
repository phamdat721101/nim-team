# 2026-06-14 — Seller-hosted AI Agent Marketplace + $1000/day Cash Plan

**Topic:** cross-product · **Date:** 2026-06-14 · **Status:** locked

---

## One-line thesis

> **Stop hosting sellers' agents. Make sellers host their own — using `@phamnim/web3-webmcp` (shipped today) as the SDK, `arb-mem` as the catalog, XRPL + Flare as the top-priority settlement rail. Convert 3-5 lighthouse Vietnamese builders into paying $50-200/mo Silver-tier sellers next week + win the Jun 21 XRPL Japan Community Day demo prize ($10K) + file Wave 9 + Flare grants → $30K MRR by Day-30.**

## What's locked in this session

1. **Source-code reconnaissance** of three projects (`../../privacy/arb-mem`, `../../privacy/fhe-ai-context`, `../../pqd/web-mcp`) — ~250 production files, ~85K LOC across 3 monorepos. **`@phamnim/web3-webmcp` v0.1.0-alpha shipped TODAY (Jun 14) with 56/56 tests green** — it IS the seller-hosted-agent SDK we need; the pivot is wiring `arb-mem` to register endpoint URLs instead of running inference.
2. **Gstack 15-frame review** of the seller-hosted marketplace pivot → **42/45** (workspace 2nd-tier, ties OpenLoop + arb-loop heavy v0.1; one point under because EVM marketplace primitive is forkable, mitigated by web-mcp distribution moat already shipped).
3. **Priority-chain analysis** locking the top-3 ordering as the user requested:
   - **Top-1: XRPL + Flare** — ties cleanly to Anchor A (XLS-x402-on-XRPL standard), MPT v0.26 PRD, mcp-generator, $195K + $50K = ~$245K weighted Q3 pipeline
   - **Top-2: GOAT + Initia** — `payment-skill`'s GOAT BTC-lending tools already shipped + Initia v0.23 iUSD self-funding loop already in PRD; ~$130K weighted
   - **Top-3: Arbitrum + Sui** — arb-mem + fhe-ai-context already in production; foundation for the marketplace catalog itself
4. **The seller-hosted-agent architecture** — 6 changes in `arb-mem` (catalog-only mode), 0 changes in `web-mcp` (already done), 1 new contract `SellerEndpointRegistry.sol`, ~1 100 LOC + ~340 LOC tests, 9-day sprint **Jun 16-24**.
5. **$1000/day cash plan** — realistic week-by-week trajectory; **$1000/day is a Day-30 target, not Day-7**; week-1 ($600-2 500), week-2 ($5-15K with hackathon prize), week-4 ($30K cumulative), week-8 (~$30K MRR steady = $1000/day rate).
6. **Workflow review** of all days work — surfaces 4 pattern improvements (research → ship gap, lighthouse-customer cadence, weekly cash gate, AI-native Camcorder workflow installation).
7. **Pre-mortem** (5 Tigers + 5 Paper Tigers + 5 Elephants) + 30-day action list (51 bite-sized tasks) + locked sentence.

## Files in this session

| # | File | Purpose |
|---|---|---|
| 00 | [`00-tldr.md`](./00-tldr.md) | One-page summary for the calendar reminder |
| 01 | [`01-source-code-context.md`](./01-source-code-context.md) | Ground-truth from arb-mem + fhe-ai-context + web-mcp source |
| 02 | [`02-workflow-review.md`](./02-workflow-review.md) | Review of all 25+ research days; 4 workflow patterns to fix |
| 03 | [`03-product-for-agent-brief.md`](./03-product-for-agent-brief.md) | The product the AI agent should learn (the "complete AI agent marketplace") |
| 04 | [`04-priority-chain-analysis.md`](./04-priority-chain-analysis.md) | Top-1 XRPL+Flare / Top-2 GOAT+Initia / Top-3 Arbitrum+Sui |
| 05 | [`05-seller-hosted-architecture.md`](./05-seller-hosted-architecture.md) | The pivot from system-hosted to seller-hosted agents |
| 06 | [`06-gstack-15-frame.md`](./06-gstack-15-frame.md) | 15-frame scoring at 42/45 |
| 07 | [`07-1000-per-day-cash-plan.md`](./07-1000-per-day-cash-plan.md) | Week-by-week realistic cash trajectory |
| 08 | [`08-30-day-action-list.md`](./08-30-day-action-list.md) | 51 bite-sized tasks across 30 days |
| 09 | [`09-pre-mortem.md`](./09-pre-mortem.md) | 5 Tigers + 5 Paper Tigers + 5 Elephants stress test |

## Locked sentence

> *"We have three monorepos: `arb-mem` is the Arbitrum-side marketplace catalog with 31 surfaces shipped, `fhe-ai-context` is the Sui-side sister with MemWal + Walrus, and `@phamnim/web3-webmcp` shipped today — 56/56 tests green — as the npm SDK that turns any seller's dApp into an agent-callable x402-paid endpoint. The pivot is to stop hosting sellers' agents and become the catalog that registers seller-deployed web-mcp endpoints, with XRPL + Flare as the top settlement rail because that's where the empty Vietnamese-language ambassador surface and the $245K weighted pipeline already sit. Three to five lighthouse sellers from sqrDAO + APAC DAO + OverGuild HCMC paying $50-200/mo Silver tier next week, plus winning the June 21 XRPL Japan Community Day demo prize, plus filing Wave 9 + Flare grants, gets us to $30K MRR by Day-30 — that's the $1000/day cash run-rate."*

## Cross-references

- Source repos: `/Users/phamdat/privacy/arb-mem` · `/Users/phamdat/privacy/fhe-ai-context` · `/Users/phamdat/pqd/web-mcp`
- Sister sessions:
  - 2026-06-13 APAC web3 community research → sqrDAO + APAC DAO + Risein + Superteam VN funnel
  - 2026-06-13 XRPL APAC community → Tenity Accelerator + Wave 9 + XRP Tokyo + XRPL Japan Community Day
  - 2026-06-12 mcp-generator skill → Sep 8-15 sprint feeds reference deploys
  - 2026-06-12 OWS wallet v0.27 overhaul → 11 chain families CAIP-2 native
  - 2026-06-11 arb-loop v0.1 + 2026-06-12 v0.0 simple → became `arb-mem` codebase
  - 2026-06-11 OpenLoop v0.1 → became `fhe-ai-context` codebase
- Workspace top files: this session's locked sentence is the deepest cross-link point in the workspace — touches 13 of 16 active topics.
