# 03 — Architecture & security review — n-payment v0.29.1 post-mortem + v0.30 upgrade list

> What's still broken vs v028 audit, post the Jun 18-21 ship cycle. New gaps surfaced by the 12-day deltas. **Surgical upgrade list** for v0.30 that closes the 5 highest-leverage gaps while keeping the public API byte-identical.

## 1. v028 plan status check — what shipped vs what didn't

The v028 plan ([`docs/v028/00-PRD-v028-master.md`](../../../../../payment/n-payment/docs/v028/00-PRD-v028-master.md), Jun 17) defined 8 must-fix (MF-1..MF-8) + 12 should-fix (SF-1..SF-12) for a 2-week sprint. Verified Jun 29 by re-reading `package.json`, `CHANGELOG.md`, and the source files.

### Verdict per item

| ID | Description | Shipped? | Evidence |
|---|---|:-:|---|
| **MF-1** | Real AP2 / VerifiableIntent / Voucher signatures | ❌ | `src/ap2/index.ts` line ~20 still returns placeholder hash. No `tests/crypto/sig-roundtrip.test.ts` in tree. |
| **MF-2** | Real EscrowManager ABI | ❌ | `src/agent/escrow.ts` `JOB_ABI` still uses literal strings. No `tests/agent/escrow.test.ts` with Anvil deploy. |
| **MF-3** | Tamper-evident AuditLog with pluggable store | ❌ | `src/policy/index.ts` `AuditLog` still in-memory. No `tests/policy/audit-tamper.test.ts`. |
| **MF-4** | PolicyEngine rolling-window persistence | ❌ | `src/policy/index.ts` still memory-only. No `tests/policy/state-persistence.test.ts`. |
| **MF-5** | RLUSD self-verifier idempotency cache pluggable | ❌ | `src/middleware.ts` still uses internal `Set`. |
| **MF-6** | Tighten 21 peer-dep ranges `>=` → `^` / `~` | ❌ | `package.json` peer-deps still use `>=` (verified Jun 29 read). |
| **MF-7** | Centralized secret redaction via `toJSON()` | ❌ | `src/types.ts` config types have no `toJSON`. No `tests/security/redaction.test.ts`. |
| **MF-8** | Cross-runtime `base64.ts` helper | ❌ | `src/util/base64.ts` does not exist in tree. 6 `Buffer.from` call sites still raw. |
| **SF-1..SF-7** | Stellar await, NPaymentError cause, idempotencyKey, anchor registry, Cosmos chainId pin, Stellar issuer default-on, Wormhole signer overload | ❌ | No diff in CHANGELOG v0.28.0/v0.29.0/v0.29.1 mentioning any of these |
| **SF-8** | AdapterRegistry internal refactor | ❌ | `src/internal/adapter.ts` + `src/internal/registry.ts` do not exist. `client.ts` still has the 13 procedural blocks. |
| **SF-9** | Chain-name fuzzy hints + `usd()` helper + centralized error hints | ❌ | `getChain` still throws bare error; no `usd()` export. |
| **SF-10** | LangChain / Vercel AI / CrewAI wrappers | ❌ | No `n-payment/langchain` / `/vercel-ai` / `/crewai` sub-packages in `package.json` `exports`. |
| **SF-11** | `paidTool({...}).publishTo([...])` multi-publish | ❌ | `src/agent/paid-tool.ts` does not have `.publishTo` method. |
| **SF-12** | Unified corridor selector | ❌ | 5 selectors still distinct shapes in `src/payrouter/`, `src/initia/`, etc. |

**Score: 0 / 8 must-fix + 0 / 12 should-fix shipped.**

### What DID ship (Jun 18-21)

| Release | Date | What it shipped | Lines of CHANGELOG |
|---|---|---|---|
| **v0.28.0** | Jun 18 | XRPL T54-canonical x402 (RLUSD-first) + new header format (`PAYMENT-REQUIRED` / `PAYMENT-SIGNATURE` / `PAYMENT-RESPONSE`) + facilitator-submitted settlement + 40-hex RLUSD currency + bounded `LastLedgerSequence` + SourceTag 804681468 + CAIP-2 `xrpl:0/1/2` | ~75 |
| **v0.29.0** | Jun 21 | Unified XRPL trustline helper (buyer + merchant, 5-min cache, per-key mutex) + merchant auto-trustline on `createPaywall` + per-network `XrplConnection` cache + 3 new error codes | ~60 |
| **v0.29.1** | Jun 21 | XRPL T54 bug fixes (canonical 40-hex on wire + `invoiceId` in payload + `SendMax` for IOU payments) — RLUSD round-trip verified end-to-end against `xrpl-facilitator-testnet.t54.ai` | ~50 |

### Interpretation

The Jun 18-21 ship cycle was **100% XRPL T54-canonical compliance work** — a hard prerequisite for XRPL agentic-payment market participation (DTCC × Ripple, XLS-66d, RLUSD-XRPL flippening) but **none of the v028 strategic wedges**. The marketplace federator + real AP2 + AdapterRegistry + framework wrappers were skipped in favor of urgent XRPL bug-fixes that unblock real RLUSD round-trips.

**This is the correct call** for the 12-day window (the XRPL surface was end-to-end broken without T54 compliance), but it means the **v0.30 sprint MUST execute the v028 marketplace wedge or n-payment loses the AgentKit-sunset migration cohort** (T-155 days, see [`02-market-intelligence-jun-29-update.md` §3](./02-market-intelligence-jun-29-update.md#3-segment-03--a2a-commerce-mcp--a2a--marketplaces)).

## 2. The 5 highest-leverage gaps for v0.30 (re-prioritized Jun 29)

### G1 — Real cryptographic AP2 / VerifiableIntent / Voucher signatures (was v028 MF-1)

**What's broken**: `src/ap2/index.ts` exports `AP2Client.sign()` returning a placeholder string-hash. Same for `VerifiableIntentSigner.sign()` and `BatchSettlementManager.signVoucher()` in `src/settlement/index.ts`.

**Why critical now (Jun 29)**: Trend Call C is CONFIRMED — OPAQUE 3.0 (Jun 23) + Stripe Sessions agentic-checkout consensus (Jun 29) + 26 000-agent supply-chain attack (Jun 24) make placeholder signatures an **existential discoverability risk**, not just a credibility risk.

**Surgical fix** (effort: 3 days):

```ts
// src/ap2/index.ts — accept a SignerLike at construction
export class AP2Client {
  constructor(private signer: SignerLike, private opts: AP2ClientOpts) {}

  async sign(mandate: AP2Mandate): Promise<AP2SignedMandate> {
    const domain = { name: 'AP2', version: '0.2.0', chainId: this.opts.chainId };
    const types = { Mandate: [/* ... */] };
    const signature = await this.signer.signTypedData({ domain, types, message: mandate });
    return { ...mandate, signature };
  }
}

// where SignerLike is fulfilled by OWSWallet, viem WalletClient, or any EIP-712-capable signer
```

**Test guard**: new `tests/crypto/sig-roundtrip.test.ts` — sign → verify via viem's `verifyTypedData`. Independent verifier confirms.

**Public-API impact**: zero. `AP2Client` class shape preserved; `sign()` return type still `Promise<{ signature: string, ...}>`.

### G2 — Multi-marketplace publish primitive `paidTool().publishTo([])` (was v028 SF-11)

**What's broken**: `src/agent/paid-tool.ts` exports `paidTool({})` but the returned object has no `.publishTo([])` method. Builders ship to one marketplace at a time, or write per-marketplace integration code.

**Why critical now (Jun 29)**: OpenAI AgentKit sunset Nov 30 (T-155 days) opens a 5-month migration cohort. They WILL need a marketplace; the SDK that lets them publish once and reach all 7+ marketplaces wins. Anthropic Skills 345+ packages × 13 tools + Anthropic Plugin Marketplace 222 entries + Cursor MCP + Kiro all share the same Skills convention — cross-listing is now a one-config-line operation if the SDK ships the primitive.

**Surgical fix** (effort: 4 days):

```ts
// src/agent/paid-tool.ts — add .publishTo([]) method
export function paidTool(def: PaidToolDef): PaidToolHandle {
  return {
    ...def,
    publishTo: async (targets: MarketplaceTarget[]) => {
      const adapters: MarketplaceAdapter[] = await Promise.all(
        targets.map(t => marketplaceAdapterFor(t))
      );
      const results = await Promise.allSettled(
        adapters.map(a => a.publish(def))
      );
      return results.map((r, i) => ({
        target: targets[i],
        status: r.status,
        listingId: r.status === 'fulfilled' ? r.value.listingId : undefined,
        error: r.status === 'rejected' ? r.reason.message : undefined,
      }));
    },
  };
}

// New: src/marketplace/index.ts — internal-only registry adapters
export type MarketplaceTarget =
  | 'smithery'
  | 'coinbase-app-store'
  | 'circle-marketplace'
  | 'anthropic-skills'
  | 'cursor-mcp'
  | 'kiro'
  | 'anthropic-plugin-marketplace'
  | 'agentcash'
  | 'blockrun'
  | 'toku'
  | 'paid-mcp.phamnim.dev';

interface MarketplaceAdapter {
  publish(def: PaidToolDef): Promise<{ listingId: string; url: string }>;
}
```

**Public-API impact**: zero on existing surface (additive `.publishTo` method on the existing `PaidToolHandle` type — extension is back-compat).

### G3 — Buyer-side fiat onramp adapter `@n-payment/onramp-coinflow` (NEW Jun 29)

**What's broken (gap, not regression)**: n-payment has **zero** fiat-onramp surface. Every dApp using n-payment for agent payments needs to also integrate a separate Coinflow / MoonPay / Transak / Coinbase Onramp SDK — that's the OpenX PRD-K finding Jun 29: 74% buyer drop-off without it.

**Why critical now (Jun 29)**: Trend Call D (NEW). Stripe Sessions 2026 declared agentic-checkout the consensus stack; every Stripe / Visa / Mastercard customer that integrates agentic payments via n-payment will ask "how does the buyer get USDC in the first place?" The answer cannot be "go to Coinbase manually."

**Surgical fix** (effort: 4 days):

```ts
// New: packages/n-payment-onramp-coinflow/src/index.ts (separate npm package)
import { OnrampAdapter, OnrampProvider } from './types';
import { CoinflowProvider } from './providers/coinflow';
import { MoonPayProvider } from './providers/moonpay';
import { TransakProvider } from './providers/transak';
import { CoinbaseOnrampProvider } from './providers/coinbase-onramp';

export class OnrampAdapter {
  private providers: Map<string, OnrampProvider>;

  constructor(opts: OnrampAdapterOpts) {
    this.providers = new Map();
    for (const [name, config] of Object.entries(opts.providers || {})) {
      this.providers.set(name, createProvider(name, config));
    }
  }

  async topup(req: TopupRequest): Promise<TopupResult> {
    const provider = this.selectProvider(req);   // routing: by region / asset / amount / preferences
    return provider.topup(req);
  }

  // selectProvider routes by:
  // - region (US → Coinbase Onramp preferred; EU → Transak; SEA → Coinflow)
  // - amount tier ($5-$25 → Apple Pay/Google Pay/Coinflow; $100+ → SEPA/Transak)
  // - asset (USDC always; RLUSD requires Coinflow on supported chains)
}
```

**Distribution model**:
- Free open-source MIT
- Drop-in for any project — n-payment as the SDK, Coinflow as the provider, the dApp brings only API keys
- Goal: become the canonical "fund the wallet" primitive for the entire agentic ecosystem

**Public-API impact**: new sub-package, zero impact on main n-payment surface.

### G4 — Framework wrappers + AgentKit migrator (was v028 SF-10 + NEW)

**What's broken**: no `n-payment/langchain`, `/vercel-ai`, `/crewai` sub-packages. No AgentKit-migration helper.

**Why critical now**: Stripe Agent Toolkit owns the LangChain / Vercel / CrewAI distribution lane. OpenAI AgentKit sunset Nov 30 = 5-month migration cohort.

**Surgical fix** (effort: 5 days total = 1d per wrapper × 4 wrappers + 1d for AgentKit migrator):

```ts
// New: src/langchain/index.ts (~50 LOC)
import { Tool } from '@langchain/core/tools';
import { paidTool } from 'n-payment';

export function paidToolAsLangChain(def: PaidToolDef): Tool {
  const tool = paidTool(def);
  return {
    name: def.name,
    description: def.description,
    schema: def.inputSchema,
    invoke: async (input) => {
      const resp = await client.fetchWithPayment(/* ... */);
      return resp.json();
    },
  };
}

// Similar 50-LOC wrappers for /vercel-ai and /crewai

// NEW: src/agentkit-migrator/index.ts (~150 LOC)
// Takes an OpenAI AgentKit project and emits an Agents-SDK-compatible
// n-payment-integrated equivalent. The cohort is everyone with an
// AgentKit project that needs to migrate by Nov 30.
```

**Public-API impact**: 4 new sub-packages in `package.json` `exports` map — zero impact on main surface.

### G5 — Internal AdapterRegistry + DX simplification (was v028 SF-8 + SF-9 + DX-1..DX-8)

**What's broken**: 13 procedural adapter-wiring blocks in `src/client.ts` (~500 LOC). 5 corridor selectors with 5 result shapes. `getChain('bse')` throws an unhelpful error.

**Why important** (not critical but high-leverage): every new chain integration takes ~30 LOC in `client.ts`. The DX gap is the only frame where Stripe / Circle / Coinbase score 5 and n-payment scores 3.

**Surgical fix** (effort: 4 days):

```ts
// New: src/internal/adapter.ts
export interface InternalPaymentAdapter {
  readonly id: string;
  readonly protocol: ProtocolType;
  detect(response: Response): boolean;
  pay(url: string, init: RequestInit | undefined, response: Response, ctx?: PaymentContext): Promise<Response>;
  init?(deps: AdapterDeps): Promise<void> | void;
  dispose?(): Promise<void> | void;
}

// New: src/internal/registry.ts
export class AdapterRegistry {
  private adapters: InternalPaymentAdapter[] = [];
  register(a: InternalPaymentAdapter): void { this.adapters.push(a); }
  detect(response: Response): InternalPaymentAdapter | null {
    return this.adapters.find((a) => a.detect(response)) ?? null;
  }
}

// `src/client.ts` constructor reduces from 500 → 80 LOC
// Each chain integration adds 1 LOC to `src/internal/factories/${chain}.ts`
```

Also ship simultaneously:
- `usd(amount: number, chain?: ChainKey)` helper for converting numeric values to `{ amount, currency, chain }` payment objects
- `getChain(name)` fuzzy suggestions: `getChain('bse')` → throws `NPaymentError({ code: 'CHAIN_NOT_FOUND', hint: 'Did you mean "base"?' })`
- Centralized `NPaymentError.hints` table

**Public-API impact**: zero. Internal refactor; `client.ts` shape preserved; all 13 adapters keep their existing classes.

## 3. Security review — what's NEW since Jun 17

The v028 audit identified 8 must-fix security items (MF-1..MF-8). All still pending. Below is the **incremental** assessment since Jun 17:

### 3.1 Confidential MCP composition path opens NEW attack surface

OPAQUE 3.0 (Jun 23) introduces "verifiably governed and secure MCP" — runs MCP servers in attested confidential compute enclaves. n-payment's `createPaidMcpServer` is a natural composition target.

**Security implication**: if a paid-MCP server runs in an OPAQUE enclave and accepts payment via n-payment x402, the attestation MUST be tied to the EIP-712 signing key. Today, n-payment has no concept of "this signer is operating inside an attested TEE" — the signer is opaque (no pun intended).

**v0.30 candidate**: `SignerAttestation` interface + optional `attestationProof` field on `PaidToolDef`. Buyer can verify "the agent I'm paying runs inside a Phala / OPAQUE / AWS Nitro enclave." Differentiator no competitor has.

### 3.2 26 000-agent supply-chain attack inverts burden-of-proof

Jun 24 disclosure: malicious AI skill propagated to 26 000 agents. Every marketplace listing now MUST carry cryptographic provenance.

**Security implication**: `paidTool().publishTo([])` (G2) MUST include ERC-8004 + AP2 attestation in the listing payload. The federator at `paid-mcp.phamnim.dev` MUST verify those attestations server-side before accepting the listing.

**v0.30 candidate**: bake attestation verification into the federator default. Listings without valid AP2 + ERC-8004 attestation get rejected. n-payment becomes the first marketplace SDK where the supply-chain integrity is enforced at publish-time.

### 3.3 RLUSD-Japan corridor adds a regulated-corridor attack surface

S8 — RLUSD on Japan is **Ethereum-only**; XRPL-RLUSD is explicitly rejected. n-payment's Wormhole NTT can move RLUSD across the boundary.

**Security implication**: a malicious or careless agent could route XRPL-RLUSD into a Japan-domiciled wallet and trigger regulatory issue. n-payment must support per-chain jurisdiction tagging in `PaywallConfig`.

**v0.30 candidate**: `jurisdictionPolicy` field on `PolicyEngine`. Default off; opt-in for jurisdiction-aware agents. Reuses the existing pluggable `PolicyState` (MF-4 if it ever ships).

### 3.4 BotanIX shutdown (Jun 10) confirms Bitcoin-secured > Bitcoin-sidechain

n-payment's `goat/lending.ts` BitVM2 + Bitcoin-secured approach is on the right side of the architectural fork. This is **not a security finding** but a strategic validation of the existing GOAT integration. No action required.

## 4. Simplicity review — DX-5-line target

The v028 GTM target was *"ttFPC ≤ 8 min on Base post-v0.28."* Today (v0.29.1, Jun 29) the ttFPC for the basic Base x402 flow is still ~13 min based on the unchanged `client.ts` boilerplate.

### Where the 5-line dream is met

```ts
// Buyer side — Base x402
import { createPaymentClient } from 'n-payment';
const client = createPaymentClient({ chains: ['base'], ows: { wallet: 'agent-treasury' }});
const data = await client.fetchWithPayment('/api/quote').then(r => r.json());
// 5 lines. ttFPC ~5 min IF the wallet is already funded.
```

```ts
// Seller side — paywall
import { createPaywall } from 'n-payment';
app.use(createPaywall({ routes: { '/api/*': { pricing: { amount: 0.01, asset: 'USDC', chain: 'base' }}}}));
// 4 lines. ttFFP (time to first paywall) ~3 min.
```

### Where the 5-line dream is NOT met

```ts
// XRPL T54 RLUSD payment
import {
  createPaymentClient, XrplConnection, XrplWallet,
  ensureTrustline, RLUSD_ISSUERS, getRlusdIssuer,
  networkFromChainKey, sendRLUSD,
} from 'n-payment';
const network = networkFromChainKey('xrpl-testnet');
const connection = new XrplConnection({ network });
const wallet = new XrplWallet({ seed: process.env.XRPL_SEED });
await ensureTrustline(connection, {
  address: wallet.address,
  issuer: getRlusdIssuer(network),
});
const client = createPaymentClient({
  chains: ['xrpl-testnet'],
  xrpl: { seed: process.env.XRPL_SEED, sourceTag: 804681468 },
});
const data = await client.fetchWithPayment('/api/quote').then(r => r.json());
// 13 lines. ttFPC ~25 min.
```

**The XRPL case is structurally more complex** (trustlines + facilitator + IOU semantics), but most of those steps could be hidden if `createPaymentClient` accepts `{ chains: ['xrpl-testnet'], xrpl: { seed }}` and infers `ensureTrustline` + `networkFromChainKey` automatically. **v0.30 SF**.

```ts
// Cross-chain RLUSD: Base USDC → XRPL RLUSD
import { selectRlusdCorridor, IusdBridgeOrchestrator, ... } from 'n-payment';
// 30+ lines including corridor selection, balance check, polling, error handling.
// ttFPC ~45 min for a new dev.
```

**Target for v0.30**:

```ts
import { createPaymentClient } from 'n-payment';
const client = createPaymentClient({
  chains: ['base', 'xrpl-mainnet'],
  ows: { wallet: 'agent-treasury' },
  autoBridge: true,           // NEW — auto-select corridor
});
const data = await client.fetchWithPayment(
  'https://xrpl-api.example.com/quote'   // RLUSD-on-XRPL
).then(r => r.json());
// 5 lines. The corridor selection + trustline + bridge are SDK responsibility.
```

## 5. Modularity review — chain × protocol orthogonality

The CHAINS registry × PaymentAdapter interface design **is correct** and supports the orthogonality goal. The complaint is execution-level:

- **13 procedural wiring blocks in `client.ts`** violate orthogonality at the implementation level. Adding a chain requires touching `client.ts` 5+ places.
- **5 corridor selectors with 5 result shapes** force callers to learn each. v028 SF-12 unifies these.
- **Inconsistent `Config` shapes** (`XrplConfig.seed` vs `StellarConfig.secretKey` vs `OWSConfig.privateKey` vs `InitiaConfig.mnemonic`) make config-time decisions inconsistent.

**v0.30 fix**: AdapterRegistry (G5) for the wiring; unified `Config.signer: SignerLike` field with per-chain overrides for the inconsistent secrets.

## 6. AI-agent ergonomics review

The two AI-agent surfaces (Anthropic Skill + MCP server) are well-designed but missing 3 things:

### 6.1 Skill manifest auto-emission

When the SDK ships, the `~/.kiro/skills/agent-payment/SKILL.md` is hand-maintained. v0.30 candidate: `n-payment skill-emit` CLI command that scans the user's `createPaywall` + `paidTool` definitions and emits a `SKILL.md` automatically.

### 6.2 MCP tool composability

`createPaidMcpServer` returns a server but doesn't tell the agent how to compose multiple paid tools across multiple SDKs (`xrpl-builder` 23 tools + `payment-skill` + `mcp-generator` + agent-payment + Anthropic Skills). The agent has no schema for "I just paid for X; the result includes a paid endpoint Y; chain them."

**v0.30 candidate**: `composeTools([...])` helper that wraps multi-paid-call sequences and ties them to a single x402 envelope (one signature, one settlement, N calls).

### 6.3 OPAQUE 3.0 / Confidential MCP composition

Per §3.1. Bake `SignerAttestation` into `PaidToolDef`.

## 7. Upgrade list for v0.30

Compressed prioritized list. Total effort: ~20 engineering days = 4-week sprint at 5 eng-days/wk.

| # | Item | Effort | Wedge | Source |
|---|---|:-:|---|---|
| **G1** | Real cryptographic AP2 / VerifiableIntent / Voucher signatures + `tests/crypto/sig-roundtrip.test.ts` | 3d | Credibility | v028 MF-1 |
| **G2** | `paidTool().publishTo([])` + 7 marketplace adapters (Smithery / Coinbase / Circle / Anthropic Skills / Cursor MCP / Kiro / Anthropic Plugin) | 4d | Distribution (PRIMARY) | v028 SF-11 |
| **G3** | `@n-payment/onramp-coinflow` separate npm package (Coinflow + Privy + MoonPay + Transak + Coinbase Onramp routing) | 4d | Distribution (FAST-FOLLOWER B) | NEW Jun 29 |
| **G4** | LangChain + Vercel AI + CrewAI + AgentKit-Migrator sub-packages | 5d | Distribution | v028 SF-10 + NEW |
| **G5** | AdapterRegistry + chain-name fuzzy hints + `usd()` helper + secret redaction + base64 helper | 4d | DX | v028 SF-8/9 + MF-7/8 |
| **PR** | Persistent `AuditLog` Merkle chain + pluggable `PolicyState` + crypto-real `EscrowManager` ABI | 3d | Hardening (Fast-Follower C prerequisite) | v028 MF-2/3/4 |
| **DOC** | v0.30 PRD master + migration guide + Substack #19 launch post + Vietnamese tutorial #5 | 2d | Distribution | NEW |

**Total: 25 days at ~5 eng-days/wk × 4 weeks + 1 buffer week = 5-week sprint Jul 1 — Aug 4.**

## 8. v028 release-gate items retained

These v028 invariants must be preserved in v0.30:

- ✅ Public API of `src/index.ts` stays byte-identical
- ✅ `tests/core.test.ts` runs unmodified and green
- ✅ Each G item has new test guards
- ✅ CHANGELOG explicitly states "Public API byte-identical to v0.29.1"
- ✅ ttFPC measurement ≤ 8 min on Base (we get this with G5)
- ✅ Documentation reorganized under `docs/v030/` as canonical

## 9. Out-of-scope (still deferred per v028)

- D-1 EIP-712 plumbed through OWS driver for all 11 families
- D-2 EigenLayer-style insured-by-restaking commit primitive
- D-3 Real Solana adapter
- D-5 Cross-chain portfolio-rebalance primitive
- D-6 Intent-based `IntentAdapter` (CoW / Anoma / ERC-7683)
- W-1 Token incentives
- W-2 Custodial wallet
- W-3 Replace viem with ethers

## 10. Forward links

- Locked revenue plays with this upgrade list as prerequisite: [`05-locked-revenue-plays-and-30-60-90.md`](./05-locked-revenue-plays-and-30-60-90.md)
- Gstack 15-frame scoring on the locked play: [`06-gstack-15-frame-scoring.md`](./06-gstack-15-frame-scoring.md)
- Pre-mortem stress test: [`07-pre-mortem.md`](./07-pre-mortem.md)
