# 01 — Source Summary: Latest Somnia Agents + LiFi State (June 10 2026)

**Sources:** brain-skill ingest of [`docs.somnia.network/agents`](https://docs.somnia.network/agents) + [`docs.li.fi/`](https://docs.li.fi/) — both ingested 2026-06-10T07:42:33Z.

---

## Somnia Agents — what's true today

### Status

- **Mainnet**: chainId **5031** (LIVE)
- **Testnet**: chainId **50312** (LIVE)
- **Phase**: Phase 1 — *curated set of core Agents available*. Phase 2 (custom user-defined Agents) launches **2026** (no firm date yet; "later in 2026" per docs).

### What Somnia Agents are

> *Decentralized, sandboxed compute containers. Like AWS Lambda or Google Cloud Run, but with blockchain auditability, reactivity, and security.*

Three base agent types currently available:
1. **JSON API Request** — query any internet API, bring data on-chain with consensus
2. **LLM Inference** — run validator-consensus deterministic LLMs (Qwen3-30B, fixed seed, controlled temperature → byte-identical outputs across nodes)
3. **LLM Parse Website** — extract structured data from URLs

### Critical primitives (the differentiation)

1. **Validator-consensus AI**: a majority of nodes must reach consensus on the result; subjective intermediate-step "receipts" are signed manifests but final result is consensus-determined. **No other L1 ships this in production.**
2. **EVM-Native ABI Schema**: Agents are invoked via HTTP POST with ABI-encoded inputs/outputs — the same encoding as a normal contract call. viem / ethers.js / Solidity ABI encoders work directly.
3. **Reactive Solidity** (mentioned in prior sessions): Solidity contracts can subscribe to Agent results and react atomically.
4. **SOMI/STT payment model**: requester sends a deposit on `createRequest`. Contract splits it into:
   - **Operations reserve** = `minPerAgentDeposit × subcommitteeSize` — funds runner gas, callback gas, keeper payments
   - **Agent reward pot** = everything above the reserve, split equally among elected subcommittee at finalization
   - **Rebate** = whatever's left after settlement returns to the requester

### Use cases Somnia explicitly markets

Per the Agents overview page:

> *Sports scores for prediction markets*
> *Markets with AI resolution*
> *Dynamic NFT descriptions*
> *Content moderation decisions*

**Two of those four are exactly what Kinetic does today.** Kinetic v3 is the canonical category exemplar.

---

## LiFi — what's true today

### Position

> *LI.FI is the routing and execution layer that connects any application to all on-chain liquidity across chains, bridges, DEXs, solvers, and yield protocols through a single integration.*

### Aggregations

LiFi sits between an application and the fragmented liquidity landscape:

| Surface | What it covers |
|---|---|
| **Bridges** | All major bridge protocols (Hop, Stargate, Across, Wormhole, Synapse, …) |
| **DEX aggregators** | Per-ecosystem aggregators (1inch, Paraswap, Uniswap X, …) |
| **Solvers** | Intent-based solver networks |
| **Perp orderbooks** | Cross-chain perp DEX integrations |
| **Yield protocols** | Money markets and yield venues |
| **Token mapping** | Canonical mapping handles USDC ↔ USDC.e ↔ wrapped variants |

### Core capabilities (named in Jun 10 2026 ingest)

1. **Same-chain swaps**
2. **Cross-chain swaps & bridging**
3. **Cross-chain contract calls**
4. **Multi-step transaction flows** (bridge → swap → zap → deposit)
5. **Finding and buying perps**
6. **Finding and zapping into yield opportunities**

### Targets explicitly named

- Wallets & Wallet-as-a-Service
- Exchanges & trading desks
- Fintechs, neobanks & Banking-as-a-Service
- DeFi applications
- On-ramp / off-ramp providers
- **AI agents executing on-chain** ← LiFi explicitly names this user

### Integration surfaces

- **JavaScript/TypeScript SDK** — full control over routes, execution, token management
- **REST API** (`https://li.quest/v1/...`) — fetch quotes, execute transfers, track status
- **Widget** — drop-in cross-chain swap/bridge UI

### Somnia integration status

**Live since May 25 2026.** Verified via:
- `li.fi/knowledge-hub/bringing-cross-chain-liquidity-to-somnia-powered-by-li.fi` (announcement)
- `somnia.network/ecosystem` (LiFi listed as ecosystem partner)
- Somnia chainId 5031 expected in `https://li.quest/v1/chains` (verify at sprint kickoff)

---

## AutoResearch refresh — June 2026 agentic state (relevant slices only)

### Prediction-market segment

- **Polymarket**: largest prediction market by volume; not on Somnia, no agentic SDK.
- **Augur (revival projects)**: niche, no agent surface.
- **Prophecy.social**: lives on Somnia mainnet 5031. Kinetic's `KineticProphecyBridge.sol` reads from this. Sports / crypto / politics / culture markets.
- **Limitless**: BTC-themed prediction market, off-chain settlement.

**The agentic-prediction-market category on Somnia: Prophecy.social + Kinetic = the entire universe.** And Kinetic is the only one with the swipe-card UX layer.

### Cross-chain UX segment

- **Across**: intent-based bridge, fast finality. Not Somnia-integrated.
- **Wormhole**: NTT live on 5 EVMs. Not Somnia-integrated.
- **LiFi**: live on Somnia (May 25 2026). Routing layer atop bridges + DEXs.
- **DeBridge**: alternative aggregator. Not Somnia-integrated.

**Of the cross-chain aggregators, only LiFi has shipped Somnia integration.** First-mover advantage = real.

### Prediction-card / swipe UX category

- **Polymarket Mobile**: read-only swipe browse, no agentic verdicts.
- **Manifold Markets**: no swipe UI.
- **Kinetic**: swipe APE/FADE on a prophecy market with validator-consensus AI verdict. **Solo category.**

---

## What this teardown means for the v3 thesis

Three primitives converge in mid-June 2026:

1. **Somnia validator-consensus AI** (Phase 1, live) — Kinetic already calls this in `SomniaSignalAgent.sol`
2. **Kinetic prediction-card mode** (Jun 9, live) — `prophecy_card_pipeline.py` + `KineticProphecyBridge.sol`
3. **LiFi cross-chain layer with named "AI agents on-chain" target** — live on Somnia since May 25

The v3 wedge composes all three: a **`PredictionCardLiFiExecutor.sol`** that takes a LiFi Intent's call-on-delivery callback, runs the swipe through `SomniaCardExecutor.batchExecuteFromQueue`, and binds to Prophecy via `KineticProphecyBridge.bindMarketToCard` — atomic, one user signature, validator-consensus AI verdict during the swipe.

**The 2026-06-03 session planned `CrossChainCardExecutor` but did not ship it.** This session resequences and extends it with the prediction-card-specific binding.
