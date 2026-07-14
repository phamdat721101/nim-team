# Somnia — Deep Dive (the Agentic L1)

A focused chain analysis. Architecture, the Somnia Agents primitive (the unique-to-Somnia thing), the ecosystem map (live + soon partners), and every active builder program.

> Source: web_fetch on `somnia.network`, `docs.somnia.network`, `blog.somnia.network`; brain-skill ingest of `https://somnia.network/ecosystem`; DoraHacks pages; `dreamathon.xyz`; Improbable + Chainwire press releases; Messari project page; Binance Square coverage of ASE.
> Session: [`README.md`](./README.md)

## TL;DR

- Somnia is an EVM-compatible L1 (chain ID 5031 mainnet / 50312 testnet) explicitly positioned as **"the Agentic L1"** — not generic, not just fast.
- 1M+ TPS, sub-second finality, sub-cent gas, **MultiStream consensus**, IceDB, ASE (Accelerated Sequential Execution) layer, ERC-4337 EntryPoint v0.7 deployed.
- Backed by **$270M ecosystem fund** (Improbable + MSquared + a16z + SoftBank + Mirana + BitGo + Google Cloud + Fireblocks). SOMI listed on Binance/KuCoin/CoinEx since Sep 2025.
- The **Somnia Agents** primitive is unique: smart contracts can natively invoke decentralized, sandboxed compute jobs (JSON API queries, deterministic LLM inference, web scraping) with validator-subcommittee consensus on results. **Phase 1** is curated agents; **Phase 2** (2026) opens custom user-defined agents.
- Active builder programs as of May 30, 2026: **Somnia Dreamathon** (8 weeks, $200K, applications open until Aug 31), plus rolling DoraHacks mini-hackathons.
- Ecosystem visible: 21+ partners; agentic-flavored projects = Prophecy Social (live), Vistara (soon), Haifu (new niche), DreamDEX (soon), `somnia-infrakit` (open-source npm CLI). **No paid agent commerce, no B2B verdict marketplace, no consumer signal-app live today.**

## 1. Network architecture — what makes this an "Agentic L1"

### Headline claims (from `somnia.network` + `docs.somnia.network`)

| Claim | Evidence |
|---|---|
| 1M+ TPS | Somnia homepage; Messari project page; testnet did 26M+ daily transactions on 96M+ wallet addresses (PaNews coverage) |
| Sub-second finality | Network info docs |
| Sub-cent gas fees | Homepage; Dreamathon site repeats |
| MultiStream consensus | Each validator maintains its own data chain; a separate consensus chain periodically validates state across all validators (Messari) |
| IceDB | Custom database layer for predictable gas pricing |
| ASE execution layer | "ASE converts EVM instructions into native code, significantly improving execution speed" (Binance Square) |
| Reactivity | Solidity extensions to react to data changes and events entirely onchain (developer docs at `/developer/reactivity`) |
| Data Streams | Real-time data infrastructure, slated for early 2026 (CoinMarketCap roadmap coverage) |
| ERC-4337 EntryPoint v0.7 | Deployed at `0x0000000071727De22E5E9d8BAf0edAc6f37da032` (network info) |

### The architectural angle that matters for Kinetic

**MultiStream + deterministic LLM consensus = AI computation that returns the same result across all validators.** This is the technical backbone of Somnia Agents. Other L1s with EVM compatibility (Base, Arbitrum, Polygon) cannot run consensus-validated LLMs onchain because their consensus is single-stream and they don't include LLM nodes. Somnia includes LLMs **as part of the validator set**, runs them with fixed seed + temperature, and reaches consensus on the structured ABI-encoded output.

For Kinetic specifically, this means **the multi-agent debate (Technical + Sentiment + Fundamentals) that today runs in the Python backend can run inside `SomniaSignalAgent.sol` with cryptographic consensus on the verdict**. No other chain offers this primitive.

### Network identity

| Field | Mainnet | Testnet |
|---|---|---|
| Chain ID | 5031 | 50312 |
| Token | SOMI | STT |
| RPC | `https://api.infra.mainnet.somnia.network/` | `https://api.infra.testnet.somnia.network/` |
| Block explorer | `https://explorer.somnia.network` | `https://shannon-explorer.somnia.network/` |
| MultiCallV3 | `0x5e44F178E8cF9B2F5409B6f18ce936aB817C5a11` | `0x841b8199E6d3Db3C6f264f6C2bd8848b3cA64223` |
| EntryPoint v0.7 | `0x0000000071727De22E5E9d8BAf0edAc6f37da032` | same |
| Faucet | Stakely (mainnet); testnet faucet at `testnet.somnia.network`, Google Cloud Faucet, Stakely, Thirdweb |
| RPC providers | Ankr, Public Node, Stakely, Validation Cloud | same |

The Kinetic deploy script targets testnet 50312 today via:
```
SOMNIA_AGENTS_PLATFORM = 0x037Bb9C718F3f7fe5eCBDB0b600D607b52706776
```
This is the canonical Somnia Agents Platform address used in production and in the Somnia Agents docs quickstart. (Source: comment in `05_DeploySomnia.s.sol`; cross-verify with `docs.somnia.network/agents/invoking-agents/quickstart` at submit time.)

## 2. Somnia Agents — the killer primitive

### What they are (per `docs.somnia.network/agents`)

> *"Somnia Agents function as **decentralized, sandboxed compute containers**. This architecture makes them simple to develop, much like familiar serverless platforms such as AWS Lambda or Google Cloud Run, but with the advantages of blockchain auditability, reactivity, and security."*

Three base agents are live in **Phase 1** (curated set):

| Agent | What it does | Kinetic uses it as |
|---|---|---|
| **JSON API Request** | Query any HTTPS JSON API; ABI-decode the result; consensus on response | Price feed (`SomniaOracleAdapter`); could also pull DexScreener / SoSoValue / ETF flow data |
| **LLM Inference** | Run Qwen3-30B (or whatever the curated model is) with **fixed seed + temperature** so all validators converge on the same output. Supports `infer(prompt)` and `inferToolsChat(systemPrompt, userPrompt, toolSchema)` | The verdict engine (`SomniaSignalAgent.requestVerdictAndExecuteBatch`); tool-call schema constrains output to `(string verdict, address router, bytes data)` |
| **LLM Parse Website** | Scrape + structure-extract from any URL using AI | Not yet wired in Kinetic — *room to grow* (could replace the off-chain DexScreener scraping pipeline) |

**Phase 2 (2026)** opens custom user-defined agents. This is when the moat for Kinetic deepens: Pham can deploy a custom Kinetic agent (multi-agent debate framework) and any Somnia contract can pay to call it.

### The execution model

1. Smart contract calls `IAgentRequester.createRequest(agentId, callbackAddress, callbackSelector, payload)` and sends a deposit in SOMI/STT.
2. Somnia's network elects a **subcommittee** of validators to execute the agent.
3. The deposit splits into:
   - **Operations reserve** = `minPerAgentDeposit × subcommitteeSize` — covers runner gas refunds, callback gas, keeper payments
   - **Agent reward pot** = everything above the reserve — paid equally to elected subcommittee members at finalization
4. Each validator runs the LLM with the fixed seed and produces a result.
5. **Consensus is on the final ABI-encoded result**, not on intermediate steps. Receipts are signed manifests of intermediate computation, useful for auditability but not consensus.
6. The platform invokes the original contract's callback with `(requestId, responses[], status, request)` — your contract receives consensus output as bytes.
7. Whatever's left in the deposit is rebated to the requester.

### The schema design

- Agents are invoked via **HTTP POST** with **ABI-encoded** payload + result.
- `viem`, `ethers.js`, Solidity ABI encoders all work natively.
- Code reuse with existing smart contract tooling.
- No special agent SDK needed; a Solidity contract talks to an agent the same way it talks to any other contract.

### What this means for builders

- **Oracles** (price feeds, sports scores, weather, ETF flows) — JSON API agent
- **AI services** (text gen, content moderation, dynamic NFTs) — LLM Inference
- **Outbound communication** (webhooks, off-chain workflow triggers) — JSON API agent with POST
- **Web scraping with structure extraction** — LLM Parse Website
- **Composable agents** — chain agents together; the output of one feeds the input of the next

The pattern Kinetic ships is the deepest of these: **deterministic LLM with a tool-call schema, consensus on the structured tool call, atomic forward-to-consumer for execution**. Other Somnia projects use single-call patterns (Prophecy Social uses LLM Inference for resolution); none use the tool-call-with-execution pattern Kinetic ships.

## 3. Ecosystem map (visible May 30, 2026)

Captured from `https://somnia.network/ecosystem` (live brain-skill ingest, plus homepage strip carousel).

### Live (deployed and running)

| Project | Category | What it does | Agentic-finance overlap |
|---|---|---|---|
| LI.FI | DeFi | Cross-chain aggregation for 1000+ apps across 60+ chains | Integrated May 25, 2026 — Kinetic could whitelist the LI.FI Somnia router as an executor target |
| Jumper | DeFi | Smart-money cross-chain app (LI.FI front-end) | Same as above |
| Prophecy Social | AI / Social | Free-to-play prediction game with AI resolution on-chain | **Closest agentic-finance neighbor** — but free-to-play consumer, not B2B verdict marketplace |
| YOM | Gaming | DePIN cloud-gaming GPU mesh | Orthogonal |
| Uprising Labs | Gaming | Web3 game publisher | Orthogonal |
| Ledger | Wallet | Hardware wallet support | Useful for Kinetic users; not competitive |
| Data2073 | Gaming | 3D sci-fi card game | Orthogonal |
| Chainspect | DeFi | Blockchain fundamentals tracker | Useful as a price-feed source via JSON API agent |
| BitGo | Wallet | Digital asset custody | Backer-affiliated; useful for Kinetic treasury |
| Zerion | Wallet | Crypto wallet | Distribution surface for end users |
| Privy | DeFi | Auth / smart wallets / passkey | Already in Kinetic's `node_modules` — could ship |
| OpenSea | NFT | Marketplace | ProofOfAlpha tier NFTs could list here |
| Palmera | DeFi | Safe (multisig) on EVM chains | Kinetic could use a Safe for the AgentMarket treasury |
| Protofire | DeFi | Custom oracle deployment | Direct competitor to `SomniaOracleAdapter` framing — but they offer infra-as-a-service, not a productized agent |

### Soon (announced, not yet live)

| Project | Category | What it does | Agentic-finance overlap |
|---|---|---|---|
| **DreamDEX** | DeFi | Zero-fee CLOB DEX for serious capital, "purpose-built for the agentic era of finance" | **Closest DeFi competitor for agent-targeted DeFi**, but CLOB-style; Kinetic is signal/swipe-style — different layer |
| **Vistara** | AI / Social | "AI-native app factory and execution layer that turns ideas into live, revenue-ready applications in minutes" | Adjacent (devtools), not competitive |
| **Haifu** | AI / Social (new) | Niche AI/social product — domain `haifu.fun` returns 404 today; possibly re-branded | Unclear; mark as room-to-watch |
| Netherak Demons | Gaming | Demon-themed game | Orthogonal |
| Masks of the Void: Infinity | Gaming | Game | Orthogonal |
| HandsNFT | NFT | New NFT project | Orthogonal |

### Open-source primitives (community)

| Project | URL | What it is |
|---|---|---|
| `somnia-infrakit` | `https://somnia-infrakit.vercel.app/` + `npm install -g somnia-ai-agent-cli` | npm CLI for scaffolding 4 templates: Basic / DeFi / NFT / Yield agent. **It's a builder primitive (template repo), not a productized AI signal app or marketplace.** Live deployments shown for each template, all on testnet. **Not a Kinetic competitor — closer to a complement.** |

### Conclusion on the ecosystem

The Somnia ecosystem has solid coverage in **gaming**, **wallet/identity**, **DeFi infra (LI.FI/Jumper/Protofire)**, **and consumer prediction (Prophecy Social)** — but a clear hole in:

- Paid agent-to-agent commerce / x402 facilitator
- B2B verdict marketplace (contract-pays-contract)
- Verifiable on-chain prediction track-record primitive
- Multi-agent debate consensus pattern
- Consumer signal-app with paid agent revenue floor
- ERC-8004 identity registration on Somnia

Each of these is detailed in `04-gap-analysis.md`.

## 4. Builder programs (the GTM lanes)

### Active (apply now)

#### Somnia Dreamathon (Cohort 2)

| Field | Value |
|---|---|
| URL | https://www.dreamathon.xyz/ |
| Format | 8-week incubator |
| Total funding | $200K |
| Per team | Up to $20K |
| Teams | 20 accepted, 10 funded |
| Applications close | **Aug 31, 2026** (reviewed continuously) |
| Themes | InfoFi, DeFi, SocialFi, Prediction Markets, GameFi |
| Powered by | Cracked Labs + Supafund (AI-driven intake + milestone scoring) |
| Phase 1 (weeks 1–2) | Foundation & Strategy — technical bootcamp on Somnia's reactive primitives, MVP scoping, mentor matching |
| Phase 2 + 3 | (titles redacted on landing page) — likely build, demo day |
| Selection criteria | Technical excellence, clear use case, evidence of demand, execution power, long-term energy |
| Outcome | Mainnet deploy + Demo Day + ecosystem spotlight |

**This is the primary GTM lane for Kinetic.** Cohort 1 winners (per blog post `dreamathons-first-class-of-founders`):

| Project | What it does | Agentic-finance overlap |
|---|---|---|
| **LIKWID** | Permissionless oracle-free margin trading + lending for long-tail assets | DeFi, but no agent layer |
| **BALL3** | Real-time PvP onchain game (Agar.io style) | Gaming |
| (8 others, not all named in blog excerpt) | Various reactive applications | Various |

**No agentic-finance entrant in Cohort 1.** Kinetic walks in as the first.

#### Somnia AI Hackathon (DoraHacks)

| Field | Value |
|---|---|
| URL | https://dorahacks.io/hackathon/somnia-ai-hackathon/detail (returned 405 to direct fetch; details from search snippets) |
| Total prize | $20K SOMI |
| Tracks | 4 specialized tracks (DeFi / Social / Gaming / AI per pattern from sister hackathons) |
| Status | May still be open or just closed — check before applying |

#### AWS AI bounty

| Field | Value |
|---|---|
| URL | https://dorahacks.io/hackathon/bounty/1299 |
| Format | Build a Web3 dApp on Somnia leveraging AWS AI features |
| Status | Active bounty |
| Fit | **Direct fit** — Kinetic uses AWS Bedrock (Nova Lite) for the off-chain debate; Somnia Agents is the onchain analog |

### Past programs (signals + pattern)

| Program | Total | Format | Notes |
|---|---|---|---|
| Somnia DeFi Mini Hackathon | $15K USDC | Multiple tracks | Winner: Somnia Colosseum (1v1 trading duels by P&L %) |
| Somnia Reactivity Mini Hackathon | $300/winner SOMI | Reactive primitives | Winners converted into tutorials + reference implementations |
| Somnia Mini Games Hackathon | $5K USD | Mini-games on testnet | First DoraHacks Somnia program |

The pattern: Somnia funds **specialized vertical mini-hackathons** ($5K–$20K) plus the flagship **Dreamathon** incubator. Pattern-match for Kinetic: Dreamathon for the headline + 1–2 mini-hackathons for build-in-public momentum.

### Adjacent funding

| Source | Amount | Mechanism |
|---|---|---|
| Improbable + MSquared | $270M | Ecosystem fund (announced Feb 2025; backs Somnia + grantees) |
| a16z, SoftBank, Mirana, BitGo, GCP, Fireblocks | (component of $270M) | Strategic investors |
| Animoca Brands Minds | $10M | Separate AI Agent fund — adjacent ecosystem; could be a follow-on after Dreamathon |
| Somnia Foundation grants | TBD | Grants page exists; details require Discord verification |

## 5. Strategic angle for Kinetic

- **Somnia is the only L1 that markets itself as "the Agentic L1."** This is a positioning gift: Kinetic becomes "the agentic-DeFi product on the Agentic L1." Same noun, two surfaces.
- **The Somnia Agents primitive is technically deeper than any other chain offers.** Validator-consensus LLM with fixed seed = the cryptographic bedrock for a B2B verdict marketplace. Kinetic ships exactly this pattern.
- **Cohort 2 Dreamathon admission has no agentic-finance competitor today.** First-mover position in a $20K-grant + Demo Day spotlight + Cracked Labs + Supafund mentor program.
- **The chain's roadmap (Phase 2 custom agents in 2026) deepens Kinetic's moat over time.** Pham can deploy a custom Kinetic agent that other Somnia contracts pay to call — moving from "consumer of agents" to "operator of an agent" within 6–12 months.
- **The investor stack is a follow-on signal.** A successful Dreamathon graduation puts Kinetic in front of the same people who funded $270M into the ecosystem.

## Take-aways

- Somnia is the **right chain at the right time** for Kinetic's product shape.
- The Somnia Agents primitive (deterministic LLM consensus + JSON API + Parse Website) maps 1:1 to Kinetic's existing multi-agent backend — and it's the only chain where this works onchain.
- Dreamathon Cohort 2 is **the GTM lane**: $20K + 8 weeks of Cracked Labs + Supafund + Demo Day.
- The ecosystem has clear, persistent gaps in agentic-DeFi (next file: `04-gap-analysis.md`).
- Read `03-agentic-market-intel.md` next for the broader market context that justifies the timing.
