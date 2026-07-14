---
source: https://sodex.com/documentation + https://luma.com/soSoValue-buildathon + https://sodex-support.zendesk.com + https://sosovalue.com
chunk: 1
total_chunks: 1
heading_path: ["SoSoValue / SoDEX / ValueChain ecosystem"]
ingested_at: 2026-05-30
content_hash: manual-aggregate
---

# SoSoValue / SoDEX / ValueChain — ecosystem ground-truth

## Stack (the four pillars)

```
┌────────────────────────────────────────────────────────────┐
│                     SoSoValue ecosystem                    │
│                                                            │
│   ┌──────────────┐  Research-to-action in one flow         │
│   │  Terminal    │  AI-powered crypto investment research  │
│   │  (research)  │  ETF flows · sector indices · BTC       │
│   │              │  treasuries · news · macro · spotlights │
│   │  sosovalue   │  AI Agents (-9.33%), DeFAI (-11.07%)    │
│   │     .com     │                                          │
│   └──────┬───────┘                                          │
│          │ data API (20 req/min free tier)                  │
│          ▼                                                   │
│   ┌──────────────┐                                          │
│   │  SSI         │  Spot index protocol (on-chain).        │
│   │  Protocol    │  Wrapped index tokens.                   │
│   │              │  $MAG7.ssi (Mar 2025), $DEFI.ssi          │
│   │  ssi.        │  (Mar 9 2026), $MEME.ssi, $USSI          │
│   │  sosovalue   │  (yield-bearing).                        │
│   │     .com     │                                          │
│   └──────┬───────┘                                          │
│          │ deposit / Mirror Protocol bridge                 │
│          ▼                                                   │
│   ┌──────────────┐                                          │
│   │   SoDEX      │  Order-book CLOB DEX (spot + perps).     │
│   │  (execution) │  EIP-712 signed orders. CEX UX.         │
│   │              │  Crypto-stocks perps: $NVDA, $TSLA,      │
│   │  sodex.com   │  $GOOGL, $AMZN, $META, $AAPL, $MSFT,    │
│   │              │  $PLTR, $CRCL, $HOOD, $COIN, $AMD,       │
│   │              │  $INTC, $MSTR, $US500, $USTech100,       │
│   │              │  $SILVER. xStocks aliases.               │
│   └──────┬───────┘                                          │
│          │ runs on                                           │
│          ▼                                                   │
│   ┌──────────────┐                                          │
│   │  ValueChain  │  Proprietary L1, mainnet Feb 1 2026.    │
│   │   (L1)       │  HostChain (consensus) + EVM syschain    │
│   │              │  + spot orderbook appchain + perps       │
│   │              │  orderbook appchain + future appchains.  │
│   │              │  $SOSO = gas + governance, network-      │
│   │              │  level asset.                            │
│   └──────────────┘                                          │
└────────────────────────────────────────────────────────────┘
```

## Hard facts

### Mainnet timeline
- **Feb 1, 2026** — ValueChain mainnet open to public, SoDEX mainnet live (no invitation needed). 150M $SOSO incentive program launched.
- **Apr 2, 2026** — SoDEX API Closed Alpha launched. Quote: *"giving traders, quants, bot builders, and AI agent developers direct access to build automated trading workflows on SoDEX."*
- **Mar 9, 2026** — $DEFI.ssi index launched (DeFi sector wrapped token, currently -11.07%).
- **Mar 17, 2026** — $USSI (yield-bearing index) enabled for spot trading.

### Asset coverage at SoDEX
- Spot crypto pairs (BTC, ETH, SOL, ...).
- Spot SSI tokens ($MAG7.ssi, $DEFI.ssi, $MEME.ssi, $USSI).
- Perps on crypto-stocks: $NVDA, $TSLA, $GOOGL, $AMZN, $META, $AAPL, $MSFT, $PLTR, $CRCL, $HOOD, $COIN, $AMD, $INTC, $MSTR, $SNDK, $MU, $SKHX, $ORCL, $TSM, $EWY (Korea), $COPPER.
- Perps on tradfi indices: $US500, $USTech100, $SILVER.
- Perps on crypto: $XPL, $DASH, $NEAR, $FIL, $WIF, $1000BONK, $VIRTUAL, $ETC, $BERA, $AXS, $XMR, …

### API surface (2026-05-30)
| Tier | Surface | Auth | Use |
|---|---|---|---|
| **Trading API** | REST v1 + WS v1 | EIP-712 signature (universal domain for AddAPIKey, then API key) | Spot + Perps + Transfers. **No withdrawal via API.** |
| **Market Data API** | REST | x-soso-api-key | 9 sections: Currency & Pairs, ETF, SSI Index, Crypto Stocks, BTC Treasuries, Feeds, Fundraising, Macro, Analysis Charts |
| **SoSoValue Data API** | REST (`openapi.sosovalue.com/openapi/v1`) | x-soso-api-key | 20 calls/min free tier; same endpoints Kinetic already uses |

### API access eligibility (Closed Alpha as of Apr 2, 2026)
Gold tier **OR** Account Value ≥ $10,000 **OR** Cumulative Trading Volume ≥ $300,000.

### Architecture details
- **Mirror Protocol** — MPC + TEE-based bridge. Mints mirror tokens on SoDEX EVM chain after off-chain deposits verified. Sources: USDC + MAG7.ssi via Base official bridge; BTC/SOL/XRP via third-party custody partners.
- **CLOB matching** — fully on-chain, audit-able via "Clob Blockchain Explorer" (their term for the SoDEX appchain explorer).
- **EIP-712 signing** — `0x01`-prefix-byte signature scheme. Go SDK is the reference; Python equivalent is straightforward.
- **EVM syschain** — manages overall ValueChain state, hosts EVM-compatible dApps, is the unified account system across appchains.

### $10K Buildathon — concrete program details

| Field | Value |
|---|---|
| Name | SoSoValue Buildathon |
| Platform | AKINDO (multi-wave Buildathon, NOT a one-shot hackathon) |
| Submission portal | `app.akindo.io/wave-hacks/JBEQXgN4Zi2jA3wA/` |
| Grant pool | $10,000 |
| Structure | Multi-wave build cycles + milestone-based evaluation + continuous improvement model |
| Theme | "Build Your Agentic Web3 Research-to-Execution Stack" |
| Tagline | "From research to action in one flow" |
| Speakers | **Levi** (co-founder, ex-MD global top PE firm, 18yr finance) + **Jazon** (community manager, @BTCtensai) |

### Suggested submission tracks (verbatim from kickoff workshop)

1. **Signal-to-Execution Agents** — agents that turn research signals into trades.
2. **AI-powered Research Assistants** — natural-language layers on top of the data.
3. **Smart Trading Dashboards** — opinionated UX over the data + execution rails.
4. **Opportunity Discovery Engines** — token discovery, gem-hunting, narrative-spotting.
5. **Automated Strategy Bots** — autonomous traders.

### Strong-submission criteria (verbatim)

- Clear user value
- Real use case
- Complete flow (input → insight → action)
- Working products, not just ideas

## Community channels

- Discord: `https://discord.gg/sodex` (`#｜api-traders` channel for builder Q&A)
- Telegram: `https://t.me/SoSoValueCommunity`
- X handles: `@SoSoValueCrypto` (main), `@SoSoValue` (org), `@sodex_official` (DEX), `@LeviSoSoValue` (co-founder)

## Existing builders observed on the stack

- **whale-mind-ai.vercel.app** — "On-chain Trading Intelligence" with explicit ValueChain mainnet identity for wallet switching, EIP-712 signing, and on-chain verification. ~~ Closest peer to Kinetic's planned SoDEX integration. ~~

## Sector spotlight snapshot (live 2026-05-30)

```
PerpDEX           -7.29%   (SoDEX is in this segment)
Privacy           -5.02%
BSC Ecosystem     -2.97%
Gold-Backed       -2.09%
Solana Ecosystem  -4.31%
Base Ecosystem    -7.37%
ETF Candidates    -5.21%
Tokenized Stocks  -1.77%
Sui Ecosystem     -8.19%
AI Agents         -9.33%   ← SoSoValue tracks this directly; Kinetic's home
DeFAI             -11.07%  ← The deepest drawdown; opportunity for fresh bull thesis
Modular           -4.84%
DeSci             -2.59%
LSDFi             -7.47%
LRTFi             -8.68%
```

## $SOSO position in market

- Live token, not pre-launch. CoinGecko-tracked. SoSoValue self-spotlighted in May 2025 article as a "Low Cap Altcoin Gem with 1000x Potential" alongside $PROMPT and $PLUME.
- $SOSO is gas + governance + network-level asset on ValueChain.
- Stake $SOSO program live with future plans roadmap.
- SoPoints reward system live since Feb 1, 2026 (1M SoPoints/week distributed). Season 1 ongoing.
