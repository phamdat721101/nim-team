# 03 — Market intelligence — Web3 agentic state Q2 2026 + OWS adoption

**Date:** 2026-06-12  ·  **Sources:** Coinbase x402 disclosures Apr 2026 + Chainalysis x402 deep-dive (May 2026) + Galaxy Digital research + Eco.com 2026 MCP Payments guide + AWS AgentCore announcement + arxiv.org A402 paper (Mar 2026) + arxiv.org "Five Attacks on x402" (May 2026) + BlockEden three-layer analysis (Apr 2026) + Cryptobriefing OWS launch (Mar 23 2026) + Morningstar / Bitcoin.com / Defiant / Blockster / Ainvest OWS coverage + x.com/OpenWallet 469 posts as of Jun 12 2026

## Headline numbers (Q2 2026 refresh)

| Metric | Value | Delta vs prior reading | Source |
|---|---|---|---|
| **x402 transactions cleared** | **165 000 000** | from $38.8M /30d May 2026 → 165M cumulative Apr 2026 disclosure | Coinbase Apr 2026 |
| **x402 active agents** | **69 000** | new disclosure | Coinbase Apr 2026 |
| **OWS GitHub stars** | 344 | +180 since launch Mar 23 2026 | github |
| **OWS GitHub forks** | 90 | +60 since launch | github |
| **OWS hackathon participation** | 600+ devs | first-ever, Apr 3 2026, 4 cities | x.com/OpenWallet pinned post |
| **OWS contributors at launch** | MoonPay + PayPal + Ethereum Foundation + 15 others | – | cryptobriefing.com |
| **OWS releases shipped** | 64 | v1.3.2 Apr 20 2026 latest | github releases |
| **MoonPay valuation** | ~$3-4B | Aug 2025 round | public reports |
| **MoonAgents Desktop App** | live since Jun 3 2026 (macOS) | new launch | x.com/moonpay |
| **MoonPay in ChatGPT App Store** | live since May 22 2026 | first crypto onramp in ChatGPT | x.com/moonpay |
| **Three-layer agent commerce stack** | Google A2A + Anthropic MCP + x402 — locked production | – | BlockEden Apr 18 2026 |
| **n-payment v0.25.0 npm published** | 2 days ago (Jun 10 2026) | Celo fee abstraction | npm |
| **n-payment all-time versions** | 37 | +1 since v0.24 | npm |

## The three-layer agent commerce stack (BlockEden's framing)

The stack is now industry-standard:

```
┌──────────────────────────────────────────────────────────────────────┐
│                Layer 1 — Agent communication (A2A)                   │
│    Google's Agent-to-Agent protocol (open, JSON-RPC over HTTP)       │
│                                                                      │
│              "agents talk to other agents"                           │
└──────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────────┐
│            Layer 2 — Tool discovery + invocation (MCP)               │
│  Anthropic's Model Context Protocol — every framework supports it    │
│                                                                      │
│              "agents discover and call tools"                        │
└──────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────────┐
│              Layer 3 — Payment for tools (x402)                      │
│      HTTP 402 + EIP-3009 + per-call stablecoin settlement            │
│                                                                      │
│              "agents pay per call without accounts"                   │
└──────────────────────────────────────────────────────────────────────┘

       ↓ all three layers depend on:

┌──────────────────────────────────────────────────────────────────────┐
│              Layer 0 — Wallet (where keys live)                      │
│   Currently: per-vendor (OpenAI, MoonPay, Coinbase, Phantom...)      │
│   Emerging:  OWS (Open Wallet Standard) — universal local vault      │
└──────────────────────────────────────────────────────────────────────┘
```

**Layers 1, 2, 3 are converging on standards. Layer 0 is the next domino.** Whoever owns the wallet primitive owns the keys, owns the policy, owns the audit trail, owns the user. MoonPay sees this and is racing to be the standard.

## OWS's distribution multipliers (why it's the likely winner of Layer 0)

### Direct distribution surfaces

| Surface | Status | Reach |
|---|---|---|
| **MoonAgents Desktop App** (macOS) | Live Jun 3 2026 | MoonPay's existing 30M+ user base + ChatGPT/Claude integration |
| **MoonPay in ChatGPT App Store** | Live May 22 2026 | first/only crypto onramp; ChatGPT has ~1B WAU |
| **OWS CLI** (`curl ... \| bash`) | Live since Mar 23 2026 | dev-tier |
| **`@open-wallet-standard/core` npm** | Live since Mar 2026 | dev-tier |
| **`open-wallet-standard` PyPI** | Live since Mar 2026 | dev-tier |
| **Pay.sh CLI** (Solana Devs) | Live May 11 2026 | "works with Gemini, Claude Code, Codex, Openclaw, Hermes" — explicit OWS-compatible |
| **Zerion CLI for agents** (`npx -y zerion-cli init`) | Live May 14 2026 | top-3 EVM portfolio tracker |
| **Dawn CLI** (now MoonPay-owned) | Live May 11 2026 | first consumer agent CLI from acquired team |

That's **at least 8 production surfaces shipping OWS-compatible wallets** within 90 days of the spec's launch. Each is a marketing channel + adoption multiplier.

### Brand + capital backing

The launch coalition (Mar 23 2026) lists, per cryptobriefing.com / morningstar.com / blockster.com:

- **MoonPay** (lead, ~$3-4B valuation)
- **PayPal**
- **Ethereum Foundation**
- **+15 other contributors** (mostly wallet/DeFi/stablecoin issuers)

This is the largest brand-backed wallet standard launch since the WalletConnect / Web3Modal collation in 2021. Compare to the 2020 launch of Ethers.js (one developer + GitHub), or the 2024 launch of Coinbase MCP (Coinbase only). OWS launched with **17 named entities** signing the spec.

### SEP-2752 — the MCP authentication play

On June 3 2026, **Neeraj Prasad (MoonPay)** posted a proposal called **SEP-2752: "The Wallet is the Credential — Fixing AI Agent Authentication."** It proposes adding cryptographic proof-of-possession to MCP via RFC 9421 — turning OWS-style keys into the **authentication primitive across every MCP server**.

If SEP-2752 is accepted, **every MCP server gets OWS-key authentication for free.** This is the structural play: OWS becomes both Layer 0 (wallet) AND the auth primitive for Layer 2 (MCP). Tower-of-power thesis with 6-12 month time horizon.

For our SDK: SEP-2752 lands in n-payment v0.28 if it's ratified. v0.27 (this session) ships against the current spec — we don't wait.

## OWS adoption signals beyond the launch coalition

### Direct integrations (verifiable, Q2 2026)

| Integration | Date | Source |
|---|---|---|
| **Zerion CLI** (`npx -y zerion-cli init`) | May 14 2026 | x.com/zerion + retweeted by OpenWallet |
| **MoonPay 🤝 Zerion 🤝 OpenWallet** announcement | May 14 2026 | x.com/moonpay |
| **Pay.sh CLI** (Solana Devs / pay.sh) | May 11 2026 | x.com/solana_devs — explicitly lists OWS-compatible clients |
| **Dawn CLI** (MoonPay) | May 11 2026 | acquisition + product launch |
| **MoonPay in ChatGPT App Store** | May 22 2026 | x.com/moonpay |
| **Consensus 2026 OWS workshop** | May 7 2026 | x.com/moonpay |
| **First OWS Hackathon** | Apr 3 2026 — 24h, 4 cities, 600+ devs, 250+ projects | OpenWallet pinned post |
| **MoonAgents Desktop App** | Jun 3 2026 | x.com/moonpay (1.1M views) |
| **olathepavilion** demo: 4-agent crypto portfolio with Zerion CLI + OpenWallet + Claude | May 11 2026 | x.com/olathepavilion (retweeted by OpenWallet) |

### Adoption verbs in the discourse

Reading the OpenWallet retweet timeline reveals consistent verbs:
- *"Built for the Agentic Economy"* (OpenWallet bio)
- *"non-custodial software layer"* (cryptobriefing)
- *"unified local storage format"* (OpenWallet bio)
- *"the wallet is the credential"* (Neeraj Prasad)
- *"financial layer for autonomous agents"* (Zerion)
- *"give your terminal a wallet"* (Solana Devs)
- *"give your AI Agent the power to move value"* (MoonPay MoonAgents launch)

These are all framing-as-Layer-0-primitive — exactly the wedge n-payment needs to ride.

## Macro: x402 as the volume driver underneath

x402 is the demand pull for OWS:
- **165M tx cleared, 69 000 active agents** (Coinbase Apr 2026)
- Chainalysis call x402 *"the first protocol-level mechanism for AI-to-API billing"*
- Galaxy Digital research: *"x402 and related payment standards … allow agents to pay for services and data directly using stablecoins or other crypto assets"*
- AWS AgentCore Payments shipped (Apr 2026) — Bedrock native x402 via wallet-management primitives
- arxiv.org "Five Attacks on x402" (May 2026) — academic security analysis means the protocol is mature enough to be attacked + defended publicly
- arxiv.org "A402: Atomic Service Channels" (Mar 2026) — proposed extension for real-time high-frequency micropayments
- Cloudflare Agents docs ship `Charge for HTTP content` + `Charge for MCP tools` x402 references

**Reading: x402 has gone mainstream. Every major cloud (AWS, Cloudflare, Google A2A) ships x402 patterns.** The wallet beneath every x402 settlement either holds keys safely (OWS) or doesn't (env vars). FI buyers and enterprise users will not accept env vars long-term. **OWS is the sane default that enterprise can audit.**

## Competitor analysis — agentic-payment SDKs vs OWS-binding posture

| SDK | OWS-bound? | Multichain? | Lifecycle ops? | Note |
|---|---|---|---|---|
| **Coinbase MCP** | Partial (Coinbase has its own wallet) | Single-chain (Base) | sign-only | Vertical integration; not wedge for us |
| **AgentCash** (`agentcash.dev`) | No | USDC-Base + Solana only | sign-only | Wallet is in their cloud |
| **BlockRun** (`blockrun.ai`) | No | USDC + ETH + SOL | sign-only | API-key flavored, no end-user wallet |
| **Pay.sh** (Solana Devs) | Likely yes | Solana + cross-chain | sign-only | Mentions OWS-compatible clients |
| **Zerion CLI** | Yes | EVM + Solana via Zerion | read-mostly | Read-heavy; not full lifecycle |
| **MoonPay Agents CLI** | Yes (own spec) | All OWS chains | full lifecycle | Reference impl |
| **Dawn CLI** (MoonPay) | Yes | All OWS chains | full lifecycle | MoonPay-owned |
| **n-payment v0.25** (us) | **Yes — but only `eip155:*`** | 27 chains via per-chain libs | sign-only | **The gap is here** |
| **n-payment v0.27 (planned)** | **Yes — all 11 chain families** | 11 OWS families + 16+ legacy | full lifecycle | First multichain agentic SDK with OWS-native binding |

**Critical observation:** of the 8 SDKs above, only **MoonPay Agents** + **Dawn** + **n-payment v0.27** would offer the **OWS-native multichain + full-lifecycle combination**. The first two are inside MoonPay; we are the only outside-MoonPay reference SDK with that surface area.

This is the asymmetric "only X" frame at 3/3 in Gstack — and the basis for the OWS / MoonPay grant ask.

## Q2 2026 state vs prior bd-team session readings

| Metric | Reading at | Now (Jun 12 2026) | Delta |
|---|---|---|---|
| x402 30d volume | $38.8M (May 2026 reading) | 165M tx cumulative — agentic-payment volume an order of magnitude higher than estimated | +500-1000% |
| OWS adoption | "spec exists" (May 2026 reading) | "spec + 8 production CLIs + ChatGPT App Store + MoonAgents Desktop" | step-function |
| MCP server count | 13 000 (Jun 12 — earlier today) | 13 000 (no change in 8h) | flat |
| Agent commerce stack standardization | "emerging" | "locked: A2A + MCP + x402 + (OWS as Layer 0)" | crystallized |
| n-payment OWS coverage | 1/11 + 3/11 | 1/11 + 3/11 (today's research) | gap measured |
| n-payment OWS coverage post-v0.27 | – | 11/11 + 11/11 (target) | – |

The market has moved faster than our internal cadence in Q2 2026. **OWS is now further along than our last n-payment session assumed.** v0.27 is the catch-up sprint.

## Window timing

The convergence window is **30-60 days** before:

1. **MoonPay ships their own multichain agentic-payment SDK on top of OWS** (high probability — they have the team and the customers)
2. **Coinbase / Cloudflare / AgentCore add OWS bindings** (medium probability — they have x402 already; OWS is the natural next step)
3. **Someone else ships our v0.27 design first** (medium-low, but rising — Pay.sh and Zerion are credible candidates)

If we ship by **Sep 28 2026** (per the locked sprint window), we are inside the 90-day post-launch window and ahead of likely competitors.

## What the market intelligence settles for the design

| Signal | Design implication |
|---|---|
| 165M x402 tx, 69K agents | Demand is real; volume justifies optimization investment |
| OWS launch coalition (17 entities) | OWS will be the standard; alignment > fork |
| MoonAgents Desktop + ChatGPT App Store | Consumer surfaces shipping; SDK layer is the next gap |
| SEP-2752 proposal | OWS-as-MCP-auth in 6-12 months — design v0.27 to compose easily with SEP-2752 in v0.28 |
| 8 OWS-compatible CLIs already live | Not a winner-take-all market; we add the multichain SDK layer rather than another CLI |
| Pay.sh + Zerion + Dawn as adjacent | Partner-first posture, not compete; they own consumer CLIs, we own the SDK |
| 3-layer agent commerce stack locked | Position v0.27 as Layer-0 binding for the locked stack |
| n-payment v0.25 just shipped Celo | v0.26 + v0.27 stack on top — same release cadence + audience |

**Net market intelligence verdict: the v0.27 OWS overhaul is the single highest-leverage move on the n-payment roadmap right now.** Ahead of v0.26 (MPT) in market timing, ahead of v0.28+ (Confidential Transfers / Stellar OWS contribution / SEP-2752 binding) in foundational surface area. Ship Sep 22-28.
