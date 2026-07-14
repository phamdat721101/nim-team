# 2026-06-02 — n-payment MCP vs "Base MCP": Competitive Intelligence + Beachhead Sharpening

**Topic:** n-payment
**Date:** 2026-06-02
**Slug:** mcp-base-competitive-intelligence
**Methodology:** Gstack lenses (`/competitive-battlecard` + `/competitor-analysis` + `/positioning-ideas` + `/beachhead-segment` + `/pre-mortem`) + `autoresearch` SKILL (8-segment scan refreshed for June 2026) + `code` operation source-of-truth read of `/Users/phamdat/payment/n-payment/src/agent/mcp-server.ts` + primary-source web fetches of all four Coinbase MCP product pages

## Why this session exists

The 2026-06-01 session picked **Paid-MCP-as-a-Service** as the n-payment beachhead and assigned a 70% likelihood that Coinbase would ship "a hosted Bazaar MCP gateway for sellers" within 12 months. Today's check on the actual state of the world reveals a sharper picture, with one major surprise:

> **The original "Base MCP" (github.com/base/base-mcp) is dead. It was archived on May 13, 2026 and the npm package is deprecated.** What replaced it is *not* a single hosted gateway — it's a **buyer-side triad** of three different Coinbase MCP products, **none of which is a seller-side paid-MCP-as-a-Service.**

The "Base MCP" the user asks about is therefore not one product but four moving parts (one dead, three live). Each is buyer-side and each leaves the seller-side hosting gap n-payment v0.16 already fills. The 2026-06-01 beachhead is *more* defensible than predicted, not less — but the framing has to change because the public-facing comparison surface is now multi-product.

## Files in this session

| # | File | Purpose |
|---|---|---|
| 01 | [`01-coinbase-mcp-triad-teardown.md`](./01-coinbase-mcp-triad-teardown.md) | Primary-source teardown of all four "Base MCP" products as they exist on June 2, 2026: deprecated Base MCP repo, Bazaar MCP Server (`/v2/x402/discovery/mcp`), Agentic Wallet MCP (`@coinbase/payments-mcp`), generic x402 MCP example. With endpoints, tool counts, chain support, install paths, and architectural diagrams. |
| 02 | [`02-n-payment-mcp-anatomy.md`](./02-n-payment-mcp-anatomy.md) | Source-grounded product anatomy of the n-payment paid-MCP stack — `createPaidMcpServer`, `AgentProvider`, `paidTool`, `PricingEngine`, `SessionManager`, `JSONRPC_PAYMENT_REQUIRED -32402`, multi-runtime transport, ERC-8004 identity wiring, 22-chain × 13-flow surface. Drawn from line-level reads of `src/agent/mcp-server.ts`, `src/agent/paid-tool.ts`, `src/agent/types.ts`, `src/agent/index.ts`, `src/goat/identity.ts`, `src/middleware.ts`, `src/index.ts`. |
| 03 | [`03-agentic-market-state-2026-06.md`](./03-agentic-market-state-2026-06.md) | autoresearch 8-segment refresh — payment rails, identity, A2A commerce, trading agents, DeFi agents, intent/MEV, portfolio, theses. With 2026-06 metrics, standards-war scoreboard, and the **MCP swing-vote thesis** updated against today's evidence. |
| 04 | [`04-battlecard-n-payment-vs-coinbase-mcp.md`](./04-battlecard-n-payment-vs-coinbase-mcp.md) | Sales-ready competitive battlecard. 16-row feature matrix across all four Coinbase MCP products. Objection handling for the eight most likely "why not Coinbase?" questions. Win/loss patterns. Three battle-tested positioning lines. |
| 05 | [`05-beachhead-attack-plan.md`](./05-beachhead-attack-plan.md) | 90-day attack plan refined against the new competitive map. Beachhead pitch (one screen). 5 lighthouse paid MCPs. 3 distribution wedges (Bazaar self-listing, AWS Bedrock AgentCore Gateway, Anthropic catalog). Pre-mortem and tripwires. |
| 06 | [`06-non-crypto-seller-walkthrough.md`](./06-non-crypto-seller-walkthrough.md) | End-to-end seller UX walkthrough for **Maya, the AI dev who doesn't know crypto.** Four-phase journey (onboarding / build & deploy / operate / cash out). Maps every step to (a) what Maya sees, (b) what the SDK ships today, (c) what Gateway must add. Five blockers Gateway must remove. Five "I don't know crypto" objections answered. Worked example: 25 minutes from sign-up to first dollar. |

## TL;DR

**The Coinbase MCP landscape is buyer-side, not seller-side.**

| Product | Status (Jun 2 2026) | Side | What it does | Chains |
|---|---|---|---|---|
| `github.com/base/base-mcp` | **DEPRECATED** May 13 | Buyer-side | Onchain tools for LLMs (swap/send) on Base + 6 DeFi protocols | Base only |
| Bazaar MCP Server (`api.cdp.coinbase.com/platform/v2/x402/discovery/mcp`) | LIVE | Buyer-side discovery proxy | Two tools — `search_resources` + `proxy_tool_call` — wraps the existing CDP Facilitator catalog | All x402 networks (whatever sellers register), buyer-side x402 client = Base, Polygon, Arbitrum, Solana, World, Ethereum |
| Agentic Wallet MCP (`npx @coinbase/payments-mcp`) | LIVE (Beta) | Buyer-side wallet | Embedded wallet + onramp + auto-pay companion for Claude Desktop / ChatGPT Dev Mode / Claude Code / Codex / Gemini / Cherry Studio | **Base, Polygon, Solana only (3 chains)** |
| Generic x402 MCP example (`docs.cdp.coinbase.com/x402/mcp-server`) | Reference doc | Buyer-side bridge | One-tool stdio bridge example using `@x402/axios` to wrap a paid endpoint | EVM (Base, Polygon, Arbitrum, World) + Solana |

There is **no Coinbase hosted seller-side paid MCP gateway**. A seller who wants to publish a paid MCP server today must build and host it themselves — the Bazaar will index them automatically *after* the CDP Facilitator settles a payment, but Coinbase ships zero seller-side runtime.

**This is exactly the gap n-payment v0.16 fills.** `createPaidMcpServer({...})` is a one-line factory that returns a spec-compliant `2025-11-25` MCP server with custom JSON-RPC error code `-32402` carrying a base64 x402 envelope, multi-runtime (Fetch-API for Cloudflare Workers / Bun / Deno, Express middleware, standalone Node), backed by 22 chains × 13 payment flows, with PricingEngine + SessionManager + ERC-8004 identity + AP2 mandates + ERC-8183 escrow + Aave treasury already wired underneath.

The 2026-06-01 conclusion stands and sharpens: **build `mcp.n-payment.dev` as the hosted seller-side gateway that Coinbase has chosen not to ship.** Every n-payment-Gateway-hosted MCP server can settle through CDP Facilitator → auto-index in Coinbase Bazaar → become discoverable by AWS Bedrock AgentCore Gateway agents and Agentic Wallet MCP buyer agents. **Coinbase's discovery surface becomes n-payment's distribution channel, not a competitor.**

## Why n-payment-built MCP services beat "Base MCP" today (the 6 wedges)

Drawn from the §04 battlecard but stated bluntly here as a summary:

1. **Seller-side runtime gap.** Coinbase ships none; n-payment ships `createPaidMcpServer`. A new seller can publish a paid MCP in 5 minutes vs. spinning up their own server, paying for facilitator + sponsor wallet, and waiting for Bazaar indexing.
2. **22 chains vs. 3.** Agentic Wallet MCP supports Base + Polygon + Solana for buyer-side. n-payment supports those plus 19 more — XRPL, Stellar, GOAT, Morph (mainnet + Hoodi), Flare (Coston2 + Songbird + mainnet), Tempo, Creditcoin, BNB, Arbitrum, World — and lets sellers monetize on whichever chain their buyers actually hold stablecoins.
3. **13 payment flows vs. 1.** Coinbase MCP is x402-only. n-payment paid-MCP servers transparently route across x402, Stellar MPP Charge + Session channels, XRPL RLUSD, Morph HMAC + Hoodi sponsored, Flare x402 + Gasless, Solana x402, GOAT x402, Circle Nanopayments, MPP, SpaceRouter — sellers don't need to pick a standard, the SDK abstracts it.
4. **Agent-native primitives shipped.** Coinbase MCP has search + proxy. n-payment ships `PricingEngine` (Demand / Reputation / Outcome strategies — variable pricing on the fly), `SessionManager` (batch payments off-chain, settle on threshold), `PaymentNegotiator` (direct / escrow / credit terms), `ReputationRouter` (route to highest-rep peer), `DelegationManager` (multi-agent budget delegation), `AgentCard` (ERC-8183-compatible A2A discovery), `AP2Client` (Google/FIDO mandate envelopes), `EscrowManager` (ERC-8183 jobs), `AaveTreasuryManager` (auto-yield 2-6.5% APY on idle USDC).
5. **ERC-8004 identity + reputation.** Wired to GOAT registry contracts (`0x8004A169...32` for identity, `0x8004BAa1...63` for reputation). Coinbase has no published identity layer for MCP servers — sellers and buyers are both anonymous addresses to Bazaar. n-payment-MCP sellers can prove identity, accumulate on-chain reputation, and route based on score.
6. **Self-hostable, MIT-licensed, no vendor lock-in.** Coinbase's runtime is centralized on `api.cdp.coinbase.com`. n-payment ships everything as MIT-licensed code; sellers can run a local or self-hosted gateway with their own facilitator (Morph Hoodi sponsor wallet, Flare X402Facilitator, etc.) and never touch Coinbase if they don't want to.

## What changed between June 1 and June 2

| 2026-06-01 framing | 2026-06-02 update |
|---|---|
| "Coinbase has not yet announced a hosted Bazaar MCP gateway for sellers" | Confirmed via primary docs — they have NOT shipped this and the Bazaar MCP Server is **explicitly buyer-side only** (search + proxy_tool_call). The original `base-mcp` repo was archived May 13. |
| "70% likelihood Coinbase ships hosted Bazaar MCP gateway in 12 months" | Revised down to **30-40%**. Coinbase's June 2026 product split is wallet (Agentic Wallet MCP) + discovery (Bazaar MCP) + standard (`@x402/mcp` library). Building a seller-hosted runtime competes with sellers, breaks the "neutral discovery layer" story, and is off-strategy. |
| "Window is real but small" | Window is **larger than predicted**, but threat shape changes. The new threat is not "Coinbase ships a competitor" but "Anthropic / Cursor / AWS Bedrock build their own paid-MCP runtimes" — multi-vendor, harder to predict, easier to partner with. |
| Beachhead = Paid-MCP-as-a-Service via `mcp.n-payment.dev` | **Same beachhead, sharpened pitch.** New tagline candidate: *"The chain-agnostic paid-MCP gateway. Stripe for what Coinbase Bazaar doesn't host."* |
| 5 lighthouse paid MCPs to build | Same 5, but route distribution through three explicit wedges: (a) self-list in Coinbase Bazaar (free), (b) target AWS Bedrock AgentCore Gateway (10K+ tools indexed), (c) submit to Anthropic MCP catalog when it opens to paid servers. |

## Cross-references

- Previous n-payment session — v0.19 deep dive + beachhead pick: [`../2026-06-01-sdk-v019-deep-dive/`](../2026-06-01-sdk-v019-deep-dive/)
- n-payment SDK source v0.19: `/Users/phamdat/payment/n-payment/src/`, in particular `agent/mcp-server.ts`, `agent/paid-tool.ts`, `agent/types.ts`, `agent/index.ts`
- n-payment topic index: [`../README.md`](../README.md)
- bd-team workspace index: [`../../../README.md`](../../../README.md)
- Notion N-Payment Solution page: `36bae753-f26b-80fc-8378-d8689b228c6b`
- Knowledge bases consumed: `n-payment-source`, `agentic-market-research`, `signal-agentic-research`, `agent-skills-research`, `payment-skill`
- Primary-source URLs (all fetched 2026-06-02):
  - `https://github.com/base/base-mcp` (now redirects to `base-mcp-legacy`, archived)
  - `https://docs.cdp.coinbase.com/x402/bazaar` (Bazaar MCP Server section)
  - `https://docs.cdp.coinbase.com/agentic-wallet/mcp/welcome` (Agentic Wallet MCP)
  - `https://docs.cdp.coinbase.com/x402/mcp-server` (generic x402+MCP example)
  - `https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/payments-connect-bazaar.html` (AgentCore Gateway → Coinbase target)
