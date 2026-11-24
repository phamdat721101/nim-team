# Robinhood Daily Research — 2026-11-10 · Cross-Product Build Architecture

> **Focus:** Translating Robinhood Chain Arbitrum Orbit architecture, USDG reserve yield distribution, and Morpho Blue 0-fee flash loans into concrete deliverables across our 13 workspace products.

---

## 1. 13-Product Integration Grid

| # | Product | Role | Current Version | Robinhood Tech Stack & Ecosystem Actionable Integration |
|---|---|---|---|---|
| 01 | **n-payment** | CORE | `0.31.0` | **Robinhood Connect Fiat Onramp:** Integrate Robinhood Connect SDK as a low-friction fiat onramp, allowing users to fund AI agent wallets directly with USDG or ETH. Support Robinhood Chain CAIP-2 execution. |
| 02 | **HyperMove** | CORE | `0.1.0` | **WebMCP Stock Token Tools:** Expose Robinhood Stock Token price feeds and Uniswap v4 quote tools to AI agents as WebMCP actions for automated equity portfolio rebalancing. |
| 03 | **OpenX** | CORE | Workspace | **APSD-L v2.1 Robinhood Earn Tracking:** Incorporate Robinhood Earn USDG balances and yield attestations into cryptographic user statements. |
| 04 | **openx-rollover** | LIGHTHOUSE | `0.1.0` | **0-Fee Flashloan Solver Integration:** Add Morpho Blue Robinhood Chain zero-fee flash facility (`0x9D53...`) to the flashloan route solver, enabling zero-fee capital borrowing for cross-chain arbitrage. |
| 05 | **payment-skill** | SDK | `2.1.0` | **USDG Reserve Yield Calculator:** Add read-only tools estimating Global Dollar Network reserve yield distribution APY across user and agent wallet balances. |
| 06 | **agent-payment** | SDK | `3.0.0` | **Robinhood Connect Agent Onramp:** Provide one-line CLI and MCP methods for AI agents to request user wallet top-ups via Robinhood Connect popups. |
| 07 | **test-payment** | EXAMPLE | `1.0.0` | **Uniswap v4 Transient Lock Test:** Integration test verifying multi-hop token swap execution using Uniswap v4 `unlock()` transient accounting on Robinhood testnet. |
| 08 | **OverGuild Page** | COMMUNITY | `0.0.0` | **24/5 Tokenized Stock Deep Dive:** Publish APAC community guide explaining the mechanics of 24/5 stock token trading on Robinhood Chain and institutional RWA infrastructure. |
| 09 | **OpenX-S** | VARIANT | Missing | **RWA Settlement Benchmark:** Benchmark Stellar SEP-38 / Soroban tokenized asset settlement against Robinhood Arbitrum Orbit execution speed and costs. |
| 10 | **Kinetic** | LIGHTHOUSE | Missing | **Equity Prediction Cards:** Deploy prediction market cards predicting US stock earnings surprises and overnight price gaps, settling on Robinhood Chain. |
| 11 | **openx-deep-research-analyst** | LIGHTHOUSE | Missing | **Global Dollar Network Reserve Auditor:** Autonomous watchdog verifying monthly Paxos reserve attestations and bank deposit collateral securing USDG. |
| 12 | **brain-skill** | SDK | Missing | **Robinhood Chain Developer Docs Ingest:** Automated extraction and summarization of Robinhood Chain API schemas and Uniswap v4 singleton contract addresses. |
| 13 | **openx-builder-skill** | SDK | Missing | **Uniswap v4 Hook Scaffolder:** Scaffold custom hooks for Uniswap v4 pools on Robinhood Chain (e.g. KYC gating hooks, dynamic fee volatility dampers). |
| 14 | **nim-skill** | HARNESS | `0.17.0` | **Robinhood Connect Timeout Guard:** Set `nim-guard` timeout of 12,000ms and retry backoff on Robinhood Connect API calls to handle user browser interaction latencies. |

---

## 2. Immediate Engineering Sprint Priorities

1. **Sprint P0 (openx-rollover):** Configure Morpho Blue Robinhood Chain 0-fee flashloan provider in solver registry (`scripts/execute-arbitrum-dex-arbitrage.ts`).
2. **Sprint P1 (n-payment):** Add Robinhood Connect onramp URL generator to `n-payment` CLI and SDK.
3. **Sprint P2 (HyperMove):** Add `mcp_robinhood_stock_token_quote` and `mcp_robinhood_usdg_yield` to WebMCP server.
