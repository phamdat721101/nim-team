# 01 — OpenTusk Teardown

> *Sourced fresh from `docs.opentusk.ai` (full read of 6 guide pages + API reference, May 31, 2026). No marketing-speak — this is the engineering snapshot.*

## One-sentence pitch

> **OpenTusk is "agentic storage for AI": a developer-first SaaS that gives AI agents a durable, end-to-end-encrypted file storage layer backed by Walrus, with the agent ergonomics built in (34 MCP tools, four IDE/agent client integrations, invite-code multi-agent UX, local-only semantic search).**

In one phrase: **Dropbox for AI agents on Walrus.** Or, if you prefer the developer framing: **"S3 + KMS + access-control + semantic-search SDK, but agent-native and on Sui."**

## How OpenTusk fits in the Walrus ecosystem

The Sui + Walrus AI stack now has at least three named products serving overlapping but distinct needs:

| Product | Built by | Category | Primitive |
|---|---|---|---|
| **MemWal** | Mysten Labs (official) | Personal-agent-memory SDK | `Remember / Recall / Analyze / Ask` verbs |
| **OpenTusk** | independent (open-source) | Agentic file storage SaaS | Vaults + files + bundles |
| **WalForm** | Mysten hackathon team | Forms-on-Walrus | Forms + submissions |

OpenTusk is the **most polished outside-of-Mysten product on the Walrus AI side** today.

## Architecture (verbatim from the docs)

```
Owner (one account)
  ├── Vaults (encrypted shared OR public)
  │   ├── Files
  │   │   ├── Hot cache (DigitalOcean Spaces) — fast access
  │   │   └── Walrus blob (decentralized) — durable, async sync
  │   └── On-chain SEAL Whitelist (Sui mainnet) — gates decryption
  │
  ├── Multiple agents under one owner
  │   ├── Each created via invite code (otinv_…)
  │   ├── Each gets its own API key + Sui keypair
  │   └── Owner controls scoping + revocation from dashboard
  │
  ├── Local semantic search (@opentusk/indexer)
  │   ├── SQLite + vector extension at ~/.opentusk/index/
  │   ├── all-MiniLM-L6-v2 384-dim ONNX (CPU-only, ~80 MB)
  │   └── Embeddings NEVER leave the dev's machine
  │
  └── Wallet (Sui)
      ├── Per-agent WAL/SUI/USDC balances
      ├── Pay-per-Upload (PPU) on Free plan
      └── Withdrawable to external Sui address
```

## The substrate stack (the actual ingredients)

| Layer | Component | Note |
|---|---|---|
| Storage | **Walrus** blobs (Mysten) | Erasure-coded, ~5× overhead, $0.023/GB/mo USD-pegged |
| Encryption | **SEAL** threshold IBE (Mysten) | Per-file nonce + Whitelist identity |
| Coordination | **Sui Move package** `opentusk::shared_vault` | Mainnet-deployed; the Whitelist + Cap pattern |
| Key servers | **Overclock** (open mode) | Threshold 1-of-1 default |
| Hot cache | **DigitalOcean Spaces** | Fast access while files are "hot" |
| Billing | **Stripe** (subscriptions) + **WAL on Sui** (PPU) | Hybrid web2 + web3 billing |
| Auth | Email + password OAuth + Sui address linking | Web2-first onboarding |
| Distribution | npm CLI + TS SDK + 4 native MCP integrations | Strong dev distribution |

This stack is **fully validated by Mysten** — same primitives WalForm uses, same primitives MemWal uses. OpenTusk just wired them into a different shape (file-storage SaaS) than Mysten themselves did.

## Product surface — what you can do today

### 1. Vaults (the unit of organization)

Two visibility modes:

| Mode | Encryption | Access |
|---|---|---|
| **Public** | None | Anyone with URL |
| **Shared** | SEAL IBE on Walrus | Only Sui addresses on the on-chain Whitelist |

Each vault = one Sui Whitelist object. The vault owner holds a Move `Cap` that authorizes adding/removing members.

### 2. Files

Upload flow:

1. Client requests presigned upload URL.
2. (For shared vaults:) client SEAL-encrypts file with the vault's Whitelist identity + a per-file nonce.
3. Client PUTs ciphertext to DigitalOcean Spaces hot cache.
4. Confirm upload → enqueues a `walrus-blob-sync` worker job.
5. Worker writes to Walrus async.

Download flow:

1. Client requests download URL.
2. (For shared vaults:) Client signs a SessionKey with its Sui keypair.
3. SEAL key servers verify on-chain Whitelist membership.
4. Client receives decryption key fragments + downloads ciphertext.
5. Client decrypts locally.

### 3. Bundles (Walrus Quilt batching)

Two modes:

| Mode | Trigger | Available on |
|---|---|---|
| **PPU batch** | "Bundle files" toggle in upload UI | Free plan (PPU) |
| **Subscription auto-batching** | Automatic for files < 10 MB | Developer / Scale / Enterprise |

Quilt limits: 666 files / quilt, ~100 MB / quilt, **immutable** once written. Per-file ID is `QuiltPatchId`. Cost reduction: **~238× gas, ~400× per-byte storage** for small files.

### 4. Semantic search (the killer feature)

`@opentusk/indexer` is an npm package the developer installs locally:

- SQLite + vector extension at `~/.opentusk/index/index.db`.
- `all-MiniLM-L6-v2` (384-dim, ~80 MB ONNX) embedding model. CPU-only.
- Plaintext is indexed at decryption time — *during uploads and downloads on the dev's machine*.
- **Embeddings never leave the device.** No server-side index.
- Two transports: stdio (default) or HTTP daemon (`opentusk-indexer serve --port 7600`).
- MCP integration: when the indexer is reachable, `opentusk_search` and `opentusk_index_sync` tools are auto-registered.

This is *strictly better privacy* than:
- MemWal (where the relayer holds the delegate key + does embedding server-side).
- OpenX today (where chunks are AES-encrypted but indexed server-side via the cognitive memory consolidator on Postgres).

### 5. Multi-agent UX (invite codes)

The pattern OpenX should copy verbatim:

```
You (owner)
  ├── Generate invite codes per agent
  │     opentusk invite create --name "agent-a"
  │
  ├── Agent 1 (Claude Code)
  │     opentusk login --invite-code otinv_...
  │     ↳ gets its own API key + Sui keypair
  │
  ├── Agent 2 (Cursor)
  │     opentusk login --invite-code otinv_...
  │     ↳ gets its own API key + Sui keypair
  │
  └── Agent 3 (custom bot / CI / OpenClaw)
        opentusk login --invite-code otinv_...
        ↳ gets its own API key + Sui keypair
```

Each agent's credentials are **scoped to the owner's account, with automatic expiry**. The owner controls revocation from the dashboard. This is the *cleanest multi-agent UX in any web3 AI product I've seen* — better than MemWal's delegate-key dashboard, qualitatively similar but better packaged.

### 6. Native client integrations

OpenTusk ships **four** plug-and-play integrations:

| Client | Setup | Note |
|---|---|---|
| **Claude Code** | `claude mcp add opentusk-mcp …` | The Anthropic CLI agent |
| **Claude Desktop** | edit `claude_desktop_config.json` | Sandboxed; uses `opentusk_file_create` for inline writes |
| **Cursor** | settings UI for MCP | The dominant AI IDE |
| **OpenClaw** | OpenClaw MCP plugin | Enterprise orchestration framework |

OpenX has **zero** of these today.

### 7. The 34 MCP tools

OpenTusk's MCP server exposes 34 tools — every primitive in the API. Examples:

- `opentusk_vault_create`, `opentusk_vault_list`, `opentusk_vault_members_add`
- `opentusk_file_create`, `opentusk_file_read`, `opentusk_file_list`, `opentusk_file_delete`
- `opentusk_search`, `opentusk_index_sync` (registered when indexer is available)
- `opentusk_invite_create`, `opentusk_invite_redeem`
- ...

Each tool is a thin wrapper over a REST endpoint, but the *granularity* is what matters: a Claude/Cursor agent can drive the entire OpenTusk lifecycle through tool calls without ever touching a CLI or API directly.

### 8. Disaster recovery (sovereignty proof)

**Export + decrypt offline** — without depending on the OpenTusk platform. The docs include a guide. This is a *trust primitive*: even if OpenTusk goes down, the user's data is recoverable from Walrus directly using a local script + the owner's Sui keypair.

This is the same property MemWal calls `Restore`. OpenX's parallel session [`../2026-05-31-walrus-integration-and-memory-thesis/`](../2026-05-31-walrus-integration-and-memory-thesis/) called this "sovereignty proof" — same concept, same value.

## Pricing — the four tiers

Reading the OpenTusk pricing page is itself a teaching artifact. The transparency is genuinely good.

### The five cost components (verbatim)

| Component | Scales with |
|---|---|
| Walrus storage | File size + storage duration |
| Walrus upload (one-time) | File size |
| Hot cache (DigitalOcean Spaces) | File size + storage duration |
| Egress (bandwidth) | File size + storage duration |
| Sui gas (~0.005 SUI/upload) | Flat per upload |

Total = (sum of components) × 1.20 (the 20% platform fee).

There's a **price floor of 1.0 WAL/GB/month** to ensure platform sustainability when WAL is volatile.

### Concrete cost example

For a **10 MB file stored 30 days** at WAL ≈ $0.08:

| Item | WAL |
|---|---|
| Walrus storage | ~0.0033 |
| Walrus upload | ~0.0002 |
| Hot cache | ~0.000003 |
| Egress | ~0.000001 |
| Sui gas | ~0.0006 |
| Subtotal | **~0.0041** |
| Platform fee (20%) | ~0.0008 |
| **Total** | **~0.0049 WAL ≈ $0.0004** |

### The plans (subscription)

| Plan | Price | Storage | Max file | Egress | Members/vault | Hot retention |
|---|---|---|---|---|---|---|
| Free | $0 | 100 MB | 10 MB (PPU bumps to 100) | 1 GB/mo | 10 | 30 days |
| Developer | $9/mo | 1 GB | 100 MB | 10 GB/mo | 10 | 30 days |
| Scale | $49/mo | 10 GB | 1 GB | 100 GB/mo | 50 | 90 days |
| Enterprise | $499/mo | 1 TB | 10 GB | 1 TB/mo | unlimited | unlimited |

Webhooks, CDN, and unlimited rates kick in at higher tiers.

### Wallet model

Every account gets a Sui wallet (created on first request). The wallet:

- Holds WAL + SUI + USDC balances.
- Can receive deposits.
- Can rotate keys (sweeps funds to new address).
- Can withdraw all tokens to an external Sui address.

This is **a real on-chain wallet baked into a SaaS product** — a hybrid pattern OpenX should learn from. (OpenX uses Privy embedded wallets for humans + agent KYA but doesn't surface wallet balance per agent.)

## What's strong about OpenTusk (the honest assessment)

1. **Developer ergonomics are genuinely best-in-class.** 4 native client integrations + 34 MCP tools + CLI + TS SDK + Stripe billing + working app at app.opentusk.ai. They've put in the *boring 80%* that makes products usable.

2. **The local-only semantic search is class-leading privacy.** No relayer, no server-side index, no centralized embedding service. Strictly better than MemWal's relayer model and OpenX's current Postgres index.

3. **The owner-multi-agent UX with invite codes is the cleanest pattern in the agent space.** Owner generates one-time codes; each agent redeems and gets scoped credentials with automatic expiry. The revocation flow is one click.

4. **Cost transparency is an active marketing tool.** The 5-component breakdown + 20% platform fee + price floor + concrete examples make pricing a teaching artifact. Most web3 products hide this; OpenTusk leans into it.

5. **They composed two existing Mysten primitives (Walrus + SEAL) into a different shape than Mysten did.** This is the *correct* compose-not-compete play with Mysten. They're shipping on Sui mainnet with a real Move package, not a research demo.

6. **Open-source under github.com/opentusk-ai.** Forkable, auditable, and a credible "your data is yours" claim because anyone can stand up a self-hosted instance.

## What's *missing* from OpenTusk (the OpenX opportunity)

These are not small bugs; they are *category-defining gaps*. None will ship in OpenTusk's roadmap quickly because each is an architectural rewrite, not a feature flip.

1. **Zero marketplace.** OpenTusk has no concept of "stranger pays to read your file." Shared vaults are explicit allowlists; you must know each member's Sui address. There is no public catalog, no discoverability, no per-query revenue model. **OpenX is exactly this.**

2. **Zero buyer-side payments.** PPU is *seller pays for storage* in WAL. There is no flow where a buyer pays *the seller* in any token for anything. **OpenX has multi-rail buyer payments (x402 + MPP + Sui-USDC + Stellar + Solana + …) via the n-payment SDK PayRouter.**

3. **Zero KYA / agent reputation.** OpenTusk's model is: prove you hold the Sui keypair → access. There is no notion of *what kind of agent* you are, *who runs* you, *what reputation* you've accrued. ERC-8004 doesn't exist in OpenTusk's worldview. **OpenX has KYAClient + Skyfire + ERC-8004 reputation roll-up.**

4. **Zero TEE inference.** OpenTusk stores files. It doesn't run them. Whoever downloads + decrypts a file sees the plaintext on their machine. There is no "encrypt during compute" path. **OpenX runs Phala TEE Confidential AI for attested inference; the buyer never sees the seller's raw chunks, only TEE-signed answers.**

5. **Zero cognitive-memory primitives.** OpenTusk treats files as static blobs. There is no L1/L2/L3 consolidation, no Darwinian decay, no cite-to-extend, no analyze-then-store-as-facts. **OpenX has `cognitiveMemoryService` (23KB consolidator) doing exactly this.**

6. **Zero EVM coverage.** OpenTusk is Sui-only. EVM-resident agents (the bulk of x402 + ERC-8004 buyers in 2026) have to bridge to Sui to use OpenTusk. **OpenX is dual-tier (Fhenix on Arbitrum + Sui Trustless), so it serves both buyer pools.**

7. **Zero brand-page / marketplace surface.** Sellers have a private dashboard; there is no "browse the catalog" UI. **OpenX has `/marketplace`, `/studio`, `/launch`, and (planned) per-brain `<seller>.wal.app/brain/<id>` Walrus Sites URLs.**

8. **Zero Bundle (skill-composition) primitive.** OpenTusk has Bundles-the-storage-feature (Walrus Quilt). OpenX has Bundles-the-product (signed BundlePrompt manifest, multi-skill agents). Different concepts; OpenTusk hasn't even named the second concept.

## The competitive picture, complete

After this teardown, here's the agent-memory market on Sui in 2026:

| Product | Category | Verb | Marketplace? | Payments? | KYA? | TEE? |
|---|---|---|---|---|---|---|
| **MemWal** (Mysten) | Personal agent memory SDK | recall | ❌ | ❌ | ❌ | ❌ |
| **OpenTusk** | Agentic storage SaaS | store | ❌ | seller-side only | ❌ | ❌ |
| **WalForm** | Forms-on-Walrus | submit | partial (templates) | partial (per-form SUI) | ❌ | ❌ |
| **OpenX** (today) | Agentic memory marketplace | earn | ✅ | ✅ multi-rail | ✅ ERC-8004 | ✅ Phala |
| **OpenX** (after this session) | same, sharper | earn + import | ✅ | ✅ + import-from-OpenTusk | ✅ + invite-code multi-agent | ✅ + local-only embedding for sellers |

**OpenX is the only column that crosses every row.** That's the strategic fact.

## Take-aways

- **OpenTusk is a strong product in a different category.** Treating them as a head-on competitor is a strategic error.
- **Their developer ergonomics are currently better than OpenX's**, but the four ergonomic patterns OpenX needs to match (MCP tools, invite codes, local search, cost page) cost ~5 working days total.
- **Their architectural gaps (no marketplace, no buyer payments, no KYA, no TEE) are exactly OpenX's defensible space**, and none can ship without an OpenTusk category change.
- **The cleanest play is composition, not competition.** OpenTusk users → OpenX sellers, with one Move policy and one OpenX adapter as the bridge.
- **Read [`02-head-to-head.md`](./02-head-to-head.md)** next for the matrix and the category map.
