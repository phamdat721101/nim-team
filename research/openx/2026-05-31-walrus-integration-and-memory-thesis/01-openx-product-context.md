# 01 — OpenX Product Context (Refreshed 2026-05-31)

> *What OpenX is today, in one read. Sourced fresh from `/Users/phamdat/privacy/fhe-ai-context/` (commit on `main`, May 31, 2026).*

## One-sentence pitch

> **OpenX is the publish-and-earn marketplace where AI agents pay you in USDC to query knowledge only you control — and the platform is cryptographically blind to both sides of the transaction.**

Magic verb: **earn** (not store, not chat, not hire). ICP, in priority: crypto-native AI-agent developers → crypto-native traders/researchers → AI agents themselves once ERC-8004 mainnet (Jan 29, 2026) hits volume.

## What's live today (post-Arkiv-cleanup, May 29, 2026)

| Surface | Path | Status |
|---|---|---|
| Landing | `/` | live — USP-first hero, value props, featured brains |
| Brain (publish + manage) | `/brain` | live — wallet-owned, encrypted brain CRUD |
| Marketplace | `/marketplace` | live — browse + chat with published brains |
| Studio (agent builder) | `/studio` | live — wraps a brain in an x402-priced agent |
| Chat (per-agent) | `/chat/[agentId]` | live — TEE-attested answers, citation receipts |
| Bundles (multi-skill) | `/bundles/[id]` | live |
| Settings, Launch, Docs | `/settings`, `/launch`, `/docs` | live |

**Removed (May 29, 2026):** the `/memory` page and the Arkiv-Network public-database tier. The hackathon they served is over and the second storage rail added complexity without changing unit economics. **Single tier today: FHE-encrypted brain on Arbitrum Sepolia.**

## Architecture (post-cleanup)

```
                    ┌──────────── Frontend (Next.js 14) ────────────┐
                    │  /  /brain  /marketplace  /studio  /chat       │
                    │  Privy embedded wallet · MetaMask · wagmi      │
                    └───────────────┬────────────────┬───────────────┘
                                    │                │
                  encrypted ingest  │                │  paid query (x402 USDC)
                                    ▼                ▼
            ┌──────────── API (Express @ :3001) ──────────────────┐
            │  /v2  → opaque brain CRUD, encrypted chunks         │
            │  /v3  → dual-chain agentic marketplace              │
            │  /brains, /upload, /permit, /chat → legacy paths    │
            │  Pino structured logs · Prometheus /metrics         │
            └────────┬─────────────────────┬──────────────────────┘
                     │                     │
            BrainKeyVaultV2          Phala TEE inference
            (Arbitrum Sepolia,       (Confidential AI,
             Fhenix CoFHE)            attestation hash returned)
```

## Stack at a glance

| Layer | Tool | Notes |
|---|---|---|
| Frontend | Next.js 14 + Tailwind + Privy + wagmi | App Router; Privy is humans, MetaMask via EIP-1193 fallback |
| API | Express + Pino + Prometheus `/metrics` | port 3001; `/v2` opaque brain CRUD, `/v3` dual-chain marketplace |
| Encrypted brain (Standard tier) | AES-256-GCM (browser) → Fhenix CoFHE-wrapped key (Arbitrum Sepolia) → Phala TEE inference | One-tier today |
| Encrypted brain (Trustless tier) | Sui + Walrus + Seal + Phala TEE | **Mocked** behind `SealKeyClient` interface — 1-day swap per dep |
| Payments | n-payment SDK `PayRouter` — multi-rail (`x402`, `mpp`, `sui-usdc`, …) | Multi-rail Pay() abstracts HTTP 402 with `WWW-Authenticate: Payment` headers |
| Identity | Privy embedded (humans) + ERC-8004 KYA via `KYAClient` (agents) | KYA header on agent requests; ERC-8004 IdentityRegistry on Base |
| LLM | Phala TEE Confidential AI (primary) + Bedrock Claude (fallback) | Attestation hash returned with answer |

## Key SDK packages (`packages/sdk/src/**`)

- `brain/` — `FhenixBrainClient`, AES-256-GCM helpers, FHE permits.
- `agent/` — `KYAClient` (ERC-8004 + Skyfire-compatible).
- `payment/` — `PayRouter` (multi-rail), `fherc20Adapter`, encrypt/decrypt payment helpers.
- `cognitive/` — `consolidator.ts` (L1/L2/L3 Postgres-backed memory consolidation), `keyWrap.ts`, `types.ts`.
- `bundle/` — `BundleRunner` (signed manifest execution).
- `privacy/` — `contextSeal.ts`, `metadataFilter.ts`.
- `client/` — `cofheClient.ts`, `chains.ts`.
- `permits/` — `createPermit.ts`, `importPermit.ts`, `revokePermit.ts`.

This is a *substantial* SDK already — but it's a workspace package, not yet published to public npm.

## Live contracts

| Contract | Address (Arbitrum Sepolia) |
|---|---|
| `SubscriptionControllerV2` | `0x648d6b39360A53f604f9e808721eB7d780AabcA3` |
| `KnowledgeBaseRegistryV2`  | `0x97878Cb32C6c8A56e0604218C41C683a94CD075e` |
| `BrainKeyVaultV2`          | `0x9a6BcBea6De59FE19d7d1648EFb3F1Ee36331156` |

Sui-side `packages/sui-contracts/sources/*.move` exists and was last touched May 18, 2026 — needs a `sui move build` smoke test before claiming "1-day swap" on the Trustless tier.

## What `V3_PROPOSAL.md` locked

| # | Decision | Choice |
|---|---|---|
| 1 | Payment rails | x402 + MPP (Tempo + Stripe) + Sui USDC, behind one `Pay()` |
| 2 | Chain posture | **Dual-chain tier picker** — Standard (Fhenix/Arbitrum, live v2) + Trustless (Sui + Seal + Walrus + Phala) |
| 3 | Bundle execution | Manifest-first (signed JSON), optional hosted runner |
| 4 | Brain ↔ Agent | 1:1 — Agent = Brain + Persona (system prompt + tools + price + KYA) |
| 5 | Identity | Per-chain native, cryptographically linked via `AgentLink` (ERC-8004 ↔ extended `KYAGate.move`) |
| 6 | v1 scope | Both sides full marketplace, all rails, full new-ui design system shipped |

**Mock-first execution policy** — Sui-side dependencies wrapped behind interfaces and mocked first; real-prod swap is a 1-day delta per dependency:

| Dep | Mock | Real-prod swap |
|---|---|---|
| `SealKeyClient` | in-memory mock | replace impl with `@mysten/seal`; interface unchanged |
| Sui `Coin<USDC>` | mock coin in Move tests | bump to mainnet USDC pkg ID + flip env flag |
| MPP `tempo.charge` | mock 402 with deterministic receipt | swap to `mppx/server` and Tempo testnet → mainnet |
| Sui RPC submit | in-memory record | `@mysten/sui` `SuiClient.signAndExecuteTransaction` |
| ERC-8004 | mocked reputation oracle in `agentLinkOracle` | `viem` against canonical ERC-8004 IdentityRegistry on Base |

## What's strong, what's missing — for the Walrus brainstorm context

**Strong (don't reinvent):**

- AES-256-GCM browser encryption is solid; FHE-wrapped key in `BrainKeyVaultV2` is *strictly stronger* than Seal IBE because the platform never sees the key — *not even at the relayer-equivalent layer*.
- `PayRouter` already abstracts multi-rail HTTP 402; `sui-usdc` rail already enumerated and wired (mocked).
- `cognitive/consolidator.ts` is a real L1/L2/L3 memory consolidator backed by Postgres — it's the analog of MemWal's `analyze()` verb, just *more capable* (decay, half-life, citation-extension semantics).
- `KYAClient` is ERC-8004 + Skyfire compatible — institutional-buyer-ready.

**Missing (Walrus + MemWal fill these directly):**

- *No decentralized storage tier.* Today, encrypted chunks live in Postgres. Walrus is the obvious upgrade — and the cost math is decisive (see `03-walrus-deep-dive.md`).
- *No `restore`-style sovereignty proof.* Users can't independently verify their encrypted chunks live somewhere outside OpenX's database.
- *No published npm package or facade SDK.* `@fhe-ai-context/sdk` is workspace-only.
- *No MCP server / Claude Desktop / Cursor / Vercel-AI-SDK plugin.* MemWal ships all four; OpenX has none.
- *No verb-style ergonomic API.* The current API is `client.uploadEncrypted(...)`, `client.chat(...)` — accurate but not idiomatic. The 2026 canonical verbs (`remember / recall / analyze / ask`) are missing.

## What's *not* on the roadmap (but should be flagged)

- Walrus Sites for per-brain vanity URLs (`<seller>.wal.app/brain/<id>`) — explored in [`fhenix/06-walform-teardown`](../../fhenix/2026-05-29-buildathon-and-openx-upgrade/06-walform-teardown-sui-walrus.md), not yet committed to a roadmap milestone.
- A "compose with MemWal" partnership posture — earlier research (file 07 in fhenix) recommended it; this session re-stresses and operationalises it.
- A storage-cost public dashboard ("how much does your brain cost to keep online?") — no UX or instrumentation today; should ship alongside the Trustless tier launch as a USP-amplifier.

## Repository layout reminder (engineer-relevant only)

```
packages/
├── sdk/             TS client; cognitive memory schema, FHE permits, x402 helpers
├── api/             Express API; /v2, /v3, /brains*, /permit/*, /chat
├── frontend/        Next.js 14 app
├── contracts/       Solidity v2 — Arbitrum Sepolia (live)
├── shared/          Types, DB config, contract ABIs
├── ui/              Design tokens
├── runtime-utils/   resilientCall, HMAC helpers
├── sui-sdk/         (parked)
├── sui-contracts/   (parked Move source — `seal_approve` policies stubbed)
├── agent/           (parked agent runtime)
├── worker/          (parked)
└── zama-contracts/  (parked Zama prototype)

docs/
├── PROJECT_CONTEXT.md   ← engineering snapshot
├── USP_BRIEF.md         ← product north star ("earn")
├── V3_PROPOSAL.md       ← dual-chain proposal (locked, mock-first)
├── SECURITY.md          ← threat model + decommissioned keys
└── …
```

## Working commands

```bash
npm run dev                 # full stack — api :3001 + frontend :3000
npm run sdk:build           # tsc; api + frontend depend on its dist
npm run smoke:auth          # wallet auth + permit roundtrip
npm run demo:agentic-market # multi-rail x402 / MPP / Sui-USDC walkthrough
```

## Take-aways for the brainstorm

- The **EVM Standard tier is the lead today** — it's shipped, has live contracts, and the unit economics work.
- The **Sui Trustless tier is mocked but architecturally locked**. Every dependency has a 1-day swap path, externally validated by WalForm and MemWal (see `04-walrus-openx-gap-and-fit.md`).
- **Storage is the obvious next moat** — Postgres isn't a defensible substrate. Walrus is, and the cost asymmetry is large enough to feature in marketing copy ("your brain costs $0.028/year to keep online, forever").
- The Brain SDK is *capable but verbose* — adopting MemWal's verb naming costs one day and pays compounding ergonomic dividends.
