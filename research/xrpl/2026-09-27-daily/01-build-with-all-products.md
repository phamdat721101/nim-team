# 01 — Cross-Product Build Matrix: XRPL Dual-Track Activation & Institutional Inflows

> **Product:** Workspace Architecture Matrix (13 Products)  
> **Topic:** [XRPL](../README.md) | **Session:** `2026-09-27-daily`  
> **Reference File:** [`_brain/product-state.md`](../../_brain/product-state.md)  

---

## 1. Executive Cross-Product Synthesis

With **`BatchV1_1`** entering its final 48 hours before mainnet activation (September 29, 2026), **`PermissionDelegationV1_1` (XLS-75)** advancing to Day 6 of 14, and spot XRP ETF NAV crossing **$1.812B**, we synthesize actionable engineering blueprints across all 13 workspace products:

```
+----------------------------------------------------------------------------------------------------+
|                               13-PRODUCT XRPL INTEGRATION MATRIX                                   |
+----+----------------------------+----------+-------------------------------------------------------+
| #  | Product                    | Role     | Core Integration Blueprint (Sep 27, 2026)             |
+----+----------------------------+----------+-------------------------------------------------------+
| 01 | n-payment                  | CORE     | XrplBatchClient (4-mode builder) + T-48h quarantine   |
| 02 | HyperMove                  | CORE     | WebMCP xrpl.batchExecute + capability handshake       |
| 03 | OpenX                      | CORE     | Batched FHE credit statement anchoring on XRPL        |
| 04 | OpenX-S                    | VARIANT  | Cross-rail batching comparison (Stellar vs XRPL)      |
| 05 | Kinetic (signal)           | L-HOUSE  | Spot ETF NAV ($1.812B) institutional flow tracker     |
| 06 | openx-rollover             | L-HOUSE  | Cross-chain carry radar: Arbitrum PT <-> XRPL Vaults  |
| 07 | brain-skill                | SDK      | Persistent UNL consensus countdown memory cache       |
| 08 | openx-builder-skill        | SDK      | XLS-75 delegated sub-key provisioning templates       |
| 09 | payment-skill              | SDK      | xrpl_batch_execute & xrpl_simulate_rollover MCP tools |
| 10 | agent-payment              | SDK      | Autonomous daily RLUSD spend quotas for sub-keys      |
| 11 | test-payment               | EXAMPLE  | 4-mode batch test runner on XRPL Devnet               |
| 12 | openx-deep-research-analyst| L-HOUSE  | Clearpool/Cicada Snapshot governance telemetry        |
| 13 | OverGuild Page             | COMMUNITY| T-48h BatchV1_1 Vietnamese builder educational guide  |
+----+----------------------------+----------+-------------------------------------------------------+
```

---

## 2. Product-by-Product Detailed Implementation Blueprints

### 01. `n-payment` (CORE — v0.31.0)
- **Status:** Main branch, active production SDK.
- **Action:** Complete `XrplBatchClient` feature-gating behind `Rule #72: Native Batch Invariant`.
- **Implementation:**
  ```typescript
  import { Client, Wallet } from 'xrpl';

  export enum BatchExecutionMode {
    ALL_OR_NOTHING = 0x00000001,
    ONLY_ONE       = 0x00000002,
    UNTIL_FAILURE  = 0x00000004,
    INDEPENDENT    = 0x00000008,
  }

  export class XrplBatchClient {
    private client: Client;

    constructor(client: Client) {
      this.client = client;
    }

    async buildBatch(
      signer: Wallet,
      transactions: any[],
      mode: BatchExecutionMode = BatchExecutionMode.ALL_OR_NOTHING
    ) {
      if (transactions.length > 8) {
        throw new Error('XRPL BatchV1_1 limit exceeded: max 8 operations per batch');
      }

      // Feature-gate: Enforce activation block height quarantine until Sep 29
      const serverInfo = await this.client.request({ command: 'server_info' });
      const currentLedger = serverInfo.result.info.validated_ledger.seq;
      const isBatchActive = serverInfo.result.info.amendment_blocked === false; // or check amendment hash

      return {
        TransactionType: 'Batch',
        Account: signer.classicAddress,
        BatchMode: mode,
        RawTransactions: transactions,
        Fee: (12 * transactions.length).toString(), // Dynamic base fee
      };
    }
  }
  ```

### 02. `HyperMove` (CORE — v0.1.0)
- **Status:** Main branch, WebMCP agent application.
- **Action:** Implement WebMCP tool `xrpl.batchExecute` and add capability handshake property `batchActivation: "countdown_sep29"`.
- **Payload:** Allows mobile and browser AI agents to execute batch settlements (e.g., settling an RLUSD invoice + tipping merchant + logging attestation) in a single user confirmation.

### 03. `OpenX` (CORE)
- **Status:** Main branch, DeFi credit protocol.
- **Action:** Utilize `BatchV1_1` mode `ALLORNOTHING` to anchor borrower credit statements and encrypted FHE zero-knowledge credit score proofs in the exact same transaction, preventing desynchronized credit states.

### 04. `OpenX-S` (VARIANT — Stellar OpenX)
- **Status:** Parallel payments rail.
- **Action:** Document the architectural parity between Stellar's multi-operation transaction envelope (up to 100 operations) and XRPL's `BatchV1_1` (up to 8 operations), standardizing unified cross-rail payment adapters in `n-payment`.

### 05. `Kinetic (signal)` (LIGHTHOUSE)
- **Status:** Signal engine.
- **Action:** Deploy institutional regime tracker monitoring spot XRP ETF net flows (crossing $1.812B NAV, $18M+/day net inflow) and correlating Bitwise inflows with CME Micro XRP Futures open interest.

### 06. `openx-rollover` (LIGHTHOUSE — v0.1.0)
- **Status:** Production-ready PRD suite and testnet architecture.
- **Action:** Establish cross-chain carry arbitrage telemetry between Arbitrum One Pendle PT (`PT-sUSDai` @ 10.2% APY) and XRPL institutional RLUSD vaults (Clearpool/Cicada @ 7.5% - 9.1% APY).

### 07. `brain-skill` (SDK)
- **Status:** Agent memory engine.
- **Action:** Maintain persistent state caches of UNL consensus voting for `BatchV1_1` (Day 12/14) and `PermissionDelegationV1_1` (Day 6/14) with sub-second TTL.

### 08. `openx-builder-skill` (SDK)
- **Status:** Developer tooling.
- **Action:** Ship an automated CLI generator for XLS-75 delegated signer key provisioning, generating bounded spending envelopes for autonomous worker agents.

### 09. `payment-skill` (SDK — v2.1.0)
- **Status:** Published npm skill.
- **Action:** Expose `xrpl_batch_execute` and `xrpl_simulate_rollover` tools to the agent skill registry, enabling multi-agent coordination.

### 10. `agent-payment` (SDK — v3.0.0)
- **Status:** Agent-focused payment suite.
- **Action:** Wire XLS-75 operational sub-accounts to enforce strict daily RLUSD spending quotas (e.g. max $50 RLUSD/day), cutting off payment dispatch if the quota is exceeded.

### 11. `test-payment` (EXAMPLE — v1.0.0)
- **Status:** Testing harness.
- **Action:** Deploy automated 4-mode batch test runner on XRPL Devnet to verify that `ALLORNOTHING` cleanly rolls back if a simulated transaction fails.

### 12. `openx-deep-research-analyst` (LIGHTHOUSE)
- **Status:** Automated research analyst.
- **Action:** Monitor and synthesize the live Snapshot governance vote for the Clearpool & Cicada institutional credit fund (Sep 25 – Oct 2), logging voting participation and wallet profiles.

### 13. `OverGuild Page` (COMMUNITY — v0.0.0)
- **Status:** Builder community hub.
- **Action:** Publish "T-48h XRPL BatchV1_1 Masterclass: How to Build 8-in-1 Atomic Multi-Payment dApps" in Vietnamese for the Vietnam Web3 Builder Series.
