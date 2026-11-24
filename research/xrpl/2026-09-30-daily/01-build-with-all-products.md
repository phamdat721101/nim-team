# 01 — Cross-Product Build Matrix: Consensus Resilience, Active Treasury & Scoped Delegation

> **Product:** Workspace Architecture Matrix (13 Products)  
> **Topic:** [XRPL](../README.md) | **Session:** `2026-09-30-daily`  
> **Reference File:** [`_brain/product-state.md`](../../_brain/product-state.md)  
> **Grounded Upgrades:** `xrpld v3.4.1` reset (`BatchV1_1` target Oct 9), `PermissionDelegationV1_1` (Day 9/14, target Oct 5), Armada/Evernorth Nasdaq: `XRPN` shareholder vote (~473M XRP active treasury), Spot ETF ~$1.79B–$1.82B cumulative inflows, RLUSD $2.49B ($1.095B native XRPL).  

---

## 1. Executive Cross-Product Synthesis

The protocol updates of September 30, 2026—namely the `xrpld v3.4.1` consensus reset of `BatchV1_1` to October 9, the approach of `PermissionDelegationV1_1` (XLS-75) to its October 5 activation, and the landmark Nasdaq **XRPN** active treasury shareholder vote—provide clear catalysts for all 13 workspace products:

```
+----------------------------------------------------------------------------------------------------+
|                               13-PRODUCT XRPL INTEGRATION MATRIX                                   |
+----+----------------------------+----------+-------------------------------------------------------+
| #  | Product                    | Role     | Core Integration Blueprint (Sep 30, 2026)             |
+----+----------------------------+----------+-------------------------------------------------------+
| 01 | n-payment                  | CORE     | XrplBatchClient Oct 9 quarantine + XLS-75 sub-key SDK |
| 02 | HyperMove                  | CORE     | WebMCP xrpl.batchExecute + xrpl.delegateKey handshakes|
| 03 | OpenX                      | CORE     | FHE ZK credit proofs for Clearpool/Cicada XLS-65 pools|
| 04 | OpenX-S                    | VARIANT  | Unified Stellar-XRPL cross-rail multi-op batch facade |
| 05 | Kinetic (signal)           | L-HOUSE  | Evernorth XRPN Nasdaq vote & 11-week ETF streak cards |
| 06 | openx-rollover             | L-HOUSE  | Cross-chain carry radar: Arbitrum PT vs XRPL Vaults   |
| 07 | brain-skill                | SDK      | Invariant memory parser for UNL consensus reset events|
| 08 | openx-builder-skill        | SDK      | AutoAgent XLS-75 scoped operational wallet generator  |
| 09 | payment-skill              | SDK      | xrpl_simulate_batch & xrpl_verify_delegated_key tools |
| 10 | agent-payment              | SDK      | PolicyEngine daily spending quotas for XLS-75 keys    |
| 11 | test-payment               | EXAMPLE  | xrpld v3.4.1 fixture + 4-mode batch Devnet runner     |
| 12 | openx-deep-research-analyst| L-HOUSE  | Automated on-chain RLUSD supply & ETF velocity reports|
| 13 | OverGuild Page             | COMMUNITY| VN tutorial: "XRPL 14-day consensus & XLS-75 sub-keys"|
+----+----------------------------+----------+-------------------------------------------------------+
```

---

## 2. Product-by-Product Detailed Implementation Blueprints

### 01. `n-payment` (CORE — v0.31.0)
- **Path:** `/Users/phamdat/payment/n-payment`
- **Action:** 
  1. Recalibrate `XrplBatchClient` activation block preflight check to target the updated `BatchV1_1` activation sequence (October 9, 2026).
  2. Implement the `Xls75DelegatedSigner` wrapper that intercepts outgoing transactions and ensures they are signed using operational sub-keys configured under XLS-75 `PermissionDelegationV1_1`.
  3. Export a specialized `EvernorthYieldRouter` module to facilitate institutional treasury deployments into XLS-65 Single Asset Vaults.
- **Code Blueprint:**
  ```typescript
  import { Client, Wallet, SubmittableTransaction } from 'xrpl';

  export interface DelegatedKeyConfig {
    operationalWallet: Wallet;
    masterAccount: string;
    allowedTransactionTypes: string[]; // e.g. ['Payment', 'VaultDeposit']
    dailySpendLimitRlusd: number;
    current24hSpendRlusd: number;
    expirationTimestamp?: number;
  }

  export class Xls75DelegatedSigner {
    constructor(
      private client: Client,
      private config: DelegatedKeyConfig
    ) {}

    async signAndSubmitDelegated(tx: SubmittableTransaction): Promise<{ hash: string; status: string }> {
      // 1. Enforce local transaction masking check
      if (!this.config.allowedTransactionTypes.includes(tx.TransactionType)) {
        throw new Error(`XLS-75 Violation: TransactionType ${tx.TransactionType} not permitted for delegated key`);
      }

      // 2. Enforce spending cap
      if (tx.TransactionType === 'Payment') {
        const paymentAmount = Number(typeof tx.Amount === 'string' ? tx.Amount : tx.Amount.value);
        if (this.config.current24hSpendRlusd + paymentAmount > this.config.dailySpendLimitRlusd) {
          throw new Error('XLS-75 Quota Exceeded: Daily RLUSD allowance breached');
        }
      }

      // 3. Attach XLS-75 delegated signer metadata
      tx.Account = this.config.masterAccount;
      tx.SigningPubKey = this.config.operationalWallet.publicKey;
      // In xrpld 3.4.1: SignerEntries or DelegatedSigner flags configured
      
      const prepared = await this.client.autofill(tx);
      const signed = this.config.operationalWallet.sign(prepared);
      const result = await this.client.submitAndWait(signed.tx_blob);

      return {
        hash: result.result.hash,
        status: result.result.meta && typeof result.result.meta === 'object' ? result.result.meta.TransactionResult : 'unknown'
      };
    }
  }
  ```

---

### 02. `HyperMove` (CORE — v0.1.0)
- **Path:** `/Users/phamdat/hypermove/hypermove-app`
- **Action:** 
  1. Update WebMCP server capabilities in `.well-known/webmcp.json`:
     ```json
     {
       "capabilities": {
         "xrpl": {
           "batchSupported": true,
           "batchModeDefault": "ALLORNOTHING",
           "batchActivationETA": "2026-10-09T14:00:00Z",
           "permissionDelegation": true,
           "permissionDelegationETA": "2026-10-05T11:18:00Z"
         }
       }
     }
     ```
  2. Implement WebMCP tool `xrpl.delegatePermission` allowing agent managers to grant temporary, scoped transaction signing allowances without provisioning private master keys.

---

### 03. `OpenX` (CORE — `fhe-ai-context`)
- **Path:** `/Users/phamdat/openx/fhe-ai-context`
- **Action:** 
  - Extend confidential underwriting modules for Clearpool and Cicada Partners' institutional credit fund.
  - Implement FHE ZK credit scoring on borrower private financials (P&L, cash flow, debt service coverage ratio) returning encrypted approval tokens verifiable by XRPL XLS-65 Single Asset Vault contracts upon drawdown.

---

### 04. `OpenX-S` (VARIANT — Stellar OpenX)
- **Path:** `/Users/phamdat/openx/stellar-openx`
- **Action:**
  - Standardize cross-rail multi-operation schemas. Map Stellar's `TransactionBuilder` multi-operation envelope (up to 100 ops per transaction) to XRPL's `BatchV1_1` (up to 8 ops per batch), allowing unified atomic multi-leg arbitrage across Stellar USDC/MGUSD and XRPL RLUSD.

---

### 05. `Kinetic (signal)` (LIGHTHOUSE)
- **Path:** `/Users/phamdat/initia/signal`
- **Action:**
  - Launch high-conviction event prediction cards:
    - Card 1: *"Armada Acquisition Corp. II (Nasdaq: XRPN) Shareholder Vote — Merger Approval & Active Treasury Execution (Sep 30, 2026)"*
    - Card 2: *"PermissionDelegationV1_1 (XLS-75) Mainnet Activation on Oct 5, 2026 (>85% Consensus)*"
    - Card 3: *"U.S. Spot XRP ETF 12th Consecutive Week of Inflows (Cumulative Net NAV > $1.85B)*"

---

### 06. `openx-rollover` (LIGHTHOUSE — v0.1.0)
- **Path:** `/Users/phamdat/biz-team/bd-team/openx-rollover`
- **Action:**
  - Expand the Cross-Chain Carry Radar.
  - Stream live fixed-income yield comparisons: Arbitrum Pendle PT-sUSDai (12.4% Fixed APY) vs XRPL Institutional RLUSD Vaults (Clearpool / Cicada Cash-Basis Credit: 8.5% Base APY + 1.2% Risk Cover).
  - Expose carry arbitrage opportunities directly in the `/explore` view.

---

### 07. `brain-skill` (SDK)
- **Path:** `/Users/phamdat/openx/brain-skill`
- **Action:**
  - Add an automated UNL consensus tracker parser. Detects consensus resets (when validator voting falls below 80%), indexes the root cause (e.g. `xrpld v3.4.1` upgrade requirements), and updates workspace operating memory without human intervention.

---

### 08. `openx-builder-skill` (SDK)
- **Path:** `phamdat721701/openx-builder-skill`
- **Action:**
  - Add an automated wizard `npx openx-builder-skill init-delegated-agent --network xrpl`.
  - Automatically provisions XLS-75 scoped operational sub-accounts, applies `ttPAYMENT` masking, and configures daily RLUSD spending budgets.

---

### 09. `payment-skill` (SDK — v2.1.0)
- **Path:** `/Users/phamdat/payment/payment-skill`
- **Action:**
  - Expose new MCP tools:
    - `xrpl_simulate_batch`: Offline dry-run verification of 4 execution modes (`ALLORNOTHING`, `ONLYONE`, `UNTILFAILURE`, `INDEPENDENT`) checking for sequence collisions and zero fee leakage.
    - `xrpl_verify_delegated_key`: Verification of XLS-75 operational key validity, remaining daily allowance, and revocation state.

---

### 10. `agent-payment` (SDK — v3.0.0)
- **Path:** `/Users/phamdat/payment/agent-payment`
- **Action:**
  - Integrate PolicyEngine guardrails with XLS-75 sub-account allowances.
  - Automatically enforce a $500 RLUSD/24h ceiling on autonomous micro-transactions, intercepting and rejecting non-whitelisted transaction payloads before dispatching to the network.

---

### 11. `test-payment` (EXAMPLE — v1.0.0)
- **Path:** `/Users/phamdat/payment/test-payment`
- **Action:**
  - Add `tests/xrpl-batch-modes.test.ts` running against `xrpld v3.4.1` on XRPL Devnet.
  - Test all 4 execution modes under both success and failure scenarios (e.g., verifying that a single dry path in `ALLORNOTHING` reverts all 8 operations cleanly).

---

### 12. `openx-deep-research-analyst` (LIGHTHOUSE)
- **Path:** `phamdat721101/openx-deep-research-analyst`
- **Action:**
  - Ingest on-chain metrics from Clearpool Snapshot voting, Bitwise/Franklin Templeton/Canary spot ETF weekly net flows, and Evernorth XRPN treasury filings.
  - Generate automated daily institutional research briefs for enterprise subscribers.

---

### 13. `OverGuild Page` (COMMUNITY — v0.0.0)
- **Path:** `/Users/phamdat/overguild/portfolio`
- **Action:**
  - Publish Vietnamese builder guide:
    - *"Giải mã cơ chế đồng thuận 14-ngày của XRPL: Bài học từ sự cố reset BatchV1_1 và cẩm nang tích hợp Sub-Key XLS-75 cho AI Agent tự hành"*.
  - Explain why the consensus reset proves network security and how Vietnamese developers can build agentic payments using `n-payment` and `HyperMove`.
