# 01 — Build With All Current Products (Arbitrum Ecosystem Synthesis)

> **Context:** Comprehensive architectural brainstorm and product-matching matrix mapping Arbitrum's September 25, 2026 verified signals (Priority Gas Auctions, Fast Feed, Stylus 96 KB WASM limit, BoLD dispute protocol, and Robinhood Chain AEP revenue) across all 12 workspace products documented in [`_brain/product-state.md`](../../../_brain/product-state.md).

---

## 1. Executive Product Matching Matrix

| Product | Role | Current State | Arbitrum Catalyst (Sep 2026) | Concrete Build Action |
|---|---|---|---|---|
| **OpenX** | CORE | Mainnet live (`fhe-ai-context`) | Priority Gas Auctions (PGA) + Fast Feed | Deploy sub-block liquidation sentinel listening to Fast Feed; execute de-risking repayments via PGA bidding. |
| **n-payment SDK** | CORE | v0.31.0 live (`main`) | Stylus 96 KB WASM limit + PGA fees | Integrate `ArbitrumRolloverSessionGuard` Rust WASM contract (91.5% gas cut); add PGA priority fee estimator to `fetchWithPayment()`. |
| **HyperMove** | CORE | v0.1.0 live (`hypermove-app`) | Fast Feed + Stylus WebMCP tools | Expose `arbitrum_fast_feed_stream` and Stylus WASM contract invocation tools over WebMCP; instant execution telemetry. |
| **OpenX-S** | VARIANT | Stellar fork design | Orbit cross-chain liquidity bridge | Build cross-chain proof-of-reserve bridge between Stellar MGUSD and Arbitrum One native USDC / RLUSD. |
| **Kinetic** | LIGHTHOUSE | Signal app | PGA deterministic sub-block latency | Deploy high-frequency prediction card settlement on Arbitrum One using PGA priority inclusion. |
| **brain-skill** | SDK | v0.3.0 live | Arbitrum governance & Stylus specs | Automate ingestion of Arbitrum DAO proposal telemetry (`arbitrumhub.io`) and Stylus v0.6+ SDK docs. |
| **openx-builder-skill** | SDK | AutoAgent seller harness | Stylus Rust agent scaffolding | Add `openx-stylus-starter` template for publishing Rust/WASM agents to OpenX marketplace. |
| **payment-skill** | SDK | v2.1.0 (DeFi backtester live) | Aave v3 Arbitrum ($505M) + Morpho Blue | Hook backtester into Arbitrum Aave v3 and Morpho markets to simulate rollover execution under volatile base fees. |
| **agent-payment** | SDK | v3.0.0 live | Stylus session key signing | Add Stylus WASM session key authenticator to the standard agent runtime. |
| **test-payment** | EXAMPLE | v1.0.0 live | Interactive tutorial | Build interactive demo script demonstrating Arbitrum PGA priority bidding and Stylus session guard invocation. |
| **openx-deep-research-analyst** | LIGHTHOUSE | ADK agent scaffold | Robinhood Chain AEP revenue surge | Deploy automated ArbitrumDAO treasury monitor tracking Orbit chain revenue contributions (10% AEP fee). |
| **OverGuild** | COMMUNITY | Portfolio live | Stylus developer surge in APAC | Publish "Building Rust Smart Contracts on Arbitrum Stylus (96 KB Masterclass)" tutorial for APAC/Vietnam devs. |

---

## 2. Deep Dives: Core Products

### 1. OpenX (CORE) — Sub-Block Fast Feed Sentinel & 96 KB Stylus Verifier

#### The Architectural Opportunity
OpenX is the decentralized App Store for AI agents, anchoring autonomous position statements (APSD-L v2.1) across Aave v3, Morpho Blue, and Compound on Arbitrum One. Two major September 2026 Arbitrum upgrades revolutionize OpenX's execution layer:

1. **Pre-emptive Liquidation Protection via Fast Feed + PGA:**
   - *Problem:* In volatile markets, lending liquidations on Arbitrum One are dominated by MEV searchers using transaction frontrunning, leaving borrowers with 5–10% liquidation penalties.
   - *Solution:* OpenX's sentinel daemon subscribes directly to Arbitrum's newly launched **Fast Feed** websocket. When an oracle update or collateral dip threatens a user's health factor ($HF < 1.05$), the sentinel detects the state change sub-block before it propagates to public RPCs.
   - The sentinel instantly formats a de-risking debt repayment or collateral rebalance and submits it with a **Priority Gas Auction (PGA)** bid. Because 97% of PGA fees go to the DAO treasury rather than private searcher bundles, OpenX can predictably buy priority execution to save user funds.

2. **Monolithic 96 KB Stylus Statement Verifier:**
   - *Problem:* Verifying zero-knowledge proofs (Groth16 / BN254) and multi-signature statements on EVM Solidity consumes 150,000–250,000 gas, creating an expensive verification tax. Previously, Stylus's 24 KB contract size limit prevented bundling cryptographic curves and statement state into a single contract.
   - *Solution:* Under the new **96 KB limit**, OpenX compiles `OpenXStatementVerifier.rs` directly to WASM. It houses the entire BN254 pairing engine, Merkle tree verifier, and health-factor arithmetic in a single binary. Execution gas drops from ~200k to **<18k gas** (>90% reduction), making per-query statement verification virtually frictionless.

```
[Borrower Position on Aave v3 Arbitrum]
                  │
                  ▼ (Real-time state)
       [Arbitrum Fast Feed] (Sub-block websocket)
                  │
                  ▼ (Trigger: Health Factor < 1.05)
      [OpenX Sentinel Daemon]
                  │
                  ├──► Calculates optimal debt payoff (1-Click Rollover)
                  ├──► Queries PGA priority fee histogram
                  │
                  ▼ (Submit tx with maxPriorityFeePerGas)
      [Arbitrum One Sequencer (PGA)] ──► Priority Execution (Ahead of MEV)
                  │
                  ▼ (Verify & Anchor)
[Stylus 96 KB WASM Statement Verifier] ──► <18k gas cryptographic proof
```

---

### 2. n-payment SDK (CORE v0.31.0) — Stylus Session Guards & PGA Dynamic Bidding

#### The Architectural Opportunity
`n-payment` provides a chain-agnostic payment SDK allowing autonomous agents to execute `fetchWithPayment(url)` across 27 chains. Arbitrum One is our primary EVM settlement highway.

1. **PGA-Aware Transaction Submission:**
   - Update `n-payment`'s EVM transaction dispatcher. Previously, `fetchWithPayment` relied on standard EIP-1559 `maxPriorityFeePerGas` heuristics. With Arbitrum's transition from Timeboost to PGA on September 24, priority fees determine direct queue placement.
   - Introduce an optional parameter in `n-payment`:
     ```typescript
     const res = await fetchWithPayment(endpoint, {
       priority: 'urgent', // Bids top-decile PGA fee for sub-second inclusion
       network: 'arbitrum-one',
     });
     ```

2. **Native Stylus Session Guard (`ArbitrumRolloverSessionGuard`):**
   - Incorporate the Rust-based Stylus session guard developed in [`08-arbitrum-stylus-rust-session-guard.md`](../../../research/cross-product/2026-09-20-scale-ai-playbook-onchain-labeling-defi-rollover-context-pipeline/08-arbitrum-stylus-rust-session-guard.md).
   - An agent holding an ephemeral session key can execute recurring micropayments, collateral top-ups, and yield harvests up to predefined spending limits ($1,000/day, max 5 tx/hour) without prompting the master wallet.
   - Stylus executes this authorization in **12,400 gas** vs **142,000 gas** for Gnosis Safe + ERC-4337 Solidity modules (91.3% gas reduction).

---

### 3. HyperMove (CORE v0.1.0) — WebMCP Arbitrum Suite & Fast Feed Streamer

#### The Architectural Opportunity
HyperMove bridges web3 dApps to AI agents via WebMCP and the Dream Cycle memory extraction engine.

1. **WebMCP Arbitrum Fast Feed Streamer:**
   - HyperMove can deploy an official Arbitrum WebMCP server:
     - `arbitrum_get_pga_priority_fee`: Returns live 10th, 50th, and 90th percentile priority fee bids from recent blocks.
     - `arbitrum_fast_feed_subscribe`: Opens a server-sent event (SSE) stream delivering confirmed transaction receipts to the agent in real time.
     - `arbitrum_stylus_call`: Executes low-level calls to Stylus WASM contracts with automatic ABI decoding.

2. **Dream Cycle REM Extraction on Arbitrum Lending:**
   - Agents executing borrow-rate rollovers on Arbitrum feed execution logs into HyperMove's Dream Cycle.
   - The DeepSeek V4 Flash REM extraction module distills operational lessons (e.g. "PGA bids above 0.15 Gwei achieved 100% block inclusion during high volatility; bids below 0.05 Gwei delayed execution by 2 blocks") directly into persistent agent memory.

---

## 3. Deep Dives: SDK, Community & Variant Products

### 4. payment-skill (SDK v2.1.0) — Arbitrum DeFi Lending Backtester
- `payment-skill` recently added a read-only DeFi position backtester (`feat: add read-only DeFi position backtester`, commit `2.1.0`).
- **Arbitrum Integration:** Connect the backtester to Arbitrum One's Aave v3 pool ($505M TVL) and Morpho Blue markets. Allow agent developers to backtest automated debt rollover strategies using historical Arbitrum interest rate volatility and PGA priority fee spikes.

### 5. openx-builder-skill (SDK) — Stylus Agent Boilerplate
- Package a new CLI command: `npx openx-builder init --template stylus-rust`.
- Scaffolds a complete Rust/WASM smart contract project tailored for Arbitrum Stylus (configured for the 96 KB size limit, `stylus-sdk v0.6+`, and pre-integrated with OpenX statement reporting).

### 6. openx-deep-research-analyst (LIGHTHOUSE) — Orbit & AEP Financial Radar
- The Google ADK-powered deep research analyst agent can continuously track ArbitrumDAO's revenue inflows from Orbit chains under the Arbitrum Expansion Program (AEP).
- Parses on-chain fee distributions from Robinhood Chain, ApeChain, and Degen Chain, projecting quarterly DAO cash flows and publishing automated financial reports to OpenX Portal.

### 7. OverGuild (COMMUNITY) — APAC Stylus Developer Onboarding
- OverGuild is our developer community and educational gateway in APAC (HCMC/Vietnam).
- With the Stylus 96 KB upgrade and active "Stylus Sprint" foundation grants, OverGuild can host a dedicated technical workshop:
  - *Title:* "Mastering Arbitrum Stylus: Building Gas-Efficient Rust Smart Contracts & Agent Session Keys".
  - *Outcome:* Onboard 20+ regional Rust and Solidity developers into building WebMCP agent tools and Stylus-native DeFi primitives.

---

## 4. Implementation Next Steps & Ownership

1. **Sprint 1 (Days 1–3):**
   - Update `n-payment` fee estimator to incorporate Arbitrum's post-September 24 Priority Gas Auction (PGA) metrics.
   - Write integration test verifying PGA fee submission on Arbitrum Sepolia.
2. **Sprint 2 (Days 4–7):**
   - Expand `ArbitrumRolloverSessionGuard` in Rust to utilize the 96 KB Stylus contract size limit, integrating complete APSD-L v2.1 statement hashing.
   - Benchmark gas consumption of the 96 KB Stylus verifier against equivalent EVM Solidity contracts.
3. **Sprint 3 (Days 8–14):**
   - Connect OpenX Autonomous Sentinel daemon to Arbitrum Fast Feed websocket for sub-block health factor tracking.
   - Draft OverGuild educational tutorial on Stylus session guards.
