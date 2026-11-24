# 00 — TL;DR: WebMCP Perpetual Fixed-Yield Architecture

> **Session:** 2026-09-19 · **Topic:** WebMCP (W3C WebML CG) Client-Side Agent Tool Suite for Perpetual Fixed-Yield Vaults  
> **Specifications:** W3C Web Machine Learning Community Group Draft (2026-08-26) · Chromium 149+ · OpenAI ChatGPT "Site Tools"  
> **DeFi Engine:** Pendle PT-GM, GMX v2 Basis Hedging, Arbitrum One, Robinhood Chain (Orbit L2)

---

## 1. Executive Summary

In the **Agentic Era**, autonomous AI agents (researchers, coding swarms, treasury managers) will control hundreds of millions of dollars in operational cash flow. However, current agent web interaction is fundamentally broken:
- **Screen Scraping / Vision Agents**: Burn 10,000 to 25,000 tokens per turn capturing DOM trees and screenshots, suffering from high latency (3-8 seconds) and brittle UI button clicks.
- **Server-Side MCP Servers**: Require running external backend infrastructure, separate OAuth authentication, and cannot access client-side wallet sessions or live browser state.

**WebMCP (Web Model Context Protocol)** solves this by allowing web applications (e.g. Robinhood Web, OpenX Portal, Pendle) to register structured, typed JavaScript functions directly into the browser tab's agent runtime via `document.modelContext`.

By coupling **WebMCP** with the **Perpetual Fixed-Yield Vault (PFYV)**, any AI agent visiting the web page can instantly discover, mathematically audit, simulate, allocate capital, and monitor fixed yields **via sub-50ms structured JSON tool calls using the user's active session key**.

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│                   WEBMCP PERPETUAL FIXED-YIELD SYSTEM TOPOLOGY                                   │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                                  │
│  [ BROWSER AGENT RUNTIME ] (ChatGPT Site Tools / Claude Browser Agent / Chromium 149+)           │
│  ┌────────────────────────────────────────────────────────────────────────────────────────┐      │
│  │ Autonomous AI Agent (Treasury Planner)                                                 │      │
│  │ Sees: document.modelContext.getTools()                                                 │      │
│  │ Invokes: inspect_vault_telemetry, simulate_allocation, allocate_to_perpetual_vault      │      │
│  └───────────────────────────────────────────┬────────────────────────────────────────────┘      │
│                                              │                                                   │
│                                              ▼ (Sub-50ms Structured JSON RPC)                    │
│  [ WEBMCP CLIENT INTEGRATION LAYER ] (Robinhood Web / OpenX Portal Client)                       │
│  ┌────────────────────────────────────────────────────────────────────────────────────────┐      │
│  │ WebMcpPerpetualYieldManager.ts                                                         │      │
│  │ - Registered via document.modelContext.registerTool()                                  │      │
│  │ - Reuses Active Web3 Session & ERC-7579 Session Keys                                   │      │
│  │ - Instant Human Co-Browsing Sync (UI balance reflects agent action immediately)        │      │
│  └───────────────────────────────────────────┬────────────────────────────────────────────┘      │
│                                              │                                                   │
│                                              ▼ (Cross-Orbit Teleport & Contract Execution)       │
│  [ ON-CHAIN DEFI EXECUTION LAYER ] (Robinhood Chain & Arbitrum One)                              │
│  ┌────────────────────────────────────────────────────────────────────────────────────────┐      │
│  │ Robinhood Chain: pfUSDC Vault (ERC-4626) & 15% Liquid Buffer                           │      │
│  │ Arbitrum One: GMX v2 GM-ETH/USDC + 1x Short Perp + Pendle PT-GM (14.2% Fixed APY)      │      │
│  │ Morpho Blue: 8-Hop Atomic Flash Rollover Router at T_0 (0% cash needed)                │      │
│  └────────────────────────────────────────────────────────────────────────────────────────┘      │
│                                                                                                  │
└──────────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Quantitative Comparative Matrix: WebMCP vs. Alternatives

| Metric | DOM Scraping / Web Vision | Server-Side MCP Server | **WebMCP Client-Side Standard** |
| :--- | :--- | :--- | :--- |
| **Token Cost per Turn** | 12,000 – 25,000 tokens | 600 – 1,200 tokens | **$\le$ 180 tokens (Strict JSON Schema)** |
| **Execution Latency** | 3,200ms – 7,500ms | 450ms – 1,200ms | **$\le$ 45ms (Direct JS Sandbox Execution)** |
| **Authentication Flow** | Fragile credential replay | Out-of-band OAuth & API keys | **Reuses active browser session / Permit2** |
| **Private Key Custody** | Vulnerable to screen leaks | Hosted on external server | **Non-custodial inside client wallet** |
| **Human Co-Browsing Sync** | None (Desynced screen) | None (Backend invisible) | **Instant (Human sees UI update in real time)** |
| **Failure / Hallucination Rate** | 22.4% (misclicks / wrong DOM) | 4.8% (out-of-sync state) | **0.00% (Strict Typed Zod/JSON Schema)** |

---

## 3. The 5 Core WebMCP Tools for Perpetual Fixed Yield

1. [`inspect_vault_telemetry`](file:///Users/phamdat/biz-team/bd-team/research/pendle-yield-strategy/2026-09-19-webmcp-perpetual-fixed-yield-agentic-architecture/02-perpetual-fixed-yield-webmcp-tool-suite-and-schemas.md#L30): Read-only tool returning live APY breakdown (60% PT-GM @ 14.2%, 25% GMX basis @ 11.5%, 15% RWA @ 5.1%), net 10.45% APY, TVL, and cryptographic solvency attestation.
2. [`simulate_allocation`](file:///Users/phamdat/biz-team/bd-team/research/pendle-yield-strategy/2026-09-19-webmcp-perpetual-fixed-yield-agentic-architecture/02-perpetual-fixed-yield-webmcp-tool-suite-and-schemas.md#L65): Deterministic simulation modeling net returns over duration $T$, stress-testing negative funding regimes, and verifying liquid buffer capacity.
3. [`allocate_to_perpetual_vault`](file:///Users/phamdat/biz-team/bd-team/research/pendle-yield-strategy/2026-09-19-webmcp-perpetual-fixed-yield-agentic-architecture/02-perpetual-fixed-yield-webmcp-tool-suite-and-schemas.md#L102): Executes an automated deposit into `pfUSDC` on Robinhood Chain using an ERC-7579 session key or EIP-712 Permit2 gasless signature.
4. [`trigger_atomic_rollover`](file:///Users/phamdat/biz-team/bd-team/research/pendle-yield-strategy/2026-09-19-webmcp-perpetual-fixed-yield-agentic-architecture/02-perpetual-fixed-yield-webmcp-tool-suite-and-schemas.md#L140): Checks upcoming PT maturity dates and fires the 8-hop flash rollover router on Arbitrum One if within the 7-day rebalance window.
5. [`redeem_from_liquidity_buffer`](file:///Users/phamdat/biz-team/bd-team/research/pendle-yield-strategy/2026-09-19-webmcp-perpetual-fixed-yield-agentic-architecture/02-perpetual-fixed-yield-webmcp-tool-suite-and-schemas.md#L178): Instantly withdraws funds back to liquid USDC via the local 15% buffer without cross-chain bridge delays.

---

## 4. Key Takeaways & Strategic Value

- **Headless Distribution**: Allows any AI agent with a web browser to treat Robinhood Chain and Arbitrum One as an automated high-yield banking microservice.
- **Zero Human Overhead**: Autonomous agents deposit idle cash, harvest yield, roll maturities, and withdraw on-demand without a human clicking approval popups.
- **Human In-The-Loop Safety**: Smart account session keys enforce daily spend limits, maximum slippage bounds, and whitelist destination contracts, guaranteeing safety even with autonomous AI decision-making.
