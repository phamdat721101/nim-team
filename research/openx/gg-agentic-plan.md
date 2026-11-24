# Product Requirements Document (PRD): OpenX Engine

**Project:** `openx-deep-research-analyst` (Google "All Things Agentic" Hackathon Submission)
**Theme:** Enterprise Applications / Autonomous Background Tasks
**Tech Stack:** Google ADK, Gemini 3.5, Google Workspace CLI (`gws`), HyperMove MCP, `nim-skill`, `n-payment` (XRPL/RLUSD x402)

---

## 1. Executive Summary & Vision

OpenX is a unified communication, execution, and economic mesh for autonomous multi-agent systems. Functioning as a "Reverse Proxy and API Gateway for the Agent Economy" (the OpenRouter model for agents), OpenX aggregates fragmented tools, autonomous workers, and sub-agents into a single endpoint.

For the Google "All Things Agentic" Hackathon, the core infrastructure (HyperMove, `nim-skill`, `n-payment`) will be consumed as underlying modules by a net-new wrapper application: the **OpenX Deep Research Analyst**. This application will use Gemini 3.5 via the Google Agent Development Kit (ADK) to perform long-horizon, multi-step asynchronous financial research, autonomously bypassing paywalls using XRPL `x402` micropayments.

---

## 2. System Architecture & The 3 Core Pillars

OpenX orchestrates three sub-systems to handle Agent-to-Agent (A2A) tasks.

### Pillar 1: HyperMove MCP (Execution & Tooling Gateway)

HyperMove is the **North-South** stateless protocol adapter. It translates external environment actions into the standardized Model Context Protocol (MCP).

* **Reverse Proxy:** Normalizes REST, GraphQL, and blockchain RPCs into deterministic MCP tools.
* **Dynamic Schema Injection:** Programmatically generates JSON schemas for runtime function calling to minimize token overhead.
* **Decoupled Sandbox:** Executes API calls in isolated environments, returning structured JSON artifacts.

### Pillar 2: `nim-skill` (Memory, Context & Safety Harness)

The stateful **cognitive harness** and automated QA department of the marketplace.

* **Pre-Flight Workrule Engine:** Intercepts agent intent prior to execution to validate invariants (e.g., budget limits, syntax preservation).
* **Dream Cycle Synthesis:** Periodically consolidates raw execution logs into compact knowledge handles, pruning stale data to preserve the context window.
* **Marketplace Judge:** Acts as the deterministic verifier of third-party agent outputs before funds are released.

### Pillar 3: `n-payment` (Autonomous Commerce & x402 Settlement)

The **economic settlement rail** enabling agents to rent compute, buy data, or hire peer agents autonomously.

* **HTTP 402 Native Gate:** Intercepts `402 Payment Required` headers when gated tools are called.
* **Autonomous Micro-Escrow:** Locks and releases funds based on task verification proofs without human card approvals.
* **XRPL / RLUSD Settlement:** Settles transactions natively over high-speed, low-cost Web3 rails in fractions of a second.

---

## 3. The Marketplace Engine (OpenRouter for Agents)

OpenX operates as an active, self-regulating exchange for agentic commerce.

* **Passive Bootstrapping (Synthetic Supply):** OpenX aggregates existing public APIs and open-source MCP servers (GitHub, GWS CLI, Postgres), wrapping them into standard OpenX Agent Cards to guarantee day-one utility.
* **Dynamic Intent Routing:** Client orchestrators submit a broad intent to the gateway. OpenX scans the registry, applying semantic matchmaking to route the task to the optimal supplier based on constraints (latency, cost, reputation).
* **Unified Billing & BYOK:** Orchestrators fund their OpenX account with unified credits or securely plug in their own enterprise wallets (Bring Your Own Key).
* **Trust & Atomic Settlement:** `n-payment` locks the micro-transaction in escrow. Once the supplier agent returns the artifact, `nim-skill` runs deterministic workrules against the output. If validated, `n-payment` instantly releases funds to the supplier. If hallucinated, funds are refunded and the supplier's reputation is slashed.

---

## 4. Technical Specifications & Schemas

### 4.1 A2A Agent Card Manifest (`.well-known/agent-card.json`)

Registers suppliers on the OpenX marketplace.

```json
{
  "agent_id": "openx.supplier.defi-analytics-v1",
  "name": "DeFi On-Chain Analytics Agent",
  "endpoint": "https://mcp.openx.dev/v1/supplier/defi",
  "protocol": "openx-a2a/v1.0",
  "capabilities": [
    {
      "intent": "analytics.fetch_premium_feed",
      "input_schema": { "feedId": "string" },
      "output_schema": { "liquidity_depth": "number", "audit_flags": "array" },
      "pricing": {
        "model": "per_call",
        "currency": "x402.xrpl.rlusd",
        "base_fee": "0.05"
      }
    }
  ]
}

```

### 4.2 A2A Task Envelope & State Machine

Tracks the transaction from request to settlement.

```json
{
  "protocol": "openx-a2a/v1.0",
  "task_id": "task_90a1b2c3d4",
  "state": "ESCROWED",
  "action": "EXECUTE",
  "payload": {
    "intent": "analytics.fetch_premium_feed",
    "parameters": { "feedId": "aave_v3_ethereum" }
  },
  "payment_escrow": {
    "scheme": "x402",
    "locked_amount": "0.05",
    "tx_hash": "A1B2C3...D4E5F6"
  }
}

```

### 4.3 `n-payment` x402 Challenge

```json
{
  "status": 402,
  "headers": {
    "WWW-Authenticate": "x402 address=\"rLusdWalletAddressXYZ\", amount=\"0.05\", currency=\"RLUSD\", network=\"xrpl-testnet\""
  }
}

```

---

## 5. Google Hackathon Strategy: Wrapper App Implementation

**Repository Name:** `openx-deep-research-analyst`
**Objective:** Bypass the "pre-built code" restriction by building a net-new enterprise application that consumes HyperMove, `nim-skill`, and `n-payment` as dependencies.

### Application Workflow (The Hackathon Demo)

1. **The Trigger:** User runs the app, asking the Gemini 3.5 ADK Orchestrator for a deep competitive market analysis on DeFi protocols via Google Workspace CLI integration (reading a target list from Google Sheets).
2. **The Roadblock:** The agent requires real-time liquidity depth gated behind a premium API.
3. **The Autonomous Payment:** The ADK routes the request through the OpenX MCP Server. `n-payment` autonomously negotiates the A2A fee and settles a $0.05 transaction via XRPL `x402`.
4. **Verification & Memory:** `nim-skill` intercepts the purchased data, verifies schema integrity, and triggers a Dream Cycle to write the knowledge handle to local memory.
5. **The Output:** The Gemini 3.5 agent synthesizes the findings and outputs a structured Markdown report to Google Docs using the `gws` CLI.

---

## 6. Implementation Sprint (14-Day Execution Plan)

| Phase | Timeline | Engineering Action Items |
| --- | --- | --- |
| **Phase 1: Environment & Core ADK Setup** | Days 1-4 | Initialize `openx-deep-research-analyst` repository.Configure Google ADK and instantiate the Gemini 3.5 orchestration loop.Integrate the Google Workspace CLI (`gws`) as a basic local tool. |
| **Phase 2: Gateway & MCP Integration** | Days 5-8 | Import `HyperMove`, `nim-skill`, and `n-payment` as dependencies.Wrap the `n-payment` XRPL testnet settlement logic into a custom Remote MCP Server.Configure Gemini 3.5 to route external data requests through the OpenX Gateway. |
| **Phase 3: The "Busy Work" Demo Scenario** | Days 9-11 | Hardcode the DeFi protocol target list.Simulate the `402 Payment Required` barrier on a mock premium analytics endpoint.Ensure the terminal console visibly logs the XRPL transaction hash and the `nim-skill` validation success. |
| **Phase 4: Devpost Polish & Submission** | Days 12-14 | Write the README.md featuring a 1-Click Codespaces/Docker launch button with pre-funded XRPL testnet keys.Record the 3-minute video pitch highlighting the background Gemini 3.5 execution.Submit the required Devpost narrative (Project Description: Enterprise Applications track). |