# 00 — TL;DR (Executive Summary)

**Audience:** anyone with 5 minutes — Pham (decision), Credit Labs (CEIP committee), Tae's office, prospective co-builders.

---

## The one-paragraph version

n-payment ships the only multi-protocol agent-payment SDK with first-class **Creditcoin + SpaceRouter** integration in production. v0.19 (May 30 2026) includes both `creditcoin-mainnet` (chainId 102030) and `creditcoin-testnet` (102031) in `chains.ts`, plus a full `src/spacerouter/` module that handles EIP-712 receipt signing, on-chain `TokenPaymentEscrow` lifecycle (deposit / 5-day-timelock withdraw), gateway management, batched receipt sync, and smart fallback when datacenter IPs are blocked by Cloudflare. A public Substack walkthrough (May 19 2026) demonstrates pay-per-call AI agents on SpaceRouter in one CLI line. We're applying for **$100K from CEIP** (Creditcoin Ecosystem Investment Program) to harden the integration, ship a hosted gateway demo with five lighthouse recipes, and publish the **first agentic-payment SDK natively built on Creditcoin** — making n-payment the default payment layer for every agent-bandwidth, agent-RWA, and agent-DeFi project that lands in the Creditcoin ecosystem.

---

## Why now

| Signal | Value | Why it matters |
|---|---|---|
| n-payment Creditcoin integration ships | **DONE** in v0.19 | Engineering risk = 0. Grant funds traction, not invention. |
| CEIP fund | $10M, $25K-$250K tickets, **always-open** | No deadline pressure; we control timing. |
| BUIDL CTC hackathon → CEIP fast-track | top-3 → DD | Optional accelerator path if a 2026 cycle is live. |
| USC v2 testnet | LIVE (Jan 28 2026) | A single Creditcoin contract can verify state from any chain in 1 block. **A new product axis no other agent-payment SDK can ship.** |
| Spacecoin TGE | Jan 23 2026 (10.25% circulating) | $SPACE is real, tradeable, fundable. The token economy is live. |
| Spacecoin Oct 2025 milestone | Beamed encrypted blockchain tx Chile→Portugal | The DePIN narrative is press-ready. We ride it. |
| One founder for both | Tae Lim Oh (Gluwa, Creditcoin, Spacecoin) | One BD relationship covers two ecosystems. |
| Web3 agentic payments market (June 2026) | x402 75M tx/30d, $24M USDC/30d, 94K buyers, 22K sellers | The market exists and is growing. The Creditcoin lane is open. |

---

## The pitch in one slide

**Problem:** AI agents need two things to act on the public web — (1) a way to pay for paid APIs (x402, MPP, …) and (2) a way to *reach* them without being blocked as bot traffic. Datacenter IPs (AWS / GCP / OVH) are pre-blocked or aggressively rate-limited. Agents need real residential IPs, paid in crypto, in a verifiable way. Nobody has solved both.

**Solution:** **n-payment SDK** + **SpaceRouter** + **Creditcoin** = pay-per-call agents on real residential IPs, paid in $SPACE, settled on Creditcoin, with on-chain escrow + 5-day timelock + EIP-712 receipts. Two prompts to your AI, zero manual setup. v0.19 already ships it.

**Why it wins on Creditcoin:**
- Already deployed (chains.ts + src/spacerouter/ in v0.19, May 30 2026)
- Real-world impact: bandwidth for emerging-market agents
- Cross-chain native: 22 chains × 11 protocols × 13 flows
- Transparent funds: open source, open repo, public Substack walkthrough
- Live roadmap: v1.0 hardening + USC integration + 5 lighthouse paid MCPs
- Sustainable: SaaS gateway revenue + per-call volume fee, not token-unlock dependent

**Ask:** **$100K equity** (CEIP standard SAFE), 4% target dilution. Milestone-gated:
- M1 (Day 30): v0.20 ships with Creditcoin/SpaceRouter as the "first 5 minutes" tutorial in the README
- M2 (Day 60): hosted gateway `agents.spacerouter.run` live with 5 recipes and a public catalog
- M3 (Day 90): 3 lighthouse paid MCPs published, signed LOIs from 3 BUIDL CTC track partners, $1.5K MRR target hit

**Defensibility:**
- Today: only SDK with Creditcoin + SpaceRouter wired, May 19 2026 public proof
- 90 days: only SDK with USC-as-oracle for cross-chain agent reputation
- 180 days: hosted gateway lock-in (5+ paid MCPs distributing through it)

---

## The Gstack-style decision matrix

| Question | Answer |
|---|---|
| **Beachhead** | AI-agent web-scraping & retrieval-augmented agents that get blocked from datacenter IPs |
| **Ideal Customer Profile** | Solo dev / small team (1-3 engineers) building an agent that scrapes / browses / monitors the public web; $50-$5K/mo in proxy spend; values crypto-native settlement and per-call billing |
| **Burning pain** | Cloudflare 1010/1020 blocks; $7-$15/GB premium proxy bills; manual top-up; no audit trail |
| **Willingness to pay** | $19-$199/mo SaaS gateway tier + 0.5% volume fee on top of $SPACE escrow |
| **Winnable share** | We don't need to beat Bright Data on raw GB price. We need to be the only SDK that ships *crypto-native, agent-shaped, n-payment-style* residential proxy. That's a different segment. |
| **Referral** | Each shipped lighthouse MCP becomes a discoverable seller in the Coinbase Bazaar + AWS Bedrock + n-payment Gateway catalog. Sellers refer because the SDK ships their first revenue. |
| **Distribution** | (1) `npx github:phamdat721101/payment-skill` — every Claude/Cursor/Kiro/Codex agent. (2) Coinbase Bazaar inheritance. (3) AWS Bedrock AgentCore Gateway pre-integration. (4) Creditcoin PenguinBase ecosystem hub featuring. (5) Substack + GitHub README. |
| **Defensibility** | Code in production + USC product axis no competitor has + dual-ecosystem founder relationship + 18-decimal SPACE token integration that's already abstracted in every existing tool. |
| **Risks** | Bigger competitor (Halliday, Skyfire) ships a Creditcoin integration before us; CEIP committee prefers credit-RWA over agent-payments; SpaceRouter Provider count stalls. Mitigation in §06. |

---

## Three calls to action (in order)

1. **Pham, this week:**
   - Review §05 (Gstack thesis) and §06 (grant pitch + 90-day plan) and confirm the $100K ask + 4% dilution.
   - Apply to CEIP at https://creditcoin.org/CEIP using the package in §06.
   - Email @taelimoh / Tae's office (LinkedIn intro) with the 1-page pitch and the Substack walkthrough as the proof.
2. **Pham, next 30 days:**
   - Ship n-payment v0.20 with the Creditcoin + SpaceRouter quickstart as the first `README.md` recipe.
   - Publish the second Substack post: **"Why we built n-payment on Creditcoin"** — written for the CEIP review committee, not engineers.
   - Open issue tracker for the v0.20 hardening (the 12 issues from prior n-payment session 03-architecture-security-upgrade.md, stack-ranked by Creditcoin/SpaceRouter relevance).
3. **Pham, next 60-90 days:**
   - Stand up the hosted gateway `agents.spacerouter.run` (Cloudflare Worker + n-payment Gateway).
   - Ship 3 lighthouse paid MCPs (Creditcoin Research MCP, SpaceRouter Provider Onboarding MCP, AP2-Mandate Notary MCP) with $SPACE-priced calls.
   - Submit BUIDL CTC if a 2026 cycle is announced (DePIN track).
   - Negotiate ecosystem co-marketing with PenguinBase + PenguinSwap to feature n-payment as the default agent-payment layer.

---

## Reading order from here

- For the BD case: §05 (integration thesis) + §06 (grant pitch). 22 minutes.
- For the engineering case: §01 (product context) + §04 (SpaceRouter dev surface). 18 minutes.
- For the market case: §02 (agentic market intel) + §03 (Creditcoin ecosystem). 21 minutes.
- Full read: 65 minutes. Print and annotate before applying.
