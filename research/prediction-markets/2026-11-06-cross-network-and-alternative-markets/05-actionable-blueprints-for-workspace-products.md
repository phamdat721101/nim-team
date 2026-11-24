# Actionable Blueprints: Multi-Chain and Alternative Market Product Synthesis

Extending our research beyond Polygon allows our **13 workspace products** in [`_brain/product-state.md`](file:///Users/phamdat/biz-team/bd-team/_brain/product-state.md) to transcend single-chain dependencies, capturing volume, liquidity, and yield across Base, Solana, Arbitrum, and regulated US clearinghouses.

This document details concrete architectural blueprints connecting alternative prediction markets to our core products, anchoring directly to [`Kinetic`](file:///Users/phamdat/biz-team/bd-team/research/kinetic/README.md) (`/Users/phamdat/initia/signal`).

---

## 1. Master Cross-Chain Architecture

```mermaid
flowchart TD
    subgraph Consumer_Experience["Consumer Frontend Layer"]
        KINETIC["Kinetic (Lighthouse — Somnia & Base)<br/>Multi-Chain Swipe Cards & Cross-Venue Odds"]
        OVERGUILD["OverGuild Page (Community)<br/>Multi-Network Conviction Tracker"]
        ROLLOVER["openx-rollover (Lighthouse — Arbitrum)<br/>Kalshi + Polymarket Dual-Source Hedger"]
    end

    subgraph Cross_Chain_Execution["Agent & Execution Layer"]
        NPAYMENT["n-payment SDK (Core — v0.31.0)<br/>Multi-Chain Router: Base + Solana + Polygon"]
        HYPERMOVE["HyperMove (Core — v0.1.0)<br/>WebMCP Multi-Venue Arbitrage Engine"]
        OPENX["OpenX (Core — FHE/TEE)<br/>Confidential Cross-Venue Inventory Pool"]
    end

    subgraph Venues["Settlement Venues"]
        POLYMARKET["Polymarket (Polygon PoS)"]
        LIMITLESS["Limitless (Base L2)"]
        DRIFT["Drift BET (Solana SVM)"]
        KALSHI["Kalshi (CFTC / USD Bank Rails)"]
    end

    KINETIC -->|Hourly Crypto Cards| LIMITLESS
    KINETIC -->|Macro Election Cards| POLYMARKET
    NPAYMENT -->|Cross-Chain Swaps| DRIFT
    NPAYMENT -->|Blob Execution| LIMITLESS
    HYPERMOVE -->|API & WebSocket| KALSHI
    ROLLOVER -->|Rate Cut Feeds| KALSHI
    ROLLOVER -->|Rate Cut Feeds| POLYMARKET
    OPENX -->|Private Inventory| NPAYMENT
```

---

## 2. Product-by-Product Blueprints

### 2.1 `Kinetic` (Lighthouse — `/Users/phamdat/initia/signal`)
- **Product Role:** Consumer prediction-card dApp on Somnia and Base.
- **Blueprint 1: Multi-Venue Liquidity Router:**
  - Currently, consumer dApps restrict users to a single chain. Kinetic introduces a **Smart Execution Router**:
    - **Short-Duration Crypto Cards (1-hour/24-hour):** Routed under the hood to **Limitless on Base** to take advantage of sub-cent blob gas ($0.0008).
    - **Macro Geopolitical Cards:** Routed to **Polymarket on Polygon** for maximum book depth.
    - **Consumer UX:** The end-user sees a seamless, unified swipe card on Somnia or Base; the background relayer manages cross-chain routing transparently.
- **Blueprint 2: Cross-Venue Consensus Badge:**
  - On the back of each swipe card, Kinetic displays a live cross-platform probability widget:
    - *Polymarket:* $56.5\%$ | *Kalshi:* $61.0\%$ | *Base Limitless:* $57.0\%$.
    - This provides users with instant, institutional-grade market context before swiping.

### 2.2 `n-payment SDK` (Core — `/Users/phamdat/payment/n-payment`)
- **Product Role:** Chain-agnostic payment SDK for agentic payments across 27 chains, 14 protocols, and 5 stablecoin rails (`v0.31.0`).
- **Blueprint 1: `MultiNetworkPredictionAdapter`:**
  - Implements unified execution interfaces across:
    - `BaseLimitlessAdapter`: Direct calls to Limitless Base router (`0x8b394145EeeEaBE9d3755490Ec8FecF274c10A2B`) using native Circle USDC.
    - `SolanaDriftBetAdapter`: Solana Anchor program calls to Drift BET DLOB with multi-collateral margin checking.
    - `KalshiRestAdapter`: Authenticated HMAC REST bridge for off-chain institutional execution.
- **Blueprint 2: Cross-Venue Arbitrage Facilitator:**
  - One `executeCrossVenueArb(venueA, venueB, outcomeA, outcomeB, amount)` call handles simultaneous buy and sell executions across disparate networks with automated slippage and gas guards.

### 2.3 `openx-rollover` (Lighthouse — `/Users/phamdat/openx/openx-rollover`)
- **Product Role:** Roll-Over Sentinel UI for read-only DeFi position intelligence & deterministic rollover simulation (`v0.1.0`).
- **Blueprint: Dual-Oracle Macro Interest Rate Sentinel:**
  - Instead of relying on a single prediction market, `openx-rollover` ingests interest rate expectations simultaneously from **both Kalshi and Polymarket**.
  - If both regulated Wall Street traders on Kalshi and global crypto traders on Polymarket converge on a $>80\%$ probability of a 50 bps rate shock, the Sentinel triggers automated refinancing alerts from variable Aave v3 loans to fixed-rate loan pools.

### 2.4 `HyperMove` (Core — `/Users/phamdat/hypermove/hypermove-app`)
- **Product Role:** iOS-for-agents platform turning web3 dApps into agent-callable tools via WebMCP and x402 (`v0.1.0`).
- **Blueprint: Universal Prediction Market WebMCP Suite:**
  - Provides autonomous agents with standardized WebMCP tools:
    - `get_kalshi_orderbook(ticker)`
    - `get_limitless_book(market_id)`
    - `get_drift_bet_odds(market_pubkey)`
    - `scan_cross_venue_dislocation(event_topic)`
  - Agents can discover and exploit cross-chain price differences automatically via tool calling.

### 2.5 `OpenX` (Core — `/Users/phamdat/openx/fhe-ai-context`)
- **Product Role:** App-Store-for-agents per-task marketplace on Arbitrum + Fhenix + Phala TEE.
- **Blueprint: Confidential Pre-Funded Arbitrage Vaults:**
  - Cross-platform arbitrageurs pool capital in a privacy-preserving smart contract on Arbitrum.
  - Phala TEE worker nodes monitor Kalshi, Polymarket, and Limitless feeds. When an arbitrage window opens, the TEE securely signs execution payloads for pre-funded venue balances, capturing the spread without exposing trade execution to public mempool front-runners.

### 2.6 `payment-skill` (SDK — `/Users/phamdat/payment/payment-skill`)
- **Product Role:** MCP stdio and HTTP server wrapping `n-payment` SDK for 40+ agent hosts (`v2.1.0`).
- **Blueprint: Multi-Network Prediction MCP Tools:**
  - Exposes native MCP tools:
    - `compare_prediction_odds(event_query)`: Queries Polymarket, Kalshi, and Limitless in parallel and returns cross-venue spread matrices.
    - `estimate_kalshi_fees(price, count)`: Calculates exact quadratic taker/maker fees using Kalshi's parabolic formula.
    - `check_drift_bet_collateral_health(account_pubkey)`: Evaluates Solana unified margin health.
