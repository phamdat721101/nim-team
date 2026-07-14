# 02 — Web3 Agentic Market Intelligence (June 2026, Creditcoin lens)

**Generated:** 2026-06-03
**Method:** AutoResearch skill methodology (8-segment scan) + web_search + web_fetch + cross-reference against the prior n-payment session [`../../n-payment/2026-06-02-mcp-base-competitive-intelligence/03-agentic-market-state-2026-06.md`](../../n-payment/2026-06-02-mcp-base-competitive-intelligence/03-agentic-market-state-2026-06.md). All findings scored ≥ 9/15 on Recency × Reliability × Actionability.

---

## A. Executive summary (5 bullets)

1. **The agent-payment market is real and growing.** x402 alone clocks **75M+ transactions / 30 days**, **$24M USDC volume**, **94K unique buyers**, **22K unique sellers**. Up from June 2025 baseline (then-ascendant Skyfire / nascent Bazaar).
2. **MCP is the consensus protocol.** Anthropic, Coinbase, AWS Bedrock, Cursor, Codex, Gemini all support the spec (`2025-11-25` is the current revision). The "standards war" between x402, MPP, AP2, ERC-8004 has resolved into "use whichever rail; speak MCP at the integration layer". n-payment v0.16 already ships a paid MCP server that wraps any of the 11 underlying payment protocols.
3. **DePIN × AI × crypto is the 2026 thesis.** Messari, Binance Research, Hack VC, IOSG, Delphi all ran DePIN×AI primers in Q1-Q2 2026. Spacecoin / SpaceRouter sits squarely in this lane — and Creditcoin is the L1 it settles to. The grant committee is **investing in this thesis whether they say so or not**.
4. **The buyer-side is crowded; the seller-side is open.** Coinbase MCP triad (Bazaar Server + Agentic Wallet + x402 example) is **buyer-side only**. base-mcp was deprecated May 13 2026. The seller-side hosted runtime — "I want to build a paid MCP and have agents pay me" — has no clear winner. n-payment is the closest thing.
5. **Creditcoin's lane is wide open.** No major agentic-payment SDK (Halliday, Skyfire, Crossmint, Catena Labs, Theoriq, ClawRouter) ships first-class Creditcoin support. The DePIN/agent lane that Spacecoin opens up is undefended at the SDK level. **First-mover window is now.**

---

## B. Segment-by-segment refresh

### B1. Agent-Payment Rails

| Project | Status | Creditcoin angle | Signal |
|---|---|---|---|
| **x402** (Coinbase / Linux Foundation) | 75M tx/30d, $24M vol, growing | Not on Creditcoin (yet). USC could verify x402 settlement on Base trustlessly. | Bullish |
| **MPP / Tempo** (mppx) | Stable, integrated in n-payment v0.6 | Not on Creditcoin | Neutral |
| **GOAT x402** | $1B+ BTC L2, n-payment ships USDC Acquisition Router | Not on Creditcoin | Neutral |
| **Stellar x402 + MPP** | OpenZeppelin Channels live | Not on Creditcoin | Neutral |
| **SpaceRouter** | **Live mainnet, network LIVE per spacerouter.org** | **Native Creditcoin protocol** | **Bullish** |
| **Circle Nanopayments** | Gateway production, gas-free | Not on Creditcoin | Neutral |
| **AP2** (Google / FIDO) | Standardization in progress, mandate-flow | Could compose with USC (mandate verification cross-chain) | Bullish |
| **L402** (Lightning) | Quiet | Not on Creditcoin | Bearish |
| **Morph x402 / Hoodi** | Sponsored facilitator live in n-payment v0.18 | Not on Creditcoin | Neutral |
| **Flare x402 + gasless FXRP** | Live in n-payment v0.19 | Not on Creditcoin | Neutral |

**Creditcoin's competitive structure:** SpaceRouter is the **only first-class agent-payment rail on Creditcoin** that is shipping today. If a builder wants to spend crypto from their AI agent on Creditcoin in June 2026, n-payment + SpaceRouter is **the only working path**. Period.

### B2. Agent Identity & Reputation

| Project | Status | Notes |
|---|---|---|
| **ERC-8004 (Trustless Agents)** | Standard adopted; n-payment ships GOAT registry wiring | Could be the canonical reputation registry that USC reads cross-chain. |
| **Skyfire KYA** | Identity + paid-API broker | Buyer-side oriented; no Creditcoin presence. |
| **Crossmint Agent Wallets** | Multi-chain wallet for agents | Not on Creditcoin. |
| **Visa / Mastercard Agent Pay** | Announcements, no public surface | Buyer-side; institutional. |
| **Catena Labs** (Sean Neville) | Regulated agent FI | Funded; quiet on Creditcoin. |

### B3. A2A Commerce & Marketplaces

| Project | Status | Notes |
|---|---|---|
| **Virtuals Protocol + ACP (ERC-8183)** | Arbitrum-based; agent-commerce active | Not on Creditcoin. |
| **Olas mech.market** | Task-agent market, OLAS token | Not on Creditcoin. |
| **Theoriq (ChainML)** | $14M Hack VC | Not on Creditcoin. |
| **Halliday AWP** | $26M a16z crypto | Not on Creditcoin. |
| **Coinbase AgentKit + Bazaar** | Catalog + buyer agents | Bazaar is the seller-listing surface. n-payment paid MCPs publish there. |

### B4. Trading Agents & DeFAI

(No direct Creditcoin overlap — but USC could enable a single Creditcoin contract reading prices from Pyth on Solana, Chainlink on Ethereum, RedStone on Base in one transaction. **Long-tail roadmap angle**, not for grant pitch.)

### B5. DeFi Agents

(See above; DeFi-on-Creditcoin via USC is its own grant lane via the **DeFi BUIDL CTC track**, not this session's focus.)

### B6. Intent / MEV / Solver Agents

(Anoma, CoW, UniswapX, Across — none on Creditcoin. **Adjacent** to the residential-proxy use case: solver bots also need to bypass datacenter blocks when reading price aggregators.)

### B7. Portfolio Management

(dHEDGE, Enzyme, Coinrule — non-Creditcoin. Adjacent only.)

### B8. Market Theses & VC Activity

| Source | Take | Implication |
|---|---|---|
| Messari (Q2 2026) | "Understanding Creditcoin: A Comprehensive Overview" — frames Creditcoin as EVM L1 + native RWA + USC | Validates the cross-chain narrative. |
| Hack VC | DePIN × AI thesis published | Spacecoin sits in this lane. Money is moving toward DePIN networks with crypto-native bandwidth markets. |
| a16z crypto | Halliday $26M AWP funding | Confirms agent-payment is a fundable category at growth-stage. |
| Tiger Research | "Payments 3.0" thesis updated | Multi-rail, MCP-native, agent-shaped. |
| Delphi Digital | DePIN dashboard tracks Spacecoin | Spacecoin is on institutional radar. |

---

## C. Six market metrics that drive the n-payment pitch

| Metric | Value | Source | Why it matters |
|---|---:|---|---|
| x402 transactions / 30d | **75.41M** | x402.org | Establishes the agent-payment market exists. |
| x402 volume / 30d | **$24.24M** | x402.org | The monetization opportunity is real. |
| x402 unique buyers | **94.06K** | x402.org | The buyer side is crowded. |
| x402 unique sellers | **22K** | x402.org | The seller side is **the gap** — n-payment focuses here. |
| Residential proxy GB price (premium) | **$7-15 / GB** | spyderproxy / oxylabs | SpaceRouter undercuts via $SPACE. |
| Residential proxy GB price (budget) | **$1.75-3 / GB** | spyderproxy | SpaceRouter price floor target. |

**SpaceRouter pricing arbitrage hypothesis:** at scale, decentralized residential proxy with $SPACE micropayments + per-call settlement should clear at **$2-5 / GB equivalent** depending on region. Below premium ($7-15), above budget ($1.75-3). The crypto-native premium is paid by buyers who want auditable, automated, agent-shaped UX — not by buyers who want bulk-priced traffic.

---

## D. Funding rounds that frame the pitch

| Company | Amount | Lead | Date | Relevance |
|---|---:|---|---|---|
| **Halliday** | **$26M** | a16z crypto | 2026 | Agentic Workflow Protocol — direct lane competitor (orchestration) |
| **Theoriq** | **$14M** | Hack VC | 2025 | A2A network — adjacent |
| **Skyfire** | **$ undisclosed** | TI Capital, Ledger, etc. | 2025-2026 | KYA identity + paid-API broker — buyer-side competitor |
| **Catena Labs** | **$ undisclosed** | (Sean Neville) | 2026 | Regulated agent FI — adjacent |
| **Spacecoin** | **(via $SPACE TGE Jan 23 2026)** | — | 2026 | Token-side fundraise; complements grant story |
| **Creditcoin / Credit Labs / Gluwa** | (institutional, not public) | — | (long-tail since 2017) | The **patron** ecosystem; this is who funds n-payment via CEIP |

---

## E. Competitive landscape — the table that matters

| Surface | n-payment | Halliday | Skyfire | Crossmint | ClawRouter | Coinbase Bazaar | Spacecoin's own |
|---|---|---|---|---|---|---|---|
| Multi-protocol payment SDK | **Yes (11)** | No (orchestration) | No | No | No (LLM router) | No | No |
| MCP server (seller) | **Yes (v0.16)** | No | No | No | No | Buyer-side proxy | No |
| Creditcoin first-class chain | **Yes** | No | No | No | No | No | (own network) |
| SpaceRouter integration | **Yes (v0.11)** | No | No | No | No | No | (own product) |
| Public end-to-end walkthrough | **Yes (Substack May 19 2026)** | Indirect | No | Marketing only | Hackathon win | Demo videos | Docs only |
| Open source | **Yes (MIT)** | No | No | Partial | Hackathon code | Sample code only | Yes |
| 18-decimal token-aware | **Yes** | No | No | No | No | No | (assumed) |
| EIP-712 receipt + 5-day timelock UX abstraction | **Yes** | No | No | No | No | No | (raw SDK only) |

**Net: n-payment is the only SDK that ships a hardened, multi-protocol, MCP-native, Creditcoin + SpaceRouter integration with a public walkthrough.** That's not a feature comparison — it's an empty quadrant we own.

---

## F. The DePIN × AI × Crypto thesis (in 1 page)

**Why it matters for the grant:**

1. **DePIN attracts capital because it builds physical things.** Helium (HNT), Hivemapper (HONEY), Theta Network, Render Network, World Mobile, Spacecoin — all DePIN. All raised either token funding rounds or institutional rounds in 2025-2026.
2. **AI agents need DePIN-style infrastructure.** Datacenter IPs are blocked → residential proxy DePIN. Cloud GPU is metered → render-DePIN. Storage is centralized → Filecoin/IPFS/Arweave/Walrus. Agents are the **demand side** of every DePIN's bandwidth, compute, storage, and connectivity offering.
3. **Crypto rails are the natural settlement layer.** When agents pay, they pay in stable / native tokens, not credit cards. Per-call billing × millions of calls × tens of thousands of agents = billions of micropayments per year. Centralized billing infrastructure breaks at this scale; on-chain settlement does not.
4. **Spacecoin is the most ambitious DePIN in the lane.** Satellite-based connectivity for the **2.9 billion unconnected**. Already beamed an encrypted blockchain transaction Chile→Portugal (Oct 2025). 4 satellites in orbit. CTC-1 (3 more sats) imminent. Roadmap: user-launched satellites by 2026 EOY.
5. **Creditcoin is the L1 the DePIN settles to.** Tae Oh's stack design is **Creditcoin = chain, Spacecoin = product layer, SpaceRouter = wedge**. CEIP funds the wedge.

The grant pitch leverages this thesis without overselling it: **n-payment is the SDK that lets every agent-builder pay any DePIN in any token on any chain.** Today that means SpaceRouter on Creditcoin via $SPACE. Tomorrow it means Render via RNDR, Akash via AKT, Filecoin via FIL — but always settled and orchestrated through the same SDK.

---

## G. 8 things to monitor over the next 90 days

1. **CEIP committee public communications.** Any new criteria, deadlines, or featured-project blog post adjusts the pitch.
2. **BUIDL CTC 2026 cycle announcement.** Submission window + tracks.
3. **Spacecoin satellite launches.** Any CTC-1 launch is press leverage for the application.
4. **USC v2 mainnet announcement.** Currently testnet (Jan 28 2026). Mainnet launch is the moment to ship the n-payment USC module.
5. **$SPACE token unlock cadence.** 1.05B unlocks/month through April 2026 — the demand-side push (more $SPACE in users' hands → more SpaceRouter usage → more SDK calls).
6. **Halliday / Skyfire / ClawRouter Creditcoin moves.** Any one of them shipping a Creditcoin adapter shrinks our window.
7. **Tae Lim Oh public talks.** Consensus HK 2026 (the major one), Token2049 Singapore, KBW 2026. Any narrative shift signals where the foundation is steering.
8. **PenguinBase / PenguinSwap feature drops.** Cross-promotion potential when n-payment ships v0.20.

---

## H. Predictions (90-day, falsifiable)

| Prediction | Confidence |
|---|---|
| n-payment will be the only SDK with first-class Creditcoin + SpaceRouter integration through Sept 2026 | High |
| CEIP will fund n-payment if applied with the §06 package | Medium-High |
| USC v2 mainnet will launch by August 2026 | Medium |
| At least 1 lighthouse paid MCP on n-payment Gateway will hit $500/mo by Day 90 | Medium |
| BUIDL CTC 2026 will run a hackathon cycle in H2 2026 | Medium |
| Spacecoin will launch CTC-1 (3 more satellites) by Q3 2026 | Medium |
| Halliday or Skyfire will announce a Creditcoin pilot by Q4 2026 | Low (gives us a 6-month moat to compound) |

---

## Sources

- https://x402.org (volume / buyer / seller metrics)
- https://creditcoin.org (CEIP, USC, Spacecoin partnership signals)
- https://spacecoin.org (whitepaper, roadmap, launch list)
- https://spacerouter.org (Live network status, 3 paths, run-a-node mechanics)
- https://docs.spacecoin.org (developer surface)
- https://docs.creditcoin.org/usc (USC v2 architecture)
- https://taelimoh.com (founder profile, panel videos, patent)
- https://techcrunch.com/2025/10/02/spacecoin-beams-blockchain-transaction-through-space (DePIN press)
- https://chainwire.org/2025/01/27/creditcoin-launches-10m-ecosystem-investment-program (CEIP launch)
- https://coinmarketcap.com/cmc-ai/spacecoin-org/what-is/ (SPACE tokenomics)
- https://coinmarketcap.com/cmc-ai/creditcoin/what-is/ (CTC dual-token mechanics)
- Prior n-payment session [`../../n-payment/2026-06-02-mcp-base-competitive-intelligence/`](../../n-payment/2026-06-02-mcp-base-competitive-intelligence/) (Coinbase MCP triad teardown)

All accessed 2026-06-03.
