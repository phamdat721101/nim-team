# 2026-06-02 — LiFi 2026 Refresh: Intents + Earn + MCP + Agentic Commerce → 3-Product Integration Plan

**Topic:** cross-product (Kinetic + OpenX + n-payment)
**Date:** 2026-06-02
**Slug:** lifi-2026-refresh-and-three-product-integration
**Sources:** Primary-source web fetches of (a) `li.fi/earn`, (b) `docs.li.fi/introduction/introduction`, (c) `docs.li.fi/lifi-intents/introduction`, (d) `x.com/lifiprotocol` (referenced; auto-blocked from direct fetch). Cross-reference to prior session [`../../kinetic/2026-06-01-somnia-lifi-integration/`](../../kinetic/2026-06-01-somnia-lifi-integration/) which already covered LiFi basics.
**Methodology:** Gstack lenses — `/competitive-teardown`, `/positioning-ideas`, `/value-proposition`, `/opportunity-solution-tree`, `/sprint-plan`, `/pre-mortem`. AutoResearch SKILL applied to LiFi + adjacent intent-solver landscape.
**Owner:** Pham (BD/builder)

---

## TL;DR — what's new + what to do

LiFi has shipped 4 new product surfaces since the June 1 Kinetic-LiFi mastery doc. Each one unlocks a specific integration with one of our products:

| New LiFi product | What it ships | Best fit for | Integration win |
|---|---|---|---|
| **LiFi Intents / Solver Marketplace** | Cross-chain solver network with standing quotes, MCP server, gasless submission, "calls on delivery" calldata, Compact-lock model | **n-payment** | New 14th payment flow — "intent-based" — replaces the need to maintain bridge integrations on every chain |
| **LiFi Earn** | One-integration access to 20+ vault protocols across 60+ chains with APY/TVL filtering, cross-chain deposit, portfolio tracking | **Kinetic** + **OpenX** | Idle balances earn 2-15% APY between agent calls |
| **LiFi Intents MCP Server** | Spec-compliant MCP server exposing intent-create + intent-status + solver tools to AI agents | **n-payment** | Reference customer for `mcp.n-payment.dev` Gateway; LiFi tools become discoverable via Coinbase Bazaar through the Gateway |
| **LiFi "Agentic Commerce" use case + "For Agents" docs** | Sanctioned agentic-execution pattern with documented tools | **All 3 products** | First-mover positioning — we ship the canonical "agentic-stack-on-LiFi" reference architecture |

**Single most important insight:** LiFi Intents + Compact lock + "calls on delivery" calldata = a **complete agentic payment + execution rail** on top of LiFi without needing any other middleware. This is a genuine new substrate for our products to build on, not just incremental tooling. Two killer patterns emerge (detail in [`02-two-agentic-patterns.md`](./02-two-agentic-patterns.md)):

1. **DeFi-agentic** — agent declares "yield on idle USDC", LiFi Earn returns vaults, LiFi Intents executes cross-chain deposit, solver fills, calldata-on-delivery triggers post-deposit logic. Zero bridge integration needed.
2. **AI-memory-agentic** — agent funds Compact lock once (e.g. 100 USDC), then issues N small intents per memory query. Solvers fulfill cross-chain micropayments, calldata-on-delivery releases the queried brain memory. Sub-cent unit economics across chains.

## Files in this session

| # | File | Purpose |
|---|---|---|
| 0 | This README | Session index + TL;DR + recommendation matrix |
| 1 | [`01-lifi-stack-2026-refresh.md`](./01-lifi-stack-2026-refresh.md) | What's new since June 1: Earn product anatomy, Intents/Solver Marketplace deep dive, MCP Server, Agentic Commerce use case, full product menu mapping |
| 2 | [`02-two-agentic-patterns.md`](./02-two-agentic-patterns.md) | The two new patterns: DeFi-agentic (Earn+Intents) and AI-memory-agentic (Compact-lock + per-query intents + calldata-on-delivery). Sequence diagrams + cost math + SDK code shape |
| 3 | [`03-three-product-integration-playbook.md`](./03-three-product-integration-playbook.md) | Per-product integration: Kinetic gets Earn+Intents+MCP, OpenX gets cross-chain payment substrate + idle-yield, n-payment adds LiFi Intents as flow #14 + LiFi MCP as lighthouse customer |

## TL;DR — the per-product wins

### Kinetic
- **Replace LiFi REST quote with LiFi Intents** for cross-chain card execution → solver competition = better prices than direct quote
- **Add LiFi Earn** as the "yield while idle" feature for the trading pool's $$$ between verdicts
- **Use LiFi Intents MCP Server** as a tool inside the multi-agent debate ("get me the cheapest cross-chain route to deposit into vault X")
- **Result:** Kinetic becomes the first-ever "Agentic Commerce on Somnia powered by LiFi Intents" reference customer — exact match to LiFi's own use-case page

### OpenX
- **Add LiFi as cross-chain payment substrate**: a buyer in Polygon can pay an OpenX brain on Stellar via LiFi solver fulfilling cross-chain → calldata-on-delivery triggers brain release
- **Use LiFi Earn** for the publisher's earnings-balance treasury — idle USDC earns 5-8% while waiting for monthly withdrawal
- **Result:** OpenX-on-Stellar's "any-chain buyer pays Stellar-side seller" UX is solved without owning bridges

### n-payment
- **Add LiFi Intents as flow #14**, alongside the existing 13 (x402, MPP, GOAT x402, Stellar x402, etc.). Adapter is `~250 LOC` per the n-payment adapter pattern.
- **Compact lock = 14th-flow primitive for batched agent payments** — 1000 paid-MCP calls funded by one Compact deposit = sub-cent unit economics with cross-chain coverage built in
- **LiFi Intents MCP Server becomes one of the 5 lighthouse paid MCPs** (per `n-payment/2026-06-02-mcp-base-competitive-intelligence/05-beachhead-attack-plan.md` §C) — a flagship reference customer the Gateway can showcase
- **Result:** n-payment "23 chains × 14 flows" narrative becomes "23 chains × 14 flows including LiFi solver-network coverage" — a step-change in chain-agnosticism

## The cross-product synergy (the strategic punchline)

> **All three of our products converge on one substrate: LiFi Intents + Earn + MCP. We don't need to integrate LiFi three separate times — we integrate it once into n-payment as flow #14, and Kinetic + OpenX inherit it via n-payment's PayRouter.**

This means:
- **One engineering effort** (n-payment Stellar Session + LiFi Intents adapter) covers all 3 products' cross-chain liquidity needs
- **Same SCF Stellar Agentic Stack pitch** (per `../../stellar/2026-06-02-scf-v7-biggest-grant-playbook/`) gains LiFi as the cross-chain liquidity backbone — strengthens the application
- **Same Risein "Hill Journey" karate-belt cadence** can use LiFi as the cross-chain primitive each belt level builds against

LiFi isn't a separate product to integrate — it's a horizontal substrate that compounds with everything we've planned this week.

## What changed vs the June 1 LiFi mastery doc

| Aspect | June 1 (Kinetic context) | June 2 (today, all 3 products) |
|---|---|---|
| LiFi product surface understood | API + SDK + Widget + Composer + Earn (mentioned) + Intents (mentioned) | All 6 deeply mapped, including 4 NEW: Intents/Solver Marketplace + LiFi Earn productized + Intents MCP Server + Stablecoin API + Agentic Commerce use case |
| Integration scope | Kinetic-on-Somnia only | All 3 products + cross-product synergy |
| Agentic patterns | "Drop-in match for `(target, data)` tool calls" | TWO killer patterns: DeFi-agentic + AI-memory-agentic with full sequence flows |
| Strategic verdict | "Use API + Widget for Cohort 2 sprint" | "Integrate LiFi Intents as n-payment flow #14; everything else inherits via PayRouter" |
| Open Intents Framework awareness | none | LiFi Intents = official OIF foundation (Ethereum Foundation initiative) — meta-standard alignment |

## Cross-references

- Prior LiFi mastery (still valid for chain coverage + Widget + API basics): [`../../kinetic/2026-06-01-somnia-lifi-integration/01-lifi-mastery.md`](../../kinetic/2026-06-01-somnia-lifi-integration/01-lifi-mastery.md)
- Kinetic LiFi×Somnia integration architecture (Cohort 2 sprint baseline): [`../../kinetic/2026-06-01-somnia-lifi-integration/03-kinetic-lifi-integration-architecture.md`](../../kinetic/2026-06-01-somnia-lifi-integration/03-kinetic-lifi-integration-architecture.md)
- Kinetic SoSoValue Buildathon competitor intel + 6-upgrade plan: [`../../kinetic/2026-06-02-sosovalue-buildathon-competitor-intel/`](../../kinetic/2026-06-02-sosovalue-buildathon-competitor-intel/)
- n-payment v0.19 architecture (the substrate that adds LiFi as flow #14): [`../../n-payment/2026-06-01-sdk-v019-deep-dive/`](../../n-payment/2026-06-01-sdk-v019-deep-dive/)
- n-payment paid-MCP beachhead (LiFi MCP becomes lighthouse customer): [`../../n-payment/2026-06-02-mcp-base-competitive-intelligence/`](../../n-payment/2026-06-02-mcp-base-competitive-intelligence/)
- OpenX Trustless tier + Sui Overflow (Stellar tier extension uses LiFi): [`../../openx/2026-06-01-sui-overflow-2026-gap-analysis/`](../../openx/2026-06-01-sui-overflow-2026-gap-analysis/)
- Cross-product Stellar Agentic Stack synthesis: [`../2026-06-02-rollup-live-saylor-hype-stellar-synthesis/`](../2026-06-02-rollup-live-saylor-hype-stellar-synthesis/)
- Stellar SCF biggest-grant playbook: [`../../stellar/2026-06-02-scf-v7-biggest-grant-playbook/`](../../stellar/2026-06-02-scf-v7-biggest-grant-playbook/)
- **External primary sources:**
  - LiFi Earn: https://li.fi/earn
  - LiFi docs intro: https://docs.li.fi/introduction/introduction
  - LiFi Intents docs: https://docs.li.fi/lifi-intents/introduction
  - LiFi For Agents docs: https://docs.li.fi/agents/overview
  - LiFi Intents MCP Server: https://docs.li.fi/lifi-intents/mcp-server/overview
  - LiFi `llms.txt` (full doc index): https://docs.li.fi/llms.txt
  - Open Intents Framework: https://openintents.xyz/
  - LiFi Twitter: https://x.com/lifiprotocol
