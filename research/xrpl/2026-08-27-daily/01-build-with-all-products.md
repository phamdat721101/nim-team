# XRPL Cross-Product Build Matrix & Tactical Execution Plan — 2026-08-27

This document translates today's 3 KILLER signals (Spot XRP ETF +$23.87M inflow & $1.40–$1.42 support consolidation, `xrpld 3.3.0` enterprise amendment suite including XLS-75 Permission Delegation and atomic batching, and RLUSD >$2.02B dual-chain liquidity split) into immediate engineering and product execution across our **12 workspace products**.

---

## 1. Product Execution Matrix (12 Products)

| Role | Product | Today's Strategic Unlock | Immediate Engineering Action |
|---|---|---|---|
| **CORE** | [`n-payment`](file:///Users/phamdat/payment/n-payment) | **XLS-75 Scoped Permission Delegated Signer + Dual-Chain RLUSD Routing** | Implement `XrplDelegatedSigner` supporting `PermissionDelegationV1_1` operational sub-keys (scoping key capabilities to `Payment` / `TrustlineAuthorize` without exposing root seed) + add dual-chain RLUSD liquidity router (XRPL ↔ Ethereum). |
| **CORE** | [`HyperMove`](file:///Users/phamdat/hypermove/hypermove-app) | **`BatchV1_1` Atomic Settlement & Institutional Credit Tools** | Add `xrpld 3.3.0` atomic batch execution wrapper for multi-tool x402 payments + expose WebMCP `credit.pool.quote` and `credit.borrow` endpoints backed by RLUSD credit fund mock feeds. |
| **CORE** | [`OpenX`](file:///Users/phamdat/openx/fhe-ai-context) | **FHE Underwriting for Delegated Agent Wallets & Fund Records** | Extend FHE AI Credit Analyst engine to evaluate borrower risk on ZILO transfer agency fund records and enforce policy constraints over XLS-75 delegated agent credentials. |
| **VARIANT** | `OpenX-S` (Stellar) | **Cross-Chain Dual-Rail Settlement Bridge** | Design cross-settlement corridor connecting Soroban RLUSD liquidity to Stellar Anchor/MoneyGram fiat payout off-ramps. |
| **LIGHTHOUSE** | [`Kinetic (signal)`](file:///Users/phamdat/initia/signal) | **Institutional ETF Flow & Support Prediction Cards** | Deploy dynamic prediction cards: "Will Spot XRP ETFs exceed $50M weekly net inflows by Aug 31?" and "Will XRP close weekly candle above $1.42 support?" |
| **SDK** | [`brain-skill`](file:///Users/phamdat/openx/brain-skill) | **`xrpld 3.3.0` Enterprise Amendment Knowledge Index** | Ingest `xrpld 3.3.0` specification, XLS-75, BatchV1_1, and ConfidentialTransfer technical schemas into cognitive agent retrieval index. |
| **SDK** | `openx-builder-skill` | **Agent Scaffolding with XLS-75 Role Delegation** | Provide one-command CLI template (`openx init --xrpl-delegated`) generating agent bot configs with isolated sub-account authorization keys. |
| **SDK** | [`payment-skill`](file:///Users/phamdat/payment/payment-skill) | **Atomic Batch x402 Payment Tool** | Add `xrpl_batch_x402_pay` MCP tool utilizing `BatchV1_1` to settle multi-service invoices in a single ledger transaction. |
| **SDK** | [`agent-payment`](file:///Users/phamdat/payment/agent-payment) | **Delegated Autonomous Budget Execution** | Implement client-side budget caps enforced cryptographically via XLS-75 operational keys. |
| **EXAMPLE** | [`test-payment`](file:///Users/phamdat/payment/test-payment) | **Dual-Rail RLUSD + XLS-75 Delegation Tutorial** | Ship comprehensive tutorial demonstration: settling x402 invoices via scoped XLS-75 sub-keys on XRPL testnet and bridging RLUSD across chains. |
| **LIGHTHOUSE** | [`openx-deep-research-analyst`](file:///Users/phamdat/openx/openx-deep-research-analyst) | **Institutional Inflow & Credit Fund Research Feed** | Auto-generate paywalled institutional research briefs analyzing daily ETF inflow trends, RLUSD credit fund APYs, and XLS-75 enterprise custody patterns. |
| **COMMUNITY** | [`OverGuild Page`](file:///Users/phamdat/overguild/overguild_page) | **APAC Showcase: Agentic Finance & NYC Hackathon Track** | Publish developer showcase highlighting Vietnamese builders preparing for the Oct 2026 XRPL NYC Hackathon "Agentic Finance" track. |

---

## 2. The 3 KILLER Compositions

```
                                  ┌──────────────────────────────────────────────┐
                                  │      xrpld 3.3.0 Protocol Foundation         │
                                  │   (XLS-75 Delegation + BatchV1_1 + RLUSD)    │
                                  └──────────────────────┬───────────────────────┘
                                                         │
                                ┌────────────────────────┴────────────────────────┐
                                ▼                                                 ▼
                   ┌────────────────────────────┐                    ┌────────────────────────────┐
                   │         n-payment          │                    │          OpenX             │
                   │ (XLS-75 Delegated Signer   │                    │ (FHE AI Credit Underwriter │
                   │  + Batch x402 Execution)   │                    │  on ZILO Fund Collateral)  │
                   └────────────┬───────────────┘                    └────────────┬───────────────┘
                                └───────────────────────┬─────────────────────────┘
                                                        ▼
                                         ┌──────────────────────────────┐
                                         │       HyperMove WebMCP       │
                                         │  (Atomic Multi-Tool Settle   │
                                         │   + Credit.Borrow Gateway)   │
                                         └──────────────────────────────┘
```

### Composition 1: `n-payment` × XLS-75 Role Delegation × Batch x402 Settlement
- **Architecture**: An autonomous agent receives a scoped operational key generated under XLS-75 (`PermissionDelegationV1_1`). When invoking multiple paid WebMCP APIs, `n-payment` packages the payment authorizations into a single `BatchV1_1` atomic transaction, executing multi-merchant settlements in one ledger cycle without master key exposure.
- **Value**: Reduces transaction costs by ~60%, eliminates multiple round-trip latencies, and satisfies enterprise security audits requiring zero master key custody in agent runtime environments.

### Composition 2: `OpenX` × FHE Credit Underwriter on ZILO Records & RLUSD Credit Fund
- **Architecture**: Borrowers submit encrypted transfer agency share records (via ZILO) to OpenX's FHE AI Credit Analyst. The model verifies asset backing within a confidential Phala/Fhenix TEE and emits a verified credit certificate to the Clearpool/Cicada RLUSD credit pool, authorizing automated loan disbursement on XRPL.
- **Value**: Unlocks non-speculative fintech working capital backed by institutional money-market funds while preserving institutional portfolio confidentiality.

### Composition 3: `HyperMove` × Dual-Chain RLUSD Liquidity & Dream Cycle Micropayments
- **Architecture**: HyperMove's Dream Cycle cognitive memory engine dynamically routes settlement proofs across XRPL (~$960M float) and Ethereum (~$1.05B float) depending on agent treasury locality, settling 0.05 RLUSD x402 dream runs seamlessly.
- **Value**: Eliminates chain fragmentation for autonomous agent fleets, providing unified cognitive memory consolidation regardless of underlying settlement rail.

---

## 3. Day-1 Implementation Roadmap (Next 48 Hours)

1. **Phase 1: `n-payment` XLS-75 Delegated Key Interface** — draft `src/xrpl/delegation.ts` defining `XrplDelegatedSigner` and `PermissionDelegationV1_1` transaction serializers.
2. **Phase 2: `HyperMove` WebMCP Batch Execution & Credit Mock** — add `batch_call_tools` and `credit.pool.quote` schema to HyperMove MCP catalog.
3. **Phase 3: `payment-skill` Tool Export** — export `xrpl_delegated_pay` and `xrpl_batch_pay` MCP tools in `packages/payment-skill`.

---

## 4. Locked Sentence

**"Thu Aug 27: The xrpld 3.3.0 enterprise suite (XLS-75 role-delegated keys, BatchV1_1 atomic execution, ConfidentialTransfer) and RLUSD's >$2.02B dual-chain liquidity ($1.05B ETH / $960M XRPL) unlock secure agentic custody in n-payment, FHE credit underwriting in OpenX, and atomic multi-tool settlement in HyperMove — while spot XRP ETF institutional inflows (+$23.87M on Aug 26) anchor the $1.40–$1.42 consolidation floor."**
