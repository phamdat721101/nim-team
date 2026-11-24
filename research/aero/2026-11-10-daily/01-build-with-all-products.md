# Aerodrome Daily Research — 2026-11-10 · Cross-Product Build Architecture

> **Focus:** Translating Aerodrome Finance $1.35B liquidity, Slipstream concentrated capital efficiency, and Relay automated compounding into concrete deliverables across our 13 workspace products.

---

## 1. 13-Product Integration Grid

| # | Product | Role | Current Version | Aerodrome Tech Stack & Liquidity Actionable Integration |
|---|---|---|---|---|
| 01 | **n-payment** | CORE | `0.31.0` | **Slipstream In-Flight Currency Swap:** Add Aerodrome Slipstream router adapter to `fetchWithPayment(url)`. When a buyer holds WETH or cbBTC but the resource requests USDC, execute an exact-output Slipstream swap within the same transaction. |
| 02 | **HyperMove** | CORE | `0.1.0` | **WebMCP Aerodrome DeFi Actions:** Package `mcp_aero_slipstream_quote`, `mcp_aero_add_liquidity`, and `mcp_aero_relay_claim` into the HyperMove WebMCP server for autonomous agent portfolio management. |
| 03 | **OpenX** | CORE | Workspace | **APSD-L v2.1 Aerodrome LP Statement Tracking:** Ingest user veAERO locked NFT positions, unclaimed epoch bribes, and Slipstream LP ranges into cryptographic financial statement documents. |
| 04 | **openx-rollover** | LIGHTHOUSE | `0.1.0` | **Slipstream Tick-Map Radar:** Incorporate Slipstream CLMM pools into `/api/explore/stream`, automatically tracking tick cross events to execute atomic flashloan arbitrage against Uniswap v3 on Base. |
| 05 | **payment-skill** | SDK | `2.1.0` | **Aerodrome Voting Yield Simulator:** Provide read-only tools calculating projected weekly voting APR and bribe returns across active Aerodrome gauges. |
| 06 | **agent-payment** | SDK | `3.0.0` | **Automated Bribe Harvester:** Scaffold automated keeper logic for AI agents to claim weekly gauge voting fees and compound them into Relay vaults. |
| 07 | **test-payment** | EXAMPLE | `1.0.0` | **Slipstream Swap Verification Test:** Reference test case demonstrating how a consumer dApp swaps tokens via Aerodrome Slipstream router using Base Denim 200ms receipts. |
| 08 | **OverGuild Page** | COMMUNITY | `0.0.0` | **Slipstream LP Strategies Guide:** Publish APAC community tutorial breaking down active range management on Slipstream CLMM and Relay auto-compounding mechanics. |
| 09 | **OpenX-S** | VARIANT | Missing | **AMM vs CLMM Benchmark:** Benchmark Soroban concentrated liquidity proposals against Aerodrome Slipstream capital efficiency and gas overhead. |
| 10 | **Kinetic** | LIGHTHOUSE | Missing | **AERO Epoch Voting Cards:** Deploy weekly prediction cards forecasting Aerodrome epoch voting totals, top bribe-generating pools, and AERO emissions allocation. |
| 11 | **openx-deep-research-analyst** | LIGHTHOUSE | Missing | **ve(3,3) Governance Watchdog:** Automated monitoring of Aerodrome weekly bribe inflows, protocol emissions decay, and Superchain liquidity bridge proposals. |
| 12 | **brain-skill** | SDK | Missing | **Aerodrome Contract Spec Ingestion:** Ingest Aerodrome Slipstream factory and pool ABI schemas, embedding them into vector storage for autonomous agent code generation. |
| 13 | **openx-builder-skill** | SDK | Missing | **Slipstream Rebalancer Scaffold:** Generate TypeScript and Solidity scaffolding for autonomous LP range rebalancing bots on Base. |
| 14 | **nim-skill** | HARNESS | `0.17.0` | **Relay Voting Deadline Circuit Breaker:** Implement a temporal workrule check alerting operators if veAERO votes are uncast 30 minutes prior to the Wednesday 23:50 UTC epoch cutoff. |

---

## 2. Immediate Engineering Sprint Priorities

1. **Sprint P0 (openx-rollover):** Integrate Aerodrome Slipstream pool contracts into `scripts/live-volatile-dex-radar.ts` and `run-live-flashloan-engine.ts`.
2. **Sprint P1 (HyperMove):** Add `mcp_aero_slipstream_quote` tool schema to HyperMove MCP server.
3. **Sprint P2 (OpenX):** Add veAERO NFT and Relay position balance parser to APSD-L v2.1 generator.
