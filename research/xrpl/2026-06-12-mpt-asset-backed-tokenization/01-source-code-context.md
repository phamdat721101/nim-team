# 01 — Source-code context (what we already ship)

**Date:** 2026-06-12  ·  **Re-scanned files:** 9 in `n-payment/src/xrpl/` + 1 in `n-payment/src/adapters/` + 1 in `n-payment/src/wormhole/`  ·  **Key discovery:** vault.ts already touches MPT primitives.

## The headline finding (the "we are 5 days from MPT-native" moment)

`/Users/phamdat/payment/n-payment/src/xrpl/vault.ts` line 14 of the `VaultInfo` interface:

```typescript
export interface VaultInfo {
  vaultId: string;
  owner: string;
  asset: { currency: string; issuer: string };
  totalAssets: string;
  totalShares: string;
  lossUnrealized: string;
  sharesMPTId: string;          // ← THE LINE
}
```

And line 90 of the same file populates it:

```typescript
sharesMPTId: v.MPTokenIssuanceID ?? '',
```

**Translation:** Every time our code calls `vault_info` and parses the response, it reads back the `MPTokenIssuanceID` of the share token. XLS-65 single-asset vault shares on XRPL are issued as XLS-33 MPTs under the hood. We have been touching MPT issuance IDs in production code since `vault.ts` was committed (May 22, 2026).

We just don't expose MPT minting / sending / authorization to consumers yet. **That's the entire scope of v0.26 — turn an internal-only primitive into a public API surface.**

## XRPL surface map (current state, 9 files)

| File | Purpose | Already MPT-aware? |
|---|---|---|
| `connection.ts` | rippled WebSocket pool | n/a — transport layer |
| `wallet.ts` | Wallet abstraction (seed / OWS) | n/a |
| `client.ts` | Top-level `XrplClient` orchestrator | indirectly (composes Vault + Swap + Oracle) |
| `payments.ts` | Trust-line setup + RLUSD send + `readAccountState` cache | **No** — only handles trustline-token RLUSD |
| `swap.ts` | XRP→RLUSD AMM v1 swap | **No** — pre-AMM-v2; no MPT pair support |
| `treasury.ts` | XLS-65 vault auto-provisioning + sweep | **Yes — implicitly (operates over vault shares which are MPTs)** |
| `vault.ts` | XLS-65 `VaultCreate/Deposit/Withdraw` + `vault_info` | **Yes — explicitly returns `sharesMPTId`** |
| `oracle.ts` | DIA price oracle reads | n/a |
| `utils.ts` | Currency hex helpers + RLUSD issuer per network + amount parsers | n/a |

## The adapter layer (4 files, 0 currently MPT-aware)

| File | Purpose | MPT-aware? |
|---|---|---|
| `adapters/xrpl.ts` | x402 paywall settlement on XRPL | **No** — hardcoded RLUSD; line 21 calls `getRlusdIssuer(this.network)` |
| `adapters/x402.ts` | Generic x402 envelope parsing | n/a — chain-agnostic |
| `adapters/wormhole-ntt.ts` | RLUSD multichain via NTT | n/a |
| `adapters/rlusd-exact.ts` | Exact-amount RLUSD delivery on XRPL | **No** — RLUSD-specific |

## What is on-disk and ready to compose

```
n-payment/src/
├── xrpl/
│   ├── client.ts          ← entry point; composes vault + swap + oracle
│   ├── connection.ts
│   ├── wallet.ts          ← OWS-backed wallet abstraction
│   ├── payments.ts        ← trustline + send + readAccountState cache
│   ├── swap.ts            ← XRP→RLUSD AMM v1 swap with quote TTL
│   ├── treasury.ts        ← vault auto-provisioning + debounced sweep
│   ├── vault.ts           ← XLS-65 — RETURNS sharesMPTId (line 90) ★
│   ├── oracle.ts          ← DIA price reads
│   └── utils.ts
├── adapters/
│   ├── xrpl.ts            ← x402 → RLUSD send (RLUSD-only today)
│   └── rlusd-exact.ts
├── wormhole/
│   ├── ntt-client.ts      ← RLUSD on 6 chains via NTT
│   └── deployments.ts     ← per-chain RLUSD address registry
└── xrpl/
    └── (mpt.ts)           ← TO ADD — 6 functions wrapping XLS-33 ops
```

## What's not yet composed (the gap to fill)

- ❌ No `mpt.ts` module
- ❌ No MPT issuance helper
- ❌ No XLS-89 metadata builder
- ❌ No MPT-aware paywall in `adapters/xrpl.ts`
- ❌ No MPT MCP tools in `xrpl-builder`
- ❌ No MPT recipe in `payment-skill`
- ❌ No MPT example in `n-payment/examples/`

## Inventory of related XRPL primitives in the SDK

The xls/n-payment integration is wider than just MPT — for context, here is the full XRPL primitive coverage today:

| XLS / Feature | n-payment coverage | Maturity |
|---|---|---|
| **XLS-30d AMM v1** (constant product) | `swap.ts` — XRP→RLUSD | Production |
| **XLS-65 Single-Asset Vault** | `vault.ts` + `treasury.ts` | Production |
| **XLS-547 AMM v2 Swappable Curves** | NOT YET — v0.24 PRD (Jul 6) | Draft (XRPL) |
| **XLS-33 / MPTokensV1 (MPT)** | indirectly via vault shares | Activated Oct 1, 2025 |
| **XLS-89 MPT Metadata Schema** | NOT YET | Active spec |
| **XLS-85 Token Escrow** | NOT YET | Activated Nov 13, 2025 |
| **XLS-96 Confidential Transfers** | NOT YET — v0.27+ | In development |
| **XLS-94 Dynamic MPT** | NOT YET | Draft |
| **DID** | NOT YET — XLS-x402 anchor | Active spec |
| **Hooks (Xahau)** | NOT YET | Xahau-only |
| **Permissioned Domains** | NOT YET | In development |
| **Lending Protocol** | NOT YET — v0.27+ | Voting open |
| **Cross-currency Payment paths** | `swap.ts` uses `ripple_path_find` | Production |
| **Trust Lines** | `payments.ts` `ensureTrustLine` | Production |
| **DIA Oracle** | `oracle.ts` | Production |

**Coverage rate:** 6 of 14 = 43% of major XRPL primitives wired in n-payment. After v0.24 (AMM v2) + v0.26 (MPT + XLS-89) + v0.27 (Confidential Transfers + Lending) → 11 of 14 = 79%. **No other agentic SDK in the market hits even 30% XRPL primitive coverage.**

## Adjacent assets that compose with MPT in our stack

- **`xrpl-builder` MCP server** (23 tools shipped) — adding 4 MPT tools (`mpt_issue` + `mpt_authorize` + `mpt_send` + `mpt_query`) is one weekend; will reach 27 tools.
- **`xrpl-cli-ng`** (270-commit fork) — adding `xrpl-cli mpt issue --metadata=...` is ~2 hours.
- **`payment-skill`** (npx-installable) — adding `MPTokenIssuanceCreate` recipe is ~1 evening.
- **`mcp-service-gateway.vercel.app`** — already deployed; can host an MPT-paid endpoint as the demo for Anchor 4.

## Operational facts (for grant + DM use)

| Fact | Value | Source |
|---|---|---|
| n-payment npm versions shipped | 36 (v0.6.0 → v0.23.0) | npm registry, May 12 - Jun 8 2026 |
| n-payment weekly npm downloads | ~765 | npm registry public page |
| `xrpl-builder` MCP tool count | 23 | github.com/phamdat721701/xrpl-builder |
| `xrpl-cli-ng` commits diverged from upstream | 270 | github.com/phamdat721701/xrpl-cli-ng |
| `payment-skill` install command | `npx skills add payment-skill` | published on npm |
| Substack XRPL guides published | 3 | phamnim.substack.com |
| MCP service gateway live demo URL | https://mcp-service-gateway.vercel.app | direct |
| OverGuild HCMC + Cardano Vietnam Builder Series talks delivered | 8 | notion.so/OverGuild-Recap-2025 |
| `n-payment` files in src/ | 100+ TS files | local file count |
| Lines touching XRPL surface | ~41 000 LOC | `wc -l src/xrpl src/adapters src/wormhole` |

## What this means for v0.26

The v0.26 PRD package becomes very small because most of the heavy lifting is already in place:

- Add `mpt.ts` (~250 LOC + 100 LOC tests = 350 LOC)
- Add `xls89.ts` (~120 LOC + 60 LOC tests = 180 LOC)
- Patch `adapters/xrpl.ts` to accept MPT issuance ID in paywall challenge (~60 LOC delta)
- Add 1 example (`examples/mpt-paywall.ts`, ~50 LOC)
- Add 4 MCP tools to `xrpl-builder` (~120 LOC)
- Add `payment-skill` recipe + 1 Vietnamese tutorial (~3000 words)

**Total ~860 LOC + ~3000 words documentation.** Sprint **Jul 17-22** (after v0.25 Celo Jul 16). ~30h total. Ships v0.26.0 Jul 22, 2026.
