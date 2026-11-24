# XRPL Cross-Product Build Matrix & Tactical Execution Plan — 2026-08-24

This document translates today's 3 KILLER signals (Ripple/Clearpool/Cicada RLUSD Credit Fund, $93.5B Mcap #4 Flip, and XLS-75 Permission Delegation) into immediate engineering and product execution across our **11 workspace products**.

---

## 1. Product Execution Matrix (11 Products)

| Role | Product | Today's Strategic Unlock | Immediate Engineering Action |
|---|---|---|---|
| **CORE** | [`n-payment`](file:///Users/phamdat/payment/n-payment) | **XLS-75 Key Delegation + RLUSD Credit Fund** | Add delegated signer key support to `XrplFacilitatorClient` so agents can sign RLUSD x402 transactions via delegated operator keys without holding master seed secrets. |
| **CORE** | [`HyperMove`](file:///Users/phamdat/hypermove/hypermove-app) | **Deep $2.0B RLUSD Liquidity & WebMCP Credit** | Expose WebMCP credit tools (`credit.pool.quote`, `credit.borrow`) connected to Clearpool devnet mock pools. |
| **CORE** | [`OpenX`](file:///Users/phamdat/openx/fhe-ai-context) | **Institutional Underwriting AI Agent** | Launch FHE-shielded AI Credit Analyst agents evaluating loan parameters, default risk, and borrower creditworthiness. |
| **VARIANT** | `OpenX-S` (Stellar) | **Cross-Chain RLUSD $\leftrightarrow$ MGUSD Credit Bridge** | Design Soroban budget-vault bridge routing Clearpool RLUSD liquidity into Stellar MoneyGram corridors. |
| **LIGHTHOUSE** | [`Kinetic (signal)`](file:///Users/phamdat/initia/signal) | **RLUSD Credit Yield Prediction Cards** | Create prediction cards tracking Clearpool/Cicada credit pool APYs, loan defaults, and $2.0B+ RLUSD supply growth. |
| **SDK** | [`brain-skill`](file:///Users/phamdat/openx/brain-skill) | **Institutional Credit & Policy Ingestion** | Ingest Clearpool/Cicada credit terms, XLS-75 spec, and CLARITY Act statutory updates into structured vector context. |
| **SDK** | `openx-builder-skill` | **One-Command Agent Credit Integration** | Enable auto-publishing of credit-capable agent wrappers with pre-configured RLUSD trustlines. |
| **SDK** | [`payment-skill`](file:///Users/phamdat/payment/payment-skill) | **XLS-75 Delegated Payment Tool** | Add `xrpl_delegated_pay` tool to MCP server, allowing delegated authority signing without keychain root access. |
| **SDK** | [`agent-payment`](file:///Users/phamdat/payment/agent-payment) | **Autonomous Credit Drawdown Tool** | Support x402-gated automated drawdown from Cicada credit pools for authorized autonomous AI agents. |
| **EXAMPLE** | [`test-payment`](file:///Users/phamdat/payment/test-payment) | **RLUSD Credit & Settlement Demo** | Add dual demo showing standard x402 RLUSD settlement alongside XLS-75 delegated key signing. |
| **LIGHTHOUSE** | [`openx-deep-research-analyst`](file:///Users/phamdat/openx/openx-deep-research-analyst) | **DeFi Credit Intelligence Synthesizer** | Autonomous Gemini ADK research agent generating paywalled research on institutional credit pools on XRPL. |

---

## 2. The 5 KILLER Compositions

```
                                  ┌─────────────────────────────────────────┐
                                  │      Clearpool / Cicada Credit Fund     │
                                  │         (XLS-65 / XLS-66 RLUSD)         │
                                  └────────────────────┬────────────────────┘
                                                       │
                                ┌──────────────────────┴──────────────────────┐
                                ▼                                             ▼
                   ┌────────────────────────┐                    ┌────────────────────────┐
                   │       n-payment        │                    │         OpenX          │
                   │  (XLS-75 Delegated Key │                    │ (FHE AI Credit Analyst │
                   │   x402 Facilitator)    │                    │  & Underwriting Agent) │
                   └────────────┬───────────┘                    └────────────┬───────────┘
                                │                                             │
                                └──────────────────────┬──────────────────────┘
                                                       ▼
                                         ┌───────────────────────────┐
                                         │       HyperMove MCP       │
                                         │ (WebMCP Credit Gateway +  │
                                         │  Dream Cycle Consolidation│
                                         └───────────────────────────┘
```

### Composition 1: `n-payment` $\times$ XLS-75 Delegated x402 Settlement
- **Architecture**: Enterprise AI agents use `n-payment`'s `fetchWithPayment(url)` with sub-account keys issued via XLS-75 `PermissionDelegationV1_1`. The root treasury seed remains in cold storage; the hot agent only holds a delegated `Payment` permission restricted to $50/day.
- **Value**: Solves the enterprise compliance blocker preventing autonomous agents from managing large treasury wallets.

### Composition 2: `HyperMove` $\times$ `Clearpool` Institutional Credit Tools
- **Architecture**: HyperMove exposes a WebMCP gateway tool `credit.borrow({ amount, duration, purpose })` allowing verified agents to borrow working-capital RLUSD directly from Clearpool pools.
- **Value**: AI agents can finance long-running paywalled compute, indexing, or arbitrage operations autonomously with zero human intervention.

### Composition 3: `OpenX` $\times$ FHE AI Credit Underwriting Agent
- **Architecture**: Institutional borrowers submit encrypted financial statements to OpenX. The AI Credit Analyst executes in a Phala TEE / Fhenix confidential container, runs credit models against Cicada risk parameters, and returns an on-chain credit score without exposing raw business secrets.

### Composition 4: `Kinetic` $\times$ RLUSD Macro Prediction Market
- **Architecture**: Kinetic deploys Somnia prediction cards betting on:
  1. *Will RLUSD circulating supply cross $3.0B before Q4 2026?*
  2. *Will XLS-65 / XLS-66 achieve the 80% validator threshold by September 2026?*
- **Value**: Drives trading volume and high-signal sentiment metrics for the broader ecosystem.

### Composition 5: `openx-deep-research-analyst` $\times$ Paywalled DeFi Credit Reports
- **Architecture**: The Gemini ADK agent autonomously scans Clearpool lending pools on XRPL, models default spreads, and publishes paywalled reports priced at 0.10 RLUSD via `n-payment` x402.

---

## 3. Day-1 Implementation Roadmap (Next 48 Hours)

1. **Phase 1: `n-payment` XLS-75 Signer Interface**:
   - Draft TypeScript types for `XrplDelegatedSigner` in `n-payment/src/xrpl/delegation.ts`.
2. **Phase 2: HyperMove Credit Tool Prototype**:
   - Scaffold `src/lib/mcp/credit.ts` in `hypermove-app` with mock Clearpool pool quotes.
3. **Phase 3: Update `payment-skill` Tool Catalog**:
   - Add `xrpl_delegated_pay` documentation and schema to `payment-skill`.
