# Cross-Product Integration Matrix: Connecting Workspace Monorepos to Headless Credit

> **Source Session:** `research/cross-product/2026-10-31-headless-agentic-lending-vercel-growth-playbook/`  
> **Topic:** `cross-product`  
> **Focus:** Actionable Implementation Matrix Linking the 13 Workspace Products in `_brain/product-state.md` to Headless Agentic Lending

---

## 1. System Map: How Workspace Products Form the Headless Credit Stack

To bring Headless Agentic Lending to market, our existing monorepos are arranged into a cohesive, vertically integrated stack mirroring Vercel's ecosystem:

```mermaid
flowchart TD
    subgraph ClientFacing ["1. The Developer & Community Front Door"]
        OG["OverGuild Page (0.0.0)<br/>Community Hub & Hackathon Flywheel"]
        OPENX["OpenX Portal<br/>1-Click Agent Template Directory"]
    end

    subgraph AgentSDK ["2. The Agent Developer SDK Layer"]
        NPAY["n-payment (0.31.0)<br/>Universal Headless Credit & x402 Client"]
        SKILL["payment-skill (2.1.0) & agent-payment (3.0.0)<br/>LLM Prompt & Agent Harness Tools"]
        TEST["test-payment (1.0.0)<br/>Integration Tests & E2E Tutorials"]
    end

    subgraph RuntimeSentinel ["3. The Runtime & Risk Engine Layer"]
        HMOVE["HyperMove (0.1.0)<br/>WebMCP Tool Server & Fast Feed Streamer"]
        ROLL["openx-rollover (0.1.0)<br/>Autonomous Collateral & Liquidation Sentinel"]
    end

    subgraph Rails ["4. Multi-Rail Liquidity Primitives"]
        BASE["Base (Morpho Blue $4.32B)"]
        ARB["Arbitrum One (Fluid $153M, USDG Grants)"]
        RHOOD["Robinhood Chain ($54.9M USDG 0-Fee Flash)"]
        XRPL["XRPL Core (RLUSD $2.60B, XLS-75 Vaults)"]
    end

    ClientFacing --> AgentSDK
    AgentSDK --> RuntimeSentinel
    RuntimeSentinel --> Rails
```

---

## 2. Product-by-Product Deliverables & File-Level Changes

### 1. `n-payment` (Package Version: `0.31.0` — CORE)
- **Repo Path:** `/Users/phamdat/payment/n-payment`
- **Role in Stack:** The **Universal Headless Credit Client** (The "Next.js for Agent Money").
- **Concrete Deliverables:**
  1. Add `HeadlessCreditService` in `src/credit/service.ts`:
     - Standardize borrowing across Morpho Blue, Fluid, Uniswap v4, and XRPL XLS-75.
     - Single function call: `await client.borrowCredit({ rail: 'base', asset: 'USDC', amount, mode: 'flash' })`.
  2. Implement Robinhood Chain & Arbitrum USDG 0-fee flash routing:
     - Connect to Robinhood Morpho Blue singleton (`0x9D53d...1010`) at 0 bps protocol fee.
     - Add Paxos USDG and Ripple RLUSD token definitions and permit handlers.
  3. Expand `x402` payment facilitator middleware in `src/facilitators/` to support automated debt settlement from incoming micro-revenue streams.

### 2. `openx-rollover` (Package Version: `0.1.0` — LIGHTHOUSE)
- **Repo Path:** `/Users/phamdat/openx/openx-rollover`
- **Role in Stack:** The **Autonomous Risk Engine & Liquidation Sentinel** (The "Vercel Observability & Auto-Heal").
- **Concrete Deliverables:**
  1. Implement off-chain health factor watcher for Morpho Blue and Fluid borrower positions in `src/sentinel/watcher.ts`.
  2. Implement **0-fee Flash Loan Liquidation Shield** in `src/engine/shield.ts`:
     - Triggers an atomic deleveraging transaction whenever an agent’s position exceeds $LLTV - 300\text{ bps}$.
     - Borrows necessary debt token via flash loan, repays outstanding position, withdraws collateral, swaps net required collateral on Uniswap v4 / Aerodrome, and repays the flash loan.
     - Monetization: Charges a **15 bps protocol safety fee** on preserved collateral.

### 3. `HyperMove` (Package Version: `0.1.0` — CORE)
- **Repo Path:** `/Users/phamdat/hypermove/hypermove-app`
- **Role in Stack:** The **Agentic Edge Runtime & WebMCP Tool Provider** (The "Vercel Edge Network").
- **Concrete Deliverables:**
  1. Expose high-performance Model Context Protocol (MCP) tool endpoints for autonomous agents:
     - `mcp_get_credit_rates`: Real-time borrow APYs across Morpho, Fluid, Aave, and XLS-75.
     - `mcp_simulate_flash_rollover`: Runs read-only execution simulations via `eth_call` to verify zero slippage and net solvency.
     - `mcp_arbitrum_fast_feed`: Subscribes to Arbitrum Nitro Elara Fast Feed (`wss://arb1-txfeed.arbitrum.io/`) using USDG tickets.
  2. Ensure all MCP tools can be invoked statelessly and monetized via `x402` HTTP micropayments.

### 4. `OpenX` (Portal Monorepo — CORE)
- **Repo Path:** `/Users/phamdat/openx/fhe-ai-context`
- **Role in Stack:** The **Agent Template Marketplace & Documentation Hub** (The `vercel.com/templates` Gallery).
- **Concrete Deliverables:**
  1. Launch the **Headless Agentic Credit Directory**:
     - *Template 1: "1-Click Flash Loan Arbitrageur"* (pre-configured with `n-payment` and Robinhood 0-fee USDG facility).
     - *Template 2: "1-Click Morpho Blue Vault Sentinel"* (pre-configured with `openx-rollover` 15 bps collateral shield).
     - *Template 3: "1-Click x402 Paid AI Agent"* (pre-configured with Base CDP AgentKit and auto-credit repayment).
  2. Add real-time visual telemetry comparing borrow rates, available flash liquidity, and liquidation risk thresholds across all 4 rails.

### 5. `payment-skill` (`2.1.0`) & `agent-payment` (`3.0.0`) (SDKs)
- **Repo Path:** `/Users/phamdat/payment/payment-skill` & `/Users/phamdat/payment/agent-payment`
- **Role in Stack:** The **Agent Harness Tool Definitions** (The LangChain / Claude Desktop Adapters).
- **Concrete Deliverables:**
  1. Export pre-compiled tool definitions conforming to Anthropic, OpenAI, and Gemini function calling specs.
  2. Integrate `ERC-8004` cryptographic agent passport headers in outgoing HTTP payloads.

### 6. `OverGuild Page` (Package Version: `0.0.0` — COMMUNITY)
- **Repo Path:** `/Users/phamdat/overguild/overguild-page`
- **Role in Stack:** The **Developer Community Flywheel** (The Next.js Conf / Vercel Community of Web3).
- **Concrete Deliverables:**
  1. Launch the "Agentic Finance Builder Hub" section on the OverGuild portal.
  2. Host community hackathons and workshops across Southeast Asia (Vietnam, Singapore, Thailand) teaching Web2 engineers how to clone OpenX templates and deploy autonomous financial agents.

---

## 3. 14-Day Sprint Implementation Plan

```mermaid
gantt
    title 14-Day Sprint: Headless Agentic Credit Delivery
    dateFormat  YYYY-MM-DD
    section Phase 1: Core Engine
    n-payment HeadlessCreditService        :active, p1_1, 2026-11-01, 3d
    openx-rollover Morpho 0-Fee Shield    :active, p1_2, 2026-11-02, 4d
    section Phase 2: Runtime & MCP
    HyperMove WebMCP Credit Tools         :p2_1, 2026-11-05, 3d
    Fast Feed USDG Ticket Integration     :p2_2, 2026-11-06, 3d
    payment-skill ERC-8004 Adapter        :p2_3, 2026-11-08, 2d
    section Phase 3: Templates & Launch
    OpenX 1-Click Agent Template Gallery  :p3_1, 2026-11-09, 3d
    OverGuild Builder Sprint Launch       :p3_2, 2026-11-12, 3d
    End-to-End Simulation & Verification :p3_3, 2026-11-13, 2d
```

| Days | Focus Area | Deliverable | Exit Gate |
| :--- | :--- | :--- | :--- |
| **Days 1–4** | **Core Credit & Sentinel** | `n-payment` export `HeadlessCreditService`; `openx-rollover` unit tests pass on Morpho Blue fork. | `npm test` passes in both monorepos. |
| **Days 5–8** | **MCP Tools & Fast Feed** | `HyperMove` exposes `mcp_get_credit_rates` and `mcp_simulate_flash_rollover`; Fast Feed stream active. | WebMCP schema validation passes. |
| **Days 9–11** | **Template Marketplace** | `OpenX` deploys 3 starter templates to portal with interactive test sandboxes. | 1-click clone works in browser. |
| **Days 12–14** | **Community & GTM** | `OverGuild` launches "Agentic Finance Builder Sprint" landing page; live demo webinar held. | ≥50 developer registrations. |
