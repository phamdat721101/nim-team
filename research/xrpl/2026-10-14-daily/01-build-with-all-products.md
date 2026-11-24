# 01 — Build with all products: Privy's wallet announcement vs our planned Batch/Delegate build

> **Session:** [2026-10-14 XRPL daily](./README.md) · **Grounding:** [`_brain/product-state.md`](../../../_brain/product-state.md) (2 days stale — flagged) + repo grep of 7 products (re-run, zero drift)
> **Prior blueprint:** [2026-10-12 build matrix](../2026-10-12-daily/01-build-with-all-products.md) — unchanged in substance; this doc adds the Privy relationship check per new Rule #79

---

## 1. Starting point (unchanged from Oct 12 — zero drift confirmed)

| Product | Batch / DelegateSet code | Privy usage | Relevant existing symbols |
|---|---|---|---|
| **n-payment** v0.31.0 | **none** (re-confirmed) | none | `XrplClient`, `sendRLUSD`, `ensureTrustline`, `XrplSwapClient`, `XrplTreasuryManager`, `XrplVaultClient`, `x402-scheme.ts`; `xrpl@4.6.0` installed (confirmed via `node_modules`) |
| **HyperMove** | none | none | `wrapAgentEndpoint` |
| **OpenX** (fhe-ai-context) | none | **`@privy-io/server-auth` 1.18.0 + `@privy-io/react-auth` 2.0.0 + `@privy-io/wagmi` 1.0.0`** — EVM-flavored, not XRPL | per-query settlement path |
| **openx-rollover** | none | none | read-only eligibility engine |
| **payment-skill** | none | none | policy-gated dispatcher, PolicyEngine (spend caps) |
| **agent-payment** | none | none | GOAT-oriented, no XRPL surface |
| **test-payment** | none | none | Base Sepolia + Tempo demo |

**Mainnet amendment state (unchanged):** `BatchV1_1` ✅ · `fixBatchV1_2` ✅ · `PermissionDelegationV1_1` ✅ · `SingleAssetVault` ❌ (19/32) · `LendingProtocolV1_1` ❌ (17/32) · `ConfidentialTransfer` ❌ (19/32, +2) · `fixCleanup3_4_0` ⏳ (26/32, ETA ~Oct 23).

---

## 2. Rule #79 relationship check: Privy's XRPL wallet vs our build matrix

| Our planned/shipped primitive | Privy's announced capability (per Oct 13 reports) | Relationship | Verdict |
|---|---|---|---|
| n-payment `delegate.ts` (K1, Oct 12 plan): owner signs one `DelegateSet` granting a scoped `Payment` permission to an agent sub-key | Server-side wallets where "software agents hold and transact funds" — mechanism not disclosed (could be a Privy-custodied key, could wrap XLS-75 itself) | **Unclear — needs Privy's technical docs, not yet found** | Do not assume either overlap or safety; track as open question |
| payment-skill `PolicyEngine` (shipped): per-tx-type + amount-cap enforcement at our application layer | "Policy controls... planned" (not yet shipped per TheBlock/Coinspeaker wording) | **Compositional-if-shipped, no conflict today** | Privy has NOT shipped a competing policy layer yet — no scope change to our sprint |
| n-payment `batch.ts` (K2, Oct 12 plan): atomic `ALLORNOTHING` multi-leg settlement | Not mentioned in any of the 10 sources reviewed — Privy's announcement is wallet/key-management scoped, not transaction-composition scoped | **Complementary — different layer entirely** | No overlap; Privy manages keys, we compose transactions |
| OpenX's existing `@privy-io/{server-auth,wagmi}` (EVM) | New XRPL-native Privy wallet feature | **Not the same product** — OpenX would need a *second*, XRPL-specific Privy integration if/when one ships publicly | Do not report "OpenX supports XRPL via Privy" — that is currently false |
| First-mover claim from Oct 12 ("nobody combines x402 + Batch + delegated keys") | Privy ships agent wallets + x402 support, but not Batch composition or delegated-key *scoping* in the XLS-75 sense (it's wallet custody, not on-ledger permission delegation) | **Partial overlap on x402-paying-agent-wallet, zero overlap on Batch** | First-mover claim on the **Batch + delegated keys** combination is intact; the "agent has a wallet and can pay x402" piece is now also offered by Privy, so our differentiation should lean on Batch atomicity + policy-layer caps, not on "agent has a wallet" alone |

**Conclusion:** no sprint-scope change. Privy's announcement sharpens *where* our differentiation needs to live (atomic Batch settlement + application-layer policy caps, not "agent has an XRPL wallet" — that's now table stakes once Privy ships) but does not duplicate or obsolete any planned n-payment/payment-skill work as of today.

---

## 3. 7-product build matrix (unchanged from Oct 12, carried forward with status notes)

| # | Product | Role | Move | Effort | Status |
|---|---|---|---|---|---|
| 1 | **n-payment** | RAIL | `src/xrpl/batch.ts` + `src/xrpl/delegate.ts` + amendment preflight in `connection.ts`; devnet-only guard on `vault.ts` | 1–1.5d | **not started** (0 commits since Oct 12 plan) |
| 2 | **HyperMove** | CORE | Per-agent XLS-75 scoped signer behind `wrapAgentEndpoint`; owner signs `DelegateSet` once in browser | 1d after #1 | blocked on #1 |
| 3 | **OpenX** | CORE | One `ALLORNOTHING` Batch per hire on XRPL rail | 0.5d after #1 | blocked on #1 |
| 4 | **openx-rollover** | LIGHTHOUSE | Amendment-vote telemetry card | 2h | not started |
| 5 | **payment-skill** | SDK | Expose `xrpl_batch_pay` + `xrpl_delegate_grant/revoke` tools | 0.5d after #1 | blocked on #1 |
| 6 | **test-payment** | EXAMPLE | "XRPL Testnet: Batch + delegated key" demo tab | 0.5d | not started |

**New item (Rule #79 follow-up):**

| 7 | **n-payment / payment-skill** | RAIL/SDK | Watch Privy's technical docs for the XRPL wallet feature once published; if Privy's agent-wallet key-management mechanism is documented, assess whether it's a viable key-custody backend for our own `delegate.ts` consumer (would reduce our own key-management surface) vs a reason to keep self-custody (control over policy enforcement) | 2h research spike, no commitment | monitor only — not a sprint item yet |

---

## 4. Day-1 execution list (unchanged)

1. `n-payment`: `batch.ts`, `delegate.ts`, preflight; unit tests against Testnet; devnet guard on `vault.ts`.
2. `test-payment`: Batch + delegate demo tab (Testnet).
3. Ops: regenerate `_brain/product-state.md` (2 days stale).
4. **New:** bookmark Privy's docs site for the XRPL wallet feature's technical spec once published (not found this session — likely still in private beta/early access given "ahead" framing in press).

**Pipeline note:** no dollar uplift claimed this session — nothing in §2/§3 has shipped (Rule #77), and Privy's own feature is itself still "planned" per its own press framing (Rule #79).
