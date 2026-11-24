# Daily XRPL Research Prompt v4.62 — Patch (2026-10-12)

> **Document Type:** Specification / Prompt Upgrade
> **Topic:** [XRPL](../README.md)
> **Previous Version:** [`v4.61`](../2026-10-10-daily/PROMPT-UPGRADE-2026-10-10.md) (Post-Activation Mainnet Unquarantine)
> **New Version:** **`v4.62`** (Code-Reality Gate & Supply-Scope Labels) — 78 rules, 114 surfaces
> **Trigger:** Oct 12 verification sweep found 8 drifted claims in v4.61 / Oct 10 session ([`02-evidence-ledger.md`](./02-evidence-ledger.md) §3)

---

## 1. Rationale

v4.61 correctly recorded the on-chain activations but let three kinds of error through: (a) product-readiness claims with no code behind them, (b) all-chain metrics labelled as XRPL metrics, (c) protocol-field wording that doesn't match the SDK. v4.62 adds two gates and corrects Rule #76's text.

## 2. New rules

### Rule #77 — Code-Reality Gate
A claim that a capability is "live", "shipped", "unquarantined", or "enabled" **in a workspace product** requires one of: a file path that greps positive for the symbol, or a commit hash. Otherwise the claim is written as a *build move*, never as status. Applies to TL;DR, build matrix, README rows, and locked sentence.

### Rule #78 — Supply-Scope Labels
Every stablecoin / TVL / supply figure carries a scope tag: `chain=xrpl`, `chain=<other>`, or `chain=all`. XRPL-scope RLUSD comes from `gateway_balances` on the issuer (`rMxCKbEDwqr76QuheSUMdEGf4B9xJ8m5De`). An unscoped figure may not appear in the metrics table.

## 3. Rule #76 text corrections

| Old wording | Corrected wording |
|---|---|
| "enforce `BatchMode: 0` (`ALLORNOTHING`)" | "set `Flags: BatchFlags.tfAllOrNothing` (65536); inner txs carry `tfInnerBatchTxn` (1073741824), `Fee: '0'`, empty `SigningPubKey`" |
| "XLS-75 keys with finite spending caps (≤ 500 RLUSD/day)" | "XLS-75 scopes permitted transaction types; amount caps are enforced by our policy layer (payment-skill PolicyEngine), not by the ledger" |
| "`canBroadcast` flipped to `true` across production clients" | removed — no such flag exists (Rule #77) |
| XLS-96 listed under "In Development / Draft" | moved to "In Validator Voting" (`ConfidentialTransfer` 17/32) |

## 4. New canonical surfaces (112 → 114)

- **#113** XRPScan amendments API — `https://api.xrpscan.com/api/v1/amendments` (yes-count, threshold, majority timestamp)
- **#114** Mainnet `feature` / `server_info` RPC — `https://xrplcluster.com` (enabled flag, build version, amendment-blocked)

## 5. New mandatory daily queries

1. `feature` RPC for every amendment cited as live (replaces press-only confirmation).
2. Until **~2026-10-23**: `fixCleanup3_4_0` yes-count + `server_info.build_version` on every RPC our products use.
3. Repo grep for Batch / DelegateSet / amendment-preflight symbols across n-payment, HyperMove, OpenX, payment-skill before writing any product-status line.

## 6. Mandatory preflight query (replaces v4.61 §3)

> *"Is every 'live' claim backed by a `feature` RPC result (protocol) and a grep/commit (product); is every supply figure chain-scoped; and does any financial Batch use `tfAllOrNothing` with XLS-75 type-scoped keys plus a policy-layer amount cap?"*

## 7. Adoption

- Propagated to [`../00-daily-research-prompt.md`](../00-daily-research-prompt.md).
- Validated in this session: F2 4 unlocks, Grade A-.
