# Build Matrix — XRPL Ecosystem Convergence Across All 12 Products

**Date:** 2026-09-25 (Friday)  
**Topic:** [XRPL](../README.md)  
**Session:** `2026-09-25-daily`  
**Reference Product State:** [`_brain/product-state.md`](../../../_brain/product-state.md)  

---

## 1. Architectural Build Matrix (12 Workspace Products)

Today's dual-track protocol milestones (`BatchV1_1` Day 10/14 countdown and `PermissionDelegationV1_1` Day 4/14 countdown) alongside >4.0M agentic transactions and t54's trust engine (`x402-secure` / `Trustline`) unlock concrete architectural integrations across every product in our workspace:

| Role | Product | Current Version | Target Integration & Build Blueprint | Impact & Delivery Priority |
|:---|:---|:---|:---|:---|
| **CORE** | **`n-payment`** | `0.31.0` | 1. **Multi-Mode `XrplBatchClient`**: Implement explicit support for all 4 `BatchV1_1` execution modes (`ALLORNOTHING`, `ONLYONE`, `UNTILFAILURE`, `INDEPENDENT`). Default to `ALLORNOTHING` for atomic financial settlements, feature-gated behind Sep 29 activation.<br>2. **XLS-75 Delegated Signer Interface**: Prepare sub-account key generators permitting agents to sign transactions under pre-set operational limits ahead of Oct 5 activation.<br>3. **`x402-secure` Preflight**: Integrate t54 risk scoring and endpoint intent verification inside `fetchWithPayment()` to prevent autonomous wallet leakage.<br>4. **MPP & OWS Coexistence**: Support dynamic protocol handshake for Stripe/Tempo's MPP alongside x402 using CAIP-2 OWS wallet structures. | **P0 (Immediate Core SDK Release)** |
| **CORE** | **`HyperMove`** | `0.1.0` | 1. **WebMCP Multi-Mode Batching**: Expose `xrpl.batchExecute` with execution mode selector.<br>2. **WebMCP Key Delegation Tool**: Expose `xrpl.delegatePermission` allowing users to grant agents scoped sub-keys without exposing seed phrases.<br>3. **Agent Capability Handshake**: Expose `{ batchCountdown: "day10_sep29", delegationCountdown: "day4_oct05", trustVerification: "x402-secure" }`. | **P0 (High-Impact Agent Host Feature)** |
| **CORE** | **`OpenX`** | Monorepo (`fhe-ai-context`) | 1. **FHE Autonomous Credit Underwriter**: Build privacy-preserving borrower evaluation for XRPL `LendingProtocolV1_1` closed-ended vaults.<br>2. **`Trustline` Integration**: Ingest t54 `Trustline` risk metrics into OpenX Portal for on-chain verifiable audit trails.<br>3. **APSD-L Statement Batched Anchoring**: Anchor loan statements onto XRPL in atomic batches via `BatchV1_1`. | **P1 (Core Platform Feature)** |
| **VARIANT** | **`OpenX-S`** | Stellar variant | 1. **Cross-Rail Settlement Adapter**: Compare XRPL's `ALLORNOTHING` batch semantics with Stellar transaction operations for dual-rail atomic swaps.<br>2. **RLUSD ↔ MGUSD Bridge**: Model liquidity bridging between XRPL RLUSD and Stellar MoneyGram rails. | **P2 (Cross-Chain Rail)** |
| **LIGHTHOUSE** | **`Kinetic`** | Somnia signal | 1. **Protocol Activation Event Cards**: Issue binary prediction cards for `BatchV1_1` mainnet activation (Sep 29) and `PermissionDelegationV1_1` activation (Oct 5).<br>2. **RLUSD Growth Market**: Market card for RLUSD market cap crossing $3.0B before Q4 2026. | **P2 (Lighthouse Prediction)** |
| **SDK** | **`brain-skill`** | `0.3.0` | 1. **XRPL Standards Knowledge Ingest**: Index XLS-75 (Permission Delegation), XLS-66 (Lending Protocol), and `BatchV1_1` technical specifications for agentic semantic search. | **P2 (Agent Knowledge Ingest)** |
| **SDK** | **`openx-builder-skill`** | Missing (Staging) | 1. **Scaffold Agent Template**: Include `XrplBatchClient` and XLS-75 sub-key delegation code in default agent starter templates. | **P2 (Developer Experience)** |
| **SDK** | **`payment-skill`** | `2.1.0` | 1. **MCP Batch & Delegation Tools**: Expose `xrpl_batch_pay` (with 4 modes) and `xrpl_delegate_permission` across 40+ supported agent hosts.<br>2. **MCP Risk Scoring Tool**: Expose `xrpl_risk_score` calling `x402-secure`. | **P1 (Agent Skill Distribution)** |
| **SDK** | **`agent-payment`** | `3.0.0` | 1. **Autonomous Bounded Spending**: Automate recurring agent subscription renewals using XLS-75 delegated sub-keys with daily spending limits. | **P1 (Autonomous Spend Engine)** |
| **EXAMPLE** | **`test-payment`** | `1.0.0` | 1. **4-Mode Batch Test Suite**: Comprehensive integration tests executing all 4 `BatchV1_1` modes against XRPL Testnet.<br>2. **Delegation Simulator**: Test runner validating restricted sub-key operations. | **P1 (Verification & Smoke)** |
| **LIGHTHOUSE** | **`openx-deep-research-analyst`** | Missing (Staging) | 1. **Validator Consensus Monitor**: Autonomous agent tracking UNL voting shifts for `LendingProtocolV1_1` (~20–25%) and `xrpld v3.4.0` migration. | **P2 (Analytics & Intelligence)** |
| **COMMUNITY** | **`OverGuild Page`** | `0.0.0` | 1. **Vietnamese Builder Guides**: Publish *"Hướng dẫn lập trình Batch Transactions (BatchV1_1) & Phân quyền Agent (XLS-75) trên XRPL"*.<br>2. **HCMC Workshop**: Host developer session on preparing dApps for the Sep 29 and Oct 5 mainnet activations. | **P1 (Regional Developer Community)** |

---

## 2. Deep Dive: Cross-Product Synergies & Execution Pipelines

### Composition 1: Autonomous Agent Commerce Pipeline (`n-payment` + `HyperMove` + `x402-secure`)

```
┌─────────────────┐       1. Tool Call       ┌─────────────────┐       2. Intent Check       ┌─────────────────┐
│   Agent User    │ ───────────────────────► │    HyperMove    │ ──────────────────────────► │   x402-secure   │
│  (Autonomous)   │                          │    (WebMCP)     │                             │  (Risk Scoring) │
└─────────────────┘                          └────────┬────────┘                             └────────┬────────┘
                                                      │                                               │
                                                      │ 3. Verified Intent & Score                    │ Verified
                                                      ▼                                               ▼
                                             ┌─────────────────┐       4. Multi-Mode Tx      ┌─────────────────┐
                                             │    n-payment    │ ──────────────────────────► │   XRPL Ledger   │
                                             │ (XrplBatchClient│                             │  (BatchV1_1)    │
                                             └─────────────────┘                             └─────────────────┘
```

1. **Step 1:** The autonomous agent requests a composite payment (e.g. pay invoice + deposit escrow + log hash) via HyperMove's WebMCP.
2. **Step 2:** HyperMove routes the payload to `x402-secure` to verify the merchant endpoint reputation and assert that total spend adheres to agent intent policies.
3. **Step 3:** Upon security clearance, `n-payment` constructs a `BatchV1_1` transaction with `ALLORNOTHING` mode.
4. **Step 4:** Transaction is broadcast to XRPL, executing atomically in a single ledger block without risk of partial state corruption.

### Composition 2: Role-Segregated Institutional Credit (`OpenX` + `n-payment` + XLS-75)

1. **The Challenge:** Institutional liquidity managers using OpenX cannot grant AI underwriting bots full access to master private keys holding millions in RLUSD.
2. **The XLS-75 Solution:** Using `PermissionDelegationV1_1` (activating ~Oct 5), the manager issues an operational delegated key authorizing:
   - Specific transaction types (`Payment`, `VaultDeposit`).
   - Strict daily spending caps (e.g. $50,000 RLUSD / day).
   - Single target smart contracts (`LendingProtocolV1_1` closed-ended vaults).
3. **The Result:** Even if the AI agent's environment is compromised, the master treasury remains 100% secure, while credit underwriting operates fully autonomously.

---

## 3. Immediate Implementation Tasks

1. **`n-payment` SDK**:
   - Merge `src/xrpl/batch.ts` supporting four execution mode flags: `ALLORNOTHING` (0), `ONLYONE` (1), `UNTILFAILURE` (2), `INDEPENDENT` (3).
   - Add feature-flag check verifying `ledgerCurrentIndex >= BATCH_V1_1_ACTIVATION_LEDGER`.
   - Implement `src/xrpl/delegation.ts` implementing XLS-75 sub-account signer schemas.
2. **`payment-skill`**:
   - Update MCP tool registry to export `xrpl_batch_execute` and `xrpl_verify_intent`.
3. **`test-payment`**:
   - Run end-to-end simulation of atomic batch failure recovery under `ALLORNOTHING` mode.
