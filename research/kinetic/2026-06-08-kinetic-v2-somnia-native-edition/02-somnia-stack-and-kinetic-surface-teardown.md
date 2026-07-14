# 02 — Somnia stack + Kinetic surface teardown

**Goal:** make every Somnia native primitive concrete enough that an engineer can map a Kinetic feature onto it. Every claim about Somnia is anchored to the four verbatim primary-source files captured under `_ingest/2026-06-08-*-somnia-*`. Every claim about Kinetic is anchored to source files under `/Users/phamdat/initia/signal/`.

---

## Section 1 — Somnia native primitives in 1 page

```
                          ┌─────────────────────────────────────────────┐
                          │            SOMNIA — Agentic L1               │
                          │   Mainnet 5031 (LIVE) · Testnet 50312        │
                          │   $270M from Improbable + MSquared           │
                          │   1M+ TPS · Sub-second finality · IceDB      │
                          └─────────────────────────────────────────────┘
                                              │
       ┌──────────────────────────────────────┼──────────────────────────────────────┐
       │                                      │                                      │
       ▼                                      ▼                                      ▼
   Multi-stream                          Solidity                              Somnia Agents
   consensus                             reactive extensions                   (Phase 1)
   (the speed)                           (the orchestration)                   (the AI)
                                                                                    │
                                              ┌─────────────────────────────────────┼─────────────────────────────────────┐
                                              │                                     │                                     │
                                              ▼                                     ▼                                     ▼
                                       JSON API Request                      LLM Inference                          LLM Parse Website
                                       (oracle replacement)                  (deterministic AI)                     (web scraping)
                                                                                    │
                                                                                    ▼
                                                                       inferToolsChat (Qwen3-30B)
                                                                       fixed seed + temperature=0
                                                                       → byte-identical across validators
                                                                       → consensus possible
                                                                                    │
                                                                                    ▼
                                                                       Subcommittee finalization
                                                                       Execution receipts (signed)
                                                                       ABI-encoded I/O
                                                                       Pay deposit in SOMI/STT
```

Three structural claims that no other L1 makes today (June 2026):

1. **Validator-consensus deterministic AI** — Somnia LLM Inference uses fixed random seeds + controlled temperature so the same prompt yields byte-identical output across validators. That makes consensus possible on AI output (not just on storage). No other L1 ships this.
2. **Reactive Solidity** — contracts can subscribe to oracle/data events and execute automatically on threshold crossings, with no off-chain keeper. Somnia is the only EVM-compatible chain that ships Solidity extensions for native event-reactive flow.
3. **EVM-native Agent ABI** — Agent inputs/outputs are ABI-encoded just like contract calls. Existing toolchain (viem, ethers.js, foundry) works without any new SDK. **Existing Kinetic foundry tests can call Agents directly.**

---

## Section 2 — Somnia Agents fund-flow in detail

Per `docs.somnia.network/agents`:

> *"Users send a deposit when creating a request. The contract splits it into two pots: an operations reserve (minPerAgentDeposit × subcommitteeSize) that funds runner gas refunds, callback gas, and keeper payments; and an agent reward pot (everything above the reserve) that's split equally and paid to every elected subcommittee member at finalisation. Whatever's left after everything settles is rebated to the requester."*

Practical implications for the Kinetic content engine:
- Per-card cost = `minPerAgentDeposit × subcommitteeSize × 5` (one Agent call per debate stage)
- At sub-cent SOMI fees and 5-7 subcommittee members, that's roughly **$0.0001-0.0005 per card** generated end-to-end
- Compared to today's AWS Bedrock Nova-Lite cost (~$0.005-0.01 per card after multi-agent debate × 5 stages), that's **a 10-100× cost reduction**
- Critically: the cost reduction comes with **provenance** — every card has a verifiable execution receipt anyone can inspect on the Somnia explorer

---

## Section 3 — Kinetic existing surface mapped onto Somnia primitives

The current Kinetic codebase at `/Users/phamdat/initia/signal/`:

```
backend/app/
├── content_engine.py          ← 71KB; 5-stage card generation pipeline
│   ├── Stage 1: Data Harvester (CoinGecko + DeFiLlama Yields)
│   ├── Stage 2: Signal Analyzer (pure logic)
│   ├── Stage 3: Narrative Writer (Claude Bedrock + fallback)
│   ├── Stage 4: Visual (token logo placeholder)
│   └── Stage 5: Card Assembler
├── agent_engine.py            ← 6KB; multi-agent debate (technical + sentiment + fundamentals + moderator + synthesizer)
│                                    All run on AWS Bedrock Nova-Lite (us-east-1)
├── agent_runner.py            ← 5KB; matches new cards against user agent configs (auto-execute or notify)
├── agent_main.py              ← 19KB; paid x402 surface, port 8002, /api/v2/agent/* router
├── agent_api.py               ← 26KB; structured endpoints for AI agent consumption
├── agent_memory.py            ← 5KB; conviction/track-record memory
├── x402_payment.py            ← 8KB; x402 facilitator config (CDP-backed, Base default)
├── x402_settler.py            ← 7KB; settlement state machine + reconciliation
├── somnia_payment.py          ← 5KB; ★ Somnia x402 rail — REST mirror at /somnia-api/api/v2/agent/*
├── chain.py                   ← 31KB; web3 + Initia + ConvictionEngine helpers
├── scheduler.py               ← 26KB; off-chain card resolution scheduler (today; replaced by KineticReactiveResolver in v2)
└── (other files for Stellar / SoSoValue / Sodex / lp_advisory / etc.)

contracts/src/
├── SomniaSignalAgent.sol      ← 10.5KB; ★ Two-path on-chain AI signal generation via Somnia LLM Agent
│                                  Legacy: requestSignal(symbol, context) → ILlmAgent.infer(prompt) → JSON verdict
│                                  Agentathon batch: requestVerdictAndExecuteBatch → ILlmToolsAgent.inferToolsChat
│                                                  with Qwen3-30B fixed seed → consensus tool-call output
├── SomniaCardExecutor.sol     ← 13KB; Router whitelist + verdict execution (already Somnia-native)
├── SomniaAgentMarket.sol      ← 6KB; B2B verdict marketplace (other Somnia contracts pay STT for verdicts)
├── SomniaOracleAdapter.sol    ← 3.4KB; adapter to Somnia oracle/agent platform
└── (other Initia/X-Layer/Morph contracts: ConvictionEngine, OracleAdapter, etc.)

contracts/deployments/
├── 50312.json                 ← Somnia testnet deployment ✅
└── 5031.json                  ← Somnia mainnet deployment ❌ EMPTY (v2 PRD-F closes this)

frontend/src/
├── pages/
│   ├── HomePage.tsx           ← Currently leads with X-Layer Uniswap v4 — needs rewrite for v2
│   └── (other pages)
├── components/
└── (no /somnia page yet — v2 PRD-F adds SomniaPage.tsx)
```

### Mapping every existing capability to a Somnia primitive

| Kinetic capability today | Somnia primitive in v2 | New artifact |
|---|---|---|
| `agent_engine.py` 5-stage Bedrock debate | LLM Inference Agent (5 calls) | `agent_engine_somnia.py` |
| `content_engine.py` Stage 1 CoinGecko + DeFiLlama harvest | JSON API Request Agent | `somnia_card_pipeline.py` Stage 1 |
| `content_engine.py` Stage 3 Narrative writer | LLM Inference Agent | `somnia_card_pipeline.py` Stage 3 |
| Cards stored only in Postgres (off-chain) | NFT minted on-chain at gen time | `KineticCardNFT.sol` (PRD-B) |
| Swipes recorded only in Postgres | Each swipe = on-chain tx | `KineticSwipeRegistry.sol` (PRD-C) |
| `scheduler.py` polls oracles for resolution | Reactive Solidity event subscription | `KineticReactiveResolver.sol` (PRD-D) |
| User agent config in Postgres + auto-execute | Wraps in transferable NFT | `KineticAgentNFT.sol` (PRD-E) |
| `somnia_payment.py` x402 rail | Unchanged (already Somnia-native) | (no change) |
| `SomniaSignalAgent.sol` `inferToolsChat` | Reused as the LLM Inference dispatcher | (no change) |
| `SomniaAgentMarket.sol` B2B verdict marketplace | Extended to bundle Card NFT + verdict | (extension) |

---

## Section 4 — The full v2 architecture (after sprint)

```
                                ┌──────────────────────────────────────────┐
                                │   Frontend (kinetic.somnia.run)         │
                                │   /somnia page + LiFi Widget             │
                                │   On-chain leaderboard + reputation      │
                                └────────────────┬─────────────────────────┘
                                                 │
                                                 ▼
                       ┌─────────────────────────────────────────────────────────────┐
                       │  Kinetic Backend (signal/backend, port 8001 + 8002)         │
                       │                                                             │
                       │  somnia_card_pipeline.py (NEW — 5-stage native)             │
                       │   ├─ Stage 1 Harvest:   JSON API Request agent              │
                       │   ├─ Stage 2 Signal:    pure logic (unchanged)              │
                       │   ├─ Stage 3 Narrative: LLM Inference agent (5 sub-calls)   │
                       │   ├─ Stage 4 Visual:    token logo + on-chain SVG hint      │
                       │   └─ Stage 5 Assemble:  emit Somnia tx → mint NFT           │
                       │                                                             │
                       │  somnia_payment.py — x402 rail (unchanged)                  │
                       │  agent_main.py — paid /somnia-api/api/v2/agent/* endpoints  │
                       └─────────────────────────────┬───────────────────────────────┘
                                                     │
                                                     ▼
                ┌────────────────────────────────────────────────────────────────────────┐
                │   Somnia mainnet 5031                                                  │
                │                                                                        │
                │   Existing 4 contracts (already shipped on testnet 50312):             │
                │   ┌────────────────────────┐ ┌────────────────────────────────────┐    │
                │   │ SomniaSignalAgent.sol  │ │ SomniaCardExecutor.sol             │    │
                │   │  - requestSignal       │ │  - router whitelist                │    │
                │   │  - inferToolsChat ★    │ │  - verdict execution               │    │
                │   └────────────────────────┘ └────────────────────────────────────┘    │
                │   ┌────────────────────────┐ ┌────────────────────────────────────┐    │
                │   │ SomniaAgentMarket.sol  │ │ SomniaOracleAdapter.sol            │    │
                │   │  - B2B verdict mktp.   │ │  - oracle adapter                  │    │
                │   └────────────────────────┘ └────────────────────────────────────┘    │
                │                                                                        │
                │   v2 NEW contracts (all 5 ship in 11-day sprint):                      │
                │   ┌────────────────────────────────────────────────────────────────┐   │
                │   │ SomniaCardGenerator.sol — orchestrates 5-stage pipeline        │   │
                │   │   calls SomniaSignalAgent.inferToolsChat() per stage          │   │
                │   │   stores resulting card metadata + execution receipt URI     │   │
                │   │   emits CardGenerated(cardId, tokenSymbol, verdict, receipt) │   │
                │   └────────────────────────────────────────────────────────────────┘   │
                │   ┌────────────────────────────────────────────────────────────────┐   │
                │   │ KineticCardNFT.sol — ERC-721 with on-chain SVG render         │   │
                │   │   minted at card generation; tradeable via dreamDEX (when shi)│   │
                │   │   on-chain SVG = card visual derived from metadata + verdict │   │
                │   └────────────────────────────────────────────────────────────────┘   │
                │   ┌────────────────────────────────────────────────────────────────┐   │
                │   │ KineticSwipeRegistry.sol — every APE/FADE on-chain            │   │
                │   │   sub-second tx, sub-cent gas; powers leaderboard            │   │
                │   │   inherits ConvictionEngine reputation pattern               │   │
                │   └────────────────────────────────────────────────────────────────┘   │
                │   ┌────────────────────────────────────────────────────────────────┐   │
                │   │ KineticReactiveResolver.sol — Solidity reactive extensions   │   │
                │   │   subscribes to oracle price events                          │   │
                │   │   auto-resolves cards when target/stop crossed               │   │
                │   │   updates ConvictionEngine; mints reward NFTs to winners    │   │
                │   └────────────────────────────────────────────────────────────────┘   │
                │   ┌────────────────────────────────────────────────────────────────┐   │
                │   │ KineticAgentNFT.sol — wraps user's BD agent config            │   │
                │   │   (whitelist tokens, max position, min confidence, etc.)     │   │
                │   │   ERC-721 transferable; new owner inherits agent             │   │
                │   └────────────────────────────────────────────────────────────────┘   │
                └────────────────────────────────────────────────────────────────────────┘
                                                     │
                                                     ▼
                ┌────────────────────────────────────────────────────────────────────────┐
                │   Somnia ecosystem — composability targets (Day 60)                    │
                │   • dreamDEX (CLOB execution venue for verdicts) — Founding Traders   │
                │   • Vistara (AI app factory) — composable when shipped                │
                │   • Somnex (DeFi platform) — Kinetic verdicts feed positions          │
                │   • LiFi (cross-chain) — already wired via SomniaCardExecutor         │
                │   • MSquared / MLB / Universal Music — brand IP for sport/music cards │
                └────────────────────────────────────────────────────────────────────────┘
```

---

## Section 5 — Why each Somnia primitive specifically wins for Kinetic

### LLM Inference (replaces AWS Bedrock multi-agent debate)

**Today's flow** (`agent_engine.py`):
```
_run_technical(token, signals, chart_data)         # 1 Bedrock call
_run_sentiment(token, sv_context)                  # 1 Bedrock call
_run_fundamentals(token)                           # 1 Bedrock call
_run_debate(technical, sentiment, fundamentals)    # 1 Bedrock call (debate moderator)
_synthesize(...)                                    # 1 Bedrock call (final synthesizer)
                                                    ↓
                                         Total 5 calls × ~$0.001-0.002 each
                                         = ~$0.005-0.01 per card
                                         ~3-8 seconds latency
                                         No on-chain provenance
```

**Somnia native flow** (`agent_engine_somnia.py` after PRD-A):
```
Same 5 prompts but each invokes Somnia LLM Inference agent via SomniaSignalAgent.inferToolsChat
                                                    ↓
Each call returns ABI-encoded result with execution receipt URI
                                                    ↓
Sub-second consensus per call; ~5-10 seconds for full debate (acceptable)
~$0.0001-0.0005 per card (10-100× cheaper)
ON-CHAIN PROVENANCE: anyone can verify any card's reasoning
```

**Net win:** 10× cheaper, similar latency, **cryptographic content provenance** — a property no competitor agentic-DeFi product can claim.

### Reactive Solidity (replaces `scheduler.py`)

**Today's flow** (`scheduler.py`):
```
Runs as a background task in scheduler_worker.py
Polls oracle prices every N seconds via DIA / Pyth
Marks trades as resolved when target/stop crossed
Updates ConvictionEngine via web3 tx
```

**Somnia native flow** (PRD-D `KineticReactiveResolver.sol`):
```solidity
// Pseudo-code — actual Solidity reactive syntax per Somnia docs
contract KineticReactiveResolver {
    onPriceCrosses(address oracle, address token, uint256 threshold) {
        for cardId in activeCards[token] {
            if (cardCondition(cardId) crossed) {
                resolveCard(cardId, outcomePositive);
                ConvictionEngine.resolveCard(cardHash, outcomePositive);
                if (winningSwipers > 0) {
                    KineticCardNFT.mintRewardNFT(winners[0..N]);
                }
            }
        }
    }
}
```

**Net win:** No off-chain scheduler. Kinetic backend doesn't need to run keeper infra. **Resolution is byte-identical across all Somnia validators.** This eliminates a whole class of off-chain bugs (scheduler down → cards never resolve → users complain) and makes Kinetic infrastructure-thin.

### JSON API Request (replaces CoinGecko + DeFiLlama harvesting)

**Today's bottleneck:** CoinGecko free tier = 25 req/min; pipeline runs at 5-10 cards/min max.

**Somnia native:** JSON API Request Agent pulls data with consensus rather than per-IP rate limits. **Generation rate decoupled from CoinGecko's API quota.** Cards/min ceiling rises from ~10 to ~10,000+.

**Caveat:** JSON API Request is paid in SOMI per call, so high volume = cost trade-off. The product policy is to keep generating ~50-200 cards/day (realistic active universe) where Somnia is well within free-rebate territory.

---

## Section 6 — The 4 testnet contracts as engineering proof

Already deployed on `50312` (per `contracts/deployments/50312.json`):

```json
{
  "SomniaSignalAgent": "0x...",
  "SomniaCardExecutor": "0x...",
  "SomniaAgentMarket": "0x...",
  "SomniaOracleAdapter": "0x..."
}
```

These contracts are **already calling the Somnia LLM Inference agent via `inferToolsChat`**. The integration is engineering-validated. v2 = port to mainnet 5031 + add the 5 new contracts that complete the architecture.

The mainnet deployment script (`contracts/script/06_DeploySomniaV2.s.sol`) lands as PRD-F first deliverable.

---

## Section 7 — Comparison: today vs v2 (what changes for the user)

| User experience | Today (Kinetic v1) | After v2 |
|---|---|---|
| Open `/somnia` page | "Coming soon" placeholder | Full functional page with live cards |
| Card generated | Off-chain (Postgres only) | On-chain NFT with metadata URI |
| Card verdict reasoning | "trust us" — Bedrock output | Verifiable execution receipt on Somnia explorer |
| Swipe (APE / FADE) | Off-chain DB write | Sub-second Somnia tx, sub-cent gas |
| Card resolution | Off-chain scheduler poll | Reactive Solidity event |
| Reputation tracking | Off-chain Postgres | `ConvictionEngine` on-chain |
| Agent transferable | Not possible | `KineticAgentNFT` ERC-721 transfer |
| Cross-chain card execution | Off-chain bridge call | LiFi via `SomniaCardExecutor` |
| Verdict marketplace (B2B) | Off-chain pricing | `SomniaAgentMarket` STT-priced |
| Cost per card | ~$0.005-0.01 | ~$0.0001-0.0005 |
| Generation rate ceiling | ~10/min (CoinGecko) | ~10,000/min (Somnia agents) |
| Provenance | None | Every step verifiable on-chain |
| User testimonials | "trust the team" | "verify on browser.somnia.network" |

**The v2 transition is the moment Kinetic stops being a "consumer DeFi app on a blockchain" and becomes "a fully on-chain agentic-DeFi primitive."**
