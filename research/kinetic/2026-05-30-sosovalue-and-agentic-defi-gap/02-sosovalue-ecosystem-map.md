# SoSoValue ecosystem map (2026-05-30)

The four pillars of the SoSoValue stack, the partner / token ecosystem, and the builder programs.

> Sources: `sodex.com/documentation` (whitepaper, REST/WS API, Market Data API), `sosovalue.com/spotlights/{ai-agents,defai}`, `sodex-support.zendesk.com` (announcements + listings), `sosovalue.com/blog` (54 posts), `luma.com/soSoValue-buildathon` (Buildathon kickoff workshop).
> Session: [`README.md`](./README.md)

## TL;DR

- The SoSoValue stack has **four pillars**: Terminal (research) → SSI Protocol (on-chain spot indices) → SoDEX (CLOB DEX) → ValueChain (proprietary L1, mainnet Feb 1, 2026). $SOSO is gas + governance.
- SoDEX trades **crypto + SSI index tokens + crypto-stock perps + tradfi index perps** ($NVDA, $TSLA, $MSTR, $US500, $USTech100, $SILVER, …). EIP-712 signed orders. Mirror Protocol bridges from Base + others.
- **SoDEX API Closed Alpha launched April 2, 2026, explicitly targeting "AI agent developers."** Eligibility: Gold tier OR $10K+ account OR $300K+ volume.
- **$10K AKINDO Buildathon** is the active builder program. Multi-wave, milestone-based. Theme: *"Build Your Agentic Web3 Research-to-Execution Stack."*
- Discord (`discord.gg/sodex` `#api-traders`) + Telegram (`t.me/SoSoValueCommunity`) + four X handles (`@SoSoValueCrypto`, `@SoSoValue`, `@sodex_official`, `@LeviSoSoValue`) are the primary builder community channels.

## Pillar 1 — SoSoValue Terminal (research)

The original SoSoValue product. Web app at `sosovalue.com`. AI-powered crypto investment research platform. Now the data feed for the rest of the ecosystem.

**What it ships:**

- **Markets** — coins, tokens, prices, market caps, volumes (1300+ tokens listed).
- **Indexes** — verified spot indices including the 4 SSI products.
- **NewsFeed** — categorised news with cover images.
- **TokenBar®** — proprietary token-discovery tool.
- **Analysis dashboards** — chart-based research panels (Kinetic uses these via `get_analysis()`).
- **Macro** — Fed events, CPI, NFP, calendar.
- **Watchlist** — personal asset tracking.
- **Spotlights (the agentic angle)** — 22 sector indices that Kinetic uses as a *narrative ranking* layer:
  - PerpDEX (-7.29%), Privacy (-5.02%), BSC Eco (-2.97%), Solana Eco (-4.31%), Base Eco (-7.37%), ETF Candidates (-5.21%), Tokenized Stocks (-1.77%), Sui Eco (-8.19%), **AI Agents (-9.33%)**, **DeFAI (-11.07%)**, Modular, DeSci, LSDFi, LRTFi, Paradigm/a16z/Multicoin/Delphi/Pantera/GLXY portfolios.
- **AI Agents spotlight** — tracks Virtuals, KAITO, Aria.AI, aixbt, ai-rig-complex, GRIFFAIN, Fartcoin, etc.
- **DeFAI spotlight** — explicit DeFAI-tagged tokens.

**API:** `https://openapi.sosovalue.com/openapi/v1`. 20 req/min free tier. `x-soso-api-key` header. Same API SoDEX exposes for Market Data (which means Kinetic can use *one* API key for both research + market data).

## Pillar 2 — SSI Protocol (on-chain spot indices)

The *Wrapped Index* layer. Web app at `ssi.sosovalue.com`. Repackages multi-chain, multi-asset portfolios into ERC-20-compatible Wrapped Tokens.

**Live SSI products (2026-05-30):**

| Token | What it tracks | Type | Live since |
|---|---|---|---|
| **$MAG7.ssi** | Crypto's "Magnificent 7" (BTC, ETH, SOL, BNB, …) | Wrapped index | Q4 2024 |
| **$DEFI.ssi** | DeFi sector (UNI, AAVE, …) | Wrapped index | **Mar 9, 2026** ← fresh launch |
| **$MEME.ssi** | Meme sector (PEPE, WIF, BONK, …) | Wrapped index | Q1 2026 |
| **$USSI** | Yield-bearing index | Wrapped index | Mar 17, 2026 |

**The mechanic:** SSI smart contracts mint a Wrapped Token against a basket of underlying assets, rebalanced periodically. *Every rebalance is an on-chain event with a verifiable trigger.* This is the surface for `KineticSosoIndexAgent.sol` — a B2B agent that *predicts* the next rebalance direction and sells that prediction to other on-chain agents.

**$MAG7.ssi has its own dedicated SoDEX vault** (`sMAG7.ssi Vault`) — yield + spot exposure in one product.

## Pillar 3 — SoDEX (execution)

The CLOB DEX. Web app at `sodex.com`. Mainnet live since Feb 1, 2026.

**Architecture:**

- **CLOB matching, fully on-chain** — auditable via "Clob Blockchain Explorer" (their term).
- **EIP-712 typed-data signing** with `0x01` prefix byte. Universal domain for `AddAPIKey`, then per-action domains.
- **Mirror Protocol** — MPC + TEE bridge from Base (USDC + MAG7.ssi) and third-party-custody-bridged BTC / SOL / XRP.
- **Two appchains** — spot orderbook + perps orderbook, both running on ValueChain.
- **CEX-grade UX** — gas abstracted, wallet interactions simplified.

**Asset coverage (2026-05-30):**

| Category | Listings |
|---|---|
| Spot crypto | BTC, ETH, SOL, XRP, USDC, USDT, MAG7.ssi, DEFI.ssi, MEME.ssi, USSI, $SUI, $XPL, … |
| Crypto-stocks (perps) | **$NVDA, $TSLA, $GOOGL, $AMZN, $META, $AAPL, $MSFT, $PLTR, $CRCL, $HOOD, $COIN, $AMD, $INTC, $MSTR, $SNDK, $MU, $SKHX, $ORCL, $TSM, $EWY, $COPPER** |
| Tradfi indices (perps) | **$US500, $USTech100, $SILVER** |
| Crypto perps | $XPL, $DASH, $NEAR, $FIL, $WIF, $1000BONK, $VIRTUAL, $ETC, $BERA, $AXS, $XMR, … |

**Vaults:**

- **SoDEX Liquidity Provider (SLP)** — one-click LP, dual-yield mechanism.
- **sMAG7.ssi Vault** — yield-bearing exposure to the Mag7 index.
- Future RWA / stablecoin / lending vaults teased in the whitepaper.

**API surface:**

- **Trading API** — REST v1 + WS v1, EIP-712 signed. `https://mainnet-gw.sodex.dev/api/v1/spot` + `/perps`. Spot, perps, transfers. **No withdrawal via API.**
- **Market Data API** — REST. 9 sections covering Currency & Pairs, ETF, SoSoValue Index, Crypto Stocks, BTC Treasuries, Feeds, Fundraising, Macro, Analysis Charts. `x-soso-api-key`.
- **Closed Alpha (Apr 2, 2026)** — eligibility: Gold tier OR account ≥ $10K OR cumulative volume ≥ $300K.
  - Quote: *"giving traders, quants, bot builders, and AI agent developers direct access to build automated trading workflows on SoDEX."*

## Pillar 4 — ValueChain (L1)

Mainnet live since Feb 1, 2026. SoDEX is the first application; more appchains planned.

**Architecture:**

- **HostChain** — produces consensus, hosts guest chains.
- **EVM syschain** — unified account system across appchains. Full EVM compatibility (deploy any Solidity contract).
- **Spot orderbook appchain** — powers SoDEX Spot.
- **Perps orderbook appchain** — powers SoDEX Perps.
- **Future appchains** — RWA, stablecoins, lending, "other emerging financial applications."

**$SOSO token (network-level asset):**

- Gas on ValueChain.
- Governance.
- Stake $SOSO program live (How to Stake/Withdraw + Future Plans + FAQ in docs).
- SoPoints reward system: 1M weekly distribution, Season 1 ongoing.
- Self-spotlighted in SoSoValue's own May 2025 blog post as "Low Cap Altcoin Gem with 1000x Potential."

**Containerized model:**

> *"In ValueChain's design, the HostChain, produced by the consensus algorithm, serves as the foundational host layer. The HostChain accommodates multiple guest chains, including an EVM-compatible system chain (syschain) and several application chains (appchains)."*

For Kinetic, the relevant chain is the **EVM syschain** — that's where `KineticSosoIndexAgent.sol` deploys.

## Builder programs and community

### $10K SoSoValue Buildathon (active)

Run by **AKINDO** — *"the world's first and largest Buildathon platform"* — on multi-wave milestone-funding model.

**Thesis (verbatim from the kickoff workshop):**

> *"Today's problems: Too much fragmented data. No clear signal from noise. Research and execution are disconnected. Most users cannot act fast enough. SoSoValue changes this. By combining structured data, AI-powered insights, and execution infrastructure, SoSoValue enables builders to create products that go from research to action in one flow. This Buildathon is your opportunity to build that layer."*

**Suggested submission tracks:**

1. Signal-to-Execution Agents
2. AI-powered Research Assistants
3. Smart Trading Dashboards
4. Opportunity Discovery Engines
5. Automated Strategy Bots

**Submission criteria:** "clear user value · real use case · complete flow (input → insight → action) · working products, not just ideas."

**Speakers:**

- **Levi** — Co-founder, ex-MD of a global top private equity firm, 18 years of finance experience. X: `@LeviSoSoValue`.
- **Jazon** — Community Manager. X: `@BTCtensai`.

**Submission portal:** `https://app.akindo.io/wave-hacks/JBEQXgN4Zi2jA3wA/`

**Documentation:** `https://sosovalue.gitbook.io/soso-value-api-doc/`

### Community channels

| Channel | URL | Purpose |
|---|---|---|
| Discord | `https://discord.gg/sodex` | `#api-traders` channel, builder Q&A |
| Telegram | `https://t.me/SoSoValueCommunity` | Wider community, announcements |
| X (main) | `@SoSoValueCrypto` | Marketing + market commentary |
| X (org) | `@SoSoValue` | Corporate / formal posts |
| X (DEX) | `@sodex_official` | SoDEX-specific updates, new listings |
| X (founder) | `@LeviSoSoValue` | Levi's market thinking + personal posts |

## Existing builders observed on the stack

The competitive scene is small. The most credible peer is:

- **whale-mind-ai.vercel.app** — "On-chain Trading Intelligence." Single-page dashboard with explicit ValueChain mainnet identity for wallet switching, EIP-712 signing, and on-chain verification. *Closest analog to Kinetic's planned SoDEX integration. Lacks the consumer card UX, the multi-rail x402, the on-chain track record, and the B2B verdict marketplace.*

Beyond whale-mind, the SoSoValue ecosystem in 2026-05-30 looks more like a TradFi-converted-to-DeFi product (consumer + institutional traders) than an agentic-DeFi product. **The agentic-DeFi vertical inside the SoSoValue ecosystem is essentially open.**

## Partner / integration map

| Partner | What they bring | Relevant to Kinetic? |
|---|---|---|
| Base (Coinbase L2) | Mirror Protocol bridge source for USDC + MAG7.ssi | Yes — Kinetic already x402 on Base. Bridge USDC from Base→ValueChain to fund SoDEX trades. |
| Third-party custody (BTC/SOL/XRP) | Mirror Protocol off-ramp for non-EVM assets | Indirect |
| TradFi index providers (S&P, Nasdaq, etc.) | $US500, $USTech100 perps | Yes — Kinetic can ship "macro index card" type |
| Crypto-stocks (xStocks, etc.) | $TSLA, $NVDA, $MSTR, $HOOD perps | Yes — Kinetic can ship "crypto-stock perp card" type |
| Bedrock / Claude (off-chain) | LLM provider for SoSoValue's own research panels | Indirect — Kinetic uses its own Bedrock + ConnectOracle |
| Coingecko | Reference market data (alongside SoSoValue) | Yes — Kinetic already uses CoinGecko + SoSoValue in dual harvest |

## What's missing from the SoSoValue ecosystem (the gaps)

1. **Consumer card-swipe UX** — there is no Tinder-style "Ape or Fade" interface anywhere on SoSoValue / SoDEX / ValueChain today. *Kinetic ships this.*
2. **Multi-rail agentic payments** — no SoSoValue ecosystem project ships x402 across multiple chains. *Kinetic ships this.*
3. **On-chain prediction track record** — there is no public ledger of "I predicted X, the market did X, I was right" inside the SoSoValue stack. *Kinetic ships 5,816 resolved predictions @ 60.8% accuracy.*
4. **B2B verdict commerce** — no SoSoValue project lets one contract pay another contract for verdicts. *Kinetic ships `SomniaAgentMarket.sol` and can mirror it as `KineticSosoIndexAgent.sol`.*
5. **ProofOfAlpha-style soulbound reputation** — no SoSoValue project mints tier NFTs based on prediction accuracy. *Kinetic does.*
6. **SSI rebalance prediction agent** — nobody is building a paid agent that sells "the next $MAG7.ssi rebalance will rotate INTO X out of Y" predictions. *Kinetic can.*
7. **Crypto-stocks perp prediction cards** — no card-swipe UX over $TSLA / $NVDA / $MSTR perps. *Kinetic can ship in a week.*
8. **Tradfi macro card-swipe** — no card-swipe over $US500 / $USTech100 / $SILVER perps. *Kinetic can ship.*
9. **DeFAI sector contrarian thesis** — DeFAI is at -11.07%; nobody on the SoSoValue stack is shipping a contrarian-bull product. *Kinetic's natural narrative.*

These nine gaps map to the gap-analysis section of [`04-gap-analysis-and-fit.md`](./04-gap-analysis-and-fit.md).

## Take-aways

- The SoSoValue stack is **CEX-UX-DEX with an institutional research layer on top.** Kinetic's role is to add the *agentic-DeFi consumer card layer* on top.
- The `$10K Buildathon` is mid-flight and explicitly themed for Kinetic's product. Pham doesn't need to convince anyone to build agentic-DeFi here — SoSoValue is *already paying builders to do exactly this.*
- The economics are clean. Kinetic ships, AKINDO funds, $SOSO ecosystem grants follow, SoDEX trading fees flow to the user via Kinetic's TP/SL flows, and Kinetic captures x402 USDC for the agent API. Three revenue rails compound.
- Read [`03-agentic-defi-market-state.md`](./03-agentic-defi-market-state.md) next for the broader market intelligence, then [`04-gap-analysis-and-fit.md`](./04-gap-analysis-and-fit.md) for the gap-by-gap competitive scan.
