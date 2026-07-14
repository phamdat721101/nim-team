# 00 — TL;DR — n-payment market intel + revenue play (Jul 11 2026)

> One screen. Read this first; go deeper on the numbered files only where it changes a decision.

## Where n-payment is, in one paragraph

n-payment **v0.30.0** (Jul 6 2026) ships the chain-agnostic agentic-payment SDK — one `fetchWithPayment(url)` across **27 chains × 14+ protocols × 5 stablecoin rails × 11 OWS wallet families** (124 TS files, 18 subdirs). The agent-commerce **primitives are all built**: `paidTool` + `AgentProvider` + `AgentClient` + `PricingEngine` + `ReputationRouter` + `EscrowManager` + `SessionManager` + `PaymentNegotiator` + `DelegationManager` + `AgentCard`. The **fiat off-ramp is now built too** — v0.30 shipped the `stellarAgentKit` facade (MoneyGram-on-Stellar via SEP-31 + SEP-38, MGUSD). What is *not* built: a marketplace/discovery layer, an agent-earning ledger + payout primitive, real cryptographic AP2 signatures, and framework wrappers.

## What shipped since the Jun 29 deep-dive — and what didn't

**Shipped (v0.30.0, Jul 6):** the Stellar MoneyGram-on-Stellar rail — `stellarAgentKit` (SEP-31 direct-payout + SEP-38 FX quote) + FAssets redemption. That's a *payout-rail* building block (important — see the revenue play).

**Did NOT ship** — all 5 Jun 29 gaps remain open:
- **G1** real AP2/VerifiableIntent signatures → **confirmed still placeholder** (`ap2/index.ts` line 123-125: djb2 string-hash + comment *"Placeholder — real impl uses signingKey with EIP-712 or Ed25519"*)
- **G2** `paidTool().publishTo([...])` marketplace/federation primitive → not shipped (no `marketplace/` export)
- **G3** buyer-side fiat **onramp** adapter → not shipped (note: the **offramp** side *is* shipped)
- **G4** framework wrappers (`/langchain`, `/vercel-ai`, `/crewai`, `/agentkit-migrator`) → not shipped
- **G5** AdapterRegistry DX refactor → not shipped

Cadence is slowing (1 release in 18 days). v0.30 spent its cycle on the Stellar MGUSD payout rail rather than the Jun 29 federator play.

## The market delta since Jun 29 — the correction that matters

The Jun 29 session locked the **marketplace federator** (`publishTo([...])` + hosted catalog + 0.5% rake) as the PRIMARY revenue play. **12 days of evidence say that layer is now a red ocean:**

- **Coinbase Agentic.Market** launched Apr 2026 — a marketplace for x402-paywalled services (Base/USDC).
- **Cloudflare Monetization Gateway** launched Jul 2026 — charge for *any* Cloudflare-protected asset (pages, datasets, APIs, MCP tools) via x402. Cloudflare handles ~20% of the internet.
- **Nevermined** — a full-stack funded competitor doing *exactly* the "agent marketplace + monetization" play: x402 paywall + agent-to-agent monetization + subscriptions + credits + **Nevermined Pay virtual cards** + **OpenClaw plugin** + seller revenue dashboards; "any PSP, any protocol, any payout method."
- **Rail402 + x402engine-mcp + cipher-x402-mcp + clawpay-mcp** — a whole cohort of paid-MCP marketplaces/servers.
- **Cloudflare Agents SDK `paidTool`** — a drop-in x402 paid-tool decorator (direct competitor to n-payment's own `paidTool`).

Meanwhile x402 itself matured: **100M+ tx on Base** (Chainalysis — honest caveat: *"much of the growth driven by meme-coin farming"*), but **95% of value is now above $1** (real commerce, not sub-cent noise), $600M annualized (Mar). The protocol landscape settled into **5 standards** — ACP (OpenAI+Stripe) · UCP (Google+Shopify) · AP2 (Google → **FIDO Alliance** governance) · x402 (Coinbase+Cloudflare, Linux Foundation) · MPP (Stripe+Tempo) — with **MCP as the discovery/invocation layer all of them use**.

## The strategic correction

> **Building "another marketplace/federator" is now competing head-on with Coinbase, Cloudflare, and a funded Nevermined. That is a red ocean.** The blue ocean — and the play that fits the workspace Core vision (OpenX = App Store, HyperMove = iOS, **n-payment = the rail underneath**) — is the one thing none of those incumbents has: **multi-rail settlement across 27 chains + fiat cash-out at 500K MoneyGram locations + native-XRP/XRPL settlement + AP2/ERC-8004 compliance.**

Coinbase Agentic.Market is Base/USDC only. Nevermined is card-and-credits, not deep multi-chain crypto. Cloudflare is x402-only. **Nobody routes agent earnings across XRPL + Flare + Stellar + Base + Solana + Celo + Initia + GOAT and then cashes out to physical fiat.** That is n-payment's asymmetric moat.

## The locked revenue play — "Agent Payout & Earning Rail"

**The most effective revenue use-case is the settlement + payout side of the agent economy, not the discovery side.** n-payment becomes the backbone where:

1. an agent **earns** (via `paidTool` — already built) in whatever asset a buyer pays in, on any of 27 chains;
2. n-payment **settles + accounts** the earnings (new: an earning-ledger primitive) with a small platform rake;
3. the agent (or the operator) **cashes out to fiat** at 500K MoneyGram locations via the already-shipped `stellarAgentKit` MGUSD off-ramp — or holds/re-routes in any stablecoin.

**Monetization** (all rake/fee-based, high margin, no catalog to defend):
- **Settlement/payout rake** 0.5-1% on agent earnings routed through n-payment
- **Payout fee** on fiat cash-out (on top of the rake)
- **Compliance-as-a-service** — hosted AP2 + ERC-8004 verification ($0.001/verify) + audit export ($199/mo) — *unlocks only after G1 ships real signatures*

**Lighthouse customer #1 = OpenX** — it already uses n-payment as its rail; the earning-ledger + payout primitive is what turns OpenX's agent hires into agent *earnings that cash out*, and that's the exact PRD-K/emerging-market unlock (a Vietnamese/Nigerian/Filipino agent developer earning USDC and walking into a MoneyGram to collect cash).

## Next-build gaps, re-ranked for this play

| # | Gap | Why it's the priority | Status |
|---|---|---|---|
| **G-A** | **Agent-earning ledger + `agentPayout()` + rake accounting** (NEW) | The revenue primitive. Turns the existing `paidTool` earnings + the shipped MGUSD off-ramp into a monetizable payout rail. Nothing else is the money. | Not built (composes existing pieces) |
| **G-B** | **Real AP2 / ERC-8004 signatures** (was G1) | Unlocks compliance-as-a-service; institutional/enterprise agents require it; confirmed still placeholder | Placeholder (line 123-125) |
| **G-C** | **Settlement-asset choice** (`asset: XRP\|RLUSD\|USDC\|XLM\|MGUSD`) | Today's XRPL finding (agents rotating to native XRP); makes the payout rail asset-aware | Not built |
| **G-D** | **Unified onramp** (offramp already shipped) | Completes the fund→earn→cash-out loop; OpenX PRD-K proved 74%→11% drop-off | Onramp not built; offramp done |
| **G-E** | **Framework wrappers + AgentKit migrator** | Distribution — captures the OpenAI AgentKit-sunset migration cohort | Not built |

## Gstack 15-frame (the "Agent Payout & Earning Rail" play)

**Aggregate ~42/45** — workspace top-tier band. Maxed on **F3 asymmetric only-X** (only multi-chain + MGUSD-cashout + XRPL-native + AP2 rail), **F12 contrarian-defensible** (the incumbents are all building the catalog, not the multi-rail payout backbone — 18-36 months to replicate the 27-chain + regulated-cashout stack), **F10 convenience moat** (one `agentPayout()` call), **F11 composability** (composes the already-built primitives). Weaker on **F1 cash flow** (2/3 — revenue is real but unproven at volume) and **F4 leader-in-space** (2/3 — pre-traction on the payout niche). Full scoring in [`04`](./04-revenue-play-agent-payout-rail.md). Pre-mortem weighted **~4.4/15** (below the 6/15 ship-it threshold).

## The single action if only one thing gets done

Draft the **G-A `agentPayout()` + earning-ledger PRD** (v0.31) that composes the already-shipped `paidTool` (earn) + `stellarAgentKit` MGUSD off-ramp (cash out) + a rake accounting layer — and wire **OpenX as lighthouse customer #1**. That's the shortest path from "n-payment is a great SDK with no revenue" to "n-payment takes a rake on every agent's earnings that cash out to fiat."
