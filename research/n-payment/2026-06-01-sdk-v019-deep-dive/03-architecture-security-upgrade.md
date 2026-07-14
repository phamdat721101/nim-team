# 03 — Architecture & Security Review + v1.0 Upgrade Plan

**Generated:** 2026-06-01
**Methodology:** `gstack` lenses applied — `/plan-eng-review`, `/cso`, `/devex-review`, `/plan-design-review` (interface-level)
**Scope:** SOLID review of `src/`, security checklist, "simple-to-use" criteria, prioritized v1.0 upgrade plan
**Source:** `/Users/phamdat/payment/n-payment/src/` at v0.19

---

## TL;DR

The SDK is technically excellent — the v0.16 `McpServer`, the v0.17 `UsdcAcquisitionRouter`, and the `AgentProvider`/`PaywallMiddleware` separation are legitimately well-designed. The problems are concentrated in **three structural areas** that compound as new chains are added:

1. **`PaymentClient` constructor as God Object** — ~250 LOC of conditional adapter wiring with 5 repeated soft-credential-less patterns.
2. **Pre-pay policy enforcement is silently best-effort** — the cap is enforced after the payment is signed, and the amount-extraction is base64-JSON parsing that returns `0n` on errors (silent policy bypass).
3. **No unified `PaymentChallenge` / `PaymentReceipt` / `NPaymentError` taxonomy** — each adapter rolls its own envelope shape and error codes; the test surface scales O(N²) in chains × adapter pairings.

The v1.0 release should ship 12 specific changes (§F). After that, the SDK becomes simple enough that a new chain integration is a single `defineAdapter({...})` call instead of a 50-line block in `src/client.ts`.

---

## A. SOLID Review (per principle)

### Single Responsibility — *violated in 1 file*

- **`src/client.ts` `PaymentClient`** — owns adapter wiring + policy enforcement + analytics emission + proxy routing + payment orchestration + facilitator validation + amount extraction. Six responsibilities. Should be three at most.
- All other files (clean): `McpServer`, `AgentProvider`, `createPaywall`, `PolicyEngine`, `UsdcAcquisitionRouter`, individual adapters, individual treasury managers.

### Open-Closed — *partial pass*

- **`PaymentAdapter` interface** is genuinely open-closed: new chains plug in without modifying call sites. ✓
- **`PaymentClient` constructor** is *not*: adding a new chain requires editing the constructor (e.g., the entire 60-line `if (hasFlareX402) {...}` block exists inside the ctor). Should be replaced by an Adapter Registry.
- **`createPaywall`** — protocol chain (Flare → x402 → MPP → XRPL → Morph) is sequenced with explicit early returns. Each new protocol is one new block; that's fine but accumulates.

### Liskov — *pass*

All `PaymentAdapter` implementations are honestly substitutable. `ProxyAdapter` is a separate parallel interface (correct call).

### Interface Segregation — *pass*

`PaymentAdapter` is minimal (`protocol`, `detect`, `pay`). `ProxyAdapter` is minimal (`protocol`, `detect`, `route`, optional `close`). `OffRampAdapter` exists but is only used by the off-ramp module. Good segregation.

### Dependency Inversion — *partial pass*

- `OWSWallet` is a clean signer abstraction that hides EVM/viem from most callers. ✓
- But adapters import `viem`'s `Account` / `Address` directly (e.g., `X402Adapter` casts `tokenAddress as Address`), so the inversion leaks. Acceptable for v0.x; v1.0 should expose just the typed-data signing surface.
- `PaymentClient` depends on **concrete** adapter classes (`new X402Adapter(...)`, etc.) instead of an `AdapterFactory`. This is what makes the constructor 250 LOC.

---

## B. Twelve Specific Issues

### B1. PaymentClient constructor is a God Object

**Where:** `src/client.ts:46-296` (the constructor).
**Symptom:** ~250 LOC of `if (hasX) { ... new XAdapter(...) ... } else if (X.strict) { throw } else { console.warn(...) }`. The same soft-credential-less pattern appears five times: XRPL, Stellar, Morph, SpaceRouter, Flare.
**Risk:** Each new chain adds 30-60 LOC. Test setup duplicates the same wiring. New contributors edit the wrong block.
**Fix:** Adapter Registry (§F1).

### B2. Pre-pay policy check uses `amount: 0n` placeholder

**Where:** `src/client.ts:332` `this.guard.check({url, amount: 0n, ...})`
**Symptom:** The pre-payment policy check has no amount because the amount lives in the 402 challenge that hasn't been received yet. The cap is enforced *after* the payment is signed and broadcast (`src/client.ts:391-400`).
**Risk:** A correctly-configured `maxPerTransaction: 100_000n` ($0.10 cap) does not prevent the wallet from signing a $5 authorization — it only catches it post-fact and throws on `recordPayment`. The signature is already in flight; if the server settles before `throw` lands, the cap is bypassed.
**Fix:** Two-pass design (§F2). The HTTP request is split: HEAD-equivalent challenge fetch → policy check → conditional sign-and-pay. Or: the SDK does a probe `OPTIONS` / `HEAD` first when policy caps are configured.

### B3. `extractChallengeAmount` silently returns 0n on errors

**Where:** `src/client.ts:449-460`.
**Symptom:** `try { JSON.parse(Buffer.from(header, 'base64')...) } catch { return 0n }`. Any malformed envelope (wrong base64, missing field, non-JSON, integer overflow) silently returns 0.
**Risk:** Audit log records wrong amount → spending caps wrong → reconciliation impossible. A buggy facilitator could under-report and bypass caps.
**Fix:** Return `null` on parse failure, throw `NPaymentError('UNPARSEABLE_CHALLENGE')` if policy caps are configured. (§F2.)

### B4. Hardcoded EIP-712 USDC domain table

**Where:** `src/adapters/x402.ts:10-19`.
**Symptom:** Fixed table for 5 chains. Already had to be overridden for Morph Hoodi USDC (which reports `name() = 'USDC'` not `'USD Coin'`).
**Risk:** Forward-compat fragility. Each new chain needs a manual entry. A foundation that deploys USDC with a non-standard domain breaks silently.
**Fix:** Auto-resolve via `name()` / `version()` `eth_call`, cached for 24h per `(chain, token)`. Allow per-chain override in config. Drop the hardcoded table or keep as a fallback only. (§F3.)

### B5. Per-call `eth_call` for balance check

**Where:** `src/adapters/x402.ts:97-104` (and similar in other EVM adapters).
**Symptom:** Every payment does a balance pre-flight before signing.
**Risk:** Adds RPC dependency + latency to every payment. RPC outages now also block payment signing (a stale balance is better than no payment).
**Fix:** Make balance check optional via config (`x402: { skipBalanceCheck: true }`) or cache per (chain, account, token) for 30s. Make the InsufficientBalanceError catchable on the *server* side (let the facilitator return a clean rejection if the auth bounces) so the client can fall back gracefully. (§F4.)

### B6. No unified `PaymentChallenge` / `PaymentReceipt` types

**Where:** Each adapter has its own envelope shape — x402 v2 in `src/adapters/x402.ts`, MPP in `src/adapters/mpp.ts`, XRPL in `src/adapters/xrpl.ts`, etc. The `extract*` helpers in `client.ts` parse one shape only.
**Risk:** Cross-protocol code (policy, audit, analytics) has no common ground. Adding a 12th protocol means adding a 12th parser.
**Fix:** Define `PaymentChallenge` (normalized: `{protocol, chain, payTo, amount, asset, expiresAt, raw}`) and `PaymentReceipt` (normalized). Each adapter exposes `parseChallenge(response): PaymentChallenge` and `pay(challenge): Promise<PaymentReceipt>`. The orchestrator in `PaymentClient` works on the normalized type. (§F5.)

### B7. No retry / idempotency at PaymentClient level

**Where:** `src/client.ts:fetchWithPayment` is one-shot. Some adapters (`UsdcAcquisitionRouter`) do their own idempotency caches; most don't.
**Symptom:** Network hiccup between sign and final response → caller sees error, retries → second authorization signed → double-charge.
**Risk:** Non-idempotent payments at the orchestrator level. EIP-3009 nonces protect *settle* but not *retry-with-new-nonce*.
**Fix:** Idempotency key per-call (caller-supplied or auto-derived from `(url + body-hash + ts-window)`). Cache last successful receipt for window. Retry policy with exponential backoff on `5xx`/network. (§F6.)

### B8. No error taxonomy across adapters

**Where:** `src/errors.ts` — only `NPaymentError`, `ChallengeParseError`, `InsufficientBalanceError`, `AdapterNotFoundError`. Most adapter-specific errors are inline `throw new NPaymentError(msg, code)` with ad-hoc codes.
**Risk:** Callers can't switch on error type without string-matching messages. SDK consumers complain about "this errored, what do I do?"
**Fix:** Codified error taxonomy (`payment.declined`, `payment.facilitator.unreachable`, `payment.amount.exceeds-cap`, `payment.balance.insufficient`, `payment.signature.failed`, `payment.network.error`, `payment.policy.denied`, etc.). Every adapter throws a typed subclass. README documents the taxonomy. (§F7.)

### B9. Single-event analytics (`AnalyticsEmitter`)

**Where:** `src/analytics.ts` + emit calls in `src/client.ts`.
**Symptom:** Only `success/error` per request. No spans, no facilitator-specific timing, no settle-vs-sign breakdown.
**Risk:** Operators can't diagnose latency. Hosted gateways can't report SLAs.
**Fix:** Span-shaped telemetry — `payment.start`, `payment.challenge_parsed`, `payment.policy_checked`, `payment.signed`, `payment.facilitator_verified`, `payment.settled`, `payment.complete`. Pluggable exporters (console, OpenTelemetry, Datadog). (§F8.)

### B10. 11 optional peer dependencies

**Where:** `package.json` — `@open-wallet-standard/core`, `@solana/spl-token`, `@solana/web3.js`, `@spacenetwork/spacerouter`, `@stellar/freighter-api`, `@stellar/mpp`, `@stellar/stellar-sdk`, `@x402/core`, `@x402/evm`, `@x402/fetch`, `@x402/stellar`, `@layerzerolabs/oft-evm`, `mppx`, `xrpl`.
**Symptom:** Mis-installation prints a runtime warning, not an install-time error. Bundle size 265KB regardless.
**Risk:** "It worked on my laptop" failures. New users don't know which set to install for their use case.
**Fix:** Two options. (a) Document the canonical install matrix in the README + add a `npx n-payment doctor` CLI that detects missing deps. (b) Split into `@n-payment/core` + `@n-payment/x402` + `@n-payment/stellar` + ... as scoped packages. v1.0 should at minimum ship (a); (b) is a v2.0 question. (§F9.)

### B11. No facilitator versioning or capability discovery

**Where:** `src/client.ts:extractFacilitator` + `policy.trustedFacilitators`.
**Symptom:** Allowlist is the only check. No way to know which protocols/networks a facilitator supports without reading their docs.
**Risk:** Adapter sends a request to a facilitator that doesn't support the chain → 4xx → caller confused.
**Fix:** Use the x402 `/x402/v2/supported` endpoint that already exists in `MorphX402Client` and `StellarChannelsClient`. Cache the response per facilitator URL. Reject early if the facilitator doesn't list the buyer's network. (§F10.)

### B12. Hardcoded GHO + Aave Pool addresses

**Where:** `src/aave/index.ts` exports `GHO_ADDRESSES`, `AAVE_POOL_ADDRESSES`, `GHO_FLASH_MINTER`.
**Symptom:** Mainnet addresses hardcoded; new chains/L2s require a code change.
**Risk:** Aave v3 expansion to new chains breaks until n-payment ships an update.
**Fix:** Move to a JSON registry (`src/registry/aave.json`) with version field. Allow override via config. (§F11.)

---

## C. Security Checklist

Per `/cso` lens.

| Check | Status |
|---|---|
| Signing keys never logged | ✓ pass |
| WebCrypto used for nonces | ✓ pass (`X402Adapter` uses `crypto.getRandomValues`) |
| EIP-712 domain pinned per chain | ⚠ partial — hardcoded table; see B4 |
| Validity window short for EIP-3009 (default 600s = 10 min) | ✓ pass |
| Authorization nonce uniqueness | ✓ pass (32-byte random) |
| PSBT-tampering re-validation before BTC sign | ✓ pass (`UsdcAcquisitionRouter`) |
| Per-wallet mutex on cross-chain acquisition | ✓ pass |
| Idempotency cache on cross-chain acquisition | ✓ pass |
| Idempotency at PaymentClient level | ✗ missing — see B7 |
| Trusted-facilitator allowlist | ⚠ partial — see B11 |
| Spending caps enforced pre-payment | ✗ missing — see B2 |
| Policy fails closed on unparsable challenge | ✗ missing — see B3 |
| Audit log immutable / append-only | ⚠ in-memory only; no on-disk persistence by default |
| Error messages don't leak balances/keys | ⚠ partial — `InsufficientBalanceError` includes balance value (low risk; not for production where balances are sensitive) |
| BTC signer interface keeps keys out of SDK | ✓ pass (`BtcSigner` interface; "the SDK never holds BTC keys") |
| OWSWallet abstracts private key handling | ✓ pass |
| Bandwidth-policy + region-policy for proxy traffic | ✓ pass (v0.11) |

**Net:** the BTC + acquisition path is genuinely well-defended. The policy enforcement path is the weakest link. The fix is in §F2.

---

## D. "Simple to Use" Audit (per `/devex-review` lens)

The README's promise: **one `fetchWithPayment(url)` call, behavior is correct.** Tested against the actual import + invocation experience:

```typescript
import { createPaymentClient } from 'n-payment';
const client = createPaymentClient({
  chains: ['base-mainnet'],
  ows: { wallet: 'my-agent', privateKey: process.env.PRIVATE_KEY },
});
const res = await client.fetchWithPayment('https://api.example.com/data');
```

This works. ✓

**But the moment a developer wants more, the surface area explodes:**

- Multi-chain config: 5 distinct config blocks (`x402`, `xrpl`, `stellar`, `morph`, `goat`, `flare`, `circle`, `solana`, `aave`, `spacerouter`, `policy`, ...) — but **the docs don't tell you which combinations are valid**.
- Stellar: needs `stellar.secretKey` AND a `stellar-x402` chain in `chains`. Without the chain, the secretKey is silently ignored.
- Morph Hoodi: needs `chains: ['morph-hoodi-testnet']` + a self-hostable facilitator running on a separate port. README explains it but it's 80 lines deep.
- Flare x402: needs `chains: ['flare-coston2-testnet']` + `flare.x402.{tokenAddress, facilitatorAddress}` + the contracts to be deployed first.
- Aave: needs `chains: [<a chain Aave v3 supports>]` + `aave: { autoYield: true }`. Caller has to know which chains those are.

**The v1.0 fix:** ship **5 config presets** that cover 90% of cases.

```typescript
// Preset 1 — agent buyer on Base
const client = nPayment.preset.baseAgent({ privateKey: ... });

// Preset 2 — multi-chain agent
const client = nPayment.preset.multiChain({
  privateKey: ...,
  chains: ['base-mainnet', 'arbitrum-mainnet', 'stellar-mainnet'],
});

// Preset 3 — paid MCP server seller on Base
const server = nPayment.preset.paidMcp({
  payTo: '0x...', tools: [...],
});

// Preset 4 — yield-bearing agent treasury
const client = nPayment.preset.yieldAgent({
  privateKey: ...,
  chains: ['base-mainnet'],
  autoYieldThreshold: '10', // USDC
});

// Preset 5 — sponsored buyer (Morph Hoodi or Flare gasless)
const client = nPayment.preset.sponsoredBuyer({
  privateKey: ...,
  chain: 'morph-hoodi-testnet',
});
```

Power users keep the existing `createPaymentClient(config)` API; new users get the presets. (§F12.)

---

## E. Test Coverage Audit

| Module | Test file | Coverage signal |
|---|---|---|
| Core | `tests/core.test.ts` | small (~7KB); needs expansion for orchestrator branches |
| Agent commerce | `tests/agent.test.ts` | 9KB; covers happy paths |
| MCP server | `tests/mcp-server.test.ts` | 8KB; basic JSON-RPC dispatch |
| Stellar | `tests/stellar.test.ts` | 12KB |
| XRPL | `tests/xrpl-*.test.ts` | 4 files; well-covered |
| Morph | `tests/morph.test.ts` | 38KB; **most thorough test suite in the repo** |
| GOAT acquisition | `tests/goat-acquisition.test.ts` | 14KB; covers presets + dry-run + tampering guard |
| Flare | `tests/flare-*.test.ts` | 5 files |
| BTC lending | `tests/btc-lending.test.ts` | 3KB |
| OWS wallet | `tests/ows-wallet.test.ts` | 1.5KB |
| **Policy** | — | **No dedicated test file** ✗ |
| **PaymentClient orchestrator** | partial in core.test | **Branches around proxy fallback, facilitator validation, post-pay caps undertested** ✗ |

**Add to v1.0:**
- `tests/policy.test.ts` — full coverage of all 6 rule types + reset windows + bandwidth + region.
- `tests/orchestrator.test.ts` — every branch in `PaymentClient.fetchWithPayment` (proxy=auto fallback, untrusted facilitator, post-pay cap exceeded, post-pay extract failure, etc.).

---

## F. v1.0 Upgrade Plan

Ordered by leverage. Estimated effort assumes 1 senior engineer, no parallelism. Each item ends with the issue it closes (§B1-B12) and the test it ships.

### F1 — Adapter Registry — **2 days** — closes B1

```typescript
// New: src/adapters/registry.ts
export const ADAPTER_REGISTRY: Record<ProtocolType, AdapterFactory> = {
  'x402':         (deps) => buildX402Adapter(deps),
  'mpp':          (deps) => buildMppAdapter(deps),
  'goat-x402':    (deps) => buildGoatAdapter(deps),
  'stellar-x402': (deps) => buildStellarX402Adapter(deps),
  'flare-x402':   (deps) => buildFlareX402Adapter(deps),
  'morph-x402':   (deps) => buildMorphX402Adapter(deps),
  // ...
};

// PaymentClient ctor becomes:
this.adapters = config.chains.flatMap(chain => {
  return CHAINS[chain].protocols.map(proto => {
    const factory = ADAPTER_REGISTRY[proto];
    return factory({ chain, config, wallet: this.wallet, guard: this.guard });
  });
}).filter(Boolean);  // factories return null on missing creds + soft-mode
```

Soft-mode behavior moves into a single helper: `softCredentialsCheck(name, hasCreds, isStrict)` that either throws or warns + returns `null`. Eliminates 5 copies of the same pattern.

### F2 — Two-pass amount-aware policy — **3 days** — closes B2 + B3

The orchestrator splits into a probe phase and a pay phase when policy caps are configured:

```typescript
async fetchWithPayment(url, init, opts) {
  // Phase 1: probe (always; cheap if server doesn't gate)
  const probe = await fetch(url, init);
  if (probe.status !== 402) return probe;

  // Phase 2: parse challenge, enforce cap *before* signing
  const challenge = this.parseChallenge(probe);  // throws on malformed
  if (this.guard) {
    const decision = this.guard.check({...challenge, ...opts});
    if (!decision.allowed) throw new PolicyDeniedError(decision.reason);
  }

  // Phase 3: sign + pay (now the cap is enforced)
  const adapter = this.findAdapter(challenge);
  const result = await adapter.pay(challenge, opts);
  if (this.guard) this.guard.recordPayment({...challenge, ...opts});
  return result;
}
```

`parseChallenge` throws `UnparseableChallengeError`. No more silent `0n`.

### F3 — EIP-712 domain auto-resolve — **1.5 days** — closes B4

`X402Adapter` (and its three siblings) calls `name()` + `version()` once per `(chain, token)` pair, caches for 24h. Hardcoded table becomes a fallback only. Per-config override path stays.

### F4 — Optional balance pre-flight — **0.5 days** — closes B5

Add `x402: { skipBalanceCheck?: boolean; balanceCacheMs?: number }`. Default: cache 30s. v1.0 default: enabled-with-cache. Document failure-mode (the facilitator returns a clean rejection if the auth is dead-on-arrival).

### F5 — Unified `PaymentChallenge` / `PaymentReceipt` types — **3 days** — closes B6

```typescript
export interface PaymentChallenge {
  protocol: ProtocolType;
  chain: ChainKey;
  scheme: 'exact' | 'eip3009' | 'mpp-charge' | 'mpp-session' | 'xrpl-rlusd' | 'goat-direct';
  asset: string;
  payTo: string;
  amount: bigint;
  expiresAt: number;
  facilitator?: string;
  raw: unknown;        // original envelope for debugging
}

export interface PaymentReceipt {
  protocol: ProtocolType;
  chain: ChainKey;
  paymentId: string;
  txHash?: string;
  amount: bigint;
  asset: string;
  settledAt: number;
  raw: unknown;
}

export interface PaymentAdapter {
  protocol: ProtocolType;
  detect(response: Response): boolean;
  parse(response: Response): PaymentChallenge;            // NEW
  pay(challenge: PaymentChallenge, opts?: PaymentContext): Promise<PaymentReceipt>;  // CHANGED
}
```

Audit log + analytics + policy all consume normalized types. Adapters keep their wire-format internals.

### F6 — Idempotency + retry — **2 days** — closes B7

Caller-supplied `idempotencyKey` (or auto-derived). LRU cache of `key → PaymentReceipt`. On retry, return cached receipt instead of re-signing. Retry policy on `5xx` / network errors (3 attempts, exponential backoff, with jitter).

### F7 — Error taxonomy — **1.5 days** — closes B8

Codified error tree. README "Errors" section listing every code with cause + remediation. Each adapter audited for typed throws.

### F8 — Span-shaped analytics — **1 day** — closes B9

Replace `AnalyticsEmitter` (single event) with `OpenTelemetry-shaped Tracer`. Default: console exporter. Pluggable: OTel exporter, Datadog. SLA dashboards become trivial.

### F9 — Install matrix doctor — **0.5 days** — closes B10

`npx n-payment doctor` lists installed peer deps, declared chains, and reports missing pieces. README adds "Quick install" matrix section.

### F10 — Facilitator capability discovery — **1 day** — closes B11

On first use of a facilitator, hit `GET /x402/v2/supported`. Cache 1h. Skip if response is unrouted.

### F11 — Aave / chain registry as data — **0.5 days** — closes B12

`src/registry/{aave,gho,layerzero}.json`. Override path in config.

### F12 — 5 config presets — **2 days** — closes "simple to use" audit (§D)

`nPayment.preset.{baseAgent, multiChain, paidMcp, yieldAgent, sponsoredBuyer}`. Each is a thin wrapper around `createPaymentClient`. Documented as the recommended entry point.

---

## G. Total v1.0 Effort

| Bucket | Items | Effort |
|---|---|---:|
| Architecture cleanup | F1, F5, F6, F8 | 8 days |
| Security/policy hardening | F2, F3, F4, F10 | 6 days |
| DX | F7, F9, F11, F12 | 4 days |
| Test additions (`policy.test.ts`, `orchestrator.test.ts`) | — | 2 days |
| README rewrite + migration guide | — | 2 days |
| **Total** | 12 + tests | **~22 working days** |

3 calendar weeks for one engineer focused, 2 weeks with assist. Ship as **v1.0.0** with a migration guide that lists the 4 breaking changes (challenge parse signature, PaymentClient ctor surface for advanced users, balance check default, facilitator capability default).

## H. v1.0 Acceptance Criteria

- [ ] Adding a new chain is one PR that adds a `chains.ts` entry + a single `defineAdapter` call. No `client.ts` edits.
- [ ] `npx n-payment doctor` exists and passes against the install matrix in the README.
- [ ] `tests/policy.test.ts` and `tests/orchestrator.test.ts` ship and run green.
- [ ] Every public error has a stable `code` documented in the README.
- [ ] All 5 presets exist and are demoed in `examples/`.
- [ ] Bundle size — `dist/index.mjs` — does not exceed 280KB (current is 265KB).
- [ ] One full SDK example (paid MCP server publishing one tool, with policy caps + audit log + Aave auto-yield) compiles and runs.

## Cross-references

- Architecture map: [`01-sdk-v019-architecture-map.md`](./01-sdk-v019-architecture-map.md)
- Market intelligence (why DX matters now): [`02-market-intelligence-2026-06.md`](./02-market-intelligence-2026-06.md)
- Beachhead / where to deploy v1.0: [`04-revenue-use-cases-beachhead.md`](./04-revenue-use-cases-beachhead.md)
- Sprint plan (when each item ships): [`05-action-plan.md`](./05-action-plan.md)
- Files referenced: `src/client.ts:46-540`, `src/adapters/x402.ts:10-200`, `src/policy/index.ts:1-430`, `src/agent/mcp-server.ts:1-270`, `src/goat/acquisition.ts`, `package.json`
