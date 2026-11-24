# Actionable Blueprints: Integrating Top Winner Mechanics into Workspace Products

The empirical methodologies used by top prediction market earners—proprietary alternative data, passive liquidity absorption, fractional Kelly capital allocation, automated inventory skewing, and latency sniping—can be directly productized across our **13 workspace products** cataloged in [`_brain/product-state.md`](file:///Users/phamdat/biz-team/bd-team/_brain/product-state.md).

This document outlines concrete implementation blueprints, specifically anchoring to our Lighthouse consumer prediction dApp [`Kinetic`](file:///Users/phamdat/biz-team/bd-team/research/kinetic/README.md) (`/Users/phamdat/initia/signal`).

---

## 1. Product Matrix Overview

```mermaid
flowchart TD
    subgraph Top_Winner_Mechanics["Top Winner Mechanics"]
        W1["1. Proprietary Neighbor Polling"]
        W2["2. Passive Liquidity Absorption"]
        W3["3. Fractional Kelly Sizing"]
        W4["4. Pre-Resolution Early Cashout"]
        W5["5. Automated Triple-Layer MM"]
    end

    subgraph Workspace_Integrations["Workspace Implementations"]
        KINETIC["Kinetic (Lighthouse)<br/>Neighbor AI Agent + Smart Money Badge"]
        OPENX["OpenX (Core)<br/>FHE Dark Pools & Private Bids"]
        ROLLOVER["openx-rollover (Lighthouse)<br/>Kelly-Calibrated Debt Hedger"]
        NPAYMENT["n-payment SDK (Core)<br/>Cross-Venue Arbitrage Facilitator"]
        AGENTPAYMENT["agent-payment (SDK)<br/>x402 Whale Alert Micropayments"]
    end

    W1 --> KINETIC
    W2 --> OPENX
    W3 --> ROLLOVER
    W4 --> KINETIC
    W5 --> NPAYMENT
```

---

## 2. Product-by-Product Implementation Blueprints

### 2.1 `Kinetic` (Lighthouse — `/Users/phamdat/initia/signal`)
- **Product Role:** Consumer prediction-card dApp on Somnia and Base.
- **Top Winner Feature 1: The "Neighbor Poll" Debate Agent:**
  - One of Kinetic's 5 AI debate agents is specifically designated as the *Grassroots & Alternative Telemetry Specialist*.
  - When evaluating an event, this agent analyzes social sentiment divergence, search intent spikes, and county-level turnout data rather than reciting mainstream media headlines.
- **Top Winner Feature 2: "Smart Money & Whale Flow" Badge:**
  - Monitors high-conviction whale wallets (e.g., `Fredi9999`, `zxgngl`, `Domer`).
  - When an tracked wallet accumulates a large resting bid, the swipe card displays an indicator: *"Whale Alert: Top Leaderboard Trader buying YES ($2.4M accumulated)"*.
- **Top Winner Feature 3: 1-Click Instant Pre-Resolution Cashout:**
  - Retail users hate waiting 2 hours for UMA oracle resolution. Kinetic provides a 1-click **"Instant Cashout"** button that automatically sells winning tokens at $\$0.985$ directly on the CLOB, crediting the user's balance instantly.

### 2.2 `OpenX` (Core — `/Users/phamdat/openx/fhe-ai-context`)
- **Product Role:** App-Store-for-agents per-task marketplace on Arbitrum + Fhenix + Phala TEE.
- **Top Winner Feature: FHE-Encrypted Dark Pool Bids:**
  - Solves the problem of whale front-running.
  - Large traders submit limit orders encrypted with Fhenix Fully Homomorphic Encryption (FHE). Orders rest inside a Phala TEE enclave and match incoming retail order flow without ever exposing order size or price to the public Polygon mempool or CLOB WebSocket stream.

### 2.3 `openx-rollover` (Lighthouse — `/Users/phamdat/openx/openx-rollover`)
- **Product Role:** Roll-Over Sentinel UI for read-only DeFi position intelligence & deterministic rollover simulation (`v0.1.0`).
- **Top Winner Feature: Kelly-Calibrated Debt Risk Hedging:**
  - Integrates the binary Kelly Criterion ($f^* = \frac{p - P}{1 - P}$) to calculate the exact optimal fraction of an Aave v3 or Morpho borrow position to hedge using Polymarket interest rate prediction contracts.
  - Generates recommended hedge ratios based on user risk tolerance (Quarter-Kelly vs Half-Kelly).

### 2.4 `n-payment SDK` (Core — `/Users/phamdat/payment/n-payment`)
- **Product Role:** Chain-agnostic payment SDK for agentic payments across 27 chains, 14 protocols, and 5 stablecoin rails (`v0.31.0`).
- **Top Winner Feature: High-Speed Parity Arbitrage Executor:**
  - Provides a dedicated `ParityArbitrageAdapter` that scans $P(\text{YES}) + P(\text{NO})$ across Polymarket and Limitless.
  - Upon detecting a deviation $>1.5\%$, the adapter atomically executes `splitPosition` or `mergePositions` across Polygon and Base, settling the risk-free spread via non-custodial smart contracts.

### 2.5 `agent-payment` (SDK — `/Users/phamdat/payment/agent-payment`)
- **Product Role:** Machine payments protocol for AI agents (`v3.0.0`).
- **Top Winner Feature: Paywalled Whale Execution Webhook Feeds:**
  - Exposes streaming WebSocket and webhook notifications of large leaderboard whale transactions.
  - External autonomous trading agents pay **$0.005 per alert** via x402 HTTP micropayments settled in stablecoins.

### 2.6 `payment-skill` (SDK — `/Users/phamdat/payment/payment-skill`)
- **Product Role:** One-line install Web3 payment skill wrapping `n-payment` SDK for 40+ agent hosts (`v2.1.0`).
- **Top Winner Feature: Quantitative Trader Tool Suite:**
  - Exposes native MCP tools:
    - `calculate_fractional_kelly(model_p, market_p, fraction)`: Returns exact recommended position size.
    - `scan_whale_inventory(wallet_address)`: Audits net inventory of top leaderboard accounts.
    - `execute_pre_resolution_exit(token_id, min_price)`: Automatically sells shares at target price prior to oracle resolution.

### 2.7 `brain-skill` (SDK — `/Users/phamdat/openx/brain-skill`)
- **Product Role:** URL, PDF, YouTube, and multi-source ingest primitive.
- **Top Winner Feature: Alternative Sentiment Scraping Pipeline:**
  - Crawls grassroots forums, localized news outlets, and voter registration files to generate non-consensus data feeds for the Kinetic debate engine.

### 2.8 `openx-builder-skill` (SDK — `/Users/phamdat/openx/openx-builder-skill`)
- **Product Role:** AutoAgent loop wrapper for one-command agent publishing.
- **Top Winner Feature: One-Command Avellaneda-Stoikov Market Maker:**
  - Deploys containerized market-making agents configured with dynamic inventory skewing and toxic flow circuit breakers:
    ```bash
    npx openx-builder-skill deploy --template avellaneda-prediction-mm
    ```
