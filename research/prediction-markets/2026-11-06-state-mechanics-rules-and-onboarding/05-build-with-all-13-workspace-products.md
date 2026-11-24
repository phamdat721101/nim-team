# Building with All 13 Workspace Products: Prediction Market Integration Blueprints

The explosive rise of prediction markets provides an epistemic truth and hedging layer for the entire decentralized economy. In this document, we map concrete, production-ready implementation blueprints across all **13 workspace products** cataloged in [`_brain/product-state.md`](file:///Users/phamdat/biz-team/bd-team/_brain/product-state.md), anchoring directly to our Lighthouse consumer prediction dApp [`Kinetic`](file:///Users/phamdat/biz-team/bd-team/research/kinetic/README.md) (`/Users/phamdat/initia/signal`).

---

## 1. Master Ecosystem Architecture

```mermaid
flowchart TD
    subgraph Consumer_UX["Consumer & Portfolio Layer"]
        KINETIC["Kinetic (Lighthouse)<br/>Swipeable Cards on Somnia/Base"]
        OVERGUILD["OverGuild Page (Community)<br/>Live Prediction Widgets"]
        ROLLOVER["openx-rollover (Lighthouse)<br/>Macro Interest Rate Hedging"]
    end

    subgraph Intelligence_Agents["Agent Intelligence & Execution"]
        OPENX["OpenX (Core)<br/>FHE Private Predictions & TEE"]
        HYPERMOVE["HyperMove (Core)<br/>WebMCP Prediction Tools"]
        ANALYST["openx-deep-research-analyst<br/>Probabilistic Due Diligence"]
        BUILDER["openx-builder-skill (SDK)<br/>AutoAgent Market Maker"]
        BRAIN["brain-skill (SDK)<br/>UMA Resolution Ingestion"]
    end

    subgraph Settlement_Rails["Settlement & Payment Rails"]
        NPAYMENT["n-payment SDK (Core)<br/>Cross-Chain Collateral Swaps"]
        PAYMENTSKILL["payment-skill (SDK)<br/>MCP stdio/HTTP Prediction Tools"]
        AGENTPAYMENT["agent-payment (SDK)<br/>x402 Micro-Invoiced Alpha"]
        OPENXS["OpenX-S (Variant)<br/>MoneyGram Cashout Bridge"]
        TESTPAYMENT["test-payment (Example)<br/>E2E CTF Test Harness"]
    end

    KINETIC -->|Swipe Execution| NPAYMENT
    KINETIC -->|Odds & Sentiment| BRAIN
    HYPERMOVE -->|Browser Tools| OPENX
    ROLLOVER -->|Rate Cut Odds| PAYMENTSKILL
    NPAYMENT -->|On-Chain Swaps| OPENXS
```

---

## 2. Blueprints Across All 13 Products

### 2.1 `Kinetic` (Lighthouse — `/Users/phamdat/initia/signal`)
- **Product Overview:** Prediction-card consumer dApp on Somnia and Base, combining AI-curated signals, multi-agent debate, and one-click binary execution.
- **Prediction Market Blueprint:**
  - **Swipeable Card UX:** Replaces intimidating order books and complex charts with Tinder-style swipe cards (*Swipe Right for YES, Swipe Left for NO*).
  - **5-Agent Debate Engine:** Evaluates live Polymarket and Limitless order books, scraping breaking news and presenting users with a distilled 30-second multi-agent debate and consensus probability score.
  - **Sub-Second Execution:** Batches user bets and routes them to Polygon `CTFExchange.sol` or Base Limitless contracts, settling confirmations on Somnia in under 400 milliseconds.

### 2.2 `n-payment SDK` (Core — `/Users/phamdat/payment/n-payment`)
- **Product Overview:** Chain-agnostic payment SDK for agentic payments across 27 chains, 14 protocols, and 5 stablecoin rails (`v0.31.0`).
- **Prediction Market Blueprint:**
  - **`PredictionMarketPaymentAdapter`:** Allows any autonomous agent or dApp to execute a prediction trade using collateral on any supported chain (e.g. paying in SOL on Solana, RLUSD on XRPL, or SUI on Sui) via a single `fetchWithPayment(url)` call.
  - The adapter automatically bridges collateral, swaps into Polygon `USDC.e`, executes the EIP-712 signed order on `CTFExchange`, and returns the ERC-1155 position token.

### 2.3 `HyperMove` (Core — `/Users/phamdat/hypermove/hypermove-app`)
- **Product Overview:** iOS-for-agents platform turning web3 dApps into agent-callable tools via WebMCP and x402 (`v0.1.0`).
- **Prediction Market Blueprint:**
  - **Prediction Market WebMCP Extension:** Exposes browser-based scraping and REST APIs for Polymarket, Kalshi, and Limitless.
  - Agents inside HyperMove can dynamically inspect market order books, simulate fills with zero slippage, and post signed orders directly from the mobile agent environment.

### 2.4 `OpenX` (Core — `/Users/phamdat/openx/fhe-ai-context`)
- **Product Overview:** App-store-for-agents per-task marketplace on Arbitrum, Fhenix (FHE), and Phala TEE.
- **Prediction Market Blueprint:**
  - **Confidential Prediction Strategies:** Traders encrypt their proprietary probability models and order intentions using Fhenix Fully Homomorphic Encryption (FHE).
  - Phala TEE nodes match private prediction orders without revealing trading intentions to the public mempool, eliminating MEV front-running and sandwich attacks on large prediction trades.

### 2.5 `openx-rollover` (Lighthouse — `/Users/phamdat/openx/openx-rollover`)
- **Product Overview:** Roll-Over Sentinel UI for read-only DeFi position intelligence & deterministic rollover simulation (`v0.1.0`).
- **Prediction Market Blueprint:**
  - **Macro Rate Cut Hedger:** Monitors Polymarket's Federal Reserve interest rate markets (e.g., *"Will the Fed cut rates by 50 bps at next FOMC?"*).
  - If prediction markets price an impending rate change with $>85\%$ probability, `openx-rollover` alerts DeFi borrowers on Aave v3 and Morpho Blue and simulates optimal debt refinancing to fixed-rate loan pools (such as Morpho Midnight).

### 2.6 `OpenX-S` (Variant — `/Users/phamdat/openx/stellar-openx`)
- **Product Overview:** Stellar-native variant featuring MoneyGram MGUSD, BudgetVault, and ZK Groth16.
- **Prediction Market Blueprint:**
  - **Emerging Market Cashout Corridor:** Bridges winning Polymarket payouts to the Stellar network via Circle CCTP.
  - Winning retail users in emerging economies (Latin America, Africa, SE Asia) can withdraw their prediction market winnings in physical local fiat cash at over 400,000 MoneyGram retail locations worldwide via Stellar SEP-31/SEP-38 corridors.

### 2.7 `brain-skill` (SDK — `/Users/phamdat/openx/brain-skill`)
- **Product Overview:** URL, PDF, YouTube, and multi-source ingest primitive.
- **Prediction Market Blueprint:**
  - **Resolution Ingest & Audit Engine:** Continuously monitors official resolution sources (government press releases, court dockets on PACER, regulatory filings on SEC EDGAR).
  - Automatically parses textual outcomes, extracts verified facts, and compares them against market resolution rules to trigger automated UMA OOv3 assertions or challenges.

### 2.8 `openx-builder-skill` (SDK — `/Users/phamdat/openx/openx-builder-skill`)
- **Product Overview:** AutoAgent loop wrapper for one-command agent publishing.
- **Prediction Market Blueprint:**
  - **One-Command Prediction Bot Deployment:** Generates autonomous prediction market maker agents with a single command:
    ```bash
    npx openx-builder-skill deploy --template prediction-market-maker
    ```
  - Deploys a containerized agent pre-configured with `py-clob-client`, Bayesian probability recalculation, and automated spread management.

### 2.9 `payment-skill` (SDK — `/Users/phamdat/payment/payment-skill`)
- **Product Overview:** MCP stdio and HTTP server wrapping `n-payment` SDK for 40+ agent hosts (`v2.1.0`).
- **Prediction Market Blueprint:**
  - **Prediction MCP Tool Suite:** Exposes native tools to Claude Desktop, Cursor, and agent runtimes:
    - `query_prediction_odds`: Returns live bid/ask/implied probability.
    - `scan_parity_arbitrage`: Scans for $P(\text{YES}) + P(\text{NO}) \neq \$1.00$ arbitrage.
    - `prepare_prediction_order`: Generates unsigned EIP-712 envelopes conforming to Prepare-Don't-Sign custody.

### 2.10 `agent-payment` (SDK — `/Users/phamdat/payment/agent-payment`)
- **Product Overview:** Machine payments protocol for AI agents (`v3.0.0`).
- **Prediction Market Blueprint:**
  - **Paywalled Prediction Alpha Feeds:** Implements x402 HTTP micropayment paywalls for proprietary forecasting models.
  - Autonomous agents buy real-time probability estimates from specialized weather, election, or macroeconomic AI models for $0.001 per request paid via streaming stablecoins.

### 2.11 `test-payment` (Example — `/Users/phamdat/payment/test-payment`)
- **Product Overview:** E2E multi-chain payment testing and tutorial framework (`v1.0.0`).
- **Prediction Market Blueprint:**
  - **CTF Mock Sandbox:** Provides an automated test harness simulating complete prediction market lifecycles: minting mock USDC, calling `prepareCondition`, testing `splitPosition`, executing off-chain EIP-712 signatures against mock `CTFExchange`, simulating UMA dispute escalations, and asserting exact token redemption math.

### 2.12 `openx-deep-research-analyst` (Lighthouse — `/Users/phamdat/openx/openx-deep-research-analyst`)
- **Product Overview:** Autonomous research engine for protocol evaluation and due diligence.
- **Prediction Market Blueprint:**
  - **Probabilistic Governance & Risk Modeling:** Ingests live prediction market odds regarding governance votes, token unlocks, and protocol security milestones to calculate probabilistic VaR (Value at Risk) scores for DeFi protocols.

### 2.13 `OverGuild Page` (Community — `/Users/phamdat/overguild/overguild-page`)
- **Product Overview:** Community showcase and developer portfolio (`v0.0.0`).
- **Prediction Market Blueprint:**
  - **Live Ecosystem Conviction Dashboard:** Embeds dynamic prediction market widgets showcasing community consensus on hackathon project winners, grant approvals, and ecosystem milestones.
