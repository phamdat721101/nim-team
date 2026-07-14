# 2026-06-01 — Kinetic on Somnia with LiFi: Cross-Chain Agentic DeFi

**Topic:** Kinetic
**Date:** 2026-06-01
**Slug:** somnia-lifi-integration
**Methodology:** Builds on the May 30 Somnia gap session. Adds LiFi mastery via web_fetch + Gstack overlays (`/competitive-teardown`, `/value-proposition`, `/opportunity-solution-tree`, `/positioning-ideas`, `/pre-mortem`). Cross-references signal-contracts source code at `/Users/phamdat/initia/signal/contracts/src/`.
**Owner:** Pham (BD/builder)

## Why this session exists

The May 30 session "Kinetic on Somnia: Gap Analysis + Winning Build Plan" (`../2026-05-30-somnia-gap-and-build-plan/`) identified 8 gaps in the Somnia agentic-DeFi surface and locked the 7-day sprint for Dreamathon Cohort 2. That session put **LiFi** in the "consume, not compete" bucket: *"Cross-chain liquidity. LI.FI + Jumper own this. Kinetic consumes it (whitelist their router as an executor target)."* — but never spec'd how.

This session does the spec. It also widens the gap analysis with **four new cross-chain-flavoured gaps** that are not in the May 30 list, and reframes Kinetic's positioning from *"agentic DeFi on Somnia"* to *"cross-chain agentic DeFi on Somnia, powered by LiFi"* — a sharper differentiator that matches LiFi's explicit "For Agents" surface to Kinetic's existing tool-call execution pattern.

## Files in this session

| # | File | Purpose |
|---|---|---|
| 0 | This README | Session index + TL;DR + cross-references |
| 1 | [`01-lifi-mastery.md`](./01-lifi-mastery.md) | LiFi deep dive — what it is, architecture, six products, "For Agents" surface, agent-fit verdict |
| 2 | [`02-somnia-lifi-fit-and-gaps.md`](./02-somnia-lifi-fit-and-gaps.md) | Does LiFi support Somnia today? + 4 new cross-chain gaps the May 30 list missed |
| 3 | [`03-kinetic-lifi-integration-architecture.md`](./03-kinetic-lifi-integration-architecture.md) | Integration architecture — `CrossChainCardExecutor` contract, `/somnia` LiFi Widget, agentic backend route, value-prop refresh |
| 4 | [`04-action-plan-7-day-sprint.md`](./04-action-plan-7-day-sprint.md) | Updated sprint that adds LiFi to the May 30 plan. 9 days of work, sequenced |

**Recommended reading order:**
- **Decision-only (5 min):** read this README + jump to §03 §3 architecture diagram.
- **BD prep (25 min):** README → 02 → 03 §1-3.
- **Execution (full):** all four files. Use 04 as the daily checklist.

## TL;DR

**LiFi is the universal market-access layer for digital assets.** $80B+ transfer volume, 100M+ transfers, 1000+ partners across 60+ chains. Aggregates bridges + DEXs + solvers + perp orderbooks + yield protocols behind one API/SDK/Widget/Composer surface. Smart order routing, fallback rerouting, token-standard abstraction, cross-chain composability. **Has an explicit "For Agents" docs page** (`docs.li.fi/agents/overview`) — agent integrations are a first-class use case for them.

**Somnia visibility on LiFi is currently undocumented.** LiFi's headline 12 chains shown on the marketing site (Ethereum, Solana, Arbitrum, BNB, Linea, Polygon, Bitcoin, Optimism, Avalanche, ZkSync, Metis, Base) do **not include Somnia**. The 60+ count covers more, but Somnia chain ID 5031 (mainnet) is too new to be standard. **This is a Kinetic opportunity, not a blocker.** Either:
- (a) Somnia is in LiFi's longer list — confirm via `https://li.quest/v1/chains` and ship the integration now.
- (b) Somnia is not yet supported — Kinetic becomes the **first agentic-DeFi advocate** for a Somnia ↔ LiFi listing partnership. Either path produces a credible Cohort 2 narrative.

**Four new gaps, not in the May 30 list, that LiFi+Kinetic fills together:**

| # | Gap | Why LiFi+Kinetic uniquely solves it |
|---:|---|---|
| 9 | **Cross-chain inbound liquidity UX into Somnia** | LiFi Widget on `/somnia` lets a user on Base/Arbitrum/Solana fund Somnia + swipe a card in one screen |
| 10 | **Cross-chain agentic execution** (LiFi For-Agents × Kinetic verdicts) | Verdict produces tool-call `(target, data)` shaped exactly like LiFi quote response — drop-in compatible |
| 11 | **Universal asset support on Somnia** | Bridge any asset from any of LiFi's 60+ chains into a Kinetic trade, atomic from user's POV |
| 12 | **One-click cross-chain card-swipe → trade** | Kinetic frontend + LiFi SDK + `CrossChainCardExecutor` contract = swipe and the trade lands on the cheapest chain available |

**Architecture (the "how"):**

The integration is mechanically clean because Kinetic's `SomniaSignalAgent.requestVerdictAndExecuteBatch(...)` already uses a `target.call(data)` execution pattern (see `contracts/src/SomniaSignalAgent.sol`). LiFi's quote response is precisely `(approvalAddress, transactionRequest.to, transactionRequest.data, value)` — a drop-in match. Three integration touch points:

1. **`CrossChainCardExecutor.sol`** (~120 lines) — new Solidity contract whitelisting LiFi router addresses, validating quote bounds, calling `target.call(data)` post-verdict, with a re-execution + slippage guard.
2. **`/somnia` LiFi Widget** — drop the official `<LiFiWidget />` component into `frontend/src/pages/Somnia.tsx`; pre-configured to fund STT/SOMI on Somnia from any source chain. Same screen, no chain switcher mental load.
3. **Backend agentic route `/somnia-api/lifi-quote`** — proxy LiFi quote API, attach Kinetic verdict, return one bundle: `{verdict, executionPlan: {target, data, value, route, fees}}`. Powered by LiFi REST + the existing x402 `somnia_payment.py` rail.

**Positioning shift:** the May 30 one-liner was *"Kinetic — onchain agentic DeFi on Somnia, the Agentic L1."* The June 1 refresh: ***"Kinetic — cross-chain agentic DeFi on Somnia, powered by LiFi. Swipe a card on Base. Trade lands on Somnia. Profit returns to your wallet on the chain you picked."*** Same product, sharper wedge.

**90-day adjusted plan (replaces May 30 §7):** the LiFi addition is 2 days on top of the existing 7-day sprint. Net 9 days. The new sequencing:
- Days 1-3 (May 30 plan): mainnet deploy + README rewrite + ERC-8004 + `/somnia` page baseline.
- **Days 4-5 (NEW): LiFi integration** — `CrossChainCardExecutor`, LiFi Widget on `/somnia`, `/somnia-api/lifi-quote` backend route. Demo video shows cross-chain swipe.
- Days 6-7 (May 30 plan): tutorial + persona doc + Dreamathon application.
- **Days 8-9 (NEW): partnership outreach** — email LiFi BD with the deployed integration as proof of work; pitch Somnia listing + Kinetic case study.

If you ship only days 1-3, you're still ahead of the May 30 plan because the architecture in §03 captures the path. If you ship days 4-5 too, Kinetic becomes the only Somnia project with cross-chain card-swipe live.

## Headline takeaways

1. **LiFi is built for what Kinetic needs to do.** The "For Agents" surface, the `(target, data)` execution shape, the smart order routing — every primitive lines up with Kinetic's existing tool-call pattern. There is no impedance mismatch.
2. **Somnia is liquidity-starved by definition.** It's a high-throughput agentic L1 with no native bridge UX. The chain that wins agent-economy adoption is the one with the cleanest inbound liquidity story. **LiFi-on-Somnia is an ecosystem-level need, not just a Kinetic feature.**
3. **The May 30 anchor pitches still hold.** B2B verdict marketplace + 12-month track record + ERC-8004 first-mover are still the core. LiFi adds a fourth anchor: **cross-chain agentic execution, productized.**
4. **The integration is small and fast.** ~250 net new lines + 1 new contract + 1 frontend component + 1 backend route. 2 days of focused work on top of the May 30 sprint.
5. **The risk is purely partnership-sequencing.** If Somnia is already on LiFi → ship the integration immediately. If not → Kinetic becomes the integration advocate, which is a stronger BD story for both Somnia and LiFi.
6. **Dreamathon Cohort 2 narrative gets sharper.** A B2B verdict marketplace + cross-chain agentic execution is a more legible win than B2B alone — it gives the consumer story (Maria Reyes swipes from Manila on her existing Base USDC) **and** the builder story (anyone shipping a vault on Somnia can pay Kinetic for a verdict and execute the trade cross-chain).

## Open follow-ups

- **Confirm Somnia chain ID 5031 (mainnet) is on LiFi's `/v1/chains` list.** If yes — ship now. If no — open a partnership conversation with LiFi BD via the `/contact-sales` form on `li.fi`.
- **Confirm LiFi router contract addresses on every L1/L2 we'll execute against.** Use `docs.li.fi/introduction/lifi-architecture/smart-contract-addresses` as the source of truth.
- **Decide LiFi monetization path.** LiFi has a "Monetize the integration" page — Kinetic can take a small fee on each routed trade. Default: 5-10 bps on routed volume, off by default for hackathon submission, on for production.
- **Decide where the Widget lives.** Embedded in `/somnia` only, or also as a standalone `/swap` page that surfaces LiFi independent of card-swipe?
- **LiFi Composer (multi-step flows)** is interesting for Kinetic's *batch execution* path. `requestVerdictAndExecuteBatch` could resolve to a Composer-orchestrated multi-leg trade. Note for Phase 2.
- **Cross-reference n-payment SDK's roadmap.** The n-payment session (2026-05-27) flagged the `XRPL XRP→RLUSD AMM auto-swap` and the `GOAT USDC Acquisition Router` as the SDK's existing cross-chain primitives. LiFi's API can be a future n-payment adapter (not in scope here, but worth tracking).
- **Skill manifest update.** The May 30 plan renamed `morph-skill.json` to `agentic-skill.json` and added `chains: [base, morph-hoodi, x-layer, somnia-mainnet, somnia-testnet]`. Add `tools: [cross-chain-trade-via-lifi]` to the manifest now that it's a first-class capability.

## Cross-references

- **Previous Kinetic Somnia session (2026-05-30)** — anchors the gaps, the contracts already shipped, the 7-day sprint baseline. [`../2026-05-30-somnia-gap-and-build-plan/`](../2026-05-30-somnia-gap-and-build-plan/)
- **Kinetic Morph hackathon (2026-05-29)** — same product, different chain, same multi-rail story. [`../2026-05-29-morph-hackathon-upgrade-plan/`](../2026-05-29-morph-hackathon-upgrade-plan/)
- **Kinetic SoSoValue + agentic-DeFi gap (2026-05-30)** — broader competitive frame. [`../2026-05-30-sosovalue-and-agentic-defi-gap/`](../2026-05-30-sosovalue-and-agentic-defi-gap/)
- **n-payment 2026-06-01 session** — paid MCP server and v1.0 architecture, useful framing for "how Kinetic's verdicts could expose as paid MCP tools." [`../../n-payment/2026-06-01-sdk-v019-deep-dive/`](../../n-payment/2026-06-01-sdk-v019-deep-dive/)
- **External:**
  - Source code: `/Users/phamdat/initia/signal/`
  - LiFi docs: https://docs.li.fi/introduction/introduction
  - LiFi For Agents: https://docs.li.fi/agents/overview
  - LiFi smart contract addresses: https://docs.li.fi/introduction/lifi-architecture/smart-contract-addresses
  - LiFi `/v1/chains` API: https://li.quest/v1/chains
  - Somnia docs: https://docs.somnia.network/
  - Somnia agentathon repo: https://github.com/somnia-chain/agentathon
  - Somnia Dreamathon: https://www.dreamathon.xyz/
- **Knowledge bases:**
  - `signal-contracts` (8d538b12-8667-4716-bd9a-5d67c5c88b34)
  - `signal-frontend` (8e7ef283-8d5e-4b26-8d04-bcbe28d1550b)
  - `signal-backend` (9d7ad2bd-ff30-47c0-b3da-55c8021a163e)
  - `signal-agentic-research` (4f0204d7-f8bd-4b8d-a518-3ca2ab365400)
  - `signal-docs` (6a6fe12c-f259-4173-986e-9d6e03cd7ffa)

## How this session was produced

```
Read prior 2026-05-30 Somnia session (Kinetic context already deep)  ─┐
                                                                       │
Web-fetch li.fi (marketing site — partners, volume, products)  ───────┼─→ LiFi mastery (§01)
Web-fetch docs.li.fi/introduction (architecture, products list)  ─────┤
Web-fetch github.com/somnia-chain (org overview)                ──────┤
Web-fetch github.com/somnia-chain/agentathon (repo structure)   ──────┤
                                                                       │
Cross-reference Kinetic SomniaSignalAgent.requestVerdictAndExecuteBatch  ─→ §02 gaps + §03 architecture
                                                                       │
Gstack overlays (positioning, value-prop, OST, pre-mortem)      ──────→ §03 + §04
                                                                       │
                                                                       → this README
```
