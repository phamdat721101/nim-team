# 01 — Build With Current Products: Clearpool & Cicada Partners Matrix

**Date:** 2026-09-24 (Thursday)  
**Topic:** [Clearpool / Cicada Partners](../README.md)  
**Session:** `2026-09-24-daily`  

---

## 1. Executive Direction

Clearpool ($965M+ loans originated) and Cicada Partners ($860M+ credit underwritten) represent the bridge connecting decentralized capital markets to institutional real-world credit. Their September 2026 expansion to the XRP Ledger—anchored by an institutional **RLUSD Credit Fund with Ripple** and a **1:1 token migration from CPOOL to CLEAR (Snapshot opening September 25)**—creates a direct demand driver for our autonomous agent stack.

Institutional private credit cannot function safely on public blockchains without:
1. **Verifiable Statement Tracking & Cash-Basis Auditing**: Borrowers, lenders, and underwriting GPs require tamper-proof, cash-basis statement records rather than deceptive accrual projections. This is the exact domain of **`OpenX`** and its APSD-L v2.1 protocol.
2. **Autonomous Tool Execution & Credit-Line Monitoring**: Autonomous agents operating treasuries or market-making strategies require WebMCP tools to inspect credit lines, borrow limits, and pool utilization in real time via **`HyperMove`**.
3. **Multi-Chain Stablecoin Routing & Vault Codecs**: Capital allocation agents require SDKs that handle RLUSD, USDC, and multi-chain liquidity with support for both CPOOL and CLEAR via **`n-payment`**.

---

## 2. All 12 Products Implementation Matrix

The matrix below maps today's Clearpool and Cicada Partners developments across all 12 snapshot products from `_brain/product-state.md`:

| # | Role | Product | Signal Fit | Next Deliverable | Guardrail |
|---|---|---|---|---|---|
| **1** | CORE | ✅ **n-payment** | CPOOL → CLEAR token migration + RLUSD credit vault codecs | Add `CLEAR` token mapping alongside `CPOOL`; implement `ClearpoolVaultClient` conforming to XLS-65/66 closed-ended vault lifecycle | Enforce feature-gate on live XRPL vault deposits until `LendingProtocolV1_1` activates |
| **2** | CORE | ✅ **HyperMove** | WebMCP tools for querying Clearpool/Cicada borrower pools | Expose `clearpool_pool_quote`, `clearpool_borrower_health`, and `cicada_covenant_status` in WebMCP gateway | Restrict borrowing actions behind human-approved policy envelopes |
| **3** | CORE | ✅ **OpenX** | Institutional statement auditing (APSD-L v2.1) for Cicada underwritten facilities | Integrate Clearpool pool contracts into APSD-L statement generator; enforce cash-basis interest verification | Strictly reject accrual-based loan yield in verified statement reports |
| **4** | VARIANT | ❌ **OpenX-S** | *Repository missing at `/Users/phamdat/openx/stellar-openx`* | Compare Clearpool XRPL uncollateralized lending with Stellar Soroban credit facilities | Maintain architectural notes only; no commits while repository is missing |
| **5** | LIGHTHOUSE | ❌ **Kinetic (signal)** | *Repository missing at `/Users/phamdat/initia/signal`* | Ingest CPOOL → CLEAR Snapshot vote (Sep 25 – Oct 2) and XRPL lending activation odds into prediction cards | No implementation tasks without local repository |
| **6** | SDK | ✅ **brain-skill** | Ingestion of Clearpool governance proposals and Cicada credit policy whitepapers | Ingest Snapshot proposal text, CLEAR tokenomics, and Cicada underwriting covenant documentation | Ingest only primary governance sources; filter out speculative forum hype |
| **7** | SDK | ❌ **openx-builder-skill** | *Repository missing at `/Users/phamdat/openx/openx-builder-skill`* | Document agent scaffolding template for credit-risk evaluation bots monitoring Clearpool pools | Do not claim distribution readiness while repository is missing |
| **8** | SDK | ✅ **payment-skill** | Agent runtime credit inspection tool | Add `clearpool_pool_summary` tool stub to `payment-skill` manifest; wire CPOOL/CLEAR dual resolution | Ensure payment tools do not trigger unauthorized loan repayments |
| **9** | SDK | ✅ **agent-payment** | Multi-agent commercial borrowing wrappers | Expose high-level agent credit-line allocation methods in RLUSD | Gate credit-line drawing behind multi-sig approval |
| **10** | EXAMPLE | ✅ **test-payment** | Developer reference suite | Create test harness querying Clearpool Ethereum pools and simulated XRPL Devnet vault state | Use mocked data or public testnet nodes; zero private keys in repository |
| **11** | LIGHTHOUSE | ❌ **openx-deep-research-analyst** | *Repository missing at `/Users/phamdat/openx/openx-deep-research-analyst`* | Feed Cicada credit underwriting parameters into automated institutional credit risk modeling | Do not claim deployed status while repository is missing |
| **12** | COMMUNITY | ✅ **OverGuild Page** | Developer education and builder outreach | Publish deep-dive: *"The Next Frontier of DeFi Credit: Clearpool, Cicada, and the Rise of RLUSD Institutional Vaults on XRPL"* | Base content on primary governance proposals and verified loan volumes |

---

## 3. Five High-Value Cross-Product Compositions

### K1: `OpenX` APSD-L v2.1 Statement Verification for Clearpool/Cicada Credit Pools (+$8K-$14K weighted)
- **Concept**: Integrate Clearpool dynamic pools and Cicada-managed vaults into OpenX's Autonomous Position Statement Document (APSD-L v2.1).
- **Mechanism**: OpenX indexes confirmed borrower repayments, calculates verified net IRR, and checks whether covenants (e.g. liquidity ratios, credit spreads) were adhered to.
- **Enforced Rule**: Rejects uncollected accrued interest, providing enterprise LPs (including Ripple) with mathematically provable, cash-basis cashflow statements.

### K2: `n-payment` Dual-Ticker Token Registry (CPOOL ↔ CLEAR) & RLUSD Vault Adapter (+$6K-$10K weighted)
- **Concept**: Update `n-payment/src/tokens/registry.ts` to seamlessly handle both legacy `CPOOL` (ERC-20 on Ethereum/Polygon/Mantle) and the incoming `CLEAR` token (XRPL/Ozean) at strict 1:1 parity during the migration window.
- **Mechanism**: Exposes `ClearpoolVaultClient` capable of interacting with Clearpool's curated credit vaults, supporting deposits in RLUSD and USDC.

### K3: `HyperMove` WebMCP Autonomous Credit-Line Intelligence Tools (+$5K-$9K weighted)
- **Concept**: Provide autonomous agents with real-time credit-market intelligence by adding WebMCP tools:
  1. `clearpool.pool.quote`: Retrieves current utilization, borrow APY, and pool liquidity.
  2. `clearpool.borrower.health`: Inspects borrower credit score, repayment history, and active pool capacity.
- **Value**: Enables treasury and trading agents to programmatically evaluate borrowing costs across Clearpool without manual dashboard monitoring.

### K4: `Kinetic` Governance & XRPL Mainnet Lending Prediction Cards (+$3K-$5K weighted)
- **Concept**: Scaffold prediction cards for the upcoming Clearpool Snapshot vote:
  - *"Will the CPOOL → CLEAR migration Snapshot vote achieve >60% quorum by October 2?"*
  - *"Will the Ripple/Clearpool RLUSD Credit Fund execute its first mainnet loan before Q1 2027?"*
- **Value**: Engages the community with real-time institutional governance metrics while promoting the Kinetic prediction platform.

### K5: `OverGuild` Vietnamese Institutional Credit & Uncollateralized DeFi Guide (+$2K-$4K weighted)
- **Concept**: Author a technical guide on OverGuild and Substack detailing how institutional credit differs from overcollateralized lending (Aave/Compound), analyzing Cicada's underwriting framework and Clearpool's transition to XRPL.
- **Value**: Positions our team as the primary technical authority on institutional RWA and uncollateralized credit in Southeast Asia.

---

## 4. Composition Architecture

```
┌───────────────────────────────────────────────────────────────────────────────────────┐
│ AUTONOMOUS AGENT RUNTIME & TREASURY OPERATOR                                          │
│ • HyperMove WebMCP Tools: clearpool.pool.quote | clearpool.borrower.health            │
│ • n-payment SDK (v0.31.0): Multi-chain RLUSD/USDC routing + CPOOL/CLEAR dual registry  │
└───────────────────────────────────────────────────────────────────────────────────────┘
                                           │
                                           ▼
┌───────────────────────────────────────────────────────────────────────────────────────┐
│ INSTITUTIONAL CREDIT UNDERWRITING & COVENANTS (Cicada Partners)                      │
│ • Sourcing borrowers, off-chain credit diligence, spread optimization                 │
│ • Continuous covenant monitoring & default mitigation protocols                       │
└───────────────────────────────────────────────────────────────────────────────────────┘
                                           │
                                           ▼
┌───────────────────────────────────────────────────────────────────────────────────────┐
│ CURATED DECENTRALIZED CREDIT VAULTS (Clearpool & XRPL XLS-65/66)                     │
│ • XLS-65 Single Asset Vaults & XLS-66 Lending Protocol (LendingProtocolV1_1)          │
│ • 3-Phase State Machine: Subscription ──► Investment (Locked) ──► Redemption          │
│ • Native RLUSD Denomination ($2.35B+ Stablecoin Layer)                                │
└───────────────────────────────────────────────────────────────────────────────────────┘
                                           │
                                           ▼
┌───────────────────────────────────────────────────────────────────────────────────────┐
│ STATEMENT VERIFICATION & CASH-BASIS ACCOUNTING (OpenX APSD-L v2.1)                    │
│ • Indexes on-chain borrower repayments and links parent batch transaction hashes      │
│ • Enforces cash-basis accounting: rejects synthetic accrued yields                    │
│ • Emits verifiable cryptographic proof anchors for enterprise LP reporting            │
└───────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 5. What NOT to Build Today

1. **Do NOT broadcast bare vault deposit transactions to XRPL mainnet**: The underlying `LendingProtocolV1_1` amendment is in validator voting (~20–25% support). All Clearpool/Cicada vault interactions must remain strictly on Devnet/staging until mainnet activation.
2. **Do NOT force instant token balance migration in SDKs**: The CPOOL → CLEAR Snapshot vote runs from September 25 through October 2, 2026. The migration has not yet executed. Client software must support both tickers concurrently at 1:1 parity without hardcoding a premature swap.
3. **Do NOT treat accrued interest as recognized earnings**: Continue enforcing the strict cash-basis accounting invariant in OpenX statement generation. Yield cannot be recognized until borrower repayment transactions settle on-ledger.
4. **Do NOT misattribute Ripple's role as a credit guarantor**: Ripple is participating as an equal-terms institutional Limited Partner (LP). It does not provide first-loss guarantees or underwrite borrower default risk. That responsibility sits squarely with Cicada Partners.
