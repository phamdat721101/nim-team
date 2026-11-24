# 01 — Build Matrix Across All 13 Workspace Products

**Session:** `2026-09-26-daily`  
**Topic:** [XRPL](../README.md)  
**Status:** Canonical Implementation Plan  
**Target Ledger Milestones:** `BatchV1_1` (Day 11/14, Sep 29 Activation), `PermissionDelegationV1_1` (Day 5/14, Oct 5 Activation)  

---

## 1. Product Matrix Overview

Today's XRPL signals deliver two immediate protocol execution unlocks and institutional liquidity validation:
1. **`BatchV1_1` (T-3 Days to Activation):** Atomic 8-transaction bundling across 4 execution modes (`ALLORNOTHING` default).
2. **`PermissionDelegationV1_1` (T-9 Days to Activation):** Scoped operational sub-keys and finite allowances without exposing master keys.
3. **Institutional Capital & Liquidity:** Bitwise ETF $18.39M daily inflow ($677M cumulative, $1.766B total spot NAV), RLUSD at $2.37B--$2.42B ($1.0B+ native on XRPL), and XRP trading at $1.55--$1.56 ($98.2B+ market cap).

Below is the concrete implementation blueprint across all **13 workspace products** (grounded in [`_brain/product-state.md`](../../_brain/product-state.md)):

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        13-PRODUCT XRPL COMPOSITION ARCHITECTURE                        │
├────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                        │
│   [ CORE PROTOCOL LAYER ]                                                              │
│   - n-payment: XrplBatchClient (4 modes) + XLS-75 delegated sub-key signer             │
│   - HyperMove: WebMCP atomic batch tool + memo-bound quote settlement                  │
│   - OpenX: FHE credit underwriting + atomic multi-attestation anchoring                │
│                                                                                        │
│   [ SPECIALIZED LIGHTHOUSE PRODUCTS ]                                                  │
│   - openx-rollover: Cross-chain carry radar (Arbitrum Pendle PT vs XRPL RLUSD Vaults)  │
│   - Kinetic: Prophecy cards on BatchV1_1 & PermissionDelegationV1_1 activation heights │
│   - OpenX-S: Cross-rail liquidity bridge (XRPL RLUSD ⇔ Stellar USDC)                   │
│                                                                                        │
│   [ AGENT SDKs & CONSUMER RUNTIMES ]                                                   │
│   - payment-skill: xrpl_batch_pay + xrpl_delegated_pay tools                           │
│   - agent-payment: Multi-agent atomic split payments & quota guardrails                │
│   - test-payment: E2E vitest suite for all 4 BatchV1_1 modes + XLS-75 revoking        │
│   - openx-builder-skill: Scoped agent onboarding templates                             │
│   - brain-skill: Persistent on-ledger amendment state & consensus memory               │
│   - openx-deep-research-analyst: Automated UNL consensus & ETF telemetry watcher      │
│   - OverGuild Page: Vietnamese builder tutorial: "T-3 to BatchV1_1 Atomic Transactions"│
│                                                                                        │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Detailed Per-Product Implementation Blueprints

### 1. `n-payment` (CORE — `/Users/phamdat/payment/n-payment`)
- **Current State:** Version `0.31.0` (commit `03021c0`), clean on `main`.
- **Unlock:** `BatchV1_1` (Sep 29) + `PermissionDelegationV1_1` (Oct 5).
- **Implementation:**
  - In `src/xrpl/batch.ts`, implement `XrplBatchClient`:
    ```typescript
    export type BatchMode = "ALLORNOTHING" | "ONLYONE" | "UNTILFAILURE" | "INDEPENDENT";
    export interface XrplBatchTransaction {
      mode: BatchMode;
      transactions: Array<SubmittableTransaction>;
      maxFeeXrp?: string;
    }
    ```
  - Default `mode` strictly to `"ALLORNOTHING"` to protect multi-leg agent settlements against partial execution failure.
  - In `src/xrpl/delegation.ts`, implement `Xls75DelegatedSigner`:
    - Generates and signs transactions using scoped operational sub-keys.
    - Encodes `DelegatedSigner` entry with allowed transaction types: `[ttPAYMENT, ttVAULT_DEPOSIT]`.
    - Enforces local allowance tracking: asserts `dailySpendUsd <= maxDailyAllowanceUsd`.

### 2. `HyperMove` (CORE — `/Users/phamdat/hypermove/hypermove-app`)
- **Current State:** Version `0.1.0` (commit `75264e7`), clean on `main`.
- **Unlock:** Atomic Dream Cycle settlement + delegated agent spend.
- **Implementation:**
  - Export two new WebMCP tools in `src/lib/mcp/tools.ts`:
    - `xrpl_batch_execute`: Bundles up to 8 agent actions (e.g. pay invoice, update memory index, emit telemetry) in one atomic transaction.
    - `xrpl_request_delegation`: Requests a scoped operational key with spending cap from the host operator wallet.
  - Optimize the Dream Cycle 7-stage loop:
    - Instead of multiple round-trips for quote verification, payment execution, and receipt confirmation, bundle quote acceptance and RLUSD payment into a single `ALLORNOTHING` batch.

### 3. `OpenX` (CORE — `/Users/phamdat/openx/fhe-ai-context`)
- **Current State:** Commit `a07997a`, clean on `main`.
- **Unlock:** FHE credit underwriting for XRPL institutional credit (Clearpool/Cicada) + batched attestations.
- **Implementation:**
  - Connect OpenX FHE private credit evaluation to Clearpool / Cicada RLUSD Credit Fund. Evaluate borrower revenue confidentiality while issuing a public risk score for XLS-65 Single-Asset Vaults.
  - Implement batched reputation anchoring: bundle up to 8 ERC-8004 agent feedback attestations into an XRPL transaction batch, cutting ledger base reserve fees by 75%.

### 4. `openx-rollover` (LIGHTHOUSE — `/Users/phamdat/openx/openx-rollover`)
- **Current State:** Version `0.1.0` (commit `4919637`), verified with live Arbitrum Nitro event listener.
- **Unlock:** Cross-chain carry comparison and debt restructuring destination.
- **Implementation:**
  - Add XRPL XLS-65 RLUSD vaults to the Explore Matrix alongside Dolomite, Morpho, Aave, and Silo.
  - Calculate cross-chain carry arbitrage:
    - Borrow USDC on Arbitrum at -5.20% APY.
    - Bridge to XRPL via Axelar or Wormhole into RLUSD.
    - Deposit into Clearpool/Cicada institutional credit vault earning +8.50% to +10.00% APY.
    - Display net carry spread (+3.30% to +4.80% APY) in the Position Dossier Action Wedge.

### 5. `OpenX-S` (VARIANT — `/Users/phamdat/openx/stellar-openx`)
- **Current State:** Missing repo directory; tracking architectural pattern.
- **Unlock:** Interoperable machine commerce between XRPL RLUSD and Stellar USDC.
- **Implementation:**
  - Design cross-ledger x402 payment relayer: AI agents holding Stellar USDC can invoke services requiring XRPL RLUSD through an atomic cross-chain swap hook.

### 6. `Kinetic` (LIGHTHOUSE — `/Users/phamdat/initia/signal`)
- **Current State:** Missing repo directory; tracking signal specification.
- **Unlock:** Prediction and prophecy cards for protocol upgrades.
- **Implementation:**
  - Issue market prophecy cards:
    - "Card #101: `BatchV1_1` Mainnet Activation -- Sep 29, 2026 ~14:06 UTC".
    - "Card #102: `PermissionDelegationV1_1` Activation -- Oct 5, 2026 ~11:18 UTC".
    - "Card #103: Spot XRP ETF Total Inflows crossing $2.0B milestone".

### 7. `brain-skill` (SDK — `/Users/phamdat/openx/brain-skill`)
- **Current State:** Missing repo directory; tracked in SDK roadmap.
- **Unlock:** Ledger consensus memory and amendment state machine.
- **Implementation:**
  - Define `XrplConsensusMemorySchema` to store validator vote percentages, activation countdown heights, and feature flag states. Ensures AI agents never call un-activated amendments.

### 8. `openx-builder-skill` (SDK — `/Users/phamdat/openx/openx-builder-skill`)
- **Current State:** Missing repo directory; tracked in builder toolkit.
- **Unlock:** Zero-master-key agent deployment CLI.
- **Implementation:**
  - Scaffold `create-xrpl-agent` template that automatically provisions an XLS-75 delegated sub-key with a 10 RLUSD daily cap, preventing accidental developer wallet drain during testing.

### 9. `payment-skill` (SDK — `/Users/phamdat/openx/payment-skill`)
- **Current State:** Version `2.1.0` (commit `62149b1`), clean on `main`.
- **Unlock:** High-level agent tool abstractions for batch and delegation.
- **Implementation:**
  - Export two new agent tools:
    - `xrpl_batch_pay({ mode: "ALLORNOTHING", payments: [...] })`
    - `xrpl_delegated_pay({ subKeyId, recipient, amount, currency: "RLUSD" })`
  - Wrap both tools with `nim-guard` preflight validation to reject unbounded calls.

### 10. `agent-payment` (SDK — `/Users/phamdat/openx/agent-payment`)
- **Current State:** Version `3.0.0`, clean on `main`.
- **Unlock:** Multi-agent split settlement.
- **Implementation:**
  - Implement 1-to-N revenue sharing: when an autonomous pipeline completes a task (e.g. data ingest + summarization + image gen), emit a single `BatchV1_1` transaction splitting payments to all contributing sub-agents in 1 block.

### 11. `test-payment` (EXAMPLE — `/Users/phamdat/openx/test-payment`)
- **Current State:** Version `1.0.0`, clean on `main`.
- **Unlock:** Vitest verification suite for batch and delegation.
- **Implementation:**
  - Add test scenarios in `tests/xrpl-batch.test.ts`:
    - Scenario 1: `ALLORNOTHING` reverts all 8 payments if 1 payment fails (e.g. insufficient trustline).
    - Scenario 2: `ONLYONE` succeeds on the first valid transaction and halts.
    - Scenario 3: XLS-75 operational key succeeds for `ttPAYMENT` but fails closed on unauthorized `ttACCOUNT_SET`.

### 12. `openx-deep-research-analyst` (LIGHTHOUSE — `/Users/phamdat/openx/openx-deep-research-analyst`)
- **Current State:** Missing repo directory; tracked in ADK hackathon line.
- **Unlock:** Autonomous on-chain governance and market telemetry watcher.
- **Implementation:**
  - Build automated research task that queries `server_definitions` and `validators` endpoints every 12 hours, alerting when `BatchV1_1` or `PermissionDelegationV1_1` consensus fluctuates.

### 13. `OverGuild Page` (COMMUNITY — `/Users/phamdat/overguild/overguild-page`)
- **Current State:** Version `0.0.0` (commit `b990924`), clean on `main`.
- **Unlock:** Builder community education & APAC developer funnel.
- **Implementation:**
  - Author developer tutorial: *"T-3 Ngay Kich Hoat BatchV1_1 -- Huong Dan Gom 8 Giao Dich Nguyen Tu Tren XRP Ledger"*.
  - Explain the 4 execution modes, why `ALLORNOTHING` is essential for DeFi, and how to test on Devnet before mainnet activation on September 29.
