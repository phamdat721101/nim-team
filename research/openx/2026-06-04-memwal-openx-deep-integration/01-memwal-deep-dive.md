# 01 — MemWal deep dive: concept, architecture, technical solution

> **Sources:** docs.wal.app/walrus-memory (concept + SDK + relayer + MCP + contract + memory-space) + github.com/MystenLabs/walrus (testnet-v1.50.0, June 3, 2026)
> **Audience:** OpenX integrators
> **Length:** Comprehensive — read end-to-end before writing any integration code

## 1. The product in one paragraph

**Walrus Memory (MemWal)** is the official portable agent-memory layer from Mysten Labs. It gives any AI agent persistent memory that **(a) survives across sessions, apps, and runtimes**, **(b) is owned onchain by a Sui wallet via the `memwal::account` Move contract**, **(c) is encrypted end-to-end through Seal before reaching Walrus blob storage**, and **(d) is searchable semantically through pgvector + OpenAI-compatible embeddings**. It is *not* a generic vector database. It is *not* a generic blob store. It is a deliberate, opinionated, three-axis-isolated memory product: `owner + namespace + app_id` is the primary key for every memory.

## 2. The four-layer mental model

```
 ┌────────────────────────────────────────────────────────────────┐
 │  Layer 4 — Application surfaces                                │
 │  TypeScript SDK · Python SDK · withMemWal AI middleware ·      │
 │  Vercel AI SDK · MCP package (@mysten-incubation/memwal-mcp) · │
 │  Dashboard (memory.walrus.xyz)                                 │
 └────────────────────────────────────────────────────────────────┘
                              │
 ┌────────────────────────────┴───────────────────────────────────┐
 │  Layer 3 — Relayer (the workhorse)                             │
 │  Rust Axum HTTP server + TypeScript sidecar (loopback :9000)   │
 │  Embedding (text-embedding-3-small 1536-dim) · Seal encrypt/   │
 │  decrypt · Walrus upload/download · pgvector index · LLM       │
 │  analyze (gpt-4o-mini) · ask (RAG) · restore · rate limiter    │
 └────────────────────────────────────────────────────────────────┘
                              │
 ┌────────────────────────────┴───────────────────────────────────┐
 │  Layer 2 — Crypto + identity primitives                        │
 │  Sui Move `memwal::account` (AccountRegistry, MemWalAccount,   │
 │  DelegateKey, seal_approve) · @mysten/seal threshold-encrypt   │
 │  · Ed25519 delegate keys · per-call signed requests            │
 └────────────────────────────────────────────────────────────────┘
                              │
 ┌────────────────────────────┴───────────────────────────────────┐
 │  Layer 1 — Walrus blob storage (testnet-v1.50.0, June 3 2026)  │
 │  Red Stuff encoding (walrus-core) · storage nodes · publishers │
 │  · aggregators · upload-relays · @mysten/walrus SDK            │
 └────────────────────────────────────────────────────────────────┘
```

Each layer above can be **swapped in zero-trust mode**: the `MemWalManual` SDK class shifts encryption + embedding to the client, leaving the relayer to be purely a Walrus + pgvector router that never sees plaintext. This matters enormously for OpenX FHE integration (see 07).

## 3. The Sui Move contract — `memwal::account`

The whole product hangs off one Move module on Sui. It does **not** store memory content. It stores identity, permissions, and the policy that Seal uses to decide who can decrypt.

### 3.1 Network IDs (verified from docs.wal.app)

```
TESTNET (staging)
SUI_NETWORK=testnet
MEMWAL_PACKAGE_ID=0xcf6ad755a1cdff7217865c796778fabe5aa399cb0cf2eba986f4b582047229c6
MEMWAL_REGISTRY_ID=0xe80f2feec1c139616a86c9f71210152e2a7ca552b20841f2e192f99f75864437

MAINNET (production)
SUI_NETWORK=mainnet
MEMWAL_PACKAGE_ID=0xcee7a6fd8de52ce645c38332bde23d4a30fd9426bc4681409733dd50958a24c6
MEMWAL_REGISTRY_ID=0x0da982cefa26864ae834a8a0504b904233d49e20fcc17c373c8bed99c75a7edd
```

### 3.2 The three Move objects

| Object | Type | Purpose |
|---|---|---|
| `AccountRegistry` | shared (one per package) | Tracks all `MemWalAccount`s, prevents duplicate accounts (one per Sui address) |
| `MemWalAccount` | shared (one per user) | `owner: address`, `delegate_keys: vector<DelegateKey>`, `created_at: u64`, `active: bool` |
| `DelegateKey` | struct (≤20 per account) | `public_key: vector<u8>` (32-byte Ed25519), `sui_address: address` (derived), `label: String`, `created_at: u64` |

### 3.3 Entry functions

| Function | Caller | Effect |
|---|---|---|
| `create_account(registry, clock)` | any address (once) | Create `MemWalAccount` + emit `AccountCreated` |
| `add_delegate_key(account, public_key, sui_address, label, clock)` | owner only | Register an Ed25519 key as authorized delegate |
| `remove_delegate_key(account, public_key)` | owner only | Revoke a delegate |
| `deactivate_account(account)` | owner only | Freeze; Seal denies all decryption |
| `reactivate_account(account)` | owner only | Unfreeze |
| `seal_approve(id, account)` | Seal-internal | **The policy**: returns success iff caller is owner OR a registered delegate |

### 3.4 Why this matters for OpenX

`seal_approve(id, account)` is the **only enforcement point** for who can read a MemWal blob. A buyer paying for a brain on OpenX must end up either as (a) the owner (impossible — they don't own the seller's brain), or (b) a registered delegate on the seller's account.

That gives OpenX exactly two integration patterns:

1. **Delegate-add pattern** (cheap, stateful): Buyer pays via x402 → OpenX backend calls `add_delegate_key` on the seller's account with the buyer's Ed25519 → buyer can directly hit MemWal relayer for the duration of their access window → OpenX calls `remove_delegate_key` when access expires. **Pro:** zero relayer overhead. **Con:** writes to Sui per buyer = slow + expensive.
2. **Operator pattern** (fast, stateless): OpenX runs **one** delegate per seller. Buyer pays via x402 → OpenX recall API → OpenX hits MemWal relayer using the seller's delegate → returns decrypted text to buyer with usage metadata. **Pro:** O(1) Sui writes, O(query) USDC charges. **Con:** OpenX is in the trust path for that buyer.

PRD-11 picks the operator pattern as default with an opt-in delegate-add upgrade for high-value enterprise customers.

### 3.5 Limits + error codes

- Max 20 delegate keys per account (hardcoded in Move).
- Error codes: 0=key-already-exists, 1=key-not-found, 2=too-many-keys, 3=account-already-exists, 4=not-owner, 5=invalid-pubkey-length, 6=account-deactivated, 100=no-access (Seal denial).

## 4. The relayer — Rust + TypeScript sidecar

The relayer is the **only** path through which the SDK speaks to Seal + Walrus. It is a Rust Axum service that forks a TypeScript sidecar process for the `@mysten/seal` and `@mysten/walrus` SDK calls. The sidecar listens on `localhost:9000` (configurable via `SIDECAR_URL`). If the sidecar fails to start, the relayer exits.

### 4.1 What the relayer does end-to-end

1. **Authenticates** every request: HTTP `Authorization: Bearer <delegatePrivateKey>` + `x-memwal-account-id: <accountId>` header → verify Ed25519 signature → resolve `owner + delegate` from onchain `MemWalAccount`.
2. **Embeds** text via OpenAI-compatible API: default `text-embedding-3-small`, 1536 dimensions.
3. **Encrypts** payload through the Seal sidecar bound to `(owner, MEMWAL_PACKAGE_ID)`.
4. **Uploads** the Seal-encrypted blob to Walrus via `@mysten/walrus`. The relayer's wallet pays for storage.
5. **Indexes** the embedding in pgvector under `(owner, namespace, blob_id)` for fast recall.
6. **Higher-level**: `analyze` calls `gpt-4o-mini` to extract facts → fans them out as bulk remembers; `ask` does recall + LLM answer; `restore` re-fetches Walrus blobs by owner+namespace and re-indexes locally; on Walrus 404 during recall, the stale vector row is reactively deleted.

### 4.2 The "key pool" trick — important for OpenX scale

The relayer supports `SERVER_SUI_PRIVATE_KEYS` as a **comma-separated pool** of Sui keys. Concurrent Walrus uploads (e.g. from `analyze` extracting 8 facts) round-robin across the pool, bypassing per-signer serialization. This is also OpenX's blueprint for the operator pattern in PRD-11 — running a pool of OpenX-controlled delegate keys per seller account.

### 4.3 Rate limits (cost-weighted, Redis sliding window)

| Endpoint | Points | Why |
|---|---|---|
| `/api/analyze` | 10 | LLM extraction + N embeddings + N encrypts + N walrus uploads |
| `/api/remember` | 5 | embed + encrypt + upload |
| `/api/restore`, `/api/remember/manual` | 3 | partial pipeline |
| `/api/ask` | 2 | recall + LLM answer |
| `/api/recall` | 1 | vector search only |

**Hard caps** (per relayer deployment, configurable when self-hosted):

- 60 points / minute per **account** (burst)
- 500 points / hour per **account** (sustained)
- 30 points / minute per **delegate key** (mitigates compromised-key blast radius)
- 1 GB Walrus storage per account

OpenX adapter must implement its own back-pressure to respect these — see 06.

### 4.4 Trust boundary (the most-important paragraph in this doc)

> "In the default SDK path, the relayer sees plaintext data because it handles encryption and embedding on your behalf. This is a deliberate trade-off for developer experience."

Three escape hatches for buyers who can't accept this:

1. **Self-host the relayer** — full custody, you operate it.
2. **TEE deployment pattern (Nautilus)** — relayer runs in a TEE that attests it never persists plaintext.
3. **`MemWalManual` client flow** — the SDK encrypts + embeds locally; relayer only routes ciphertext + vector.

OpenX's premium privacy tier (PRD-07) layers a fourth: **CoFHE encrypts each chunk before it ever reaches MemWalManual**, so even the manual relayer sees only doubly-encrypted payloads.

## 5. The TypeScript SDK surface

```ts
import { MemWal } from '@mysten-incubation/memwal'

const memwal = MemWal.create({
  key: process.env.DELEGATE_PRIVATE_KEY!,        // Ed25519 hex
  accountId: process.env.MEMWAL_ACCOUNT_ID!,      // 0x… MemWalAccount object id
  serverUrl: 'https://relayer.memory.walrus.xyz', // or staging / local
  namespace: 'work',                              // default namespace; per-call wins
})

// Single
await memwal.rememberAndWait('Pham prefers ProseMirror over TipTap')
const r = await memwal.recall({ query: 'editor preference', limit: 5, maxDistance: 0.4 })

// Bulk
await memwal.rememberBulkAndWait([
  { text: '…' }, { text: '…', namespace: 'personal' },
])  // ≤20 items per request

// Analyze (LLM-extract facts)
const facts = await memwal.analyze('long transcript here…', 'work')

// Restore from Walrus (rebuild index)
await memwal.restore('work', 100)

// Health + compatibility
await memwal.health()
await memwal.compatibility()
```

### 5.1 Vercel AI SDK middleware — `withMemWal`

```ts
import { withMemWal } from '@mysten-incubation/memwal/ai'

const wrapped = withMemWal(model, {
  key, accountId, namespace: 'chat',
  maxMemories: 5,    // inject up to 5 recalled memories per turn
  autoSave: true,    // analyze user message, save extracted facts
  minRelevance: 0.3, // floor on similarity score
})
```

Every chat turn: recall before generation → inject as system message → generate → analyze user message in background.

### 5.2 `MemWalManual` — zero-trust client flow

```ts
import { MemWalManual } from '@mysten-incubation/memwal/manual'

const manual = await MemWalManual.create({ key, accountId, suiNetwork: 'mainnet' })
await manual.rememberManual('encrypted on this machine, relayer only routes')
await manual.recallManual('query', 10)
```

Under the hood: client embeds, client Seal-encrypts (using `@mysten/seal` peer-dep), sends ciphertext + vector → relayer Walrus-uploads + pgvector-indexes → relayer never sees plaintext.

## 6. The MCP server — `@mysten-incubation/memwal-mcp`

Six tools, exposed to any MCP-aware client (Cursor, Claude Desktop, Claude Code, Codex, Antigravity).

| Tool | Local or remote | Effect |
|---|---|---|
| `memwal_remember` | remote (relayer) | Save fact |
| `memwal_recall` | remote (relayer) | Semantic search |
| `memwal_analyze` | remote (relayer) | Extract facts via LLM, save each |
| `memwal_restore` | remote (relayer) | Rebuild index from Walrus blobs |
| `memwal_login` | **local** (intercepted) | Open browser → wallet sign-in → write `~/.memwal/credentials.json` |
| `memwal_logout` | **local** (intercepted) | Delete `~/.memwal/credentials.json` (does NOT revoke onchain delegate) |

### 6.1 Two transports

- **stdio** (default): `npx -y @mysten-incubation/memwal-mcp [--namespace work] [--prod|--staging|--local]`. The package opens an authenticated SSE bridge to the relayer, forwards stdio MCP traffic, and intercepts login/logout locally.
- **Streamable HTTP**: client connects to `https://relayer.memory.walrus.xyz/api/mcp` (POST/GET/DELETE) + `Authorization: Bearer <delegate>` + `x-memwal-account-id: <id>` headers. Long-lived bearer in the config — treat like API key.

### 6.2 Auth-required mode (the unusually-good UX choice)

If `~/.memwal/credentials.json` is missing when an MCP host launches the package, instead of crashing the host, the package starts a **minimal MCP server** that:

- responds to `initialize`
- advertises all six tools (memory tools return actionable error until login)
- **`memwal_login` works inline** — agent calls it, package returns a 5-min URL, browser flow finishes in background, next memory tool call picks up saved credentials.

This means an OpenX MCP gateway *should not* require pre-provisioning credentials — it should mirror the same first-run UX.

### 6.3 Default-namespace precedence

per-call > `--namespace` CLI > `MEMWAL_NAMESPACE` env > relayer's `"default"`

OpenX's MCP gateway in PRD-09 must respect this precedence chain.

### 6.4 Self-hosting knobs (for OpenX-operated relayer in PRD-11)

| Variable | Default | Purpose |
|---|---|---|
| `SIDECAR_URL` | `http://localhost:9000` | Where Rust hits TS sidecar |
| `MCP_MAX_TOTAL_SESSIONS` | 1000 | Concurrent MCP sessions (SSE + Streamable) |
| `MCP_MAX_SESSIONS_PER_IP` | 16 | Per-IP concurrency cap |
| `MCP_MAX_NEW_SESSIONS_PER_IP_PER_MIN` | 30 | Per-IP rate cap |
| `SERVER_SUI_PRIVATE_KEYS` | (one) | Round-robin pool for parallel Walrus uploads |

## 7. The base layer — Walrus repo state (June 3, 2026)

`github.com/MystenLabs/walrus`, latest release `testnet-v1.50.0`, 2,263 commits, 361 stars, 117 forks.

### 7.1 Crate map

| Crate | Role |
|---|---|
| `walrus-core` | **Red Stuff** encoding, encoding-related authentication |
| `walrus-storage-node-client` | Client RPC to storage nodes |
| `walrus-service` | Both client + server logic; ships the `walrus` and `walrus-node` binaries |
| `walrus-sui` | All Sui contract interactions |
| `walrus-utils` | Shared helpers |
| `checkpoint-downloader` | Pulls Sui RPC checkpoints + bucket data |
| `walrus-orchestrator` | Distributed deployment + benchmarking tooling |
| `walrus-proxy` | Metrics proxy with storage-node auth |
| `walrus-stress` | Load + randomized staking-reassignment client |
| `walrus-simtest` / `walrus-e2e-tests` | Simulation + end-to-end suites |

### 7.2 Operator roles (from /docs/operator-guide)

| Role | What it does |
|---|---|
| **Storage node** | Holds blob slivers; participates in committee; staked |
| **Publisher** | HTTP gateway that pushes blobs into the network |
| **Aggregator** | HTTP gateway that fetches blobs from the network |
| **Upload relay** | Browser-friendly relay with tip-payment for facilitating user uploads |

OpenX already speaks Walrus through Tatum-routed publisher + aggregator URLs (`scripts/smoke-walrus.ts`). For MemWal, the relayer abstracts this layer entirely — but operators of self-hosted MemWal relayers must run or pay for these roles.

### 7.3 The Red Stuff encoding

A custom erasure encoding optimized for distributed blob storage with Sui-coordinated committees. Walrus-core docs in `docs/red-stuff.md`. **OpenX must never reimplement this** — always go through `@mysten/walrus` SDK or the publisher HTTP API.

## 8. End-to-end flow — what one `remember` call really does

```
SDK call: memwal.rememberAndWait('Pham prefers ProseMirror', 'work')

  1. SDK signs `{ text, namespace }` with delegate Ed25519 key.
  2. POST https://relayer.memory.walrus.xyz/api/remember
     Authorization: Bearer <delegatePrivateKey>
     x-memwal-account-id: 0x<MemWalAccount object id>
     body: { text: '…', namespace: 'work' }

  3. Rust relayer:
       - verifies signature via onchain MemWalAccount.delegate_keys lookup
       - rate-limits: 5 points charged
       - queues a background job, returns { job_id, status: 'running' }

  4. Background worker:
       a. embed text → 1536-dim float vector (OpenAI text-embedding-3-small)
       b. forward to TS sidecar :9000:
            - sidecar uses @mysten/seal to encrypt, bound to (owner, package_id, blob_id)
            - sidecar uses @mysten/walrus to upload Seal blob; returns blob_id
       c. INSERT INTO vectors(owner, namespace, blob_id, vector, created_at)

  5. SDK polls /api/jobs/<job_id> until done:
       returns { id, job_id, blob_id, owner, namespace }
```

Recall is symmetric: vector search → fetch top-k Walrus blobs → Seal-decrypt → return plaintext. If a blob 404s on Walrus (storage epoch expired), the relayer reactively deletes the stale vector row — important durability semantics.

## 9. Things MemWal does not do (and OpenX must)

| Gap | OpenX delivers in PRD |
|---|---|
| No per-query payment / billing | 11 (operator + billing) |
| No discovery / marketplace UI | 08 (brain marketplace) |
| No FHE-during-compute | 07 (FHE × MemWal envelope) |
| No cognitive-layer schema (L1→L5) | 10 (cognitive memory mapping) |
| No agent-team budget delegation | 11 |
| No cross-app federation policy | 09 (MCP gateway) |
| No reputation / KYA gating | 06 (adapter) + 09 |
| No revenue split between memory authors | 11 |
| No execution attestation (Phala TEE) | 08 |
| No multi-rail payment (x402, Stellar, etc.) | 06, 11 |

**This list is the OpenX moat.** MemWal is the storage rail. OpenX is everything that makes a memory commercial.

## 10. Things to never do when integrating

1. **Never store a plain Walrus blob and call it "memory"** — without the `memwal::account` policy, you lose ownership semantics + Seal decryption + the namespace-as-isolation primitive. Use the SDK.
2. **Never copy memories between MemWal namespaces server-side** — the `(owner, namespace, app_id)` triple is the security boundary. Crossing it on the server breaks the trust model.
3. **Never bypass the relayer for the default tier** — the rate limiter exists for a reason.
4. **Never paste a delegate private key into a public MCP config** — it's an API key.
5. **Never treat 401 as "logged out"** — the docs explicitly warn that 401 can be transient (proxy / WAF / network); auto-deleting credentials breaks the recovery UX.
6. **Never reimplement Red Stuff encoding** — go through `@mysten/walrus` SDK.
7. **Never assume the relayer is single-tenant** — package-id scopes encryption keys; running multiple package-ids requires multiple relayer DBs.

## 11. Cheat-sheet for OpenX engineers

| Question | Answer |
|---|---|
| What chain? | Sui (mainnet + testnet) |
| What encryption? | Seal (@mysten/seal, threshold encryption) |
| What blob store? | Walrus (@mysten/walrus) |
| What vector index? | pgvector inside the relayer's Postgres |
| What embedding model? | OpenAI text-embedding-3-small (1536 dim) |
| What LLM for analyze? | gpt-4o-mini |
| What auth? | Ed25519 delegate keys, signed per request, registered onchain |
| What's the primary key? | (owner Sui address, namespace string, package ID) |
| Who pays for Walrus storage? | The relayer's wallet (operator) |
| Who pays the rate-limit cost? | The account, by points (60/min, 500/hr) |
| What's the MCP package? | `@mysten-incubation/memwal-mcp` |
| What's the SDK package? | `@mysten-incubation/memwal` (+ `/manual`, `/ai`, `/account` submodules) |
| What's the relayer URL? | `https://relayer.memory.walrus.xyz` (prod), staging variant |
| What's the credentials file? | `~/.memwal/credentials.json` (0600) |
| Who can decrypt? | Owner OR any Ed25519 delegate registered onchain via `add_delegate_key` |

## 12. References

- https://docs.wal.app/walrus-memory
- https://docs.wal.app/walrus-memory/getting-started/what-is-walrus-memory
- https://docs.wal.app/walrus-memory/sdk/api-reference
- https://docs.wal.app/walrus-memory/relayer/overview
- https://docs.wal.app/walrus-memory/mcp/overview
- https://docs.wal.app/walrus-memory/mcp/how-it-works
- https://docs.wal.app/walrus-memory/mcp/reference
- https://docs.wal.app/walrus-memory/contract/overview
- https://docs.wal.app/walrus-memory/fundamentals/concepts/memory-space
- https://docs.wal.app/docs/operator-guide
- https://github.com/MystenLabs/walrus (testnet-v1.50.0, June 3, 2026)
