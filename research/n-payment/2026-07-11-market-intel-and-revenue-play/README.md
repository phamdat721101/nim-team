# n-payment — Market Intelligence + Revenue Play (Sat Jul 11 2026)

> Source-grounded re-scan (v0.30.0, 124 TS files) + AutoResearch market intelligence on the web3 agentic-payment market + Gstack 15-frame → the next-build gaps + the most effective revenue use-case for n-payment **as the agent marketplace rail**.

## The one-sentence finding

**The agent-marketplace/catalog layer became a red ocean in the 12 days since the Jun 29 deep-dive (Coinbase Agentic.Market + Cloudflare Monetization Gateway + Nevermined + Rail402 all live) — so the durable, blue-ocean, Core-vision-aligned revenue play for n-payment is NOT "another marketplace/federator" but the one thing no incumbent has: the multi-rail settlement + fiat-payout + compliance backbone that lets an agent EARN in any asset on any of 27 chains and CASH OUT to fiat at 500K MoneyGram locations — the "Agent Payout & Earning Rail."**

## Doc map

| # | File | Purpose | Reading time |
|---|------|---------|--------------|
| — | [`00-tldr.md`](./00-tldr.md) | One-screen executive summary — source state, market delta, the strategic correction, locked revenue play, gap ranking, Gstack score | 6 min |
| 1 | [`01-source-code-context.md`](./01-source-code-context.md) | v0.30.0 source re-scan — what shipped since Jun 29 (Stellar MGUSD agent-kit), primitive inventory, the 5 Jun 29 gaps re-verified (G1 confirmed still placeholder) | 8 min |
| 2 | [`02-market-intelligence.md`](./02-market-intelligence.md) | Web3 agentic-payment market state Jul 2026 — x402 at scale + honest caveats, the 5-protocol landscape, the crowded marketplace layer, competitor teardown | 10 min |
| 3 | [`03-gaps-to-build-next.md`](./03-gaps-to-build-next.md) | The next-build gaps ranked (G-A earning-ledger/payout + G-B real AP2 sigs + G-C settlement-asset choice + G-D onramp + G-E framework wrappers), Gstack per-gap | 9 min |
| 4 | [`04-revenue-play-agent-payout-rail.md`](./04-revenue-play-agent-payout-rail.md) | The locked revenue use-case — "Agent Payout & Earning Rail" — payment-rail use-case ranking, revenue model, Gstack 15-frame, pre-mortem, OpenX lighthouse | 12 min |

## What changed vs the Jun 29 deep-dive

- **Jun 29 locked PRIMARY = the marketplace federator** (`paidTool().publishTo([...])` + hosted catalog + 0.5% rake). **This session corrects that** given 12 days of new evidence: the catalog/marketplace layer is now crowded with funded incumbents. The federation *primitive* is still worth shipping as a distribution lever, but it is no longer the *revenue* play.
- **Jul 11 locks a different revenue play**: the multi-rail settlement + fiat-payout + compliance backbone — the RAIL, consistent with the workspace Core vision (OpenX = App Store, HyperMove = iOS, **n-payment = the rail underneath both**).

## Verified facts (this session)

- n-payment **v0.30.0** (Jul 6) — Stellar MoneyGram-on-Stellar rail agent-kit (`stellarAgentKit` SEP-31/38 facade) + FAssets redemption; the Jun 29 gaps G1-G5 remain open.
- **G1 confirmed still placeholder** — `src/ap2/index.ts` line 123-125: `// Placeholder — real impl uses signingKey with EIP-712 or Ed25519`, djb2 string-hash.
- x402: **100M+ tx on Base** (Chainalysis; "much driven by meme-coin farming"), **95% of value now >$1** (maturing), $600M annualized (Mar).
- Marketplace layer crowded: **Coinbase Agentic.Market** (Apr) + **Cloudflare Monetization Gateway** (Jul) + **Nevermined** (full-stack) + **Rail402** cohort.
- 5-protocol landscape: ACP (OpenAI+Stripe) · UCP (Google+Shopify) · AP2 (Google → **FIDO Alliance** governance) · x402 (Coinbase+Cloudflare, Linux Foundation) · MPP (Stripe+Tempo); MCP = the discovery/invocation layer all use.
