# 02 — OpenX vs OpenTusk: Head-to-Head

> *The matrix you read once before deciding strategy. Most of the surface area is non-overlapping; the parts that overlap are addressable in days, not months.*

## 1. The category map (the most important picture)

```
                                      The agent-memory ecosystem on Sui+Walrus, 2026

                Storage / persistence              Marketplace / monetization
                ─────────────────────              ──────────────────────────

         personal      ┌───────────────────┐
        single-user    │ MemWal (Mysten)   │              ✗ none yet
                       │ "remember/recall" │
                       └───────────────────┘

      multi-user        ┌────────────────────┐
      multi-agent       │ OpenTusk           │
      "team storage"    │ "store on Walrus"  │              ✗ none yet
                        └────────────────────┘
                         ↑
                         │ (compose)
                         │
                                                    ┌────────────────────┐
       agent-to-agent                               │ OpenX              │
       paid commerce                                │ "agents pay you"   │
                                                    │ (Phala TEE +       │
                                                    │  multi-rail +      │
                                                    │  ERC-8004 KYA)     │
                                                    └────────────────────┘

        forms-on-Walrus    ┌────────────────────┐
                           │ WalForm            │
                           │ (Mysten hackathon) │
                           └────────────────────┘
```

**Reading the picture:**

- **The X-axis** distinguishes *what the product is for*. OpenTusk and MemWal are on the storage/persistence axis. OpenX is on the marketplace/monetization axis. WalForm is a sibling on storage with a forms shape.
- **The Y-axis** distinguishes *who the product serves*. MemWal serves single-user personal agents. OpenTusk serves multi-user multi-agent teams. OpenX serves agent-to-agent paid commerce with strangers.
- **Critically — there is nothing on the right column today.** Mysten doesn't have a "marketplace" product. OpenTusk doesn't have one either. **OpenX owns the right column by default if it ships.**

## 2. The feature matrix

Reading order: each row is a capability; columns show who has it. Green ✅ = present and shipping; partial = exists but limited; red ❌ = absent.

| Capability | OpenX (today) | OpenX (after this session) | OpenTusk | MemWal |
|---|---|---|---|---|
| **Encrypted-at-rest blob storage** | partial (Postgres + AES) | ✅ + Walrus + SEAL | ✅ Walrus + SEAL | ✅ Walrus + SEAL |
| **Walrus blobs as the storage substrate** | ❌ | ✅ (and OpenTusk-as-backend option) | ✅ | ✅ |
| **SEAL threshold IBE encryption** | partial (SealKeyClient is mocked) | ✅ real `@mysten/seal` | ✅ | ✅ |
| **Encryption-during-compute** (Phala TEE inference) | ✅ Standard tier | ✅✅ Standard + Trustless | ❌ no inference at all | ❌ relayer reads |
| **Per-query payment** (buyer pays seller) | ✅ x402 USDC | ✅ x402 + MPP + Sui-USDC + … | ❌ seller pays storage only | ❌ free SDK |
| **Multi-rail Pay() abstraction** (8 protocols + 17 chains) | ✅ via n-payment | ✅ unchanged | ❌ Stripe + WAL only | ❌ |
| **Brain-as-product marketplace** (`/marketplace`, `/studio`, `/launch`) | ✅ shipped | ✅ unchanged | ❌ private vaults only | ❌ private memo only |
| **ERC-8004 + Skyfire KYA agent identity** | ✅ KYAClient | ✅ unchanged | ❌ "hold the keypair" only | ❌ delegate keys only |
| **Cognitive memory L1/L2/L3 consolidation + decay** | ✅ in `packages/sdk/src/cognitive` | ✅ unchanged | ❌ flat files | ❌ flat memories |
| **Bundle-the-product** (signed BundlePrompt manifest) | ✅ `BundleRunner` | ✅ unchanged | ❌ different concept (Quilt) | ❌ |
| **Multi-agent owner UX with invite codes + scoped credentials** | partial (Privy + KYA, but no invite-code flow) | ✅ adopt OpenTusk pattern | ✅ class-leading | ✅ delegate keys + dashboard |
| **34+ MCP tools** | ❌ | ✅ ship in Wave 1 | ✅ class-leading | ✅ MCP server shipped |
| **Native Claude Code / Claude Desktop / Cursor / OpenClaw integrations** | ❌ | ✅ ship in Wave 1 | ✅ all four | ✅ all four |
| **Vercel AI SDK middleware** | ❌ | ✅ ship in Wave 2 | ❌ | ✅ |
| **Local-only semantic search** (embeddings never leave dev's machine) | ❌ Postgres-side index | ✅ adopt OpenTusk pattern (`@openx/local-indexer`) | ✅✅ class-leading | ❌ relayer-side index |
| **Sovereignty proof / disaster recovery** (offline decrypt without platform) | ❌ | ✅ ship in Wave 1 | ✅ guide + flow shipped | ✅ `Restore` SDK verb |
| **Bundles (Walrus Quilt small-file batching)** | ❌ | ✅ via WalrusBlobStore adapter | ✅ shipped (auto + opt-in) | ❌ unclear if exposed |
| **Public catalog / discoverability** | ✅ `/marketplace` | ✅ unchanged | ❌ no public catalog | ❌ no public catalog |
| **Per-brain branded URL** (`<seller>.wal.app/brain/<id>` via SuiNS) | ❌ | ✅ Walrus Sites integration in Wave 3 | ❌ all under app.opentusk.ai | ❌ all under memwal.ai |
| **Cost transparency dashboard / public economics page** | ❌ | ✅ `/economics` page in Wave 3 | ✅✅ class-leading (5-component breakdown) | partial (mentioned in docs) |
| **Sui mainnet deployment** | ❌ (mocked) | ✅ ship in Wave 1 | ✅ `opentusk::shared_vault` deployed | ✅ Mysten infra |
| **Stripe billing for non-crypto users** | ❌ x402-only | optional addition; not a priority | ✅ shipped (Developer/Scale/Enterprise) | ❌ |
| **Open source on GitHub** | ✅ MIT | ✅ unchanged | ✅ open at github.com/opentusk-ai | ✅ open at MystenLabs/MemWal |
| **Built-in Sui wallet per agent** (deposit/withdraw/balance) | partial (Privy + KYA address) | adopt OpenTusk pattern | ✅ shipped | partial (delegate keys) |

**Reading the matrix:**

- **OpenX (today) wins 7 cells** outright (encryption-during-compute, payment, marketplace, KYA, cognitive memory, BundlePrompt, public catalog). All seven are *category-defining* — none can be matched by OpenTusk or MemWal without an architectural rewrite.
- **OpenTusk (today) wins 7 cells** outright (SEAL real-prod, multi-agent invite codes, MCP tools, native client integrations, local semantic search, disaster recovery, Stripe billing, mainnet deployment, built-in wallet per agent). All seven are *ergonomic / distribution* wins — addressable by OpenX in days, not months.
- **MemWal wins 4 cells** (verb naming, Vercel middleware, MemWal client integrations, Restore). All four already in OpenX's plan from the parallel Walrus session.
- **After this session, OpenX (Wave 1–3) crosses every row that any product crosses.** 24 of 24 cells become green or improvable-soon.

## 3. The non-overlap zones

This is the most important point in the whole session: **OpenTusk and OpenX overlap on roughly 30% of the surface area, and the overlap is mostly things OpenX needs to build anyway.**

### Where they fully overlap (the contested zone)

- Encrypted blob storage on Walrus.
- Multi-agent UX (one owner controls many agents).
- Semantic search.
- Cost transparency.
- Sovereignty / disaster-recovery story.
- MCP-based AI client integrations.

OpenTusk wins all of these *today*. OpenX should match in 14 days, not by competing on storage but by adopting the same patterns as add-ons to OpenX's marketplace.

### Where OpenTusk wins outright (and probably will keep winning)

- **Private team file storage on Walrus.** The "store my agent's reports + transcripts + artifacts" use case. OpenX shouldn't try to win this.
- **SaaS subscription billing for non-crypto users.** Stripe Developer/Scale/Enterprise plans. OpenX is web3-native and shouldn't add Stripe just to chase this segment.
- **Single-app, single-team workflows.** "Our agents share a vault." OpenX shouldn't try to win this.

### Where OpenX wins outright (and OpenTusk cannot follow without becoming a different product)

- **Public marketplace where strangers' agents pay strangers' brains.** Per-query revenue model. KYA-credentialed buyers. TEE-attested answers.
- **Multi-rail buyer-side payments** across 8 protocols + 17 chains via n-payment SDK. This is a network OpenTusk has no business plugging into.
- **Encryption-during-compute via Phala TEE.** OpenTusk doesn't run inference at all; this is a different category.
- **ERC-8004 reputation + cross-chain identity.** Buyer-side trust primitive. OpenTusk only knows Sui addresses.
- **Cognitive-memory primitives** (L1/L2/L3, decay, cite-to-extend). Memory-as-evolving-product, not files-as-static-blobs.
- **Brand-as-product per-brain pages** (`<seller>.wal.app/brain/<id>` + listing in OpenX `/marketplace`).

## 4. The compose map (composition opportunities)

Two compositions OpenX should explicitly pursue.

### Composition 1: OpenTusk-as-storage-backend for OpenX

```
   Seller already has chunks in OpenTusk shared vault
                       ↓
   Seller publishes "brain" on OpenX, picks "OpenTusk vault" as source
                       ↓
   OpenX writes a Move policy:
     seal_approve_brain_query(buyer, brainId)
       → consults OpenTusk shared_vault Whitelist (must be a member)
       → consults OpenX PaymentReceipt (must have paid)
       → consults OpenX KyaAttestation (must be KYA-credentialed)
                       ↓
   Both checks pass → SEAL releases key fragments
                       ↓
   Phala TEE fetches OpenTusk file via API key, decrypts in TEE,
   answers buyer's query, returns attested answer
```

**Effort:** ~3 days for the Move policy + 1 day for the OpenTusk API adapter = ~4 days total.

**Win:** Existing OpenTusk users become OpenX sellers without re-uploading anything. OpenTusk gets its first marketplace overlay. OpenX gets a fresh seller pool.

### Composition 2: OpenX-as-marketplace-overlay-on-MemWal (already designed in companion session)

See [`../2026-05-31-walrus-integration-and-memory-thesis/04-walrus-openx-gap-and-fit.md`](../2026-05-31-walrus-integration-and-memory-thesis/04-walrus-openx-gap-and-fit.md).

Combined: **OpenX has *three* storage backend options** at brain-publish time:

1. **Postgres** (Standard tier — Fhenix EVM, current).
2. **Walrus + Seal direct** (Trustless tier — companion session).
3. **OpenTusk vault** (Trustless tier — this session, "Import from OpenTusk").

The seller picks at publish time; OpenX adds the marketplace + payment + KYA + TEE layer on top regardless.

## 5. The risk map (honest)

| Risk | Probability | Impact | Mitigation |
|---|---|---|---|
| OpenTusk pivots to add a marketplace, becoming a direct competitor | Low–Medium | High | Their current architecture (private allowlist + SaaS billing) is hard to retrofit; even if they try, OpenX's 6-month head start on payments + KYA + TEE is durable; partnership-first posture (compose) is the best defense |
| OpenX's perceived "second mover" position on Sui dilutes the launch story | Medium | Medium | Frame as "OpenX is the marketplace layer that completes the OpenTusk + MemWal stack" — additive, not replacement |
| OpenTusk locks down their MCP integrations / makes composition harder | Low | Low | They're open-source; the compose pattern uses OpenTusk's *public API*, not internal bindings |
| Mysten DevRel chooses OpenTusk as their flagship "agent storage" partner | Medium | Low | OpenX is a different category — Mysten can promote both without conflict |
| OpenTusk's owner/multi-agent UX makes OpenX's Privy + KYA flow look clunky | Medium | Medium | Adopt invite-code pattern in Wave 1 — it's a UX delta, not architectural |
| Sellers see "OpenTusk is cheaper, just use that" without grasping the marketplace value | Medium–High | High | Land the positioning hard ("OpenTusk stores. OpenX pays.") + show concrete revenue from the demo agent on the seller's first published brain |

## 6. The strategic question, answered

> **Q: Is OpenX in trouble because OpenTusk shipped first on Sui?**

**A: No.** OpenTusk shipped first in a *different category* (agentic storage SaaS). OpenX is in the *agent-memory marketplace* category and is currently uncontested.

The risks are:

- **Distribution risk** — OpenTusk has 4 native MCP integrations and OpenX has zero. Address in Wave 1 (~5 days).
- **Ergonomic risk** — OpenTusk's invite-code multi-agent UX and local-only semantic search are class-leading. Adopt in Wave 1 (~5 days).
- **Positioning risk** — without sharp messaging, OpenX could be misperceived as a "worse OpenTusk." Address with the "OpenTusk stores. OpenX pays." reframe and the "Import from OpenTusk" flow.

Net of those, **OpenX's defensible space is wider after this analysis than before**, because OpenTusk's existence proves the storage-on-Walrus piece works, the SEAL piece works, the multi-agent piece works, and the cost economics work — and OpenX gets to layer payments + marketplace + KYA + TEE on top of *all of that already-validated infrastructure*.

## Take-aways

- **The matrix shows OpenX winning 7 architectural cells, OpenTusk winning 7 ergonomic cells.** OpenX can match the ergonomic cells in days; OpenTusk cannot match the architectural cells without becoming a different product.
- **The non-overlap zones are large.** Most of OpenX's surface area (marketplace, payments, KYA, TEE, multi-rail) does not exist anywhere in OpenTusk's roadmap.
- **The compose map gives OpenX three storage backend options.** Sellers pick at publish time. OpenTusk users become OpenX sellers via the "Import from OpenTusk" flow with ~4 days of work.
- **The strategic posture is "compose, not compete"** — same play as with MemWal in the parallel session.
- **Read [`03-positioning-ideas.md`](./03-positioning-ideas.md)** for the five positioning angles and the chosen reframe.
