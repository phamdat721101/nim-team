# 06 — PRD: `@openx/memwal-adapter` package (TypeScript SDK)

> **Owner:** Pham · **Priority:** P0 (critical-path blocker for 07–11) · **Build days:** 2 (with 1-day buffer)
> **Lives in:** `packages/sdk/src/memwal/` — exported as `@openx/memwal-adapter` from `@fhe-ai-context/sdk`
> **Frames driven:** all (foundation)

## 1. Problem

Every PRD 07–11 needs a clean wrapper above `@mysten-incubation/memwal` that adds: auth context, payment-gate hook, retry/backoff, namespace policy, operator-pool fanout, FHE-envelope hook, structured logging, and rate-limit awareness. Without this adapter, every consumer of MemWal in OpenX hand-rolls these — fragmenting behavior and breaking observability.

## 2. Goal

Ship one TypeScript class — `OpenXMemWalAdapter` — that is the **only** way OpenX code talks to MemWal. Every other PRD imports from this adapter.

## 3. What we do NOT build

- Any code that touches the `memwal::account` Move contract directly (use upstream SDK functions)
- Any encryption / embedding logic inside the adapter (relayer or `MemWalManual` does it)
- Any MCP-protocol code (PRD-09 owns that)
- Any payment routing (existing `payRouter.ts` does it; adapter only takes a *callback*)

## 4. Public API

```ts
// packages/sdk/src/memwal/index.ts

import type { MemWal, MemWalManual } from '@mysten-incubation/memwal'

export interface OpenXMemWalConfig {
  /** prod | staging | local — picks PACKAGE_ID + relayerUrl */
  network: 'mainnet' | 'testnet' | 'local'
  /** Buyer or seller wallet address (EVM or Sui) */
  walletAddress: `0x${string}`
  /** OpenX agentLinkOracle resolves this to a Sui MemWalAccount id */
  resolveAccountId: (walletAddress: string) => Promise<string>
  /** Either a single delegate key OR a pool — adapter round-robins through pool */
  delegateKeys: string[]
  /** Default namespace, per-call wins (matches MemWal semantics) */
  namespace?: string
  /** Optional FHE envelope — if present, all writes pass through CoFHE first */
  fheEnvelope?: import('./fheEnvelope').FheEnvelope
  /** Required for paid operations — hook into existing payRouter */
  paymentGate?: (op: MemWalOp) => Promise<{ allowed: true; tx_hash?: string } | { allowed: false; reason: string }>
  /** Phala TEE — wraps recall when present */
  attestation?: 'phala-tee' | 'none'
  /** SLA budget — caller can opt out of relayer rate limit awareness */
  rateLimit?: { maxPointsPerMinute?: number }
}

export type MemWalOp =
  | { type: 'remember'; text: string; namespace: string }
  | { type: 'recall'; query: string; namespace: string; limit: number }
  | { type: 'analyze'; text: string; namespace: string }
  | { type: 'restore'; namespace: string; limit: number }

export class OpenXMemWalAdapter {
  static async create(cfg: OpenXMemWalConfig): Promise<OpenXMemWalAdapter>

  async remember(text: string, namespace?: string): Promise<{ blob_id: string; tx_hash?: string }>
  async recall(query: string, opts?: { limit?: number; namespace?: string; minRelevance?: number }): Promise<RecallResult>
  async analyze(text: string, namespace?: string): Promise<AnalyzeResult>
  async restore(namespace: string, limit?: number): Promise<{ restored: number; skipped: number; total: number }>

  // Operator-pool methods
  async rememberBulk(items: Array<{ text: string; namespace?: string }>): Promise<{ job_ids: string[] }>

  // Health + introspection
  async health(): Promise<{ status: string; relayerVersion: string; sdkVersion: string }>
  async usage(): Promise<{ points_used_minute: number; points_used_hour: number; storage_bytes: number }>

  // Lifecycle
  async destroy(): Promise<void>
}
```

## 5. Internal architecture

```
┌──────────────────────────────────────────────────────────────┐
│  OpenXMemWalAdapter                                          │
│                                                              │
│  ┌──────────────┐   ┌────────────────┐   ┌───────────────┐   │
│  │ paymentGate  │──▶│ rateLimitGuard │──▶│ fheEnvelope   │   │
│  │ (callback)   │   │ (token bucket) │   │ (optional)    │   │
│  └──────────────┘   └────────────────┘   └───────┬───────┘   │
│                                                  │           │
│                                                  ▼           │
│  ┌──────────────────────────────────────────────────────┐    │
│  │ delegatePool (round-robin N keys)                    │    │
│  │ ├ key 1 → MemWal client A                            │    │
│  │ ├ key 2 → MemWal client B                            │    │
│  │ └ key N → MemWal client N                            │    │
│  └──────────────────────────────────────────────────────┘    │
│                                                  │           │
│                                                  ▼           │
│  ┌──────────────────────────────────────────────────────┐    │
│  │ resilientCall (exponential backoff, jitter, max 3)   │    │
│  └──────────────────────────────────────────────────────┘    │
│                                                  │           │
│                                                  ▼           │
│         @mysten-incubation/memwal (peer-dep, optional)       │
└──────────────────────────────────────────────────────────────┘
```

## 6. Behavior contracts

### 6.1 Network → IDs (verified)

| Network | PACKAGE_ID | REGISTRY_ID | Relayer URL |
|---|---|---|---|
| mainnet | `0xcee7a6fd8de52ce645c38332bde23d4a30fd9426bc4681409733dd50958a24c6` | `0x0da982cefa26864ae834a8a0504b904233d49e20fcc17c373c8bed99c75a7edd` | `https://relayer.memory.walrus.xyz` |
| testnet | `0xcf6ad755a1cdff7217865c796778fabe5aa399cb0cf2eba986f4b582047229c6` | `0xe80f2feec1c139616a86c9f71210152e2a7ca552b20841f2e192f99f75864437` | `https://relayer-staging.memory.walrus.xyz` |
| local | per-deployment `MEMWAL_PACKAGE_ID` | per-deployment `MEMWAL_REGISTRY_ID` | `http://127.0.0.1:8000` |

### 6.2 Namespace precedence (mirrors upstream)

per-call > config > unset (relayer's `"default"`)

### 6.3 Payment gate

If `paymentGate` is configured, every paid op (recall against a paid brain, paid remember on a metered brain) calls it FIRST. If `allowed: false`, the adapter throws `OpenXMemWalPaymentDeniedError(reason)`. If `allowed: true`, op proceeds; on success `tx_hash` is recorded in the op result for billing reconciliation. If op fails after payment, the adapter does NOT auto-refund — that's `paidCallLedger`'s job.

### 6.4 Rate-limit awareness

The adapter maintains a Redis-backed token bucket per `(walletAddress, delegateKeyHash)` mirroring MemWal's caps:
- 60 pts/min per account
- 500 pts/hr per account
- 30 pts/min per delegate

If a write would push the bucket past 80% utilization, adapter logs a warning + emits a `rate_limit_pressure` event. At 95%, the next call throws `OpenXMemWalRateLimitError` with `retry_after_ms`.

### 6.5 Resilient call wrapper

Reuses existing `runtime-utils/resilientCall.ts`. Three retries with exponential backoff (100ms, 400ms, 1.6s) + jitter. Retries only on `ECONNRESET`, `ETIMEDOUT`, `503`, `504`. **Never retries on 401** (per upstream guidance — could be transient but credentials should not be wiped or re-derived).

### 6.6 FHE envelope hook (optional)

If `cfg.fheEnvelope` is present, `remember(text)` becomes `memwalManual.rememberManual(fheEnvelope.encrypt(text))`. `recall(query)` returns FHE-ciphertext that the caller decrypts via wallet permit. PRD-07 owns the `FheEnvelope` interface; adapter only knows how to call into it.

### 6.7 Operator-pool fanout

`delegateKeys` accepts 1–20 keys. Adapter maintains a round-robin index per `(accountId, namespace)`. For `rememberBulk`, the adapter splits items across N keys and calls `rememberBulk` (≤20 per call) on each — saturating MemWal's parallel-upload key-pool design exactly as the relayer expects.

### 6.8 Compatibility check on init

`adapter.init` calls upstream `MemWal.compatibility()`. If `minSupportedSdk` exceeds installed SDK, throws `OpenXMemWalCompatibilityError(installed, required)`. Otherwise sets `adapter.relayerVersion` for telemetry.

### 6.9 Structured logging

Every public method logs (Pino):
```json
{ level: "info", op: "recall", account_id: "0x…", namespace: "work", limit: 5, ms: 230, results: 3, points_charged: 1, tx_hash: null }
```

Sensitive fields (delegate private keys, ciphertext, plaintext) are NEVER logged. PII redaction reuses existing `privacy/metadataFilter.ts`.

## 7. Error types

```ts
export class OpenXMemWalError extends Error {}
export class OpenXMemWalPaymentDeniedError extends OpenXMemWalError {}
export class OpenXMemWalRateLimitError extends OpenXMemWalError { retryAfterMs: number }
export class OpenXMemWalAccountFrozenError extends OpenXMemWalError {}  // EAccountDeactivated
export class OpenXMemWalNoAccessError extends OpenXMemWalError {}        // ENoAccess (Seal denial)
export class OpenXMemWalCompatibilityError extends OpenXMemWalError {}
export class OpenXMemWalUpstreamMissingError extends OpenXMemWalError {} // peer-dep missing
```

## 8. Smoke test — `scripts/smoke-memwal-adapter.ts`

Covers:
1. Adapter init with valid config → `health()` returns OK.
2. Adapter init without `@mysten-incubation/memwal` installed → throws `OpenXMemWalUpstreamMissingError` with actionable hint.
3. Adapter init for `tier: 'standard'` (legacy bridge passthrough) → throws (G4 isolation).
4. `remember` → returns `blob_id`, logs structured event.
5. `recall` of recently-remembered text → returns ≥1 result with cosine distance < 0.4.
6. `recall` with `paymentGate.allowed=false` → throws `OpenXMemWalPaymentDeniedError`, no points charged.
7. `rememberBulk` with 50 items + 5 delegate-key pool → splits across keys + bulk-calls MemWal.
8. Simulate 401 from upstream → adapter does NOT retry; surfaces structured error.
9. Simulate `EAccountDeactivated` → throws `OpenXMemWalAccountFrozenError`.
10. `usage()` returns current Redis bucket state.

## 9. Files

- `packages/sdk/src/memwal/index.ts` — public exports
- `packages/sdk/src/memwal/adapter.ts` — main class
- `packages/sdk/src/memwal/delegatePool.ts` — round-robin
- `packages/sdk/src/memwal/rateLimitGuard.ts` — Redis token bucket
- `packages/sdk/src/memwal/fheEnvelope.ts` — interface (impl in PRD-07)
- `packages/sdk/src/memwal/errors.ts` — error classes
- `packages/sdk/src/memwal/types.ts` — public types
- `packages/sdk/src/memwal/legacyBridge.ts` — moved from `walrusMemoryBridge.ts`, deprecated
- `scripts/smoke-memwal-adapter.ts` — covers the 10 cases above

## 10. Acceptance criteria

A.C. 1 — `npm run sdk:build` green; new package exports compile.
A.C. 2 — `npm run smoke:memwal-adapter` green: 10/10 cases pass.
A.C. 3 — Adapter accepts 1 to 20 delegate keys; rejects 0 or 21 with clear error.
A.C. 4 — Rate-limit guard prevents adapter from making a call that would breach 60 pts/min.
A.C. 5 — When `paymentGate` is provided, no paid op proceeds without `allowed: true`.
A.C. 6 — `usage()` returns numbers within 5% of relayer-reported values when both are queried within 1 second.
A.C. 7 — Adapter init fails fast on `compatibility()` mismatch; error includes `installed` + `required` versions.
A.C. 8 — Standard-tier consumers see `OpenXMemWalError` with `tier=standard not supported` (G4 honored).

## 11. Design notes

- **Why class, not functional:** because lifecycle (`init` → many calls → `destroy`) maps cleanly to a class. Avoids the "did you remember to call `cleanup()`?" footgun.
- **Why expose `usage()`:** debt to the rate-limit guard. The frontend `/account/memwal/billing` reads this for the storage-quota bar.
- **Why not implement embedding/encryption inside:** because the upstream `MemWal` class already does (in default tier) or `MemWalManual` does (in zero-trust tier). Re-implementing breaks the trust model.
- **Why optional peer-dep:** because Standard-tier (Fhenix) installs don't pull MemWal. Zero added bytes for non-Sui users.

## 12. Migration plan from existing `walrusMemoryBridge.ts`

| Phase | Day | Action |
|---|---|---|
| 1 | D1 | Add new adapter alongside existing bridge |
| 2 | D2 | Update `WorkflowRunner` to use new adapter |
| 3 | D5 | Update `seed-tri-marketplace.ts` to use new adapter |
| 4 | D14 | Mark old bridge `@deprecated`; CI emits warning |
| 5 | D60 | Remove old bridge in v3.1 release |

## 13. Cross-references

- 01 §5 (TS SDK surface) for upstream API
- 02 §2.1 + §10 (existing G1–G5 isolation)
- 05 §3, §6 for master scope
- 11 for operator-pool detail
- 07 for FHE envelope detail
- `packages/runtime-utils/resilientCall.ts` (reused unmodified)
- `packages/sdk/src/privacy/metadataFilter.ts` (PII redaction, reused)
