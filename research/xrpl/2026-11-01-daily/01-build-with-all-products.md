# XRPL Build Brainstorm With All Workspace Products — 2026-11-01

> Cross-product strategic synthesis across all 13 workspace products documented in [`_brain/product-state.md`](../../../_brain/product-state.md) against verified XRPL network state, post-Swell 2026 institutional integrations, and live on-chain capabilities.

---

## 1. Product Integration Grid

| # | Product | Role | Current Version | XRPL Live Touchpoint | Concrete Build Move (2026-11-01) |
|---|---|---|---|---|---|
| 1 | **n-payment** | CORE SDK | `0.31.0` | XLS-75, RLUSD Trustlines, x402 Facilitator | **Rule #83 P0 Hotfix**: Insert client-side `PolicyEngine.assertSpendCap()` in `src/client.ts` before signing XLS-75 delegated or EIP-3009 authorizations. Prevent unverified seller challenge exploits. |
| 2 | **HyperMove** | CORE APP | `0.1.0` | WebMCP, x402 micropayments, C2FO Invoicing | **C2FO Supplier Invoice Tool**: Add `mcp_xrpl_c2fo_instant_pay` tool allowing AI supply-chain agents to auto-discount receivables into RLUSD instantly. |
| 3 | **OpenX** | CORE APP | Workspace Monorepo | Arbitrum, Fhenix, XRPL RLUSD Settlement | **Institutional Compliance Badging**: Display OCC-chartered Ripple National Trust Bank reserve status for RLUSD settlement rails in agent task marketplace. |
| 4 | **openx-rollover** | LIGHTHOUSE | `0.1.0` | Multi-chain DeFi carry, RLUSD lending | **RLUSD Carry Radar**: Ingest BNY Mellon / Morpho Blue RLUSD yield pairs alongside USDG/USDe vaults to compare institutional carry spreads. |
| 5 | **payment-skill** | SDK | `2.1.0` | Read-only DeFi research, n-payment wrapper | **XLS-75 Delegation CLI**: Add `xrpl:delegate:verify` CLI command to validate that active sub-keys have not expired or exceeded daily spend thresholds. |
| 6 | **agent-payment** | SDK | `3.0.0` | MCP Server, x402 facilitator | **OCC Reserve Attestation Check**: Embed automated weekly verification of OCC-supervised cash/T-bill reserves before settling large (>10k RLUSD) transfers. |
| 7 | **test-payment** | EXAMPLE | `1.0.0` | Dual-protocol x402 + MPP demo | **Robinhood-XRPL Bridge Test Suite**: Add mock end-to-end payment test simulating Robinhood Chain USDG/RLUSD swap settling into an XRPL trustline. |
| 8 | **OverGuild** | COMMUNITY | `0.0.0` | APAC Developer Community | **Vietnamese Developer Guide**: Publish technical tutorial on XLS-75 operational keys, atomic `ALLORNOTHING` batching, and Swell 2026 takeaways for VN devs. |
| 9 | **openx-flashloan** | ENGINE | `0.1.0` | L2 & XRPL DEX Arbitrage | **XRPL AMM v2 Arbitrage Scanner**: Wire XRPL AMM pools (`rMxCKb...` RLUSD pairs) into the flashloan route solver for cross-DEX price disparity detection. |
| 10 | **OpenX-S** | VARIANT | Staged / Missing | Stellar / XRPL interoperability | **Stellar-XRPL Bridge Spec**: Formalize CAIP-2 asset mapping between Stellar SEP-38 and XRPL RLUSD trustlines. |
| 11 | **Kinetic** | LIGHTHOUSE | Staged / Missing | Prediction market cards | **XRPL Governance Outcome Cards**: Launch swipeable prediction cards on `fixCleanup3_4_0` activation and XRP spot ETF Q1 2027 filing approvals. |
| 12 | **openx-deep-research-analyst** | LIGHTHOUSE | Staged | Google Hackathon Gemini 3.5 ADK | **Automated XRPScan Amendment Watchdog**: Continuous daemon checking validator voting weights across active amendments. |
| 13 | **nim-skill** | HARNESS | System | Harness Reliability & Workrule | **Rule #89 Enforcer Strategy**: Deterministic verification gate enforcing OCC reserve segregation checks for institutional XRPL settlement specs. |

---

## 2. Priority Implementation Deep-Dives

### 2.1. P0 Hotfix: `n-payment` Pre-Sign Policy Cap Invariant (Rule #83)
- **Problem**: In `/Users/phamdat/payment/n-payment/src/client.ts`, when a paywalled resource returns HTTP 402 with `Payment-Required: { maxAmountRequired: "..." }`, the client delegates to the adapter to sign a payment authorization without verifying if `maxAmountRequired` exceeds the caller's pre-configured session spend limit.
- **Vulnerability**: A rogue merchant server can reply with `maxAmountRequired: "10000.00"` on a $0.05 API call, tricking the autonomous agent into signing an exorbitant bearer authorization.
- **Remediation**:
  ```typescript
  // In src/client.ts before dispatching to adapter
  if (challenge.maxAmountRequired) {
    const requiredBigInt = parseUnits(challenge.maxAmountRequired, tokenDecimals);
    if (requiredBigInt > sessionPolicy.maxSingleTransactionLimit) {
      throw new PolicyViolationError(`Requested ${challenge.maxAmountRequired} exceeds single tx cap of ${sessionPolicy.maxSingleTransactionLimit}`);
    }
    if (sessionPolicy.cumulativeSpent + requiredBigInt > sessionPolicy.maxDailySpendLimit) {
      throw new PolicyViolationError(`Requested payment breaches daily spend ceiling`);
    }
  }
  ```

### 2.2. HyperMove: C2FO Instant Pay Supplier Tool
- **Context**: C2FO launched Instant Pay on XRPL at Swell 2026, granting enterprise suppliers instant invoice liquidity in RLUSD.
- **MCP Integration**:
  - Expose `mcp_xrpl_c2fo_get_receivables(supplierAddress)` to query eligible discounted invoices.
  - Expose `mcp_xrpl_c2fo_instant_settle(invoiceId, slippageBps)` to sign an atomic `ALLORNOTHING` batch settlement transferring the invoice NFT/claim and receiving discounted RLUSD instantly.

### 2.3. openx-rollover: Multi-Chain RLUSD Carry Discovery
- **Context**: RLUSD trades on XRPL, Base, and Ethereum, with institutional borrowing demand expanding across Robinhood and Morpho Blue.
- **Feature**: Build a cross-venue carry calculator tracking:
  - XRPL AMM yield on XRP/RLUSD and RLUSD/USD pools.
  - Base Morpho Blue borrow/supply APR on RLUSD pairs.
  - Robinhood Bitstamp order-book spreads.
  - Alert users when cross-chain spread exceeds the 15 bps bridge fee hurdle.
