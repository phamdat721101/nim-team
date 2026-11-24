# 01 — Build with all products: from "activated on mainnet" to "shipped in our code"

> **Session:** [2026-10-12 XRPL daily](./README.md) · **Grounding:** [`_brain/product-state.md`](../../../_brain/product-state.md) (refreshed Oct 12) + repo grep of 7 products
> **Prior blueprint:** [2026-10-10 build matrix](../2026-10-10-daily/01-build-with-all-products.md) — its "already unquarantined" framing is superseded here (see [`02-evidence-ledger.md`](./02-evidence-ledger.md) §3)

---

## 1. Starting point (code reality, not narrative)

| Product | XRPL files (ts/tsx) | Batch / DelegateSet code | Relevant existing symbols |
|---|---|---|---|
| **n-payment** v0.31.0 | 64 | **none** | `XrplClient`, `sendRLUSD`, `ensureTrustline`, `XrplSwapClient`, `XrplTreasuryManager`, `XrplVaultClient` (XLS-65), `x402-scheme.ts`; dep `xrpl@4.6.0` (has `batch` + `delegateSet` models) |
| **HyperMove** | 57 | none | `wrapAgentEndpoint` (`src/app/api/paid-endpoint/route.ts`, `src/app/api/mcp/route.ts`) |
| **OpenX** (fhe-ai-context) | 22 | none | per-query settlement path |
| **openx-rollover** v0.1.0 | 10 | none | read-only eligibility engine |
| **payment-skill** v2.1.0 | 10 | none | policy-gated dispatcher wrapping n-payment |
| **agent-payment** v3.0.0 | 0 | none | GOAT-oriented; no XRPL surface |
| **test-payment** v1.0.0 | 0 | none | Base Sepolia + Tempo demo |

**Mainnet amendment state (live, Oct 12):** `BatchV1_1` ✅ · `fixBatchV1_2` ✅ · `PermissionDelegationV1_1` ✅ · `SingleAssetVault` ❌ (19/32) · `LendingProtocol(V1_1)` ❌ (17/32) · `ConfidentialTransfer` ❌ (17/32) · `fixCleanup3_4_0` ⏳ countdown → ~Oct 23.

---

## 2. 13-product build matrix

| # | Product | Role | Move | Effort | Gate |
|---|---|---|---|---|---|
| 1 | **n-payment** | RAIL | `src/xrpl/batch.ts` + `src/xrpl/delegate.ts` + amendment preflight in `connection.ts`; devnet-only guard on `vault.ts` | 1–1.5d | Rule #76 + #77 |
| 2 | **HyperMove** | CORE | Per-agent XLS-75 scoped signer behind `wrapAgentEndpoint`; owner signs `DelegateSet` once in browser | 1d after #1 | Rule #76 §3 |
| 3 | **OpenX** | CORE | One `ALLORNOTHING` Batch per hire on XRPL rail: buyer→seller payment + royalty + platform fee | 0.5d after #1 | Rule #76 §2 |
| 4 | **openx-rollover** | LIGHTHOUSE | Stay read-only; add amendment-vote telemetry card (Lending 17/32, Vault 19/32) | 2h | Rule #65 |
| 5 | **payment-skill** | SDK | Expose `xrpl_batch_pay` + `xrpl_delegate_grant/revoke` tools via the policy dispatcher (spend caps already exist) | 0.5d after #1 | Rule #76 §3 |
| 6 | **agent-payment** | SDK | No XRPL move; note as parity gap only | — | — |
| 7 | **test-payment** | EXAMPLE | Add "XRPL Testnet: Batch + delegated key" tab as the canonical hello-world | 0.5d | testnet only |
| 8 | **OpenX-S** | VARIANT | ❌ missing on box — no move | — | — |
| 9 | **Kinetic** | LIGHTHOUSE | ❌ missing on box — prediction card "Lending amendment reaches 80% by Dec 31?" once cloned | — | — |
| 10 | **brain-skill** | SDK | ❌ missing — no move | — | — |
| 11 | **openx-builder-skill** | SDK | ❌ missing — no move | — | — |
| 12 | **openx-deep-research-analyst** | LIGHTHOUSE | ❌ missing — no move | — | — |
| 13 | **OverGuild Page** | COMMUNITY | Vietnamese XRPL Batch tutorial landing (pairs with #7) | 2h | comms approval |

---

## 3. Five KILLER compositions

### K1 — Delegated-key x402 client (n-payment → payment-skill → HyperMove) — *serves both Core*
An agent never holds the master seed. Owner signs one `DelegateSet` granting a sub-key `Payment` permission; the agent pays x402 challenges with that sub-key; the owner can revoke in one tx.

```ts
// n-payment/src/xrpl/delegate.ts (proposed)
import type { DelegateSet } from 'xrpl';

export function buildDelegateSet(owner: string, agent: string, permissions: string[]): DelegateSet {
  return {
    TransactionType: 'DelegateSet',
    Account: owner,
    Authorize: agent,
    Permissions: permissions.map((p) => ({ Permission: { PermissionValue: p } })),
  };
}
export const revokeDelegate = (owner: string, agent: string) => buildDelegateSet(owner, agent, []);
```
Spend caps stay in payment-skill's existing policy engine — XLS-75 scopes *which* tx types, not *how much*. (Correction to the prompt's "finite spending quotas" wording: per-tx-type scoping is native; amount caps are our policy layer.)

### K2 — Atomic hire settlement (n-payment → OpenX)
```ts
// n-payment/src/xrpl/batch.ts (proposed)
import type { Batch, Payment } from 'xrpl';
const TF_ALL_OR_NOTHING = 0x00010000;
const TF_INNER_BATCH_TXN = 0x40000000;

export function buildAtomicBatch(account: string, legs: Payment[]): Batch {
  if (legs.length < 2 || legs.length > 8) throw new Error('Batch requires 2-8 inner transactions');
  return {
    TransactionType: 'Batch',
    Account: account,
    Flags: TF_ALL_OR_NOTHING, // Rule #76 §2 — financial settlement default
    RawTransactions: legs.map((tx) => ({
      RawTransaction: { ...tx, Flags: (tx.Flags as number ?? 0) | TF_INNER_BATCH_TXN, Fee: '0', SigningPubKey: '' },
    })),
  };
}
```
OpenX hire = [buyer→seller RLUSD, buyer→royalty, buyer→platform]; any leg failing (e.g. missing trustline) reverts all. Flag constants verified against `xrpl@4.6.0` (`BatchFlags.tfAllOrNothing = 65536`, `GlobalFlags.tfInnerBatchTxn = 1073741824`) — prefer importing the enums over literals. Note: there is **no `BatchMode` field**; the prompt's `BatchMode: 0` wording is corrected in v4.62.

### K3 — Amendment preflight (n-payment connection layer)
Before any Batch/Delegate/Vault tx: `feature` RPC → require `enabled: true`, else return `{ status: 'unknown', path: 'simulate' }` (Rule #74). Also read `server_info.build_version` and warn if < 3.4 ahead of `fixCleanup3_4_0` (~Oct 23).

### K4 — Wallet-connector parity (HyperMove)
Per [`03-dev-tools-trend.md`](./03-dev-tools-trend.md): add XRPL Wallet Standard + GemWallet next to Xaman for the owner's one-time `DelegateSet` signature. Crossmark is shrinking — lowest priority.

### K5 — Institutional pitch pack (openx-rollover + OpenX → Evernorth / Standard Chartered)
"Agent payments with treasury-grade controls": delegated sub-keys + atomic settlement + read-only rollover telemetry. Use **$1.143B RLUSD on XRPL** (not $2.5B all-chain). Any outreach → [`communications.md`](../../../.claude/rules/communications.md) approval.

---

## 4. Day-1 execution list

1. `n-payment`: `batch.ts`, `delegate.ts`, preflight; unit tests against Testnet; devnet guard on `vault.ts`.
2. `test-payment`: Batch + delegate demo tab (Testnet).
3. Ops: confirm our XRPL RPC endpoints report xrpld 3.4.x before Oct 23.
4. Draft (local only) Vietnamese tutorial `NN-xrpl-batch-delegate-vi.md` for sqrDAO / Superteam VN.

**Pipeline note:** no dollar uplift claimed — nothing ships until K1–K3 have commit hashes (Rule #77).
