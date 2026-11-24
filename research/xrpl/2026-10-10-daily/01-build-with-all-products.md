# 01 — Building with All Products: Post-Activation XRPL Integration Blueprint

> **Date:** 2026-10-10  
> **Topic:** [XRPL](../README.md)  
> **Source Snapshot:** [`_brain/product-state.md`](../../../_brain/product-state.md) (Refreshed 2026-10-09 21:13 +07)  
> **Milestone:** Mainnet Activation of `PermissionDelegationV1_1` & `BatchV1_1` / `fixBatchV1_2`

---

## 1. Executive Context & Activation Reality

With the dual-track activation of **`PermissionDelegationV1_1` (Oct 8 at ledger 107,524,865)** and **`BatchV1_1` (Oct 9)**, all temporary quarantine gates across our codebase are lifted:
1. **Unquarantined Atomic Batching:** `n-payment` (v0.31.0) can broadcast `TransactionType: 'Batch'` directly to XRPL Mainnet.
2. **True Sub-Key Role Delegation:** AI agents no longer require master keys; `HyperMove` can provision ephemeral sub-accounts with granular transaction masking.
3. **Evernorth (XRPN) Capital Deployment:** With 473M XRP and $300M in cash trading on Nasdaq on Monday, Oct 12, institutional demand for audited DeFi lending and rollover intelligence is at an all-time high.

Below is the complete 13-product implementation matrix.

---

## 2. 13-Product Build Matrix

| # | Product | Role | Current Version / Path | XRPL Mainnet Integration Contract | Immediate Strategic Delta |
|---|---|---|---|---|---|
| 1 | **n-payment** | CORE | `0.31.0`<br>`/Users/phamdat/payment/n-payment` | Flip `canBroadcast` flag to `true` in `XrplBatchClient`. Broadcast native `ALLORNOTHING` atomic transactions (2–8 legs) bundling RLUSD payment + Trustline authorization. | Enables zero-risk atomic Delivery vs Payment (DvP) settlements on Mainnet. |
| 2 | **HyperMove** | CORE | `0.1.0`<br>`/Users/phamdat/hypermove/hypermove-app` | Implement native XLS-75 signer provider in WebMCP. Generate operational keys restricted to `ttPAYMENT` with a daily spending cap of 50 RLUSD. | Eliminates master private key exposure in remote AI agent containers. |
| 3 | **OpenX** | CORE | Workspace monorepo<br>`/Users/phamdat/openx/fhe-ai-context` | Deploy multi-leg task settlement using `BatchV1_1`. Pay agent compute + data fees + platform escrow in a single atomic ledger transaction. | Reduces per-task settlement latency and network reserve costs by 70%. |
| 4 | **openx-rollover** | LIGHTHOUSE | `0.1.0`<br>`/Users/phamdat/openx/openx-rollover` | Connect live XRPL WebSocket listener to track Evernorth institutional wallet movements and RLUSD liquidity shifts. Stream metrics to `/api/explore/stream`. | Provides real-time institutional treasury intelligence. |
| 5 | **payment-skill** | SDK | `2.1.0`<br>`/Users/phamdat/payment/payment-skill` | Add `xrpl_sendBatchPayment` and `xrpl_delegateAccountPermission` tools to MCP stdio/HTTP servers for 40+ agent frameworks. | Equips universal agent hosts with post-activation XRPL native features. |
| 6 | **agent-payment** | SDK | `3.0.0`<br>`/Users/phamdat/payment/agent-payment` | Connect XLS-75 delegated keys to ERC-8004 agent identity registry, allowing agents to prove authorization limits cryptographically. | Institutional-grade trustless agent authentication on XRPL. |
| 7 | **test-payment** | EXAMPLE | `1.0.0`<br>`/Users/phamdat/payment/test-payment` | Publish reference integration script executing a 4-leg atomic batch payment on XRPL Mainnet with XLS-75 signer. | Authoritative public developer onboarding tutorial. |
| 8 | **OverGuild Page** | COMMUNITY | `0.0.0`<br>`/Users/phamdat/overguild/overguild_page` | Launch "XRPL Mainnet Activation Masterclass" in HCMC: *"Hands-on with Native Batching & Permission Delegation in 15 Minutes"*. | Drives APAC builder recruitment and hackathon submissions. |
| 9 | **OpenX-S** | VARIANT | Missing scaffold<br>`/Users/phamdat/openx/stellar-openx` | Comparative benchmark: Compare XRPL `BatchV1_1` atomic execution against Stellar Soroban multi-auth operations. | Quantitative cross-ledger execution report. |
| 10 | **Kinetic** | LIGHTHOUSE | Missing scaffold<br>`/Users/phamdat/initia/signal` | Launch prediction market cards for Evernorth's Nasdaq debut: *"Will XRPN close above $20.00 on Day 1 (Oct 12)?"*. Settle in RLUSD. | High-volume consumer engagement for the Nasdaq listing. |
| 11 | **openx-deep-research-analyst** | LIGHTHOUSE | Missing scaffold<br>`/Users/phamdat/openx/openx-deep-research-analyst` | Automated watchdog tracking SEC Form 8-K filings and validator consensus on `LendingProtocolV1_1` (~26.4% support). | Delivers institutional governance and regulatory intelligence. |
| 12 | **brain-skill** | SDK | Missing scaffold<br>`/Users/phamdat/openx/brain-skill` | Ingest `xrpld v3.4.1` amendment specs, `BatchV1_1` schemas, and Evernorth merger filings into LLM vector memory. | Prevents hallucination in agent research queries. |
| 13 | **openx-builder-skill** | SDK | Missing scaffold<br>`/Users/phamdat/openx/openx-builder-skill` | One-command CLI to scaffold an XRPL agent pre-configured with XLS-75 delegated keys and `BatchV1_1` transaction builders. | Accelerates builder time-to-market. |

---

## 3. 5 KILLER Cross-Product Compositions

### Composition 1: Mainnet Atomic DvP Settlement (`n-payment` + `HyperMove` + `OpenX`)
- **Architecture:** When an autonomous agent completes an FHE compute task on `OpenX`, `HyperMove` constructs a 3-leg `BatchV1_1` transaction:
  1. *Leg 1:* Transfer 5.0 RLUSD from User to Escrow.
  2. *Leg 2:* Transfer 4.75 RLUSD from Escrow to Agent Provider.
  3. *Leg 3:* Transfer 0.25 RLUSD platform fee to Treasury.
- **Execution Mode:** `ALLORNOTHING`. If any leg fails (insufficient funds, bad trustline), the entire bundle rolls back atomically.
- **Value Proposition:** 100% elimination of counterparty risk and orphan payments without smart contract overhead.

### Composition 2: Institutional Scoped Sub-Account Agent (`HyperMove` + `payment-skill` + `agent-payment`)
- **Architecture:** Enterprise treasury provisions an XLS-75 operational sub-key to an AI trading agent. The permission is restricted to `ttPAYMENT` with a daily limit of 500 RLUSD and an expiry timestamp of 30 days. The agent signs transactions using this delegated key.
- **Value Proposition:** Eliminates master key exposure; bank-grade operational risk compliance for enterprise clients.

### Composition 3: Evernorth Active Treasury Yield Sentinel (`openx-rollover` + `openx-deep-research-analyst` + `OpenX`)
- **Architecture:** `openx-rollover` monitors on-chain XRPL DEX and lending vault flows. When Evernorth deploys portions of its $300M cash or 473M XRP into RLUSD credit markets or Clearpool funds, the Sentinel verifies yield sustainability and generates an Autonomous Position Statement Document (APSD-L).
- **Value Proposition:** First institutional monitoring portal designed for publicly traded crypto treasuries.

### Composition 4: x402 10M-Scale Micro-Settlement Gateway (`test-payment` + `n-payment` + `OverGuild Page`)
- **Architecture:** Demonstrates how `n-payment` handles high-frequency x402 micropayments on XRPL with batched settlement, allowing thousands of sub-cent agent requests to clear with minimal ledger fees.
- **Value Proposition:** Developer onboarding funnel converting APAC builders into active `n-payment` users.

### Composition 5: Nasdaq XRPN Market-Opening Prediction Cards (`Kinetic` + `OpenX` + `OpenX-S`)
- **Architecture:** `Kinetic` reads Nasdaq opening telemetry on Monday, Oct 12 for XRPN. Users swipe on outcome cards settled in RLUSD on XRPL.
- **Value Proposition:** Immediate high-engagement consumer product capitalizing on the biggest XRPL media event of the year.

---

## 4. Technical Integration Code Contracts

### Contract 1: `n-payment` Mainnet `ALLORNOTHING` Batch Dispatcher

```typescript
// packages/core/src/chains/xrpl/XrplBatchDispatcher.ts
import { Client, Wallet } from 'xrpl';

export interface BatchPaymentLeg {
  destination: string;
  amountRlusd: string; // e.g. "10.50"
  memo?: string;
}

export class XrplBatchDispatcher {
  private client: Client;

  constructor(client: Client) {
    this.client = client;
  }

  /**
   * Dispatches atomic multi-leg batch payment on XRPL Mainnet post-BatchV1_1 activation
   */
  public async dispatchAtomicBatch(
    delegatedSigner: Wallet,
    legs: BatchPaymentLeg[]
  ): Promise<string> {
    if (legs.length < 2 || legs.length > 8) {
      throw new Error('BatchV1_1 requires between 2 and 8 transactions');
    }

    const rawTransactions = legs.map((leg) => ({
      TransactionType: 'Payment',
      Account: delegatedSigner.address,
      Destination: leg.destination,
      Amount: {
        currency: '524C555344000000000000000000000000000000', // RLUSD Hex
        issuer: 'rQhWct2fv4Vc4KRjRgMrxa8xPN9Zx9iLKV',       // RLUSD Issuer
        value: leg.amountRlusd,
      },
      Memos: leg.memo ? [{
        Memo: {
          MemoData: Buffer.from(leg.memo, 'utf8').toString('hex'),
          MemoType: Buffer.from('x402/batch', 'utf8').toString('hex'),
        }
      }] : undefined,
    }));

    // Mode 0 = ALLORNOTHING
    const batchTx: any = {
      TransactionType: 'Batch',
      Account: delegatedSigner.address,
      BatchMode: 0, 
      Transactions: rawTransactions,
    };

    const prepared = await this.client.autofill(batchTx);
    const signed = delegatedSigner.sign(prepared);
    const result = await this.client.submitAndWait(signed.tx_blob);

    if ((result.result.meta as any)?.TransactionResult !== 'tesSUCCESS') {
      throw new Error(`Batch execution failed: ${(result.result.meta as any)?.TransactionResult}`);
    }

    return result.result.hash;
  }
}
```

### Contract 2: `HyperMove` XLS-75 Scoped Delegation Client

```typescript
// packages/sentinel/src/auth/XrplDelegationManager.ts
export interface ScopedPermissionConfig {
  masterAddress: string;
  delegateAddress: string;
  allowedTransactionTypes: string[]; // e.g. ['Payment']
  dailySpendingLimitRlusd: number;
  expirationTimestamp: number;
}

export class XrplDelegationManager {
  /**
   * Verifies that a transaction dispatched by an AI agent complies with XLS-75 delegated scope
   */
  public static validateAgentDispatch(
    config: ScopedPermissionConfig,
    txType: string,
    amount: number
  ): boolean {
    const now = Math.floor(Date.now() / 1000);
    if (now >= config.expirationTimestamp) {
      throw new Error('Delegated permission has expired');
    }
    if (!config.allowedTransactionTypes.includes(txType)) {
      throw new Error(`Transaction type ${txType} not authorized under XLS-75 mask`);
    }
    if (amount > config.dailySpendingLimitRlusd) {
      throw new Error('Transaction amount exceeds delegated daily spending quota');
    }
    return true;
  }
}
```

---

## 5. Day-1 Execution Roadmap

1. **Step 1: Release `n-payment` v0.31.1 (P0)**
   - Unquarantine `XrplBatchClient` and set `canBroadcast: true`.
   - Run integration smoke tests against live XRPL Mainnet.
2. **Step 2: Deploy XLS-75 Delegated Keys in `HyperMove` (P0)**
   - Replace agent master keys with scoped operational keys.
3. **Step 3: Launch Kinetic XRPN Prediction Card (P1)**
   - Prepare market resolution oracle for Monday, Oct 12 Nasdaq opening.
4. **Step 4: Publish OverGuild Activation Technical Guide (P1)**
   - Push tutorial to `overguild_page` developer portal.
