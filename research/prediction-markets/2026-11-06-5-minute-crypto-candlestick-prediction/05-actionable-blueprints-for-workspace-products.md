# Actionable Blueprints: Integrating 5-Minute Microstructure Prediction into Workspace Products

The quantitative framework for 5-minute crypto price prediction—combining candlestick geometry, Cumulative Volume Delta (CVD), Order Flow Imbalance (OFI), and late-interval execution—provides powerful capabilities that can be directly productized across our **13 workspace products** cataloged in [`_brain/product-state.md`](file:///Users/phamdat/biz-team/bd-team/_brain/product-state.md).

This document details concrete architectural blueprints, specifically anchoring to our Lighthouse consumer prediction dApp [`Kinetic`](file:///Users/phamdat/biz-team/bd-team/research/kinetic/README.md) (`/Users/phamdat/initia/signal`).

---

## 1. Master Cross-Product Architecture

```mermaid
flowchart TD
    subgraph Data_Pipeline["Real-Time Microstructure Engine"]
        FEED["Binance/Coinbase WebSocket L2/L3 Feeds"]
        CVD_CALC["CVD & OFI Calculation Engine"]
        LGBM["LightGBM Calibrated Predictor (p_hat)"]
    end

    subgraph Consumer_UX["Consumer & Portfolio Layer"]
        KINETIC["Kinetic (Lighthouse — Somnia & Base)<br/>5-Minute Lightning Cards & Microstructure AI Agent"]
        ROLLOVER["openx-rollover (Lighthouse)<br/>Short-Term Liquidation Cascade Alert"]
    end

    subgraph Agent_Rails["Execution & Payment Rails"]
        NPAYMENT["n-payment SDK (Core — v0.31.0)<br/>Sub-200ms Pre-Signed Base Blob Relayer"]
        HYPERMOVE["HyperMove (Core — v0.1.0)<br/>WebMCP 5m Technical Indicator Suite"]
        OPENX["OpenX (Core — FHE/TEE)<br/>Confidential Micro-Signal Marketplace"]
    end

    FEED --> CVD_CALC
    CVD_CALC --> LGBM
    LGBM -->|Real-Time Probability p_hat| KINETIC
    LGBM -->|Micro-Signals via x402| OPENX
    KINETIC -->|Swipe Execution| NPAYMENT
    HYPERMOVE -->|Tool Invocations| LGBM
```

---

## 2. Product-by-Product Blueprints

### 2.1 `Kinetic` (Lighthouse — `/Users/phamdat/initia/signal`)
- **Product Role:** Consumer prediction-card dApp on Somnia and Base.
- **Blueprint 1: The "Microstructure Specialist" Debate Agent:**
  - Among Kinetic's 5 AI debate agents, Agent #4 is designated as the **Microstructure & Order Flow Specialist**.
  - While other agents analyze macro sentiment or fundamentals, this agent evaluates real-time **5-minute CVD slope, Order Book Imbalance, and Pin Bar rejection wicks**.
  - *Sample Agent Dialogue in Card UI:* *"Binance spot CVD shows aggressive bullish absorption over the last 180 seconds. Sellers are trapped at $72,400. Model calculates 68% probability of UP on this 5m candle."*
- **Blueprint 2: "Lightning Prediction" Fast-Cycle Mode:**
  - Introduces a dedicated fast-cycle tab in Kinetic featuring **5-minute and 15-minute crypto cards** for BTC, ETH, and SOL.
  - Cards route execution directly to **Limitless on Base** contracts or Somnia native pools.
- **Blueprint 3: Automated Quarter-Kelly Bet Sizing:**
  - Users can toggle "Smart Sizing": Kinetic's client automatically scales the wager size using Quarter-Kelly based on the user's available balance and the debate consensus probability.

### 2.2 `n-payment SDK` (Core — `/Users/phamdat/payment/n-payment`)
- **Product Role:** Chain-agnostic payment SDK for agentic payments across 27 chains, 14 protocols, and 5 stablecoin rails (`v0.31.0`).
- **Blueprint: Sub-200ms Fast-Prediction Execution Engine (`FastPredictionExecutor`):**
  - High-frequency 5-minute prediction requires instantaneous execution when the "4-Minute Rule" triggers at Second 220.
  - `FastPredictionExecutor` pre-approves USDC allowances and maintains pre-signed transaction envelopes for Base L2 (EIP-4844 blobs) and Solana, slashing trade dispatch latency to **$<180\text{ms}$**.

### 2.3 `HyperMove` (Core — `/Users/phamdat/hypermove/hypermove-app`)
- **Product Role:** iOS-for-agents platform turning web3 dApps into agent-callable tools via WebMCP and x402 (`v0.1.0`).
- **Blueprint: 5-Minute Technical Analysis WebMCP Server:**
  - Exposes standardized WebMCP tools for mobile AI agents:
    - `get_5m_candle_geometry(symbol)`: Returns Body-to-Range, Upper/Lower Shadow ratios.
    - `get_cvd_divergence(symbol)`: Detects bullish or bearish passive absorption.
    - `get_order_flow_imbalance(symbol)`: Computes 30-second Cont-Kukanov-Stoikov OFI.
    - `execute_5m_prediction_bet(venue, symbol, outcome, size)`: Dispatches the trade.

### 2.4 `OpenX` (Core — `/Users/phamdat/openx/fhe-ai-context`)
- **Product Role:** App-Store-for-agents per-task marketplace on Arbitrum + Fhenix + Phala TEE.
- **Blueprint: Confidential Micro-Signal Marketplace:**
  - Quantitative trading funds run machine learning models inside Phala TEE enclaves, outputting real-time 5-minute directional probabilities.
  - Retail traders and autonomous agents purchase these predictive signals for **$0.001 per query** via x402 HTTP micropayments in streaming stablecoins, preserving model IP while delivering verifiable predictions.

### 2.5 `openx-rollover` (Lighthouse — `/Users/phamdat/openx/openx-rollover`)
- **Product Role:** Roll-Over Sentinel UI for read-only DeFi position intelligence & deterministic rollover simulation (`v0.1.0`).
- **Blueprint: Liquidation Cascade Early Warning System:**
  - Uses the 5-minute microstructure pipeline's `Liquidation_Volume_60s` and OFI metrics to detect cascading margin sell-offs on centralized exchanges before they trigger oracle price drops on Aave v3 or Morpho Blue, providing borrowers with a 3-minute advance warning to top up collateral.

### 2.6 `payment-skill` (SDK — `/Users/phamdat/payment/payment-skill`)
- **Product Role:** MCP stdio and HTTP server wrapping `n-payment` SDK for 40+ agent hosts (`v2.1.0`).
- **Blueprint: 5-Minute Prediction MCP Toolset:**
  - Exposes tools to Claude Desktop and Cursor:
    - `predict_5m_direction(symbol)`: Runs the LightGBM + Isotonic calibration pipeline and returns $\hat{p}(\text{UP})$ and recommended Kelly allocation.
    - `evaluate_the_4_minute_rule(symbol, second_of_candle)`: Checks if the candle is inside the optimal strike window.
