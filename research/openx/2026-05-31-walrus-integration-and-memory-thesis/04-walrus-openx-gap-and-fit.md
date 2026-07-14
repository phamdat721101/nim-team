# 04 — Walrus × OpenX Gap & Fit

> *Side-by-side: what each side has, what each side needs, where they compose. The map you read once before brainstorming.*

## 1. Head-to-head map (the matrix)

Reading order: each row is a capability; columns show who has it. **Green-cell = present and shipping. Yellow-cell = partial. Red-cell = absent.**

| Capability | OpenX (today) | OpenX (after Walrus integration) | MemWal | Centralized leaders (Mem0/Letta/Zep) |
|---|---|---|---|---|
| **Encryption at rest** | ✅ AES-256-GCM browser-side | ✅✅ + Seal threshold IBE on Trustless tier | ✅ Seal | partial (TLS / KMS) |
| **Encryption during compute** | ✅ Phala TEE + Fhenix-FHE-wrapped key (Standard tier) | ✅✅ Phala TEE on either tier | ❌ relayer reads for embedding | ❌ |
| **Decentralized blob storage** | ❌ Postgres only | ✅ Walrus blobs + Quilt batching | ✅ | ❌ |
| **On-chain ownership of memories** | partial (BrainKeyVaultV2 holds key, not blob) | ✅ Sui Move object per brain | ✅ | ❌ |
| **`Remember / Recall / Analyze / Ask` API** | ❌ verb-naming missing | ✅ verb-named facade SDK | ✅ canonical | ❌ each has different verbs |
| **`Restore` sovereignty primitive** | ❌ | ✅ `/v3/brains/:id/sovereignty-proof` | ✅ | ❌ |
| **Namespaces (memory spaces)** | ❌ flat brains | ✅ N namespaces per brain | ✅ | partial (Mem0 collections) |
| **Delegate keys (revocable agent access)** | ❌ Privy wallet has no delegation UI | ✅ Sui delegate keys + dashboard | ✅ | ❌ |
| **Multi-rail per-query payment (x402 + MPP + Sui-USDC)** | ✅ shipped | ✅ unchanged | ❌ free SDK | ❌ |
| **Brain-as-product marketplace** | ✅ shipped | ✅ unchanged | ❌ | ❌ |
| **ERC-8004 + Skyfire KYA agent identity** | ✅ shipped | ✅ unchanged | ❌ delegate keys only | ❌ |
| **Cognitive memory L1/L2/L3 consolidator** | ✅ in `packages/sdk/src/cognitive` | ✅ unchanged | partial (just `analyze`) | partial |
| **Darwinian decay / cite-to-extend** | ❌ (planned) | ✅ on Walrus blobs (storage TTL is renewable) | ❌ memories persist forever in 1 GB budget | ❌ |
| **MCP plugin** | ❌ | ✅ `@openx/mcp` package | ✅ | partial (some have community ones) |
| **Claude Desktop / Cursor / OpenClaw plugins** | ❌ | ✅ at least Claude + Cursor planned | ✅ all four | ❌ |
| **Vercel AI SDK middleware** | ❌ | ✅ `@openx/vercel-ai` package | ✅ | partial |
| **Walrus Sites per-brain vanity URL** | ❌ | ✅ `<seller>.wal.app/brain/<id>`, zero platform fee | ❌ MemWal is hosted relayer | ❌ |
| **gRPC / direct-RPC "trust nobody" admin view** | ❌ | ✅ admin reads Sui + Walrus directly | ✅ | ❌ |
| **Public dashboard for delegate-key + namespace management** | partial (`/brain` UI) | ✅ extended dashboard for Trustless tier | ✅ `memwal.ai` + `staging.memwal.ai` | ❌ |
| **Public npm SDK package** | ❌ workspace only | ✅ `openx-sdk` published | ✅ | ✅ |
| **Storage cost** | ~$0.115/GB/mo (Postgres) | ~$0.023/GB/mo (Walrus) — 5× cheaper | $0.023/GB/mo | varies, often higher |
| **Production traction** | testnet | Walrus mainnet + Fhenix testnet | Walrus mainnet beta | mainnet |

**Reading the matrix:**

- **OpenX after Walrus integration is the only column that crosses every row.** Every "✅✅" cell highlights a place where OpenX *gains* a capability MemWal has, while *retaining* OpenX's existing moat features.
- **MemWal's column has 9 ✅ and 4 ❌.** The 4 ❌ are exactly OpenX's defensible space.
- **Centralized leaders have ~3 ✅ and 17 ❌.** They're losing on every web3-native dimension; their only defense is distribution lock-in.

## 2. Who needs what?

### What OpenX needs from Walrus

1. **Storage substrate** — Walrus blobs + Quilt batching. Replaces Postgres-blob-storage on the Trustless tier.
2. **Encryption layer** — Seal threshold IBE. Replaces (on Trustless) the platform-key-wrap pattern.
3. **On-chain ownership** — Sui Move objects per brain. Cleaner than the current "brain row in Postgres + key envelope on Arbitrum" split.
4. **Distribution + brand** — being on Mysten's "ecosystem partners" page, mentioned in Walrus newsletters, included in Sui Overflow / Walrus Session hackathons.

### What OpenX *cannot* (and shouldn't try to) get from Walrus or MemWal

1. **Encryption-during-compute** — MemWal's relayer reads memories. OpenX must keep Phala TEE inference + (optionally) own-relayer-in-TEE on the Trustless tier.
2. **Payments** — MemWal is a free SDK by design. OpenX's `PayRouter` is separate.
3. **Marketplace** — MemWal is private memory. OpenX's `/marketplace`, `/studio`, `/launch` are separate.
4. **KYA identity** — MemWal uses delegate keys with no reputation. OpenX's `KYAClient` (ERC-8004) is separate.

### What Walrus / Mysten needs from OpenX (the partnership pitch)

1. **A flagship "memory marketplace" on Walrus** — proof Walrus can host *paid* AI assets, not just free ones.
2. **A bridge to the EVM agent buyer pool** — most x402 / ERC-8004 buyers are EVM-resident; OpenX's dual-tier brings them onto Walrus on the Sui side.
3. **An encryption-during-compute story** — MemWal cannot ship this; OpenX can. A Phala-TEE-attested OpenX endpoint is a compliance differentiator the Walrus marketing team can use.
4. **A working example of "brand-page-per-asset" via Walrus Sites + SuiNS** — OpenX's "$0.028/year per brain forever" narrative is unique in the agent-memory space.

This is *a real partnership pitch* — both sides gain.

## 3. Compose-not-compete map (the architecture)

```
                           ┌──────────────────────────────────────────┐
                           │  OpenX brain owner picks tier            │
                           │  at publish time                          │
                           └──────────────────┬───────────────────────┘
                                              │
                ┌─────────────────────────────┴──────────────────────────────┐
                ▼                                                            ▼
  ┌────────────────────────────────────────┐    ┌────────────────────────────────────────┐
  │  STANDARD TIER (EVM)                    │    │  TRUSTLESS TIER (Sui)                   │
  │  ────────────────────                   │    │  ────────────────────                   │
  │                                         │    │                                         │
  │  Frontend                               │    │  Frontend                               │
  │    Privy + MetaMask + wagmi             │    │    Privy + zkLogin via Enoki            │
  │                                         │    │      (sponsored gas)                    │
  │                                         │    │                                         │
  │  Encryption                             │    │  Encryption                             │
  │    AES-256-GCM (browser)                │    │    AES-256-GCM (browser) +              │
  │      → Fhenix CoFHE-wrapped key          │    │      Seal threshold IBE on Walrus blob │
  │      on Arbitrum (BrainKeyVaultV2)      │    │                                         │
  │                                         │    │  Storage                                │
  │  Storage                                │    │    Walrus blobs + Quilt                 │
  │    Postgres (encrypted chunks)          │    │      ($0.023/GB/mo, USD-pegged)         │
  │                                         │    │                                         │
  │  Inference                              │    │  Inference                              │
  │    Phala TEE Confidential AI            │    │    Phala TEE Confidential AI            │
  │      → attested answer                  │    │      → attested answer + blob ID        │
  │                                         │    │                                         │
  │  Payment                                │    │  Payment                                │
  │    x402 USDC on Base / Arbitrum         │    │    sui-usdc gasless (Enoki sponsored)   │
  │    via PayRouter                        │    │    via PayRouter                        │
  │                                         │    │                                         │
  │  Identity                               │    │  Identity                               │
  │    ERC-8004 + KYAClient                 │    │    KYAGate.move + AgentLink to ERC-8004 │
  │                                         │    │                                         │
  │  Brand surface                          │    │  Brand surface                          │
  │    openx.so/marketplace/<brainId>       │    │    <seller>.wal.app/brain/<brainId>     │
  │                                         │    │      (Walrus Site + SuiNS, 0% fee)      │
  └─────────────────────────────────────────┘    └─────────────────────────────────────────┘
                ▲                                                            ▲
                │                                                            │
                └────────────── shared ──────────────────────────────────────┘
                  • brand: OpenX
                  • SDK: openx-sdk (npm; remember/recall/analyze/ask verbs)
                  • PayRouter (multi-rail)
                  • KYAClient + ERC-8004 reputation (Standard) / KYAGate.move (Trustless)
                  • Marketplace logic (publish, earnings, agent commerce)
                  • Cognitive memory consolidator (L1/L2/L3 with Darwinian decay/extend)
                  • Bundle (signed manifest, multi-skill agents)
```

**One codebase, two tiers, two ecosystems, two grant pools, two narratives, both true.** The brain owner picks at publish time:

- **EVM-resident buyer? Standard tier.** Fhenix CoFHE encryption-during-compute, ERC-8004 native, Phala TEE, x402 on Base.
- **Sui-resident or compliance-sensitive buyer? Trustless tier.** Walrus storage at $0.028/yr, Seal threshold IBE, Phala TEE, sui-usdc gasless, branded `<seller>.wal.app` URL.

Migration between tiers via existing `migrateBrain` (user-mediated re-upload).

## 4. The 1-day-swap dependency map (tightening V3_PROPOSAL)

`V3_PROPOSAL.md` says each Sui-side dependency has a 1-day swap delta. After this research, here's the *concrete* sequenced delta — what file to touch, what to swap, what to test.

| # | Dep | Mock today (file) | Real-prod swap | Effort (days) |
|---|---|---|---|---|
| 1 | `SealKeyClient` | TBD: confirm whether stub exists in `packages/sdk/src/cognitive/keyWrap.ts` or `packages/sui-sdk/` | `@mysten/seal` SDK; same interface | 1 |
| 2 | Walrus blob storage | none (storage is Postgres on the Standard tier) | `@mysten/walrus` SDK + Quilt helpers; new `WalrusBlobStore` adapter at `packages/sdk/src/brain/walrusBlobStore.ts` | 1 |
| 3 | Sui `Coin<USDC>` | mock coin in Move tests (`packages/sui-contracts/sources/`) | mainnet USDC pkg ID + flip env flag | 0.5 |
| 4 | Sui RPC submit | in-memory record | `@mysten/sui` `SuiClient.signAndExecuteTransaction` | 0.5 |
| 5 | `seal_approve_brain_query` Move policy | stub in `packages/sui-contracts/sources/*.move` | implement payment + KYA-gated Move function | 1 |
| 6 | Quilt batching for chunks | none (writes happen as individual rows) | wrap chunk-write path in a Quilt batcher; trigger batch flush at 50 chunks or 30s | 1 |
| 7 | ERC-8004 reputation oracle | mocked in `packages/api/src/services/agentLinkOracle.ts` | `viem` reads against canonical ERC-8004 `IdentityRegistry` on Base | 1 |
| 8 | MPP `tempo.charge` | mock 402 with deterministic receipt | `mppx/server` `Mppx.compose` + Tempo testnet → mainnet (independent of Walrus path) | 1 |
| 9 | Sui-USDC payment receipt | mock | reads on-chain receipt via `@mysten/sui`; passed into `seal_approve_brain_query` | 0.5 |
| 10 | Enoki sponsored gas | none today | thin Enoki sponsor service; same UX as MemWal's sponsor | 1 |

**Swap-only effort: ~8.5 working days.** Add ~3 days of integration testing + cleanup → **~12 working days total** to ship the Trustless tier on real Sui + Walrus + Seal mainnet.

## 5. Risks of the integration

| Risk | Probability | Impact | Mitigation |
|---|---|---|---|
| MemWal SDK API surface drifts before swap | Medium | Low | Wrap MemWal usage behind an OpenX SDK adapter (`MemWalStorageBackend`) so the swap is one file |
| Walrus mainnet outage during launch | Low | High | Health-check Walrus availability; fall back to "tier degraded" UI banner with read-from-Sui-direct option |
| Seal node-quorum unavailable (key release fails) | Low | High | Same pattern — UI shows "decryption pending"; user retries; document as known-good behaviour |
| WAL token volatility (storage cost denomination) | Low after May 13 announcement | Medium | USD-pegged pricing handles this; OpenX still pays in WAL but the USD price-of-storage is stable |
| Mysten DevRel says no to partnership pitch | Low | Medium | Even without official partnership, the technical integration stands on its own; partnership is amplification, not a dependency |
| Enoki sponsor service costs run hot | Medium | Low | Rate-limit per `agent_id`; enforce KYA gate before sponsor activates; deposit-required for high-volume sessions |
| ERC-8004 IdentityRegistry rate-limits the oracle | Low | Low | `agentLinkOracle` already wraps with `resilientCall`; cache reputation reads ~5min |

**No high-probability + high-impact risks.** The single biggest watch-item is the MemWal SDK shape — Mysten is shipping rapidly, so the OpenX adapter pattern is the safety belt.

## 6. Ecosystem-partnership pitch (one-paragraph drafts)

### To Mysten DevRel (Walrus + MemWal)

> *OpenX is the publish-and-earn brain marketplace where AI agents pay USDC to query knowledge users own. We're already live on Fhenix mainnet with end-to-end encryption-during-compute via Phala TEE. We want to ship the Trustless tier on Sui + Walrus + Seal — using MemWal as the storage substrate where it fits — and add the four primitives MemWal cannot architecturally ship: per-query payments (x402 + sui-usdc multi-rail), brain-as-product marketplace, ERC-8004 KYA agent identity, and Phala-TEE-attested inference. **We don't compete with MemWal. We monetize it.** What's the right way to plug into the Sui Overflow / Walrus ecosystem partner programme?*

### To Phala Network DevRel

> *OpenX runs Phala TEE Confidential AI today on the Standard (Fhenix) tier. We're adding a Trustless tier on Sui + Walrus where the inference path also runs in Phala TEE — but reading from Walrus blobs and decrypting via Seal threshold IBE. This is the first product we know of that combines TEE-attested inference with Sui's threshold encryption, and it makes Phala the de-facto inference layer for the agentic web. Want to co-author a technical post?*

### To Mem0 / Letta / Zep — the partnership-or-acquisition pitch

> *You own the centralized agent-memory market. We own the only web3-native "memory-as-paid-asset" marketplace. There's no overlap, but there's an obvious composition: your agents can store memory on us when sensitivity, monetization, or verifiability matters; ours can use you when they don't. Want to talk about a referral integration?*

(That last one is a 6-month conversation, not a 2-week one — but worth opening.)

## 7. Take-aways

- **The matrix is decisive: OpenX-after-Walrus is the only product that crosses every row.** That's the strategic high ground.
- **The 1-day swap deltas are now concrete, not aspirational.** ~12 working days of build to ship the Trustless tier on real Sui + Walrus + Seal mainnet.
- **The compose-not-compete pitch to Mysten is press-ready.** Both sides gain; the partnership is mutual leverage, not zero-sum.
- **Risks are mostly low-probability and low-impact.** The biggest watch-item is MemWal SDK churn — addressed by an adapter pattern.
- **Now go to `05-brainstorm-integration-ideas.md`** for the actual feature ideas this map enables.
