# 01 — NEAR deep dive: concept, architecture, 2026 agentic stack

> **Sources:** Sal Telo / Sovereign interview (The Rollup, ingested via brain-skill 2026-06-05) + Forbes + ainvest.com + KuCoin + Near.ai + GitHub `nearai/ironclaw` + docs.near.org
> **Audience:** OpenX / n-payment / Kinetic integrators + grant applicants
> **Length:** Comprehensive — read end-to-end before writing any NEAR integration code

## 1. The product in one paragraph

**NEAR Protocol** is the L1 blockchain that turned its product layer (NEAR Intents) into a hardcoded buyback machine in February 2025, ships private inference (NEAR AI Cloud) that Venice already uses, and replaced its abandoned Shade Agents framework with **IronClaw** — a Rust-based TEE agent runtime — at NEARCON 2026. Net result: NEAR is the *only* L1 with all three of (a) deflationary revenue mechanics live and hardcoded on-chain, (b) confidential transactions at premium pricing, and (c) verifiable AI agent infrastructure. The Sal Telo interview locks in: NEAR is "the Ethereum to Zcash's Bitcoin" — privacy *compute* on top of a private *sovereign* asset.

## 2. The four pillars (the 2026 stack)

```
 ┌───────────────────────────────────────────────────────────┐
 │  Pillar 4 — Sovereign DAT + investor stack (institutional)│
 │  Sovereign is the Digital Asset Treasury for NEAR (Sal    │
 │  Telo). Backer Summit hundreds of liquid funds. Arthur    │
 │  Hayes endorsement May 22 2026.                           │
 └───────────────────────────────────────────────────────────┘
                              ▲
 ┌────────────────────────────┴───────────────────────────────┐
 │  Pillar 3 — AI agent infra (the moat)                      │
 │  • NEAR AI / NEAR AI Cloud — private inference (Venice)    │
 │  • IronClaw — open-source Rust TEE agent runtime           │
 │    (NEARCON 2026 launch, replaces Shade Agents)            │
 │  • Confidential Treasuries + PII anonymization             │
 └────────────────────────────────────────────────────────────┘
                              ▲
 ┌────────────────────────────┴───────────────────────────────┐
 │  Pillar 2 — Intents (the cash flow)                        │
 │  • $19-20B cumulative volume across 35+ chains             │
 │  • $77M daily avg ($170M target for net deflationary)      │
 │  • Intents fee switch live Feb 23 2025 — 100% → buybacks   │
 │  • Confidential Intents (premium pricing tier)             │
 │  • $3M monthly buybacks at current run rate                │
 └────────────────────────────────────────────────────────────┘
                              ▲
 ┌────────────────────────────┴───────────────────────────────┐
 │  Pillar 1 — Base L1 (the rails)                            │
 │  • Sharded NEAR Protocol L1                                │
 │  • Halved inflation 5% → 2.5% (Q4 2025)                    │
 │  • 70% gas-fee burn                                        │
 │  • June 2026: dynamic resharding (target 70+ shards)       │
 │  • Post-quantum cryptographic signatures incoming          │
 └────────────────────────────────────────────────────────────┘
```

Each pillar reinforces the next — Pillar 1 generates revenue, Pillar 2 routes 100% to buybacks, Pillar 3 attracts AI demand, Pillar 4 brings institutional capital. **This is the reflexive loop that makes NEAR uncopyable in 2026.**

## 3. NEAR Intents — the fee switch primitive

### 3.1 What Intents is (Sal Telo's framing)

> *"Intents TAM is not crypto-to-crypto swaps. Intents TAM is the commercial architecture of intents being expressed in the real economy. The example I always give: I want to deliver steel to this factory for this build. It's the architecture of a commercial dealer where payments are a layer of settlement."* — Arthur Hayes, via Sal Telo

Translation: NEAR Intents is **intent-as-API**. A user (or agent) declares "I want X to happen". A solver competes to fulfill it across 35+ chains. NEAR settles. The fee accrues to NEAR token via hardcoded buyback.

### 3.2 Mechanics (verified)

| Component | Behavior |
|---|---|
| **Intent submission** | User signs declarative intent (input chain, output chain, asset, amount, deadline) |
| **Solver competition** | Off-chain solvers race to fulfill, post bond, get paid spread |
| **Settlement** | NEAR cross-chain coordinator validates + settles |
| **Fee** | 50–70bps today; ~10bps blended at deflationary inflection (per March 2026 Sovereign research) |
| **Confidential variant** | Privacy-preserving transactions; "premium pricing power" (Sal Telo); sharply growing volume + TVL last 3 weeks |

### 3.3 The fee switch (the killer feature)

- **Activated Feb 23 2025** — flipped on, no opt-out, no governance veto.
- **100% of Intents fees → automated NEAR token buybacks on the open market**. Hardcoded in protocol logic. Not "the board may authorize" — automatic.
- **Bilateral distribution agreements** signed over the following 90 days; today **95% of Intents volume is fee-sharing** participating in the buyback flow.
- **Result**: $3M+ monthly buybacks today; net deflationary at $170M daily volume (current $77M avg).

### 3.4 Why this matters to OpenX / n-payment / Kinetic

Every transaction routed through NEAR Intents pumps the NEAR token. **Building on NEAR Intents = aligning with a deflationary cash flow.** This is the Hyperliquid analogy in Sal's quote: *"Effectively the Uniswap protocol is accruing value to NEAR."* Translation: route enough volume through Intents and your product literally makes NEAR more valuable, which earns you NEAR Foundation grant attention.

## 4. NEAR AI / NEAR AI Cloud — private inference at scale

### 4.1 Architecture (verified from near.ai/technology)

> *"They keep information encrypted in memory and inaccessible to the host system, including the cloud provider. Each operation inside the TEE can be verified through cryptographic attestation, creating proof that your workloads are protected and unaltered."*

NEAR AI Cloud runs LLM inference inside Trusted Execution Environments (TEE):
- **Memory encryption** — host system (and cloud provider) cannot read inference data
- **Cryptographic attestation** — every operation is provable
- **TEE-attested model** — user can verify which model ran, not just trust the operator
- **Workload integrity** — proof workloads are unaltered

### 4.2 Real-world adoption — Venice case study

Venice (consumer-facing private LLM app) uses NEAR AI Cloud as the **highest-trust tier** in its inference middleware. From Sal Telo:

> *"Near's infrastructure on the private inference side is one of those underlying providers, which provides the greatest degree of trust and cryptographic verification around users' interactions through inference processes and confirmation over what models they're actually touching that are running inside of TEEs."*

Venice surfaces this to consumers as a "select trust model" toggle. NEAR AI Cloud is one of the available providers; consumers can pick higher-trust tiers and pay more.

**Implication for our products**: every paid recall on OpenX could be attested by NEAR AI Cloud. Every n-payment paid MCP could route inference through NEAR AI Cloud. Every Kinetic strategy could be evaluated in NEAR AI Cloud TEE. This is the most direct integration surface.

## 5. IronClaw — the secure agent harness

### 5.1 What it is (verified Forbes + Blockster + Near.ai)

> *"Launched at NEARCON 2026, IronClaw is an open-source, verifiable AI agent runtime rebuilt from scratch in Rust with cryptographic security at its core. Every tool runs inside an isolated sandbox and secrets are encrypted to prevent unauthorized access from an AI model."*

| Property | Value |
|---|---|
| **Status** | Open source — github.com/nearai/ironclaw |
| **Language** | Rust |
| **Deployment** | TEE (Trusted Execution Environment) on NEAR AI Cloud |
| **Tagline** | "Currency of Agents" (NEAR official) |
| **Security model** | Tool sandbox + credential isolation + hardware-enforced confidentiality + cryptographic attestation per operation |
| **Use case** | Always-on AI agents that handle credentials, run continuously, must not leak |
| **Replaces** | Shade Agents framework (deprecated April 19 2026 — moved to monorepo, no longer maintained) |

### 5.2 Why IronClaw matters (Illia Polosukhin's framing)

From Illia's Substack ("Agent Harnesses are the New Operating System"):

> *"They manage and allocate resources like compute, memory, and storage; they manage processes, file systems, and networking; and they orchestrate across all of these to prevent deadlocks and ensure that things are running correctly across all the subsystems."*

IronClaw is positioned as **the OS for AI agents**. The analogy: just as Linux became the OS that every cloud workload runs on, IronClaw aims to become the runtime every AI agent runs on. Open source, hardware-attested, single-vendor-friendly.

### 5.3 Tail risk (Sal Telo's own admission)

> *"The space where there is by far the thickest competition with the greatest capital depth is in the secure harness category... we're taking crypto as a 1.75-2 trillion asset class and talking about competition in AI products comparable to companies raising $100 billion."*

This is honest. IronClaw competes against:
- Anthropic Code Execution (proprietary)
- OpenAI Code Interpreter (proprietary)
- Cloudflare Workers AI sandboxes (proprietary)
- All major cloud TEE offerings (AWS Nitro Enclaves, Azure Confidential)

**NEAR's edge**: open-source + verifiable + cryptographically-attestable + integrated with Intents settlement layer. The other four are closed and don't speak crypto.

## 6. Sovereign — the DAT for NEAR

### 6.1 What it is

Sovereign Inc. (Sal Telo) is the **Digital Asset Treasury** for NEAR — modeled after Strategy / MSTR for Bitcoin but for NEAR. It's a public-market vehicle that:
- Acquires NEAR tokens
- Holds long-term
- Provides institutional underwriting case to liquid funds
- Runs investor education (this interview, research reports, Backer Summit)

### 6.2 Backer Summit (this week — June 2026)

Sal mentions: *"Next week we have our Backer Summit. It's going to be the most widely attended Backer Summit, hundreds of funds will be there. There's a lot of folks taking positions."*

This is the **convergence event** — it concentrates institutional attention on NEAR for one week. Our portfolio companies' NEAR-integration pitches are most timely now.

### 6.3 Sovereign research outputs

| Doc | Claim |
|---|---|
| March 2026 research report | $170M daily Intents volume × <10bps blended take rate = deflationary inflection |
| Sept/Oct 2026 (planned) | NEAR AI value-flow mechanics articulation |
| Real Vision / Jamie Coots collab (next 2 weeks) | Dune dashboard analysis + protocol take rate breakdown |

## 7. Token economics — the deflationary path

### 7.1 The math (verified)

| Knob | Value |
|---|---|
| Annual inflation (post Q4 2025 halving) | 2.5% |
| Gas fee burn rate | 70% of gas |
| Intents fee → buyback | 100% (hardcoded since Feb 23 2025) |
| Daily Intents volume needed for deflationary | $170M (per Sovereign March 2026 report); $177M (per mexc.com calculations) |
| Daily Intents volume avg today | $77M |
| Daily Intents volume peak (last 30 days) | ~$2B last 30 days = ~$67M/day; spiking to $170M+ on confidential days |
| Monthly buybacks today | $3M+ |

Translation: **NEAR is approximately 2.2× away from being net deflationary on a daily basis.** Confidential Intents premium pricing power could close the gap by mid-2026 even without volume growth.

### 7.2 Premium pricing power

> *"Confidential intents has just literally ripped in terms of volume and TVL. There is a premium to be paid for private transactions in the world. So you may see more pricing power for confidential intents as compared to vanilla intents."* — Sal Telo

This is a take-rate dial, not just a volume play. Even at flat volume, doubling the take rate on the confidential subset closes the deflationary gap.

### 7.3 Negative correlation to BTC (the rare signal)

From Sal: *"Statistically NEAR and Bitcoin over the last 30 days have had negative correlation. I've never seen alts have negative correlations to Bitcoin. Like HYPE, ZCash, NEAR, a select few others with real fundamentals — it's all fundamentals-driven."*

NEAR's price moved up 170% in 90 days while BTC was flat. **This is the single most-important signal for institutional fund allocators**: the asset moves on its own fundamentals, not on BTC dominance flows.

## 8. The 3-narrative convergence (the central claim)

```
        ┌─────────────────────────┐
        │  Revenue (Hyperliquid)  │
        │  $0.5B annual run rate  │
        │  99% buybacks           │
        └────────────┬────────────┘
                     │
                     │  ╲          ╱
                     │   ╲    ▲   ╱
                     │    ╲   │  ╱
                     ▼     ╲  │ ╱
        ┌─────────────────────────┐
        │      ► NEAR ◄           │
        │  (only in this center)  │
        └─────────────────────────┘
                     ▲     ╱  │ ╲
                     │    ╱   │  ╲
                     │   ╱    │   ╲
                     │  ╱     │    ╲
        ┌─────────────────────────┐
        │  Privacy (ZCash)        │
        │  + AI (Bittensor/Venice)│
        │                         │
        └─────────────────────────┘
```

| Asset | Revenue | Privacy | AI |
|---|---|---|---|
| **HYPE (Hyperliquid)** | ✅ leader | ❌ | ❌ |
| **ZEC (ZCash)** | ❌ | ✅ leader | ❌ |
| **TAO (Bittensor)** | partial | ❌ | ✅ leader |
| **VVV (Venice)** | partial | ✅ via NEAR | ✅ but needs NEAR for trust |
| **NEAR** | ✅ Intents | ✅ Confidential Intents | ✅ NEAR AI Cloud + IronClaw |

The convergence is the moat. Sal: *"It is the spot-on expression of all three and it's the most mispriced underlying asset."*

## 9. June 2026 upgrades

| Upgrade | Effect |
|---|---|
| **Dynamic resharding** | Auto-split shards; target 70+ shards; Visa-level throughput |
| **Post-quantum signatures** | Long-term security against quantum attacks |
| **Confidential Treasuries** | Treasuries can hold + spend without revealing holdings |
| **PII anonymization for autonomous commerce** | Commercial agents transact without leaking buyer identity |

These are the rails our products will be running on by Q3 2026.

## 10. The 4-product NEAR architecture

```
                         User wallet (NEAR-native or chain-abstracted)
                                     │
                              ┌──────┴──────┐
                              ▼             ▼
                    NEAR Intents         IronClaw
                  (settlement layer)   (agent runtime)
                              │             │
                              ▼             ▼
                          NEAR AI Cloud (private inference TEE)
                              │
                              ▼
                          NEAR Protocol L1 (sharded)
                              │
                              ▼
                          Hardcoded fee switch → buybacks
```

A product on NEAR can hit any of 4 entry points. Our portfolio plans:

| Product | Primary entry point | Secondary |
|---|---|---|
| **OpenX** | NEAR AI Cloud (TEE-attested brain recall) | IronClaw (cognitive memory hosted in TEE) |
| **n-payment** | NEAR Intents (rail #6 — agent payments) | IronClaw (paid MCP runtime) |
| **Kinetic** | NEAR Intents (cross-chain agentic DeFi) | IronClaw (strategy executor sandbox) |
| **Cross-product** | All four (combined grant pitch) | Sovereign DAT institutional intro |

PRDs 03–05 break each of these into work plans.

## 11. What NEAR explicitly does NOT do (and what our products fill)

| Gap | Filled by |
|---|---|
| Per-query memory marketplace | OpenX (PRD 03) |
| Multi-rail agent payment SDK | n-payment (PRD 04) |
| Cross-chain agentic DeFi UX | Kinetic (PRD 05) |
| Cognitive layer L1→L5 | OpenX (extends here) |
| FHE × portable memory | OpenX (Fhenix CoFHE × NEAR AI hybrid) |
| Sui-compatible Move marketplace | OpenX Sui tier (NEAR adds 3rd tier) |
| Stellar-compatible off-ramp | n-payment Stellar v0.21 |
| Solana / EVM agent identity | n-payment ERC-8004 |

**Insight**: NEAR is a *base layer*, not a *vertical product*. Our portfolio gets to be the verticals.

## 12. Cheat-sheet for engineers

| Question | Answer |
|---|---|
| What chain? | NEAR Protocol L1 (sharded; June 2026 dynamic resharding) |
| Native token? | NEAR (deflationary path; halved inflation 5%→2.5%) |
| Smart-contract language? | Rust (preferred) or AssemblyScript (legacy) |
| Cross-chain settlement? | NEAR Intents (35+ chains) |
| AI runtime? | IronClaw (Rust, TEE on NEAR AI Cloud) |
| Private inference? | NEAR AI Cloud (TEE-attested, used by Venice) |
| Account model? | NEAR named accounts (e.g. `pham.near`) + chain abstraction (NEAR signs transactions on other chains) |
| Wallet SDK? | near-api-js + @near-js/* (latest 2.x line) |
| Identity / IronClaw integration | github.com/nearai/ironclaw (Rust) |
| Grant program | NEAR Foundation grants (active); $250K–$500K range plausible for vertical product builds |
| Hackathon / Dev event | NEARCON (annual); Backer Summit (institutional, this month) |

## 13. References

- YouTube: https://www.youtube.com/watch?v=4_GFD-sozp4 (ingested transcript at `_ingest/2026-06-05-www-youtube-com-watch/`)
- https://www.near.org/ (official, IronClaw "Currency of Agents")
- https://near.ai/technology
- https://github.com/nearai/ironclaw
- https://forbes.com/sites/digital-assets/2026/03/04/theres-a-new-claw-in-town-ironclaw-and-ai-agent-security/
- https://prnewswire.com/news-releases/near-unveils-confidential-cross-chain-infrastructure-for-the-agentic-economy-302697292.html
- https://docs.near.org/ai/shade-agents/introduction (Shade Agents deprecated)
- https://ainvest.com/news/protocol-accelerates-growth-ai-commerce-infrastructure-deflationary-buybacks-2605/
- https://kucoin.com/news/flash/near-price-doubles-amid-ai-narrative-privacy-features-and-intents-fee-buybacks
- https://blockster.com/ironclaw-near-ais-answer-to-the-trust-problem-in-always-on-ai
- https://open.substack.com/pub/ilblackdragon/p/agent-harnesses-are-the-new-operating
