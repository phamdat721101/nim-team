# 02 — Asset Policy Engine: Multi-Purpose Tokens (MPTs) & Trustline Management

> **Module:** Asset Policy Firewall & Preflight Engine · **Target Systems:** MPTs (XLS-33/64d), IOUs, XRP

---

## 1. The Challenge of Dual-Class Token Governance on XRPL

XRPL has two distinct issued token architectures that operate under entirely different consensus rules:
1. **IOU Trustlines**: Bidirectional relationship where both issuer and holder must maintain trust limits; balance changes affect account reserves (0.2 XRP/line).
2. **Multi-Purpose Tokens (MPTs - XLS-33 / XLS-64d)**: Native asset objects supporting on-chain metadata (XLS-89), integer units, and configurable issuer controls (freeze, clawback, transfer fees) without full trustline reserve weight.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                               ASSET POLICY ENGINE FIREWALL                             │
└───────────────────┬───────────────────────────────────────────────┬────────────────────┘
                    │                                               │
                    ▼                                               ▼
    ┌───────────────────────────────┐               ┌───────────────────────────────┐
    │       MPT POLICY ENGINE       │               │    TRUSTLINE POLICY ENGINE    │
    │  • MPTokenAuthorize Check     │               │  • Idempotent ensureTrustLine │
    │  • tfMPTCanFreeze / Freeze St │               │  • Reserve Impact (+0.2 XRP)  │
    │  • TransferFee Auto-Deduction │               │  • NoRipple Flag Enforcement  │
    │  • XLS-89 Metadata Validation │               │  • tfPartialPayment = FALSE   │
    └───────────────────────────────┘               └───────────────────────────────┘
```

---

## 2. Multi-Purpose Token (MPT) Policy Management

The MPT policy engine validates 6 critical token invariants before permitting an autonomous agent to execute an MPT transfer or deposit:

### 2.1 Authorization Status Check & Auto-Authorize
MPTs with the `tfMPTRequireAuth` flag set by the issuer cannot be held by an account until an `MPTokenAuthorize` transaction has been submitted.
- *Policy Action*: If an agent attempts to receive or trade an un-authorized MPT, the engine intercepts the intent and dispatches an atomic `MPTokenAuthorize` transaction if authorized under the agent's risk profile.

### 2.2 Freeze & Clawback Verification
Issuers can configure `tfMPTCanFreeze` (allowing selective account freezing) and `tfMPTCanClawback` (allowing asset recovery).
- *Policy Action*: The engine inspects the `MPToken` object flags in `account_objects`. If `lsfMPTFrozen` is true, the asset is flagged `NON_TRANSFERABLE` in the context card, preventing failed transaction fees.

### 2.3 TransferFee Auto-Computation
MPTs support a native `TransferFee` field in basis points ($0$ to $50,000$).
- *Policy Action*: If an agent intends to send $1,000$ units of an MPT with a $50 \text{ bps}$ ($0.50\%$) fee, the policy engine auto-adjusts the transaction amount to $1,005$ units or confirms whether the fee is deducted from sender or recipient.

---

## 3. Trustline Policy Management

For standard IOUs (including stablecoins like RLUSD), the policy engine manages 5 crucial trustline parameters:

### 3.1 Idempotent Trustline Bootstrap
Reuses n-payment's battle-tested `ensureTrustLine` primitive (`src/xrpl/payments.ts:25`):
- Checks existing `account_lines` via WebSocket RPC.
- If trustline already exists with sufficient limit $\ge \text{requiredAmount}$, returns `null` (no-op, $0$ gas).
- If absent, builds and signs `TrustSet` transaction.

### 3.2 Reserve Impact Guard
Every active trustline locks **0.2 XRP** of incremental reserve ($R_{\text{inc}}$).
- *Policy Action*: If opening a new trustline would leave the wallet with $< 0.5 \text{ XRP}$ spendable headroom above $R_{\text{required}}$, the policy engine **REJECTS** the transaction before broadcast, preventing frozen wallet states.

### 3.3 NoRipple Flag Enforcement
Ensures trustlines set the `tfSetNoRipple` flag to prevent third-party transactions from rippling through the agent's balance, eliminating unwanted asset conversion.

### 3.4 Strict Partial Payment Guard (`tfPartialPayment = FALSE`)
XRPL's `tfPartialPayment` flag allows delivering less than the full requested amount if sender balance is insufficient.
- *Policy Action*: The engine strictly defaults `tfPartialPayment: false` and validates incoming transactions against `DeliveredAmount` rather than the `Amount` field.

---

## 4. Policy Engine TypeScript Implementation

```typescript
import { Client, Wallet } from "xrpl";
import { AssetResolutionError, PolicyViolationError } from "./errors.js";

export interface AssetPolicyReport {
  isCompliant: boolean;
  assetType: "xrp" | "iou" | "mpt";
  requiresAuthorization: boolean;
  freezeStatus: "clean" | "frozen" | "clawback_enabled";
  reserveImpactXrp: number;
  transferFeeBps: number;
  adjustedSendAmount: string;
  violations: string[];
}

export class XrplAssetPolicyEngine {
  constructor(private client: Client, private wallet: Wallet) {}

  async evaluateAssetTransferPolicy(
    assetIdentifier: string,
    recipientAddress: string,
    amount: string
  ): Promise<AssetPolicyReport> {
    const violations: string[] = [];
    let assetType: "xrp" | "iou" | "mpt" = "xrp";
    let requiresAuth = false;
    let freezeStatus: "clean" | "frozen" | "clawback_enabled" = "clean";
    let reserveImpactXrp = 0;
    let transferFeeBps = 0;
    let adjustedAmount = amount;

    // 1. XRP Evaluation
    if (assetIdentifier === "XRP") {
      assetType = "xrp";
      const accountInfo = await this.client.request({ command: "account_info", account: this.wallet.classicAddress });
      const currentXrp = Number(accountInfo.result.account_data.Balance) / 1_000_000;
      const ownerCount = accountInfo.result.account_data.OwnerCount;
      const requiredReserve = 1.0 + ownerCount * 0.2;

      if (currentXrp - Number(amount) < requiredReserve + 0.001) {
        violations.push(`INSUFFICIENT_RESERVE: Spend would breach reserve floor of ${requiredReserve} XRP.`);
      }
      return {
        isCompliant: violations.length === 0,
        assetType,
        requiresAuthorization: false,
        freezeStatus: "clean",
        reserveImpactXrp: 0,
        transferFeeBps: 0,
        adjustedSendAmount: amount,
        violations
      };
    }

    // 2. MPT Evaluation (XLS-33 / XLS-64d)
    if (assetIdentifier.startsWith("MPT:")) {
      assetType = "mpt";
      const mptId = assetIdentifier.slice(4);
      
      const mptObjects = await this.client.request({
        command: "account_objects",
        account: this.wallet.classicAddress,
        type: "mpt_issuance" as any
      });

      const mpt = (mptObjects.result.account_objects as any[]).find(o => o.MPTokenIssuanceID === mptId);
      if (mpt) {
        transferFeeBps = mpt.TransferFee || 0;
        if (mpt.Flags & 0x00000001) freezeStatus = "frozen"; // tfMPTFrozen
        if (mpt.Flags & 0x00000002) freezeStatus = "clawback_enabled"; // tfMPTCanClawback
      }

      if (freezeStatus === "frozen") {
        violations.push(`MPT_FROZEN: Multi-Purpose Token ${mptId} is actively frozen by issuer.`);
      }

      adjustedAmount = (Number(amount) * (1 + transferFeeBps / 10000)).toString();
    }

    // 3. IOU Evaluation (RLUSD, Custom Stablecoins)
    if (assetIdentifier.includes(":")) {
      assetType = "iou";
      const [currency, issuer] = assetIdentifier.split(":");

      const recipientLines = await this.client.request({ command: "account_lines", account: recipientAddress });
      const hasTrustline = recipientLines.result.lines.some(l => l.currency === currency && l.account === issuer);

      if (!hasTrustline) {
        requiresAuth = true;
        reserveImpactXrp = 0.2; // New trustline adds 0.2 XRP reserve
        violations.push(`TRUSTLINE_MISSING: Recipient ${recipientAddress} has no trustline for ${currency}.`);
      }
    }

    return {
      isCompliant: violations.length === 0,
      assetType,
      requiresAuthorization: requiresAuth,
      freezeStatus,
      reserveImpactXrp,
      transferFeeBps,
      adjustedSendAmount: adjustedAmount,
      violations
    };
  }
}
```
