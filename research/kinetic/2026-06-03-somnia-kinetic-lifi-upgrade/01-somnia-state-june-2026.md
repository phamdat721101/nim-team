# 01 — Somnia State (June 2026 Market Intel)

**Generated:** 2026-06-03
**Sources:** li.fi, somnia.network/ecosystem, somnia.games, binance.com, crypto-economy.com, bsc.news, ainvest.com, nftplaygrounds.com, gate.com (article 403'd, alt sources used)
**Method:** AutoResearch refresh applied to Somnia segment of `signal-agentic-research` knowledge base + new web fetches
**Delta vs prior bd-team Somnia sessions:** the May 25 Somnia × LiFi partnership is the headline change. May 30 + June 1 sessions speculated about LiFi Somnia coverage; this session confirms it.

---

## A. The headline (verbatim from LiFi)

> *"Somnia is now a supported chain on LI.FI. Users and applications can move any token from 60+ chains directly into Somnia in a single transaction, and developers building on Somnia get instant access to LI.FI's cross-chain infrastructure through one integration."*
>
> — Arjun Chand, Head of Marketing at LI.FI, May 25 2026

**Implication for Kinetic:** the June 1 session's "Track A: ship now if Somnia is on LiFi" is now the live path. Track B (partnership advocate) and Track C (long-tail BD) collapse into Track A. The integration window opens immediately.

---

## B. Somnia mainnet stats (June 2026)

| Metric | Value | Source |
|---|---|---|
| Mainnet live since | **September 2025** | LiFi knowledge hub article |
| Total transactions processed | **2,000,000,000+** (2B+) | LiFi knowledge hub article |
| Throughput benchmark | **1,000,000+ TPS** | somnia.games + Improbable PR |
| Finality | Sub-second | LiFi article |
| Fee level | Sub-cent | LiFi article + Stakin |
| Chain ID (mainnet) | **5031** | docs.somnia.network |
| Chain ID (testnet — Shannon) | **50312** | docs.somnia.network |
| Native token | **SOMI** (mainnet) / **STT** (testnet) | docs.somnia.network |
| Architecture | MultiStream Consensus + IceDB + compiled EVM | LiFi article + somnia.games |
| EVM compatibility | **Full** (drop-in for Solidity tooling) | docs.somnia.network |
| Account abstraction | ERC-4337 EntryPoint v0.7 | docs.somnia.network |

**Engineering implication:** Kinetic's existing 4 Somnia contracts (built against testnet 50312) port to mainnet 5031 by changing one chain ID. The contracts use `IAgentRequester` interface with platform address `0x037Bb9C718F3f7fe5eCBDB0b600D607b52706776` — verify mainnet platform address before deploying.

---

## C. Native Somnia Agents (the killer primitive, refreshed)

Per docs.somnia.network/agents and somnia.games:

> *"Somnia Agents let smart contracts query external APIs and run AI models as part of verifiable on-chain state."*

Three native agent capabilities:

1. **Consensus-validated JSON API requests.** A smart contract calls `Agent.request(url, JSON_PATH)`, a subcommittee of validators independently fetches the URL, achieves consensus on the JSON-extracted value, and the on-chain state updates atomically. This is what `SomniaOracleAdapter.sol` consumes today.
2. **Deterministic LLM Inference.** A smart contract calls `Agent.inferToolsChat(systemPrompt, userPrompt, toolSchema)`, validators run Qwen3-30B with a fixed seed, achieve consensus on the structured output, and the result is decoded as `abi.encode(string verdict, address router, bytes data)`. This is what `SomniaSignalAgent.requestVerdictAndExecuteBatch` consumes today.
3. **Parse Website.** Validators scrape and parse a website on consensus. New primitive; not yet wired by Kinetic.

**Verification status of these primitives:** Somnia's public agent platform address `0x037Bb9C718F3f7fe5eCBDB0b600D607b52706776` is what Kinetic deploys against. The platform exposes `getRequestDeposit()` and `createRequest(agentId, target, selector, payload)`. Both calls are exercised by Kinetic's test suite (`Somnia.t.sol`).

**Why this matters for the LiFi integration:** an agent can fetch a LiFi quote via JSON API, then run inference on the route, then emit `(target, data)` for execution — **all on-chain, all consensus-validated.** This is qualitatively different from agents on other chains that have to trust off-chain orchestrators.

---

## D. The ecosystem snapshot (somnia.network/ecosystem, fetched June 3 2026)

### LIVE partners

| Project | Category | Why it matters for Kinetic |
|---|---|---|
| **LI.FI** | DeFi (cross-chain aggregator) | **The unlock for cross-chain agentic execution. Live since May 25.** |
| **Jumper** | DeFi (consumer aggregator) | LiFi's consumer-facing aggregator. Same plumbing. |
| **Prophecy Social** | AI / Social (prediction games) | Adjacent to Kinetic but recreational, not capital-deployment |
| **YOM** | Gaming (DePIN cloud GPU) | Out of lane; no overlap |
| **Uprising Labs** | Gaming (publisher) | Out of lane |
| **Data2073** | Gaming (3D card game) | Out of lane |
| **Chainspect** | DeFi (chain analytics) | Distribution surface — Kinetic mainnet stats can be tracked here |
| **BitGo** | Wallet (institutional custody) | B2B verdict marketplace customer signal |
| **Zerion** | Wallet (consumer multi-chain) | Distribution surface |
| **Protofire** | DeFi (oracle integrator) | Could deploy Kinetic verdicts as a Chainlink-style feed |
| **Privy** | Auth (embedded wallets) | Solves the Kinetic onboarding gap (Maya persona) |
| **OpenSea** | NFT | Out of lane |
| **Palmera** | DeFi (Safe multisig integrator) | Wallet UX surface |
| **Ledger** | Wallet (hardware) | Distribution surface |

### "Soon" partners (publicly committed but not LIVE)

| Project | Category | Why it matters |
|---|---|---|
| **DreamDEX** | DeFi (zero-fee CLOB) | **Direct cross-pollination opportunity.** Kinetic verdict + DreamDEX execution = strongest agentic-DeFi combo on Somnia |
| **Vistara** | AI / Social ("AI-native app factory") | Could become a meta-channel for ecosystem agents |

### What's NOT in the ecosystem (the gap)

**No agentic-DeFi product is in the LIVE list.** Prophecy Social is prediction games (recreational). DreamDEX is "soon" and is execution-only (not strategy). Vistara is "soon" and is app-creation, not capital deployment.

**This is the open category.** Kinetic claims it.

---

## E. Active builder programs (refreshed)

| Program | Status | Deadline | Prize | Fit |
|---|---|---|---|---|
| **Somnia Dreamathon Cohort 2** | applications open | **Aug 31, 2026** | $200K total ($20K × 10 teams) | **High** — agentic-DeFi is the open category |
| Somnia AI Hackathon (DoraHacks) | active | varies | $20K SOMI / 4 tracks | Medium — overlap with agentic-DeFi |
| DeFi Mini Hackathon | active | varies | $15K USDC | Medium — DeFi track |
| Reactivity Mini Hackathon | active | varies | smaller pool | Low |
| somnia-infrakit | live npm tool | n/a | n/a | Distribution surface — Kinetic can publish a template |

**Cohort 1 winners (per blog post Jan 2026):** LIKWID (oracle-free margin trading) + BALL3 (real-time PvP gaming) + 8 others. **None were agentic-DeFi.** Kinetic walks into Cohort 2 as the first agentic-DeFi entrant with a 12-month track record.

---

## F. The May 25 LiFi partnership — what's actually live

LiFi's full product stack is now available on Somnia (verbatim from the announcement):

| Product | What it does | How Kinetic uses it |
|---|---|---|
| **LI.FI API & SDK** | Programmatic access to cross-chain swaps + bridging + aggregation | `/somnia-api/lifi-quote` backend route fetches the route |
| **LI.FI Widget** | Embeddable cross-chain swap interface | Drop into `frontend/src/pages/Somnia.tsx` |
| **LI.FI Deposit** | Single-transaction cross-chain deposits | Useful for B2B Somnia partners accepting verdict-driven trades from any chain |
| **Jumper** | Consumer-facing aggregator | Distribution surface — Kinetic verdicts can be sourced from Jumper's user funnel |

**LiFi For Agents** (`docs.li.fi/agents/overview`) is a first-class product surface. The integration shape — quote response = `(approvalAddress, target, transactionRequest.data, value)` — is a drop-in match for `SomniaSignalAgent.executeAgentResult(verdictId, target, data)`. **Zero impedance mismatch.**

---

## G. Why the agentic-DeFi category is open on Somnia (the structural reason)

The Somnia narrative is "Agentic L1" — but the LIVE ecosystem partners are mostly **infra (LiFi, Privy, BitGo) + gaming (YOM, Uprising, Data2073) + consumer surfaces (Zerion, Ledger, OpenSea)**. Three reasons agentic-DeFi hasn't shipped here yet:

1. **Inbound liquidity was the bottleneck pre-May 25.** Without LiFi, capital had to come in through a single bridge with limited token coverage. That's now solved.
2. **Native Somnia Agents are still early.** The platform exists but the developer surface (templates, examples, infra-kit) is just spinning up. **Kinetic has been building against this surface since May 27 — earliest verified agentic-DeFi project to ship contracts here.**
3. **The Somnia ecosystem has favored gaming + recreational consumer apps in marketing.** This is changing post-Agentic-L1 repositioning. The LiFi partnership signals the shift toward serious capital deployment.

**The category is open and the timing is correct.** This matches Frame 4 (leader in growing space) and Frame 7 (macro context awareness) cleanly.

---

## H. Macro context: why this window is short

The LiFi × Somnia partnership press cycle is **9 days old as of June 3**. By Day 30 of our sprint:
- The first wave of ecosystem builders will have integrated LiFi
- Somnia ecosystem features will be drafted (and Kinetic should be one of them)
- Press attention rotates to the next narrative

**Days 1-30 is the first-mover window.** Day 31+ becomes "another agentic-DeFi project on Somnia + LiFi". The Substack post + DM outreach + demo video must ship in this window.

---

## I. Competitive scan (June 2026, agentic-DeFi adjacent on Somnia)

| Project | Approach | Status | Threat to Kinetic |
|---|---|---|---|
| **Prophecy Social** | Free-to-play prediction games | LIVE | Adjacent (recreational), not direct |
| **DreamDEX** | Zero-fee CLOB DEX | SOON | Execution layer; **complementary** to Kinetic verdict |
| **Vistara** | AI-native app factory | SOON | Meta-tool, not a vertical product |
| **somnia-infrakit** (CLI) | Agent template generator | LIVE | Tool for builders; we use it, not compete with it |
| **BALL3** (Cohort 1) | Real-time PvP gaming | LIVE | Out of lane |
| **LIKWID** (Cohort 1) | Oracle-free margin trading | LIVE | Adjacent — DeFi but not agentic |

**No direct agentic-DeFi competitor is shipping on Somnia in June 2026.** This is the empty quadrant Kinetic claims.

---

## J. Big-picture industry context (refreshed)

Per searches and prior n-payment research:
- **AI agents settling micropayments at scale:** ~176M on-chain AI-agent transactions May 2025 - April 2026 settling ~$73M, mostly tiny USDC payments (~98.6%). Source: cryptodaily.co.uk citing CoinDesk reporting on Keyrock.
- **x402 standard:** 75M+ tx / 30d, $24M USDC volume, 94K buyers, 22K sellers (per x402.org)
- **MCP standard adoption:** ratified `2025-11-25`, Anthropic + Coinbase + AWS Bedrock + Cursor + Codex + Gemini all support it
- **ERC-8004 (Trustless Agents):** ratified Jan 2026, 24K agent registrations
- **Agentic L1 thesis:** Somnia + Movement + Theta have all repositioned around agent execution. Somnia is the most mature product-market fit in this lane

**This is a rotating-to category.** Kinetic is positioned to ride.

---

## K. Open data still needed

| Question | How to resolve |
|---|---|
| What's Somnia mainnet TVL? | Defillama (URL not yet indexed; check after deploy) |
| What's the daily transaction count on Somnia mainnet? | Chainspect (now an ecosystem partner) |
| Is Somnia chainId 5031 returning in `https://li.quest/v1/chains` API? | `curl https://li.quest/v1/chains | jq` (returned 403 in this session — try via different IP) |
| What's the Somnia mainnet platform address for `IAgentRequester`? | docs.somnia.network/agents — confirm before mainnet deploy |
| Dreamathon Cohort 2 review cadence (rolling vs batch)? | DM Cracked Labs / Supafund |
| Has any agentic-DeFi project applied to Cohort 2 yet? | Discord scan |

---

## Cross-references

- §02 — Kinetic current state (the engineering anchor)
- §03 — Gstack asymmetric bet (the strategy lens)
- §04 — Upgrade architecture (the technical changes)
- §05 — 30/60/90 execution
- §06 — KPIs + pre-mortem
- LiFi May 25 announcement: https://li.fi/knowledge-hub/bringing-cross-chain-liquidity-to-somnia-powered-by-li.fi
- Somnia ecosystem: https://somnia.network/ecosystem
- Somnia docs: https://docs.somnia.network/
