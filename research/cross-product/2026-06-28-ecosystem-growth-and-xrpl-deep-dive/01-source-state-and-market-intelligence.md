# 01 — Source code state + Web3 agentic market intelligence (Jun 28 2026)

**Methodology:** Cross-session source-code aggregation across 6 products + AutoResearch 8-segment market scan from `~/.kiro/skills/autoresearch/SKILL.md`. Data sustained from today's 3 daily briefings (XRPL + GOAT + Flare) + Gladium v2 + prior workspace sessions.

---

## Part A — Source code state across 6 products (Jun 28 2026)

### Product 1 — n-payment SDK (the load-bearing rail)

| Dimension | State Jun 28 |
|---|---|
| **Latest npm version** | v0.29.1 (HyperMove × GOAT funded Jun 16) |
| **Chains supported** | 27 (CAIP-2-native multichain) |
| **Protocols supported** | 14 (x402, MPP, payment channels, on-chain settle, cross-chain corridors, Wormhole NTT, LayerZero OFT, etc.) |
| **Stablecoin rails** | 5 (USDC, USDT, RLUSD, iUSD, MGUSD) |
| **XRPL surface** | 10 files at `src/xrpl/` (client + wallet + connection + payments + swap + treasury + vault + oracle + x402-scheme + utils) — full XLS-65 vault auto-provisioning + autoYield mode + T54 reference XRPL x402 wire format |
| **Flare surface** | 8 files at `src/flare/` (bridge + direct-minting + gasless + x402 + state + client + abis + index) |
| **GOAT surface** | 7 files at `src/goat/` ~1528 LOC (paths + acquisition + lending + identity) |
| **Paid-MCP server primitive** | `src/agent/mcp-server.ts` shipped Q2 2026 (x402-aware, MCP `2025-11-25` spec) |
| **Q3 roadmap** | v0.26 MPT (XRPL Sep 7 → potentially Aug 15 if XLS-66d activates by Day-30) + v0.27 FCC adapter (Sep 1-7) + v0.27 treasury.ts Doppler/Firelight (Aug 30) + v0.28 Permissioned DEX MXNB (Jul 25) + v0.30 OpenAI AgentKit migration adapter + BotanIX-to-GOAT migration kit |

### Product 2 — OpenX (agent marketplace)

| Dimension | State Jun 28 |
|---|---|
| **Latest mainline** | v0.27 (post Sui-removal relaunch Jun 10-14; mig 032_strip_fhe.sql Jun 23) |
| **Current stack** | Single-stack: Arbitrum Sepolia + Fhenix CoFHE + Phala TEE + x402 USDC on Base + Privy embedded wallet |
| **Buyer surfaces** | LLM concierge + agent profile + free-trial + workflow listings (PRD-15 code-complete behind FEATURE_MARKETPLACE_V1_SELLER_FIRST) |
| **Seller surfaces** | `sellerPublishService.publish()` atomic 5-step TX (Jun 22 last update) + PRD-G-FAST 3-day sprint Jul 1-3 (1-curl POST natural-language onboarding) + PRD-G G1+G2+G3 Jul 4-9 (formal ASST + SKILL.md ingest) + PRD-H v2 buyer-agent communication pipeline Jul 15-26 |
| **Live API** | 13-229-63-192.sslip.io |
| **Migrations** | 23 → 032 (latest mig 032 Jun 23 strip-FHE relaunch) |
| **Q3 ship plan** | PRD-G-FAST Jul 1-3 + PRD-G full Jul 4-9 + PRD-H Jul 15-26 + PRD-22 job-bidding Aug 1-15 + Day-30 GA Jul 25 (per 2026-06-22 100-users plan) |

### Product 3 — OpenLoop (Sui-native agentic-loop marketplace)

| Dimension | State Jun 28 |
|---|---|
| **Latest state** | OpenX Loops on Sui v0.0 shipped (Gstack 43/45 audit; 6 `openx_loop_*` Move modules + 26 Move tests passing + 9 packages + 2 modes Mode A x402 fast lane + Mode B Loop hire) |
| **Main sprint** | Jul 1 — Jul 30 2026 (~186h engineering, OpenLoop heavy v0.1 ships 17 files ~6 750 lines per 2026-06-11 PRD package; Gstack 44/45) |
| **Sister sprint** | sui-memory PRD-W "Workflow v1" Jul 1-30 (~134h) and PRD-G "Venice-compatible Privacy v1" Jun 22 — Jul 5 (~88h) all in flight pre-OpenLoop |

### Product 4 — arb-loop (Arbitrum-native sister product)

| Dimension | State Jun 28 |
|---|---|
| **Latest state** | arb-loop v0.0 simple PRD package shipped (Gstack 43/45; 14-day sprint Jun 16-Jul 15 = 3-primitive Arbitrum + Fhenix CoFHE + x402/Permit2; shipped Jun 12) |
| **Main sprint** | Aug 1 — Aug 30 2026 (~196h engineering, arb-loop heavy v0.1 ships 18 files ~7 100 lines per 2026-06-11 PRD package; Gstack 43/45) |

### Product 5 — HyperMove (× GOAT brand umbrella)

| Dimension | State Jun 28 |
|---|---|
| **Latest state** | HyperMove × GOAT funded Jun 16 as 2nd AI Builder Grants project. hypermove.dev S1+S2+S2.1 shipped (Jun 27 share-post documented full 6-step pipeline: /api/scan + LLM extraction + .well-known/webmcp.json + /api/paid-endpoint with HTTP 402 + WWW-Authenticate: x402-USDC + 9-frame SSE cinematic in ~8s end-to-end) |
| **Sprint plan** | Sprint S1+S2+S2.1 shipped; S3 (Mode B hosted-proxy + Public Registry + Dashboard) + S4 (Substack #17 + Vietnamese tutorials) deferred Jul 2026 launch |

### Product 6 — Kinetic (agentic-DeFi prediction-cards on Somnia)

| Dimension | State Jun 28 |
|---|---|
| **Latest state** | 60+ Python files + 18 Solidity contracts. KineticProphecyBridge.sol shipped Jun 9. v2 Somnia-Native Edition + v3 LiFi cross-chain shipped per Jun 8 + Jun 10 PRD packages |
| **Mainnet** | Somnia EVM `evm-1` testnet → mainnet 5031 deploy Jul 3 |
| **Recent additions** | Vice Heist R2E MVP on Initia (Jun 27 session, 85% Kinetic stack reused) — derivative product |

### Auxiliary products & primitives

- **payment-skill**: npm-installable agentic payment skill. SKILL.md update Mon Jun 29 with 3-layer Confidential composition framing (OPAQUE 3.0 × Flare FCC × Phala TEE).
- **xrpl-builder MCP**: 23 → 27 tools post v0.26 MPT (Sep 7 → potentially Aug 15). Trajectory to 33 tools Day-90 (4 GOAT + 4 XRPL + 2 Flare additions).
- **brain-skill**: MIT GitHub `phamdat721701/brain-skill` shipped Jun 27. 8 agent hosts (Claude Code + Cursor + Codex CLI + Gemini CLI + OpenCode + Kiro + Hermes + Factory Droid). URL/file/PDF/YouTube/sitemap/image ingest + Anthropic SKILL.md convention.
- **OWS**: v1.3.2 (Apr 20 2026). 11 chain families via CAIP-2 (EVM + Solana + Bitcoin + Cosmos + Tron + TON + Sui + XRPL + Spark + Filecoin + NEAR). v0.27 overhaul shipping Sep 22-28 closes coverage to 11/11 lifecycle ops × 11/11 chain families.
- **bd-team**: Vietnamese DevRel + daily prompts (XRPL v3.6 + GOAT v3.2 + Flare v3.4 prompts current; 15 workspace prompt patches in 9 days as of Jun 28).
- **sui-memory**: live at api.openx.so/v3/memory/marketplace with 7 paid MCP tools (memwal_marketplace_list + memwal_marketplace_query + memwal_remember + memwal_recall + memwal_analyze + memwal_restore + openx_memwal_publish). USDC settlement on Sui testnet. 43/43 Move tests passing.

### Aggregate Pham-controlled surface area

- **Production code**: ~1.05M LOC across 4 monorepos + ~800K markdown
- **Production deployments**: hypermove.dev + api.openx.so/v3/memory/marketplace + 13-229-63-192.sslip.io + npmjs.com/package/n-payment + payment-skill on npm
- **MCP tools**: 23 (xrpl-builder) + 7 (sui-memory) + 4 (n-payment paid-MCP) + 13 (Anthropic Skills standard) = 47+ paid + free MCP surface
- **GitHub repos**: phamdat721701/n-payment + brain-skill + xrpl-builder + xrpl-cli-ng + payment-skill + openx + hypermove-app + sui-memory + signal + bd-team
- **npm packages**: n-payment (765/wk DLs) + payment-skill + @phamnim/web3-webmcp (3 packages × 2 apps × 3 migrations; 107/107 tests)

---

## Part B — Web3 agentic market intelligence (8-segment AutoResearch synthesis)

Synthesizing Q2 2026 signals across all 3 today's daily briefings + Gladium proposal v2 + prior workspace sessions. Each segment carries the 5 most material signals.

### Segment 1 — Payment rails

1. **Coinbase x402 ecosystem**: 165M+ transactions / 69 000 active agents / $50M+ cumulative volume by April 2026 (Coinbase disclosure). 95% of x402 agentic payment value > $1. Default-on-ALL Coinbase Payments APIs Jun 24 (cryptobriefing).
2. **Visa stablecoin settlement program**: $7B run-rate annualized across 9 blockchains + 160+ stablecoin-linked card programs (cryptodaily Jun 24 sustained + Visa investor press 2026 Forum).
3. **WalletConnect Pay**: $46T 2025 stablecoin transaction volume (≈3× Visa annual) per a16z State of Crypto report. 85% of merchant crypto payment volume in stablecoins (techbullion).
4. **Mastercard AP4M (Agent Pay for Machines)**: Jun 10 launch with 30+ launch partners including **Ripple**, Stripe, Coinbase, OKX, Adyen, Ant International, BVNK, Checkout.com, Cloudflare, Tempo.
5. **$33T projected on-chain stablecoin settlement 2026** (2× Visa $16.7T + Mastercard $10.6T combined) per spark.money.

### Segment 2 — Identity

1. **ERC-8004 reputation registry**: deployed 6 chains incl. Celo Mainnet + Sepolia (Jun 4 2026). Identity + Reputation + Validation registries sustained.
2. **Cloudflare PACT (Private Access Control Tokens)**: Jun 22 launch with Mozilla + Chrome + Edge + Shopify co-developers. Planned IETF submission. Standards-layer agent identity.
3. **OPAQUE 3.0 Confidential MCP** (Jun 23 at CC Summit): "first-ever verifiably governed and secure MCP" with cryptographic identity + governance standards + confidential execution.
4. **DigiCert × Google Cloud Independent Trust Validation** (Jun 23-25): PKI-based attestation for confidential compute workloads. Third-party trust validation as Confidential Compute infrastructure.
5. **Coinbase x402 + ERC-8004 cross-ecosystem**: ERC-8004 helpers shipped on 6 chains. Anthropic/Cloudflare/Coinbase composing identity layer.

### Segment 3 — A2A (agent-to-agent) commerce

1. **OPAQUE 3.0 Confidential MCP** (Jun 23): "first-ever verifiably governed and secure MCP" — direct A2A composition target.
2. **Anthropic Agent Skills 345+ packages** (Jun 2026): massive A2A discovery problem; no public benchmark.
3. **Coinbase for Agents** (Jun 11): every Payments API customer accepts agent payments by default; A2A normalized.
4. **OpenAI AgentKit + Evals sunset Nov 30 2026** (Jun 3 announce): 5-month displacement window for A2A successor infrastructure.
5. **xrpl.org/docs/agents/agentic-transactions section LIVE** but standards beneath UNDEFINED — empty quadrant for A2A primitives on XRPL specifically.

### Segment 4 — Trading agents

1. **Kalshi $3.5B/yr volume** (CFTC-approved skill-based prediction markets) — agent trading-adjacent.
2. **Polymarket $1.2B monthly volume** (prediction markets; gambling-adjacent).
3. **OpenLoop loops on Sui** = AI agents trading loop iterations as composable units (Pham's). Distinct from prediction markets.
4. **Phala TEE attestation as trading-environment substrate**: required for adversarial trading + audit trails.
5. **t54.ai XRPL x402 Facilitator** ($5M Ripple-backed seed Feb 2026; Anagram + PL Capital + Franklin Templeton; built first x402 facilitator on XRPL).

### Segment 5 — DeFi agents

1. **DeFi TVL macro -39% YTD sustained $70B** (beincrypto + finbold + newsbtc Jun 27-28). Most DeFi chains contracting.
2. **Bitcoin DeFi aggregate $4.0B** (DefiLlama Jun 28; -2.9% in 3 days). Babylon $3.3B (-14% this week). Bitlayer -5% this week. **BotanIX wound down Jun 10**. **Stacks sBTC $545M sustained**. einnews Jun 17 quote validation: *"general-purpose layer-2 ecosystems are struggling, but bitcoin-backed lending, staking and yield still have demand."*
3. **XRPFi at Flare**: 155M+ FXRP minted + $200M XRP TVL + $440M ecosystem + 3.4M+ DeFi tx + 16.5K users. Largest XRPFi ecosystem in the market.
4. **Firelight on Flare**: 65M FXRP cap activated Jun 28 (correction from Day-1 60.17M); $85.66M TVL = 92.2% utilization; 5.1M FXRP institutional headroom = ~$8M USDC capacity.
5. **Doppler Finance LIVE mainnet on XRPL** (Jun 25): XRP 3.2% APR / RLUSD 8% APR; Fireblocks + BitGo + Copper custody. **SOIL prep**: first regulated yield protocol on XRPL (5-8% fixed APR Treasury-backed) per xrpl-soil.org. **Mystic Morpho USDT vault $22M / 89% util / 13.5% APY** on Flare.

### Segment 6 — Intent / MEV

1. **LiFi Intent (Compact-lock + calls-on-delivery)**: composable atomic cross-chain swipe-bridge-bet pattern. Live with Somnia × LiFi May 25.
2. **Squid Router 100+ chains** integration for RLUSD; cross-chain intent layer.
3. **Wormhole NTT 40+ chains** for RLUSD; cross-chain intent infrastructure.
4. **EigenLayer EigenDA**: hot blob storage + cross-chain intent execution substrate.
5. **Coinbase Agentic Checkout** as intent-based payment execution: every Payments API customer accepts agent payments by default — intent layer normalized for agentic transactions.

### Segment 7 — Portfolio / treasury management

1. **Ripple Prime $200M XRP-collateral facility** with Neuberger Berman (Jun 23 sustained). Higgins XRP-multicurrency-FX-rail narrative (Jun 27-28).
2. **Gumi $86M XRP treasury conversion** (Jun 22 announce). 5-co Japanese cohort: Gumi + Nexon + Remixpoint (1.2M XRP + 1.49M BTC, ¥12.4B revenue eyes) + ANAP Holdings + Convano (per Coingape Jun 26).
3. **Ripple 2,200% YoY tokenized assets surge**: $24.7M start-2025 → $568M end-2025; 3.8B txn lifetime; $1.5T total value moved (TheStreet Jun 26 + Invezz Jun 26). XRPL = #4 RWA chain globally $4.18B.
4. **Alpha Compute Corp Nasdaq:ALP**: $79.2M assets / $23M ARR / GAMEE acquisition complete / $44.4M liabilities. Closest publicly-listed adjacent competitor to Flare FCC (per Jun 27 Flare briefing).
5. **MoneyGram MGUSD modular stablecoin stack on Stellar** (Jun 2 launch sustained): 60M users + 500K retail off-ramp + Bridge (Stripe) + M0 smart contracts + Fireblocks custody.

### Segment 8 — Market theses

1. **Stablecoins are the cross-cutting agentic primitive** — $33T projected 2026 on-chain settlement (2× Visa+Mastercard combined). 85% merchant crypto volume in stablecoins. Multi-chain RLUSD wider than Ethereum (XRPL flippening Jun 25-26-27 widened to $33M gap).
2. **Confidential compute is the trust substrate** — Linux Foundation CC Summit 400+ attendees Jun 23-24 + OPAQUE 3.0 + DigiCert × Google Cloud + Cloudflare PACT + Apple PCC + NVIDIA × HPE + Google Cloud G4 Blackwell. 8-pillar industry-week convergence sustained 2nd consecutive week.
3. **Agent benchmarking is the empty quadrant** — Anthropic Skills 345 packages with no public benchmark; OpenAI AgentKit Evals sunset Nov 30; 26 000-agent supply-chain attack Jun 24; LMSYS Chatbot Arena 100K weekly (no R2E). Gladium.gg fills this empty quadrant (per Gladium v2 proposal Jun 28).
4. **Bitcoin-backed (NOT general-purpose Bitcoin L2) is the surviving BTCFi sub-cohort** — BotanIX wound down Jun 10; Bitlayer -5% week; Stacks sBTC $545M + Babylon $3.3B (-14% week) sustained. HyperMove sits in NEW sub-cohort C (Bitcoin-secured + Bitcoin-backed AI agent payment) per Jun 28 GOAT v3.2 patch.
5. **Skill-based competition is regulatorily distinct from gambling** — chess.com + esports + Kalshi CFTC-approved precedents. Gladium.gg + agent tournaments + bracket prediction contests sit in this carve-out.

### What we know as of Jun 28 (synthesis)

| Category | Total addressable signal |
|---|---|
| Agentic payment volume | $165M+ x402 cumulative (Coinbase Apr 2026); $7B/yr Visa stablecoin run-rate; $46T 2025 WalletConnect total |
| Agent active users | 69K+ Coinbase x402; 100K weekly LMSYS Chatbot Arena; 345 Anthropic Skills; 26 000 affected by supply-chain attack |
| Stablecoin macro | $33T projected 2026 settlement; 85% merchant crypto in stablecoins; RLUSD $1.7B mcap (rank #8 globally) |
| Confidential compute | 8-pillar industry-week sustained 2nd week; CC Summit 400+ attendees; OPAQUE 3.0 Confidential MCP; Apple PCC + NVIDIA + Google Cloud G4 Blackwell |
| BTCFi sub-cohorts | A struggling (BotanIX wound down, Bitlayer -5%) / B Bitcoin-backed has demand (Babylon $3.3B, Stacks $545M) / C NEW class (HyperMove + GOAT) |
| Empty quadrants | Agent benchmarking (Gladium thesis) + Bitcoin-secured AI agent payment (HyperMove thesis) + Confidential MCP (n-payment paid-MCP thesis) + XRPL agentic transactions standards (n-payment + XLS-x402 thesis) |

**Pham's 6-product portfolio composes with 6 of 8 segments natively** (Payment rails ✓ + Identity ✓ + A2A ✓ + DeFi ✓ + Intent ✓ + Portfolio/treasury ✓; Trading agents partial; Market theses ✓).

---

## End of source state + market intelligence.

**See [`02-ecosystem-growth-and-xrpl-analysis.md`](./02-ecosystem-growth-and-xrpl-analysis.md) for the ecosystem-growth role definition + XRPL deep-dive applied analysis + Gstack 15-frame scoring + implications for Pham's products.**
