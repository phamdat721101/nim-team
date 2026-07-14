# 2026-06-01 — n-payment v0.19 Deep Dive: Architecture, Market, Revenue Beachhead

**Topic:** n-payment
**Date:** 2026-06-01
**Slug:** sdk-v019-deep-dive
**Methodology:** Gstack (`/investigate` + `/plan-ceo-review` + `/competitive-teardown` + `/beachhead-segment` + `/monetization-strategy`) + `autoresearch` skill + brain-skill ingest of agentic-market-research KB + signal-agentic-research KB

## Why this session exists

The previous n-payment session (2026-05-27) was anchored on **v0.11**. Since then the SDK shipped **8 major modules in 5 weeks** and is now at **v0.19** (May 30). The product reality has moved much faster than the BD pitch and the Notion page, and the May 27 conclusions need to be re-cut against the new surface area.

Three concrete things changed since the last session:

1. **Paid MCP server (v0.16)** — n-payment now ships a JSON-RPC MCP server out of the box at `n-payment/mcp`. Claude Desktop / AWS Bedrock AgentCore / ChatGPT / Cursor / Codex can discover and pay for tools over x402 with **one file**. This was a roadmap item in the prior research; it is now **shipped**.
2. **GOAT USDC Acquisition Router (v0.17)** — agents on GOAT can self-fund USDC across three rails (in-GOAT swap, LayerZero OFT, BitVM peg-in), with presets, mutex, idempotency, dry-run, and PSBT-tampering guard. This is one of the most operationally serious modules in the SDK.
3. **Morph Hoodi facilitator (v0.18) + Flare gasless x402 (v0.19)** — self-hostable EIP-3009 sponsored payment infrastructure. Buyers spend **zero ETH**; the merchant or sponsor pays gas. This unblocks consumer-grade flows that the previous "buyer holds gas" model could not.

This session writes a fresh ground-truth, runs the new market intelligence, reviews the architecture against SOLID + a v1.0 release lens, scores the revenue use cases, and picks the **next beachhead**.

## Files in this session

| # | File | Purpose |
|---|---|---|
| 01 | [`01-sdk-v019-architecture-map.md`](./01-sdk-v019-architecture-map.md) | What changed since v0.11. Current architecture map (22 chains × 11 protocols × 8 modules). The pitch-vs-reality gap, refreshed. |
| 02 | [`02-market-intelligence-2026-06.md`](./02-market-intelligence-2026-06.md) | autoresearch report — 8 segments, x402 metrics, standards-war scoreboard, gaps n-payment can attack. |
| 03 | [`03-architecture-security-upgrade.md`](./03-architecture-security-upgrade.md) | SOLID review. 12 specific issues. Upgrade plan to v1.0 with milestones. Security checklist. Simple-to-use criteria. |
| 04 | [`04-revenue-use-cases-beachhead.md`](./04-revenue-use-cases-beachhead.md) | 7 candidate revenue use cases scored on 5 axes. Beachhead pick + rationale + 90-day revenue model. |
| 05 | [`05-action-plan.md`](./05-action-plan.md) | Sprint plan: weeks 1-4 (architecture v1.0), weeks 5-8 (beachhead v1.0), weeks 9-12 (revenue first dollar). |

## TL;DR

**Architecture:** the SDK is technically excellent but architecturally over-coupled — `PaymentClient` constructor is now ~250 lines of conditional adapter wiring, the same soft-credential-less pattern is repeated 5 times across adapter blocks, the policy engine pre-pay check uses `amount: 0n` so the cap is enforced *post-payment* (silent fail on parse error), and there is no error taxonomy across adapters. Ship a **v1.0 with an Adapter Registry, a unified `PaymentChallenge` type, and amount-aware pre-flight policy**, and the surface becomes simple enough for agent runtimes to embed without reading the source.

**Market gap:** the previous session's positioning ("Stripe for agent-payment standards") still holds, but the highest-leverage 2026 gap is no longer "multi-protocol payment SDK." It is **"the Stripe for paid MCP servers."** MCP is the swing vote in the standards war (per agentic-market-research synthesis) and n-payment v0.16 already ships the production primitive. No competitor ships a paid-MCP-as-a-service today. The window is small; close it before Coinbase ships a hosted Bazaar MCP gateway.

**Beachhead:** **Paid MCP-as-a-Service.** SDK stays free + open-source. Wrap it with a hosted gateway (`mcp.n-payment.dev`) that manages the facilitator (free tier + paid tier), wallet, analytics, reputation, and a one-line "publish your tool as a paid MCP" deploy. **$19/$49/$99 SaaS tiers + 0.5% on settled volume above tier.** Revenue model models out to ~$8K-$30K MRR by month 6 against a population of just 200 active publishers averaging $20-$80/mo of paid tx — and lines up perfectly with the existing v0.16 codebase.

**90-day plan (next 5):**

1. Cut **v1.0** with the architectural fixes from §03 — Adapter Registry, unified `PaymentChallenge`, amount-aware pre-flight policy, error taxonomy. Ship before any market push.
2. Build `mcp.n-payment.dev` — managed facilitator + dashboard + 1-click "publish a paid MCP" flow on top of existing `createPaidMcpServer`.
3. Author **5 reference paid MCP servers** (Web3 protocol intelligence, agentic.market bazaar wrapper, Aave yield, GOAT BTC lending, Stellar remittance escrow). Use them to seed the marketplace and prove the SaaS UX.
4. Ship the **live multi-chain demo** the May 27 session called for, but route it through the new MCP gateway so it doubles as the marketing artifact for the SaaS.
5. Update the Notion page (`36bae753-f26b-80fc-8378-d8689b228c6b`) with the v0.19 capability matrix from §01 and the beachhead pitch from §04.

If you do (1) and (2) and miss (3-5), still a productive quarter. If you do (3-5) and skip (1-2), the SaaS will buckle under the architectural debt and the upside compounds as polish, not as new product.

## Cross-references

- Previous n-payment session (v0.11 baseline + outreach playbook): [`../2026-05-27-sdk-and-hackathons/`](../2026-05-27-sdk-and-hackathons/)
- n-payment topic index: [`../README.md`](../README.md)
- bd-team workspace index: [`../../../README.md`](../../../README.md)
- n-payment SDK source: `/Users/phamdat/payment/n-payment/` (commit at `v0.19.0`, May 30 2026)
- Notion N-Payment Solution page: `36bae753-f26b-80fc-8378-d8689b228c6b`
- Knowledge bases used: `n-payment-source`, `agentic-market-research`, `signal-agentic-research`, `payment-skill`
