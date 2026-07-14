# 03 — Ecosystem Gaps in Agentic Dev + TrustPay Meta-Build Recommendation

**Generated:** 2026-05-27
**Frame:** Clean-sheet view. Forget n-payment. For each ecosystem, what's the actual missing piece in agentic dev that, if built, wins the hackathon AND is valuable beyond it?
**Methodology:** Gstack investigate (4 phases) + AutoResearch competitive landscape

---

## TL;DR

Five gaps in agentic dev keep showing up across the 11 hackathons. Solve any one well = win multiple events. Solve the right one well = win 6+ at the same time.

The recommended single build: **TrustPay** = a verifiable real-world stablecoin agent with OFW remittance as the launch persona. One core build, 9 ecosystem-specific re-skins, covers 4-6 wins.

---

## Part 1 — The 5 missing pieces in agentic dev (cross-cutting)

### Gap A — Agent verifiability (the black-box problem)

**What's missing:** Every AI agent today is a black box. The user sees "agent did X." There's no cryptographic proof the agent followed policy, used the data it claimed, or made the decision it logged. Mantle's "Turing Test" hackathon name is literally about this. Sui's "Trusted AI" pitch is the same. Olas, Theoriq, Skyfire all gesture at it. Nobody has shipped a clean primitive.

**Where it shows up:**
- Mantle Turing Test: explicit "agent decisions recorded on-chain" requirement
- Sui Overflow Trusted AI track: "verifiable AI infrastructure"
- Tatum × Walrus: storage layer for agent reasoning
- Fhenix: verifiable but encrypted decisions
- Arbitrum Agentic AI track: judges want "did this agent really do what it claimed"

**The build:** A decision logger that signs every agent action, posts hash on-chain, stores full reasoning blob on Walrus or Fhenix-encrypted storage. Replayable, auditable, portable across chains.

### Gap B — Real-world stablecoin agents (the unbanked-ghost problem)

**What's missing:** Most "agent economy" demos are crypto-native trading bots paying for crypto data. The much bigger TAM, per Sean Neville's 96-to-1 framing, is non-human entities doing real-world payments: remittance, payroll, FX, B2B settlement. Almost nobody is shipping these. Celo says $6.2B/mo in stablecoin volume but the agent-driven slice of that is rounding error.

**Where it shows up:**
- Celo Onchain Agents: literally named "Real-World Payments, Everyday Applications"
- Morph Build In! Payments: cross-border remittance, SME, payroll, FX
- Stellar APAC: remittance corridor focus
- Arbitrum Open House: payment rails track
- Sui Overflow Programmable Payments: "move, manage, transform money intelligently"

**The build:** A "purpose-built" agent that solves one concrete real-world flow (remittance, payroll, merchant settlement). Filipina worker in Saudi sends cKES to her sister in Kenya. The agent does the routing, FX, KYC, escrow, and settlement.

### Gap C — Cross-chain agent identity that travels

**What's missing:** ERC-8004 is deployed at deterministic addresses on Ethereum, Base, BNB, Avalanche, Mantle. But there's no clean reputation aggregator. No 8004scan equivalent that follows an agent across all chains. Every project re-implements identity poorly.

**Where it shows up:**
- Celo Onchain Agents: "Highest 8004scan Rank" is a named track
- Mantle: ERC-8004 deployed at deterministic addresses
- Arbitrum, Sui, Stellar, Morph: all need agent identity but none ship it cleanly

**The build:** An ERC-8004 cross-chain registry with a unified rank/reputation view. Deploy on every EVM chain in the hackathon list (and on Sui via Move equivalent, Stellar via Soroban). One agent, one identity, accumulated reputation visible everywhere.

### Gap D — Confidential agent commerce

**What's missing:** Today every agent transaction is public. Amount, parties, reason, all visible on-chain. Institutions cannot use agents because they cannot leak strategy or counterparty info. This is the entire Fhenix thesis. The mainstream agent stack hasn't absorbed it.

**Where it shows up:**
- Fhenix Buildathon: $50K explicitly for this
- Mantle AI x RWA track: institutional flows need confidentiality
- Sui Spheres: "controlled execution environments for multi-party workflows"

**The build:** Sealed-bid agent procurement. Multiple agents bid for a job. All bids encrypted via FHE. Winner determined by on-chain FHE evaluation. Or: an agent payment with encrypted amount that only the recipient can decrypt.

### Gap E — Multi-agent atomic workflows

**What's missing:** Most agents today are single-shot. "Agent gets task, does task, returns result." Real workflows have 5+ agents collaborating. Atomic settlement across them is rare. Sui's PTBs are the cleanest primitive shipped. EVM has no equivalent without burning gas on multi-tx orchestration.

**Where it shows up:**
- Sui Overflow: Programmable Payments + Spheres are made for this
- Mantle Agentic Wallets/Economy: multi-agent coordination implied
- Sonic (Encode): high-speed parallel agent execution

**The build:** A multi-agent workflow runner where N agents collaborate on a task, payments settle atomically (PTB on Sui, escrow contract on EVM), and the whole thing rolls back if any leg fails.

---

## Part 2 — Per-hackathon clean-sheet view

For each ecosystem: what's already built, what's missing, what wins.

### OKX X Cup (X Layer)

- **Maturity:** Low for agents. Most builders are DeFi/perps. Hackathon REQUIRES Uniswap V4 Hooks plus World Cup theme.
- **Missing in agentic:** No agent that exploits V4 Hooks for autonomous market-making in prediction markets.
- **Winning build:** "Agentic Market Maker on V4 Hooks" — agent autonomously rebalances a World Cup outcome AMM via custom Hook contract using real-time match data feeds.
- **Reality:** 1 day deadline. Skip unless you already have Hook code.

### Fhenix Buildathon

- **Maturity:** Fhenix already shipped "Fhenix402" (private x402). CoFHE SDK live on Eth/Arb/Base testnets.
- **Missing:** Sealed-bid agent procurement. Confidential agent reputation. Encrypted multi-party agent workflows.
- **Winning build:** "Sealed-Bid Agent Bazaar" — agents bid for paid tasks. All bids encrypted via CoFHE. Winning agent auctioned without revealing other bids. Pricing efficiency without strategy leak.
- **Why this wins:** Solves Gap D. Demo is visceral (encrypted bids vs public bids side-by-side).

### Morph Build In! Payments

- **Maturity:** Strong APAC/PH narrative. Five named tracks include x402 Agentic Payments.
- **Missing:** A real OFW remittance agent. Morph's blog talks about the problem but nobody's shipped the agent solution.
- **Winning build:** "OFW Remittance Agent" — Filipina worker in Riyadh sends 5,000 SAR. Agent splits across cheapest corridors, hedges FX, KYCs both ends, settles to GCash on the recipient side via Morph + USDC. Walrus stores audit trail.
- **Why this wins:** Solves Gap B with a real persona. Hits "Real-World Use Case 25%" weight directly.

### Tatum × Walrus

- **Maturity:** Walrus just shipped on Sui. Storage primitive in search of a use case.
- **Missing:** An agent that uses Walrus as canonical reasoning store. No "verifiable agent memory" product exists.
- **Winning build:** "Agent Memory on Walrus" — every agent decision (input, prompt, output, signature) stored as a Walrus blob. Cross-runtime portable: same memory works in Claude, OpenClaw, custom Eliza framework. MCP server for one-line install.
- **Why this wins:** Solves Gap A + Gap E.

### Encode Agentathon (likely Sonic chain)

- **Maturity:** Sonic = rebranded Fantom, 10K+ TPS, sub-second finality. Few agent products ship there.
- **Missing:** A high-frequency agent that needs Sonic's speed. Most agents are designed for slow chains.
- **Winning build:** "Real-Time MEV Defender" — agent watches mempool in sub-second windows, auto-routes user transactions through Sonic to escape sandwich attacks.
- **Why this wins:** Builds for Sonic's actual differentiator. Most submissions will be generic; this is "agent that NEEDS Sonic."

### SoSoValue Buildathon

- **Maturity:** SoSoValue has Terminal (data), SSI (index), SoDEX (execution), ValueChain (L1).
- **Missing:** A signal-to-trade agent that fully closes the loop. Most builders will ship dashboards.
- **Winning build:** "Auto-Trader Agent" — uses SoSoValue Terminal API for signals, places trades via SoDEX, hedges via SSI, all autonomously. Adds verifiable decision logging via Walrus or on-chain hash.
- **Why this wins:** Direct fit. Verifiability differentiates from generic dashboard submissions.

### Arbitrum Open House Buildathon

- **Maturity:** Highest-maturity ecosystem on the list. NYC iteration: 177 projects across payment rails, agentic commerce, prediction markets.
- **Missing:** Most Agentic-AI track entries will be "AI does DeFi." The category that's underserved: agent commerce primitives that real services would adopt.
- **Winning build:** "Agentic Vault" — autonomous DeFi vault where the agent's policy is on-chain (AP2 mandates), every rebalance decision is signed and logged, depositors can replay reasoning. Spending limits, blocklists, audit trail. Institutional-grade.
- **Why this wins:** Solves Gap A in a way DeFi judges immediately understand.

### Mantle Turing Test Hackathon

- **Maturity:** Phase 2 explicitly demands "agent decisions recorded on-chain." Backed by Tencent Cloud, Bybit. RWA-focused.
- **Missing:** A clean primitive for the on-chain decision logger. Mantle's framing tells you exactly what they want; nobody has built it as a reusable library.
- **Winning build:** "Mantle Agent Audit SDK" — drop-in library that records every agent decision on Mantle (input hash, output hash, model fingerprint, timestamp), with a Mantle-native viewer that lets anyone replay an agent's history. Bonus: Karma/reputation tier based on audit history.
- **Why this wins:** Hits the AI DevTools track AND Agentic Wallets/Economy track simultaneously. Solves Gap A directly.

### Celo Onchain Agents

- **Maturity:** $6.2B/mo stablecoin volume + explicit "agent" thesis. ERC-8004 deployed.
- **Missing:** No consumer-facing agent driving ordinary Kenyans/Filipinas to use cKES/cUSD. The 8004scan rank track signals they want REAL volume.
- **Winning build:** "Telegram Mini-App Payment Agent on Celo" — Kenyan user opens Telegram, types "send 500 KES to mom in Mombasa." Agent handles cKES routing, M-Pesa off-ramp, KYC. Each interaction increments ERC-8004 reputation. Ships hundreds of real tx.
- **Why this wins:** All three tracks (Best Agent, Most On-chain Tx, 8004scan Rank) hit by one product.

### Sui Overflow

- **Maturity:** Highest prize ($500K+). Just shipped gasless stablecoin transfers (May 20). Walrus + Spheres + PTBs are all native primitives.
- **Missing:** A multi-agent workflow primitive that uses PTBs for atomicity. Quikt did multi-source payment; nobody has shipped multi-agent collaboration yet.
- **Winning build:** "Atomic Multi-Agent Workflow Runner" — N agents collaborate (research → analyze → trade → report). Each agent paid only if all complete. PTB-atomic settlement. Walrus stores intermediate outputs. Sui Spheres optional for permissioned variants.
- **Why this wins:** Solves Gap E in the way Sui's primitives uniquely enable. "We could not have built this on EVM" is the differentiator.

### Stellar APAC

- **Maturity:** Established remittance chain with Soroban + Trustless Work escrow + RLUSD-equivalent rails.
- **Missing:** No remittance agent that uses Trustless Work for milestone-based payments. Cross-border SME use case underserved.
- **Winning build:** "APAC SME Treasury Agent" — small business in Vietnam pays a Filipino freelancer $500 in milestones. Agent escrows via Trustless Work, releases on milestone signal (e.g., GitHub PR merged), handles compliance, settles to PHP via off-ramp.
- **Why this wins:** Stellar Foundation cares about regional B2B payments. Trustless Work + agent automation is a primitive nobody has shipped well.

---

## Part 3 — The 5 winning build archetypes

| # | Archetype | Hackathons it wins | Total prize ceiling |
|---|---|---|---|
| 1 | **Verifiable Agent (decision logger + audit SDK)** | Mantle, Sui Trusted AI, Tatum-Walrus, Arbitrum Agentic AI, Fhenix (encrypted variant) | ~$700K |
| 2 | **Real-World Stablecoin Agent (remittance/payroll/B2B)** | Celo, Morph, Stellar APAC, Arbitrum payment rails, Sui Programmable Payments | ~$650K |
| 3 | **Sealed-Bid Agent Bazaar (FHE)** | Fhenix Wave 1, Mantle AI x RWA partial | ~$70K |
| 4 | **Atomic Multi-Agent Workflow** | Sui Overflow, Mantle Agentic Wallets partial | ~$520K |
| 5 | **Cross-Chain Agent Identity (ERC-8004 aggregator)** | Celo 8004scan, Mantle, Arbitrum partial | ~$240K |

The biggest single archetype is #1 (Verifiable Agent). The most fundable real-world archetype is #2. Combined, #1 and #2 cover **9 of the 11 hackathons** with overlapping infrastructure.

---

## Part 4 — TrustPay: the recommended meta-build

Combine archetype #1 and #2. One product. Two layers.

### Layer 1 — Real-world flow (the demo surface)

A purpose-built remittance/B2B/payroll agent. Filipina OFW sends money home. Vietnamese SME pays a freelancer. Kenyan small business takes cUSD payments.

**Pick ONE primary persona.** Recommended: **OFW remittance** because Morph and Stellar APAC explicitly mention SEA workers, and Celo's KES corridor extends the same pattern.

### Layer 2 — Verifiable substrate (the moat)

Every agent decision (route choice, FX timing, recipient KYC pass) gets:

1. **Input hash + output hash + model fingerprint signed by agent**
2. **Hash anchored on-chain** (Mantle for Mantle submission, Celo for Celo, Sui for Sui, etc.)
3. **Full reasoning blob stored on Walrus**
4. **ERC-8004 identity** (or chain-equivalent) accumulating reputation
5. **Optional Fhenix variant** for sensitive flows (KYC, amounts)

The trick: Layer 2 is chain-agnostic. The same decision-logger SDK works on Mantle, Celo, Arbitrum, Sui (with adapter), Stellar (with adapter). Layer 1 uses chain-native stablecoins (cKES, USDC, RLUSD) and chain-native payment rails.

### What you actually build

| Component | Effort | Reuse |
|---|---|---|
| Core agent (LangGraph or similar) with policy engine | 3 days | All hackathons |
| Decision logger SDK (signs, hashes, posts) | 2 days | Mantle, Sui, Arbitrum, Tatum-Walrus |
| Walrus storage adapter for reasoning blobs | 1 day | Tatum-Walrus, Sui Overflow |
| ERC-8004 identity registration helper | 1 day | Celo, Mantle, Arbitrum |
| Fhenix CoFHE encrypted-amount variant | 2 days | Fhenix Wave 1 |
| Stablecoin payment router (chain-aware) | 2 days | Celo, Morph, Stellar APAC |
| Telegram Mini-App UI (consumer surface) | 2 days | Celo, Morph |
| Trustless Work escrow integration | 1 day | Stellar APAC |
| Sui PTB atomic multi-agent variant | 3 days | Sui Overflow |
| 90-second canonical demo video | 4 hours | All |

**Total core build: ~17 days of focused work.** With Claude Code parallelism + gstack methodology, plausibly 10-12 calendar days.

### Why this beats a generic agent

Most submissions will be: "agent that does crypto X." Yours is: "agent that does a real-world thing AND proves it did it correctly." Two narrative layers compound.

Judges across 6+ ecosystems are converging on the same question: **can we trust this thing?** TrustPay's answer: every decision is signed, every reasoning blob is auditable, identity follows the agent across chains. That's the answer those hackathons are designed to reward.

---

## Part 5 — Hackathon mapping for TrustPay

| Hackathon | Demo angle | Track targeted | Re-skin effort |
|---|---|---|---|
| Fhenix Wave 1 (June 1) | Encrypted-KYC variant: amounts and recipient encrypted via CoFHE | Private payments | 2 days FHE work |
| Morph (June 1) | OFW remittance flow, audit trail visible | x402 Agentic Payments + Cross-Border Remittance | 1 day Morph polish |
| Tatum × Walrus (June 6) | Walrus-stored reasoning blobs, Tatum Sui RPC | Best Walrus + Best Tatum bonuses | 1.5 days Sui+Walrus |
| Encode Agentathon (June 8) | High-frequency variant on Sonic if relevant | TBD | 1 day chain config |
| Arbitrum (June 14) | "Agentic Vault" framing with verifiable policy | Agentic AI | 1 day Arbitrum mainnet |
| Mantle (June 15) | "Mantle Agent Audit SDK" framing — same logger as a DevTool | AI DevTools + Agentic Wallets | 2 days Mantle native |
| Celo (June 15) | Telegram Mini-App + cKES routing + ERC-8004 climbing 8004scan | All 3 Celo tracks | 2 days Celo + Telegram |
| Sui Overflow (June 20) | Multi-agent atomic variant via PTB | Programmable Payments + Trusted AI | 3 days Sui PTB work |
| Stellar APAC (July 15) | SME milestone payments + Trustless Work | Soroban payments | 2 days Stellar polish |

**Realistic capture: 4-6 hackathons fully won, 2-3 placing in top 5.**

Skip OKX (V4 Hooks + World Cup is wrong vertical). SoSoValue is partial fit only; do it if time allows.

---

## Part 6 — 7-week sprint plan (TrustPay-centric)

Today is May 27. Plan ends July 15.

### Week 0 (today, May 27)

Lock the persona. Pick OFW remittance OR SME B2B OR Telegram consumer agent. Do not pick all three.

### Week 1 (May 28 – June 3): Core agent + decision logger

Build the agent skeleton. Build the decision logger SDK. Get one end-to-end flow working on Arbitrum-Sepolia. Add Fhenix CoFHE encrypted variant in parallel.

**Submit:** Fhenix Wave 1 (June 1), Morph (June 1).

### Week 2 (June 4 – June 10): Walrus + Sui adapter + Encode

Add Walrus storage. Build Sui adapter (Move + PTB). Investigate Encode agentathon, submit if fits.

**Submit:** Tatum × Walrus (June 6), Encode (June 8 if applicable).

### Week 3 (June 11 – June 17): Triple-submission week

Polish for Arbitrum (Agentic Vault framing), Mantle (Audit SDK framing), Celo (Telegram Mini-App + 8004scan grinding).

**Submit:** Arbitrum (June 14), Mantle (June 15), Celo (June 15).

### Week 4 (June 18 – June 24): Sui Overflow

Build multi-agent atomic variant. PTB-based settlement. Walrus reasoning. Demo two agents collaborating.

**Submit:** Sui Overflow (June 20).

### Weeks 5-7 (June 25 – July 15): Stellar APAC + recovery

Trustless Work escrow integration. SME milestone payment demo. Polish video.

**Submit:** Stellar APAC (July 15).

---

## What to do this afternoon

Three concrete moves, in order:

1. **Pick the persona.** OFW remittance, SME B2B, or Telegram consumer. One sentence. Lock it. Without this, every demo will be generic and judges will yawn.
2. **Sketch the decision logger interface in 30 minutes.** What fields get signed? What gets hashed on-chain vs stored on Walrus? This SDK is the moat across 6 hackathons.
3. **Send the Morph build-in-public post #1.** "Day 1: building a verifiable OFW remittance agent for Build In! Payments. Every decision signed and audit-trailed. #MorphBuildSprint #MorphBuildPH."

---

## How this compares to the n-payment-centric plan

|  | n-payment-centric (file 02) | TrustPay clean-sheet (this file) |
|---|---|---|
| Starting point | Existing SDK (10 protocols, 17 chains) | Greenfield agent product |
| Core narrative | "Multi-protocol payment SDK" | "Verifiable real-world stablecoin agent" |
| Strategic positioning | Infrastructure layer for builders | Consumer/SME product with infra moat |
| Hackathons covered | 7 win-targets, 2 token-effort | 9 covered, 4-6 realistic wins |
| Required build effort | Mostly polish + chain config additions | ~17 days new core build |
| Strategic risk if you lose | None — n-payment matures regardless | Wasted weeks if persona is wrong |
| Strategic upside if you win | n-payment becomes hackathon-validated | A new product with foundation grants on top |

**The choice is real.** n-payment-centric is lower-risk (use what you have) but harder to differentiate at agentic-dev hackathons. TrustPay-centric is higher-upside but requires committing to a new persona and 2-3 weeks of greenfield build.

A possible third path: **TrustPay built on top of n-payment.** The decision logger and ERC-8004 helpers are new. Everything underneath (multi-protocol payment, multi-chain settlement) reuses n-payment. Best of both worlds, slightly more dependencies.

---

## Cross-references

- n-payment SDK deep dive + outreach: [`01-n-payment-sdk-analysis.md`](./01-n-payment-sdk-analysis.md)
- n-payment-centric hackathon plan: [`02-hackathon-strategy-n-payment.md`](./02-hackathon-strategy-n-payment.md)
- Tactical action checklist: [`04-action-checklist.md`](./04-action-checklist.md)
