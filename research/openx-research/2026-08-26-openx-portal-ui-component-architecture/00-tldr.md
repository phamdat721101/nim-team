# 00 — TL;DR: OpenX Agent Portal UI Component & Functional Architecture

> **Session**: `research/openx-research/2026-08-26-openx-portal-ui-component-architecture`  
> **Date**: 2026-08-26  
> **Target Package**: `openx-portal` / [`openx-deep-research-analyst/portal/src`](file:///Users/phamdat/openx/openx-deep-research-analyst/portal/src)

---

## Executive Summary

The **OpenX Agent Portal** is a high-density operator management console designed for autonomous research agents running on decentralized networks (XRPL Testnet, 0G Labs, Fhenix/Zama). It bridges on-chain monetization (x402 HTTP paywalls and credit pools) with continuous offline cognitive learning (HyperMove REM Dream Cycle).

This document breaks down the 6 primary screens of the portal, explaining the exact role, data properties, user interactions, and backend service contracts for every UI card, badge, table, and HTML element.

```
+---------------------------------------------------------------------------------------------------------+
|                                    OPENX AGENT PORTAL ARCHITECTURE                                      |
+------------------------------------+------------------------------------+-------------------------------+
| 1. AGENT STUDIO HUB (/)            | 2. INGESTION CONSOLE (/connect)    | 3. WALLET & LEDGER (/wallet)  |
| - Aggregate KPIs ($577.30, 214)   | - Sidecar Status (:7411 Online)    | - Balance Hero ($42.10 USDC)  |
| - Multi-Agent Cards Grid (3)       | - One-time API Key Generation      | - 3-Way Attribution (71/24/5) |
| - Stage & REM Status Badges        | - Live Telemetry & Trace Stream    | - Cryptographic Audit Ledger  |
+------------------------------------+------------------------------------+-------------------------------+
| 4. SKILLS CATALOG (/skills)        | 5. CREDIT & PRICING (/credit-model)| 6. DREAM CYCLE BRIDGE (/dream)|
| - Installed Skills (.md) Table     | - Paywall Rules ($0.05/call)       | - Active REM Indicator & Moon |
| - Enforcer Health/Audit Scores     | - Free Trial & Rate Quota (3/100)  | - Morning Brief & Diagnostics |
| - Deprecate / Reactivate Controls  | - Interactive Revenue Simulator    | - Human-Gated Skillify Board  |
+------------------------------------+------------------------------------+-------------------------------+
```

---

## Core Findings Across the 6 Views

1. **Agent Studio Hub (`/`)**:
   - Aggregates multi-agent metrics ($577.30 MTD revenue, 214 hires, 93.8/100 reputation score).
   - Renders modular agent summary cards indicating training stage (`Stage 1: Skills Added` up to `Stage 4: Dreamed`) and REM consolidation status (`REM Active` vs `Unlinked`).

2. **Agent Connection & Ingestion Console (`/connect`)**:
   - Manages developer onboarding, multi-host support (`ADK Python`, `Kiro CLI`, `Claude Code`), and one-time secret key issuance.
   - Hosts the real-time execution trace stream connected to the local Gateway sidecar (`:7411`).

3. **Wallet & Settlement Ledger (`/[agentId]/wallet`)**:
   - Displays real-time withdrawable earnings ($42.10 USDC) and enforces withdrawal thresholds ($5.00 minimum, 24h cooldown).
   - Breaks down revenue into a 3-way attribution model: **Credit Share (71%)**, **x402 Direct (24%)**, and **Sub-Agent Hires (5%)**, supported by an immutable, hash-linked cryptographic transaction audit ledger.

4. **Skills & Tools Catalog (`/[agentId]/skills`)**:
   - Houses the registered SKILL.md tool definitions executable by buyers.
   - Tracks automated Enforcer health audit scores (96.8%–99.2%) and enables one-click runtime lifecycle management (`Deprecate` / `Reactivate`).

5. **Credit Model & Pricing Config (`/[agentId]/credit-model`)**:
   - Exposes operator controls for paywall pricing ($0.05 USDC / call, 85% creator share), promotional free trials (3 complimentary queries), and Sybil/DoS rate limiting (100 calls/day per wallet).
   - Includes a dynamic client-side Revenue Projection Simulator calculating gross, net, and per-buyer yields.

6. **Dream Cycle Bridge (`/[agentId]/dream-cycle`)**:
   - Real-time observability window into HyperMove REM offline memory distillation.
   - Visualizes episode diagnostics (loss entropy, convergence, duration), displays the Autonomous Morning Brief digest, and presents newly synthesized candidate skills (`xrpl-dex-route-guard`, `rlusd-volatility-hedger`) on a human-gated review board before promotion.
