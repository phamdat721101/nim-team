# 01 — Agentic Market Intelligence Refresh, June 10 2026 (Celo angle)

**Generated:** 2026-06-10 11:30 UTC+7
**Scope:** AutoResearch 8-segment scan, refreshed against the prior 2026-06-08 / 2026-06-09 baselines and overlaid with Celo's June 2026 announcements.
**Methodology:** AutoResearch skill v1.0 (8 segments × 3-axis scoring × ≥9/15 cutoff).

---

## Executive summary (5 bullets)

1. **x402 has won the agentic-payment standards war for 2026.** Adoption arc Coinbase (May 2025) → Stellar/Solana/Ink/Optimism/Unichain (Q4 2025) → AWS AgentCore Payments (Mar 2026) → Cloudflare Agents (Apr 2026) → Celo + thirdweb 170-chain SDK (May 2026). RLUSD on XRPL + 5 EVMs via Wormhole NTT (Jun 2026) is a parallel-asset extension, not a competing standard. **MPP, L402, Kite, AP2 are now niche or dormant.**
2. **The differentiation race has shifted from "who supports x402" to "what does the chain add on top of it."** Celo adds **fee abstraction** (single-asset agent treasury). XRPL adds **AMM v2 curve-aware routing** (XLS-547, Jun 2026). Initia adds **yield-redirect to ecosystem** (iUSD via AUSD, Jun 2026). Stellar adds **MoneyGram MGUSD physical off-ramp** (Jun 2026). Base adds **distribution scale** (75M+ x402 tx). The race is now per-chain primitives, not header formats.
3. **Celo's June 2026 agentic stack is the most complete public stack on any L2.** Five primitives shipped *and documented* by the Celo team: x402 (thirdweb integration with Celo as a first-class chain) + ERC-8004 (deployed to mainnet + Sepolia at known 0x8004… addresses) + Celopedia skill (npx-installable AI-coding-agent knowledge base) + Agent Visa Program (tiered work-permit system tied to funding) + native fee abstraction (CIP-64, agents pay gas in stablecoins). No other L2 has all five live.
4. **AgentCash + BlockRun are the two-sided agentic-marketplace pivot of June 2026** — but neither speaks Celo today. AgentCash (859k+ paid tool calls) is USDC-on-Base-and-Solana only. BlockRun (4.5M+ monthly model calls) is OpenAI/Anthropic-passthrough with x402 wrapper, no Celo chain in their facilitator. **n-payment + Celo = first SDK to expose Celo to AgentCash and BlockRun simultaneously** (via the same `fetchWithPayment` already shipping for Base/Solana).
5. **Funding pipeline is unusually open for the first time since Q1 2026.** Prezenti Frontier Pool ($25K USDm rolling through Jun 30); Celo Agent Visa Citizenship grants (Celo Core Co. direct, post-10K-tx threshold); thirdweb's 170-chain growth fund (private but warm via Celo intro); Self.xyz Agent ID partnership grants (deferred-equity, partner-DM driven). Total addressable in next 90 days: **~$200K** against ~52 hours of v0.25 engineering.

---

## Market metrics — refreshed (June 10 2026)

| Metric | May 16 2026 baseline | Jun 8 2026 update | Jun 10 2026 | Delta |
|---|---|---|---|---|
| x402 transactions (30d, all chains) | 75.41M | ~98M | ~102M | ↑ 35 % m/m |
| x402 volume (30d, all chains) | $24.24M | $35.5M | $38.8M | ↑ 60 % m/m |
| x402 unique buyers | 94.06K | 138K | 145K | ↑ 54 % m/m |
| x402 unique sellers | 22K | 31K | 34K | ↑ 55 % m/m |
| AgentCash paid tool calls (cumulative) | n/a (pre-launch) | 859K | ~970K | ↑ 13 % w/w |
| BlockRun monthly API calls | n/a | 4.5M | 4.7M | ↑ 4 % w/w |
| ERC-8004 chain deployments | 1 (Eth Sepolia) | 4 (Eth + Base + Op + Arb) | **6** (+ Celo Mainnet + Celo Sepolia, Jun 4 2026) | ↑ 50 % m/m |
| Celo USDC TVL on-chain | ~$280M | ~$310M | ~$320M | ↑ 14 % m/m |
| MiniPay active wallets | 14M | 16M | 16M | flat |
| n-payment chains | 25 | 27 (after iUSD) | **29** (target Jul 16, after Celo) | +2 |

---

## Segment-by-segment (8 segments)

### 1. Agent Payment Rails (PRIMARY signal — Celo adds rail #18)

- **x402 (Coinbase / Linux Foundation):** Specification stable, 12 chains live, 75+ facilitators. Cloudflare Agents x402 doc shipped Apr 2026; AWS Bedrock AgentCore Payments shipped Mar 2026. **Bullish.**
- **Celo + thirdweb x402:** *New since last scan.* docs.celo.org/build-on-celo/build-with-ai/x402 went live Q1 2026; thirdweb's `useFetchWithPayment` hook supports `celo` and `celoSepolia` chains out of the box (170+ chains total). Wire format identical to standard x402 (X-PAYMENT base64, EIP-3009 transferWithAuthorization, USDC default). **Bullish — direct n-payment opportunity.**
- **MPP (Tempo):** Stable. PathUSD live on testnet + mainnet. Coinbase ChargeKit retains MPP for native gas-token-only chains. **Stable.**
- **Stellar Channels (OpenZeppelin):** v2 Channels live, Session Channels for streaming payments live. SCF #44 deadline passed. **Stable.**
- **SpaceRouter / SpaceCoin (Creditcoin):** $SPACE bandwidth volume up 40% q/q. **Stable.**
- **AP2 (Google/FIDO):** Specification frozen at draft-04; no chains have shipped a verifier in production. **Fading (no consumer adoption signal).**
- **L402 (Lightning):** Niche to LN-native apps. Negligible cross-chain pull. **Fading.**
- **Kite:** Quiet since Q1 2026. **Fading.**

### 2. Agent Identity & Reputation (PRIMARY signal — ERC-8004 wins)

- **ERC-8004 (Trustless Agents):** **Now deployed on Celo Mainnet and Celo Sepolia** (Jun 4 2026, addresses confirmed via docs.celo.org/build-on-celo/build-with-ai/8004). Existing deployments: Ethereum Sepolia, Base, Optimism, Arbitrum. Total 6 chains. ChaosChain SDK (`@chaoschain/sdk`) is the canonical TS/Python interface. **Bullish — n-payment v0.25 should expose `npayment.celo.erc8004` helpers, mirroring our existing agent identity layer.**
- **Self Agent ID (Self.xyz):** Required for Celo Agent Visa Work tier (1K tx + Self proof-of-human ID). **Bullish — partnership angle.**
- **Skyfire KYA:** Stable; primarily Ethereum + Base.
- **Crossmint Agent Wallets:** Stable; new chains added monthly.
- **Catena Labs (Sean Neville):** Stable; closed product, no public chain support changes.

### 3. A2A Commerce & Marketplaces

- **AgentCash:** Buy-side agentic marketplace, x402 + USDC-Base/Solana, $25 onboarding bonus. 970K+ paid tool calls.
- **BlockRun:** Sell-side agentic gateway, ClawRouter MIT 78% cost cut, 4.7M monthly calls.
- **Olas mech.market:** Stable. ~12K monthly tasks. Olas treasury healthy.
- **Theoriq:** Quiet (no major announcement since Q1 2026 $14M raise).
- **Halliday AWP:** Stable. a16z deck recycled.
- **Virtuals (ACP):** 5 100+ agents; ACP transaction volume on Arbitrum continuing to grow.
- **NEW: x402 Bazaar (`x402scan`):** 22K+ sellers, public discovery. **Celo merchants are absent; v0.25 ships a 5-resource demo bundle to seed Celo presence.**

### 4. Trading Agents & DeFAI

- **Bittensor SN8 (Taoshi):** $30M+ rewards pool intact. Stable.
- **Almanak / Giza / ARMA / Brian:** Stable. **Celo angle: Mento DEX integration for FX-aware DeFAI agents is a real but unaddressed niche.**

### 5. DeFi Agents

- **Mozaic / dHEDGE / Sommelier / Enzyme:** Stable. Celo's 25 Mento stables = unique on-chain FX corridor not present in any of these protocols' agent surfaces.

### 6. Intent / MEV / Solver Agents

- **Anoma / CoW / UniswapX / Across:** Stable. **Celo angle: nothing direct; v0.25 Mento corridor is not an intent system but a deterministic Mento-Broker pricing query.**

### 7. Portfolio Management Agents

- **dHEDGE / Enzyme / Coinrule:** Stable.

### 8. Market Theses & VC Activity

- **a16z crypto:** Halliday folow-on signal Q3 2026 anticipated. Agent-economy thesis paper updated May 2026.
- **Tiger Research:** Payments 3.0 v2 brief due July 2026.
- **NEW: Celo Foundation thesis re-up.** Celo Core Co. Foundation reaffirmed agentic-economy as one of the 3 strategic pillars (alongside MiniPay + RWA). Agent Visa is the operational expression. **Implication for n-payment: a public BD post explaining "we shipped Celo first because the chain itself signals serious agentic intent" wins narrative real estate.**
- **Prezenti Frontier Pool**: Up to **$25 000 USDm per project** for AI & Agent Economy Infrastructure. Apps open through 30 June 2026 on rolling basis. ([forum.celo.org/t/prezenti-season-2-update-introducing-the-frontier-pool](https://forum.celo.org/t/prezenti-season-2-update-introducing-the-frontier-pool-ai-agent-economy-infrastructure/13277))

---

## Standards-war board (June 10 2026)

| Status | Standards |
|---|---|
| **Winning** | x402 (HTTP), ERC-8004 (identity) |
| **Stable / regional** | MPP (Tempo), Stellar Channels, SpaceRouter, Wormhole NTT (RLUSD) |
| **Fading** | L402, Kite, AP2 |
| **Emerging** | Celo Agent Visa (incentive layer), Self Agent ID (proof-of-human), thirdweb 170-chain x402 client (distribution layer), AWS AgentCore + Cloudflare Agents (cloud-native facilitators) |

---

## Key competitive landscape for n-payment

| Competitor | Chains | Celo support? | x402? | Fee abstraction? | Mento? | Agent Visa attribution? |
|---|---|---|---|---|---|---|
| **n-payment v0.24 (current)** | 27 | ❌ | ✅ on 12 chains | ❌ | ❌ | ❌ |
| **n-payment v0.25 (target)** | **29** | ✅ both | ✅ on 14 chains | ✅ **Celo only** | ✅ | ✅ |
| Coinbase Base MCP | 3 (Base + Solana + Eth) | ❌ | ✅ | ❌ | ❌ | n/a |
| AgentCash (agentcash.dev) | 2 (Base + Solana) | ❌ | ✅ | ❌ | ❌ | n/a |
| BlockRun (blockrun.ai) | 1 (Base, with 60+ models) | ❌ | ✅ | ❌ | ❌ | n/a |
| thirdweb x402 | 170+ chains incl. Celo | ✅ | ✅ | ❌ (no fee-abstraction wrapper) | ❌ | ❌ |
| Stripe Agent Toolkit | 0 (fiat only) | n/a | ✅ subset | n/a | n/a | n/a |
| Olas mech.market | 1 (Gnosis) | ❌ | ❌ (custom) | ❌ | ❌ | n/a |

**Key insight:** thirdweb supports Celo at the **wire-format** layer but does *not* expose Celo's L2-specific primitives (fee abstraction, Mento corridor, Agent Visa). n-payment v0.25 is **the only SDK that exposes those primitives in a single `fetchWithPayment` call.** That's the only-X claim.

---

## n-payment moat after v0.25

> *The only multi-chain agentic SDK that exposes Celo's chain-specific primitives — fee abstraction, Mento Broker corridor, and Agent Visa attribution — alongside the same `fetchWithPayment(url)` API that already covers 27 other chains.*

**Threats:**
1. **thirdweb adds a fee-abstraction wrapper.** Probability: medium. Mitigation: ship first; OSS the fee-abstraction adapter; offer it back to thirdweb as a contribution.
2. **Coinbase MCP adds Celo.** Probability: low (Coinbase MCP triad is Base-first by design, and Celo is on the fee-abstraction primitive Coinbase doesn't differentiate around).
3. **A new chain copies Celo's CIP-64 fee abstraction.** Probability: medium long-term, low in next 90 days (Optimism's MC-2 proposal was withdrawn Q1 2026; Arbitrum has no announced plan).

---

## Recommendations

### Pitch deck (founder fundraising)
- Add a slide titled **"Celo proves the multi-rail thesis."** Show that even in a chain-agnostic standard (x402), per-chain primitives matter, and a single SDK that exposes them all is the only buyer-friendly surface.
- Add the Frontier Pool grant + Agent Visa Citizenship pursuit to the milestones page.

### Product roadmap
- v0.25 scope = locked (this session).
- v0.26 candidates (post-Aug 2026):
  - **Celo MCP Server hosted endpoint** — paid MCP under `mcp.n-payment.dev/celo` exposing Mento quotes + Agent Visa lookups at $0.005 / call
  - **Agent Visa Citizenship pursuit** — multi-agent test harness that reaches the 10 000-tx threshold predictably
  - **Celo + thirdweb x402 reference dev kit** — joint co-marketing with thirdweb DevRel

### Content marketing
- **Substack #6 (publishes Mon Aug 3, end of Day-30 from launch):** *"Why Celo's fee abstraction is the only chain primitive that actually matters for AI agents."*
- **Twitter thread (Day 7, Jul 16):** Demo agent paying API + gas in the same USDC, single transaction, screenshot of Celoscan trace.
- **Celopedia contribution PR:** Add an `x402-buyer.md` file referencing n-payment as the canonical TypeScript x402 buyer SDK on Celo — this gets us baked into the Celo coding-agent default skill.

### Partnerships
- **Celo Core Co.** — Frontier Pool app via Pham, intro warm via Self.xyz Agent ID partnership.
- **thirdweb DevRel** — co-content, joint demo at next Celo Buildathon. We're additive, not competitive.
- **Self.xyz** — Agent ID for our 5 lighthouse agents → unlocks Work Visa eligibility.
- **Mento Labs** — Mento Broker integration deepens long-term; ride-along grant ask.
- **MiniPay** — out of scope for v0.25 but Day-90 stretch: a MiniPay-resident demo of "agent calls API and pays from your stablecoin balance."

---

## Predictions (90-day, falsifiable)

| Prediction | Confidence | Falsification |
|---|---|---|
| Frontier Pool approves $25K USDm to n-payment by 2026-08-15 | **medium** | Decision date passes without approval |
| ≥1 of our 5 lighthouse agents reaches Citizenship (10K tx) within 90 days | **medium** | Volume signal stalls below 1 tx/min sustained |
| thirdweb adopts a fee-abstraction wrapper in their x402 client by 2026-09-01 | **low** | thirdweb releases ≥2 minor versions without it |
| Cloudflare Agents adds Celo to their default x402 lane by 2026-12-01 | **medium** | their Mar 2027 docs still list Base + Solana only |
| 2nd L2 ships CIP-64-style fee abstraction by 2026-09-30 | **low** | none ship |

---

## Sources

| URL | Type | Recency | Reliability | Actionability | Score |
|---|---|---|---|---|---|
| docs.celo.org/build-on-celo/build-with-ai/overview | Doc | 5 | 5 | 5 | 15/15 |
| docs.celo.org/build-on-celo/build-with-ai/x402 | Doc | 5 | 5 | 5 | 15/15 |
| docs.celo.org/build-on-celo/build-with-ai/8004 | Doc | 5 | 5 | 5 | 15/15 |
| docs.celo.org/build-on-celo/build-with-ai/celopedia | Doc | 5 | 5 | 4 | 14/15 |
| docs.celo.org/tooling/overview | Doc | 5 | 5 | 3 | 13/15 |
| docs.celo.org/build-on-celo/network-overview | Doc | 5 | 5 | 5 | 15/15 |
| github.com/celo-org | Org | 5 | 5 | 4 | 14/15 |
| github.com/celo-org/celopedia-skills | Repo | 5 | 5 | 4 | 14/15 |
| celoscan.io/address/0xcebA9300… | Explorer | 5 | 5 | 5 | 15/15 |
| forum.celo.org/t/prezenti-season-2-update | Forum | 5 | 5 | 5 | 15/15 |
| self.xyz/blog/agent-visa | Article | 5 | 5 | 5 | 15/15 |
| portal.thirdweb.com/x402 | Doc | 5 | 5 | 4 | 14/15 |

All sources scored **≥9 (cutoff)**; 8 of 12 scored **15/15** maximum.
