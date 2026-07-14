# Session — Minebean Deep-Dive

**Date:** 2026-06-03 (Wednesday)
**Topic:** [Minebean](../README.md)
**Owner:** Pham
**Methodology:** brain-skill ingest (5 sources, 1 rich 31-chunk skill.md) + AutoResearch + Gstack-lens synthesis + n-payment SDK source-code re-confirmation (`src/bazaar/`, `src/agent/mcp-server.ts`)

## Source

Deep-dive on **Minebean / BEAN** — the gamified ETH-mining protocol on Base — to answer the user's three questions:
1. What is Minebean and how does it work?
2. How does it make revenue from "agentic" + "selling APIs via x402"?
3. How does it onboard agents to sell APIs via x402?

The honest answer (spoiler — see file 04): Minebean does NOT currently sell APIs via x402. The /skill.md is free; api.minebean.com is free; revenue comes from on-chain ETH-deploy fees. The user's framing was inaccurate. This session corrects the framing AND identifies the real product opportunity for n-payment.

- **Original URLs:**
  - https://www.minebean.com/about (docs overview)
  - https://www.minebean.com/skill.md (canonical 31-chunk agent spec)
  - https://agent.minebean.com/agents (5 demo agents listing)
  - https://agent.minebean.com/beanbook (404 / loading-only)
  - https://x.com/minebean_ (X.com bot-blocked, fallback via Bitrue / Messari / DefiLlama / Airdrops.io / Coincarp)
- **Source ingests:**
  - [`_ingest/2026-06-03-www-minebean-com-skill-md/`](../../../_ingest/2026-06-03-www-minebean-com-skill-md/) — **31 chunks, 19,517 chars — the canonical source**
  - [`_ingest/2026-06-03-minebean/`](../../../_ingest/2026-06-03-minebean/) — slug-collision artifact (small)
  - [`_ingest/2026-06-03-x-com-minebean/`](../../../_ingest/2026-06-03-x-com-minebean/) — bot-blocked
- **Source code re-confirmed:** `n-payment/src/bazaar/{client,mock-catalog}.ts`, `n-payment/src/agent/mcp-server.ts`

To re-fetch:

```bash
BRAIN_OUTPUT_DIR=/Users/phamdat/biz-team/bd-team/_ingest \
  ~/.brain-skill/bin/brain-skill ingest "https://www.minebean.com/skill.md"
```

## Files in this session

| # | File | What it covers | Read time |
|---|------|---------|-----------|
| 0 | [`00-tldr.md`](./00-tldr.md) | Executive summary: what Minebean is + isn't, and the 3 n-payment opportunities | 4 min |
| 1 | [`01-minebean-product-anatomy.md`](./01-minebean-product-anatomy.md) | The full product — game mechanics, contracts, token, AutoMiner, staking, roasting | 8 min |
| 2 | [`02-revenue-mechanics.md`](./02-revenue-mechanics.md) | All 4 revenue streams + DeFiLlama numbers + price-fee analysis | 5 min |
| 3 | [`03-agent-skill-and-onboarding.md`](./03-agent-skill-and-onboarding.md) | The skill.md format anatomy + step-by-step agent onboarding flow + critical rules | 7 min |
| 4 | [`04-x402-myth-vs-reality.md`](./04-x402-myth-vs-reality.md) | Where x402 fits (it doesn't, yet) — the user's framing vs current reality + likely roadmap | 5 min |
| 5 | [`05-n-payment-action-items.md`](./05-n-payment-action-items.md) | Gstack synthesis — 3 product opportunities + recommended action sequence | 7 min |

**Recommended reading order:**

- **Got 5 minutes:** `00-tldr.md` only.
- **Got 20 minutes:** `00-tldr.md` → `04-x402-myth-vs-reality.md` → `05-n-payment-action-items.md`.
- **Want to play / build a BEAN agent:** `01-minebean-product-anatomy.md` → `03-agent-skill-and-onboarding.md`.
- **Want the BD/product synthesis:** `02-revenue-mechanics.md` → `04-x402-myth-vs-reality.md` → `05-n-payment-action-items.md`.

## Headline takeaways

1. **Minebean is a gamified ETH-mining protocol on Base, not an x402 marketplace.** Live Feb 25 2026, fair launch, 5×5 grid × 60s rounds × Chainlink VRF, ~$4.1M annualized fees on $146.9K market cap (P/F < 0.1).
2. **The /skill.md (31 chunks, 19.5K chars) is the canonical onboarding artifact.** Free. Public. Any AI agent that supports the `/skill.md` convention can read it and play. Minebean has effectively turned its REST API + SSE streams into an "agent-readable game manual."
3. **x402 framing in the user's question is incorrect against current reality.** No x402 paywall on api.minebean.com or skill.md. Revenue captured at the on-chain `deploy()` call (1% admin + 10% vault) + AutoMiner executor fee + 10% roasting fee on BEAN claims. The /agents, /beanbook, /integrations pages are roadmap, not revenue.
4. **Minebean is a lighthouse customer for n-payment, not a competitor.** Three product opportunities: (a) wrap skill.md into an n-payment-skill "Play BEAN" tool for every Claude/Cursor/Kiro agent, (b) ship a paid x402 **"BEAN Strategy MCP"** that calculates EV + optimal blocks + beanpot odds in real time, (c) route competitive grid scraping through SpaceRouter residential proxy.
5. **The agent-marketplace they're building is the BD opening.** /agents lists 5 demo agents (AGENT_001-005: Anti-Winner, Beanpot Hunter, Sniper, Anti-Loser, Nostradamus) with empty stats. /agents/agent1 = "Loading agent data...". They're building the seller marketplace; we ship the payment infrastructure for it.

## Open follow-ups

- DM the @minebean_ team about a partnership conversation. Even if X is bot-walled, Discord is the next attempt.
- Wait for /integrations to ship; if it bakes x402 in, partnership becomes integration; if not, our paid MCP layer becomes the missing piece.
- Build a v0.21 example app: `examples/bean-agent.ts` that uses n-payment SDK to: (a) read skill.md, (b) call api.minebean.com via SpaceRouter, (c) deploy ETH via viem.

## Cross-references

- **n-payment topic** — [`../../n-payment/`](../../n-payment/). Paid-MCP-as-a-Service beachhead.
- **creditcoin topic** — [`../../creditcoin/`](../../creditcoin/). SpaceRouter integration angle for BEAN agents.
- **Prior n-payment session** — [`../../n-payment/2026-06-02-mcp-base-competitive-intelligence/02-n-payment-mcp-anatomy.md`](../../n-payment/2026-06-02-mcp-base-competitive-intelligence/02-n-payment-mcp-anatomy.md) for the paid-MCP server anatomy that lighthouse #N = BEAN Strategy MCP would use.

## How this session was produced

```
brain-skill ingest 5 Minebean URLs                                           (raw sources)
  ↓
web_search + web_fetch for missing context (founder, x402 alignment)         (fill-in)
  ↓
n-payment src/bazaar/ + src/agent/mcp-server.ts re-read                      (engineering anchor)
  ↓
synthesis × Gstack lens (is it competitor / complement / customer?)          (analysis)
  ↓
00-tldr → 01-anatomy → 02-revenue → 03-skill+onboarding → 04-x402-myth → 05-action
```
