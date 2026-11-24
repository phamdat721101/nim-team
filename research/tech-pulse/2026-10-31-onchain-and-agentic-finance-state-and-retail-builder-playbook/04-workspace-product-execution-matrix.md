# 04 — Workspace Product Execution Matrix (13-Product Alignment)

> Cross-examines the retail builder playbook and late-2026 on-chain finance realities against the 13 products in our workspace portfolio, grounded in verified facts from [`_brain/product-state.md`](../../../_brain/product-state.md) (refreshed 2026-10-31 09:53 +07).

---

## 1. Portfolio Status & Capability Mapping

```mermaid
flowchart TD
    subgraph CoreLayer["Core Infrastructure & Payment SDKs"]
        npayment["n-payment (v0.31.0)<br/>Multi-Chain x402 SDK (XRPL, Base, Arbitrum)"]
        HyperMove["HyperMove (v0.1.0)<br/>WebMCP AI Agent Platform"]
        OpenX["OpenX Portal<br/>APSD-L v2.1 Statement Engine"]
    end

    subgraph Productized["Productized Retail Services"]
        Rollover["openx-rollover (v0.1.0)<br/>-> Commercial 'Vault Sentinel & Liquidation Shield'"]
        PaymentSkill["payment-skill & agent-payment<br/>ERC-8004 Agent Passport Wrappers"]
    end

    subgraph CommunityTest["Community, Testing & Scaffolding"]
        OverGuild["OverGuild (v0.0.0)<br/>APAC/VN Agentic Finance Hub"]
        TestPayment["test-payment (v1.0.0)<br/>Anvil Multi-Chain Fork Simulation Suite"]
    end

    CoreLayer <--> Productized
    Productized <--> CommunityTest
```

---

## 2. Product-by-Product Action Matrix

| Product | Role | Current Status | Primary Architectural Gap | High-Leverage Strategic Action |
|---|---|---|---|---|
| **[`n-payment`](file:///Users/phamdat/payment/n-payment)** | CORE | `v0.31.0` on `main` | Missing pre-sign spend caps in `src/adapters/x402.ts` (Rule #05); static gas bidding on Arbitrum | **P0:** Patch `x402.ts` to enforce internal spending limits before signing bearer authorizations; integrate dynamic PGA priority fee estimator (`eth_maxPriorityFeePerGas`) and map native USDG/RLUSD tokens. |
| **[`openx-rollover`](file:///Users/phamdat/biz-team/bd-team/openx-rollover)** | LIGHTHOUSE | `v0.1.0` on `main` | Hardcoded Base/Arbitrum testnet scripts; lacks production multi-chain Morpho Blue integration | **P0:** Pivot directly into the **Vault Sentinel & Liquidation Shield** (Product #2 in playbook). Tap Morpho Blue’s $54.9M zero-fee USDG facility to execute 1-click flashloan debt unwinds; charge a 15 bps fee on protected collateral. |
| **[`HyperMove`](file:///Users/phamdat/hypermove/hypermove-app)** | CORE | `v0.1.0` on `main` | WebMCP lacks sub-block sequencer feeds and x402 monetization wrappers | **P1:** Expose high-value MCP tools (`mcp_morpho_yields`, `mcp_fast_feed_stream`) gated behind x402 micropayments ($0.001/call in RLUSD/USDG). |
| **[`OpenX`](file:///Users/phamdat/openx/fhe-ai-context)** | CORE | Monorepo on `main` | Portal UI lacks live isolated market analytics for USDG/USDe carry vaults | **P1:** Upgrade APSD-L v2.1 parser to index Morpho Blue ($10.9B TVL) and Fluid ($153M TVL) vaults across Base, Arbitrum, and Robinhood Chain; provide 1-click execution anchors. |
| **[`payment-skill`](file:///Users/phamdat/payment/payment-skill)** | SDK | `v2.1.0` on `main` | Lacks Uniswap v4 `unlock()` transient storage router | **P1:** Implement Uniswap v4 flash accounting adapter to reduce multi-hop agent routing gas costs by 99%. |
| **[`agent-payment`](file:///Users/phamdat/payment/agent-payment)** | SDK | `v3.0.0` on `main` | Hooks to ERC-8004 exist but lack canonical registry bindings | **P1:** Bind canonical Arbitrum One and Base addresses (`0x8004A...` and `0x8004B...`) for seamless Agent Passport verification. |
| **[`test-payment`](file:///Users/phamdat/payment/test-payment)** | EXAMPLE | `v1.0.0` on `main` | Anvil fork tests lack latest block states and PGA priority fee spike simulations | **P2:** Add Anvil fork tests against Arbitrum block `519,875,726` and Base block `53,313,374` validating 2-block confirmation safety depth (Rule #03). |
| **[`OverGuild Page`](file:///Users/phamdat/biz-team/bd-team/overguild_page)** | COMMUNITY | `v0.0.0` on `main` | Static landing page without interactive tutorials or builder bounties | **P2:** Launch the APAC/Vietnamese Agentic Finance Developer Hub (Product #6 in playbook); publish tutorials on x402, Morpho Blue, and CDP AgentKit. |
| **OpenX-S** | VARIANT | Missing locally | Stellar/Soroban agent marketplace | **P3:** Cross-chain WASM execution benchmark once Stylus activations unpause. |
| **Kinetic** | LIGHTHOUSE | Missing locally | Prediction market cards | **P3:** Fast settlement on Arbitrum Orbit 100ms FIFO rollups. |
| **openx-deep-research-analyst** | LIGHTHOUSE | Missing locally | Autonomous governance analyst | **P3:** Governance watchdog tracking `AIP: Stylus Activation Contract` under ArbOS 61. |
| **brain-skill** | SDK | Missing locally | Specification ingestion engine | **P3:** Ingest x402 Foundation and Linux Foundation standards into `_ingest/`. |
| **openx-builder-skill** | SDK | Missing locally | Smart contract scaffolding | **P3:** Provide scaffolding templates for Morpho Blue isolated vaults and x402 paywall proxies. |

---

## 3. Immediate 14-Day Sprint Priorities

1. **Sprint Goal 1 (`n-payment` Security & Multi-Chain Rails):**
   - Patch `src/adapters/x402.ts` to implement internal pre-sign spend caps (Rule #05 & Rule #06).
   - Add Chain ID `4663` (Robinhood Chain) and Chain ID `42161` (Arbitrum One) USDG/RLUSD token configurations in `src/config/networks.ts`.
2. **Sprint Goal 2 (`openx-rollover` Productization):**
   - Package `openx-rollover` into a user-facing **Vault Sentinel** interface where users can authorize liquidation protection on Morpho Blue with 1-click.
   - Leverage Morpho Blue's zero-fee flashloan facility to execute risk-free collateral rebalances.
3. **Sprint Goal 3 (`HyperMove` & `OverGuild` Distribution):**
   - Expose x402-gated WebMCP tools on HyperMove.
   - Publish the first comprehensive Vietnamese-language developer guide on OverGuild: *"Building Production Agentic Finance Applications with x402, Morpho Blue, and ERC-8004"*.
