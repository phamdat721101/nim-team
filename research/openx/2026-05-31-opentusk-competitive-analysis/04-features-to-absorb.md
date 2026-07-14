# 04 — Features to Absorb from OpenTusk

> *Methodology: Gstack `brainstorm-ideas-existing` skill — multi-perspective ideation across PM, Designer, Engineer. Top 8 patterns OpenTusk has shipped that OpenX should copy or compose with, ranked impact ÷ effort.*

## The shortlist (8 patterns, ranked)

| # | Pattern | Effort | Impact | Justification |
|---|---|---|---|---|
| **1** | **34-tool MCP server** wrapping every primitive in OpenX's API | 2–3 days | very high | OpenTusk has 34 MCP tools shipped; MemWal has its own; OpenX has zero. This is mass-distribution into the Claude Code / Claude Desktop / Cursor / OpenClaw ecosystems. |
| **2** | **Invite-code multi-agent UX** — owner generates `oxinv_…` codes; each agent redeems; gets its own scoped credentials + Sui keypair under owner | 2 days | very high | OpenTusk's class-leading multi-agent pattern. OpenX has Privy + KYA but no invite-code flow. Adopt the *exact* UX — name, prefix, dashboard placement. |
| **3** | **Local-only semantic search** via `@openx/local-indexer` package | 3 days | very high | OpenTusk's `@opentusk/indexer` runs CPU-only `all-MiniLM-L6-v2` on the dev's machine; embeddings never leave. Genuinely better privacy than MemWal (relayer-side) or OpenX (Postgres-side). For *seller* chunks, this is the strongest privacy story available. |
| **4** | **Native Claude Code / Claude Desktop / Cursor / OpenClaw integrations** | 2 days (after MCP server lands) | high | One install path per client. Mirror OpenTusk's setup-doc shape verbatim — they've already done the UX research. |
| **5** | **"Import from OpenTusk" composition flow** — Move policy that consults both OpenTusk's `shared_vault` Whitelist and OpenX's `PaymentReceipt` | 4 days | high | Existing OpenTusk users → OpenX sellers without re-upload. The product-marketing centerpiece for the new positioning. |
| **6** | **Cost transparency `/economics` page** with 5-component breakdown + concrete examples | 2 days | high | OpenTusk's pricing page is itself a teaching artifact. Match it for OpenX (Walrus + Phala + Sui gas + payment-rail fee + OpenX platform fee). Already in roadmap from companion session. |
| **7** | **Disaster recovery / sovereignty proof** — export + decrypt offline guide + script | 2 days | medium-high | OpenTusk has it; MemWal calls it `Restore`. OpenX needs `/v3/brains/:id/sovereignty-proof` route + a published export script. Already in companion session's roadmap. |
| **8** | **Built-in per-agent Sui wallet** with deposit/withdraw/balance UI | 3 days | medium | OpenTusk's pattern: each agent has WAL/SUI/USDC balances visible to the owner. Adopt for the Sui Trustless tier. Less critical than #1–#7. |

**Total effort if all 8 adopted: ~20 working days.** Top 3 (MCP server, invite codes, local search) cost ~7 working days and address the largest distribution + ergonomic gaps. Items #5 and #6 are already on the OpenX roadmap from the companion Walrus session.

---

## Per-feature deep dive

### #1 — 34-tool MCP server

**What OpenTusk has:** A single MCP server that exposes 34 tools, each a thin wrapper over a REST endpoint. Naming pattern: `opentusk_<resource>_<verb>` (e.g., `opentusk_vault_create`, `opentusk_file_read`, `opentusk_search`, `opentusk_invite_create`). When the indexer is reachable, two more tools auto-register (`opentusk_search`, `opentusk_index_sync`). Sandboxed clients (Claude Desktop) get inline-content tools (`opentusk_file_create` accepting raw content) so they can write without filesystem access.

**What OpenX should ship:** `@openx/mcp` package with ≥ 24 tools wrapping every `/v2` and `/v3` endpoint. Naming pattern `openx_<resource>_<verb>`. Use the same shape OpenTusk uses for inline content (sandboxed-client-friendly).

**Concrete tool list (initial 24):**

- `openx_brain_publish` — publish a new brain to the marketplace.
- `openx_brain_list` — list user's published brains + earnings.
- `openx_brain_remember` — add a chunk (uses MemWal verb).
- `openx_brain_recall` — semantic search within owned brains.
- `openx_brain_analyze` — extract structured facts.
- `openx_brain_ask` — query a brain (yours or someone else's).
- `openx_brain_set_price` — update per-query pricing.
- `openx_brain_set_kya` — update KYA gate.
- `openx_brain_sovereignty_proof` — verify storage independently.
- `openx_marketplace_search` — find brains by topic / tag / price.
- `openx_marketplace_subscribe` — subscribe to a brain (MPP session).
- `openx_payment_pay` — pay for a query (multi-rail).
- `openx_payment_history` — list past payments (sent + received).
- `openx_kya_register` — register an agent's identity.
- `openx_kya_attest` — produce a KYA attestation.
- `openx_invite_create` — generate an `oxinv_…` invite code.
- `openx_invite_redeem` — redeem an invite code (agent side).
- `openx_agent_list` — list agents under owner.
- `openx_agent_revoke` — revoke an agent's credentials.
- `openx_bundle_create` — create a signed BundlePrompt.
- `openx_bundle_run` — execute a bundle.
- `openx_namespace_create` — create a memory namespace within a brain.
- `openx_storage_set_backend` — pick storage backend (Postgres / Walrus / OpenTusk).
- `openx_economics_estimate` — quote storage + inference cost for an action.

**Effort:** 2–3 days. Each tool is a thin REST wrapper.

**Success metric:** `npm i @openx/mcp` works end-to-end with Claude Desktop within 5 minutes for a fresh user.

### #2 — Invite-code multi-agent UX

**What OpenTusk has:** Owner runs `opentusk invite create --name "agent-a"`. This generates an `otinv_…` code. The agent (running on a different machine, in a CI pipeline, in Claude Desktop config) runs `opentusk login --invite-code otinv_…`. The agent gets:

- A new API key scoped to the owner's account.
- A new Sui keypair (so the agent can sign on-chain transactions independently).
- Optional automatic expiry.

The dashboard lists all agents under the owner; one click revokes any agent's credentials.

**What OpenX should ship:** Same pattern, prefix `oxinv_…`, same primitives. Each agent gets:

- A new API key scoped to the owner.
- A KYA attestation tying the agent's identity to the owner's brain ownership (for the brain-publishing-agent use case).
- Optional automatic expiry.

The dashboard lives at `/agents` (new page) listing all agents under the owner with revoke buttons.

**Why this matters:** OpenX today has Privy + KYA but no invite-code flow. A power-seller running 3 different AI tools (Claude Desktop for drafting, Cursor for editing, custom CI for batch-publish) has to set up wallet auth three times. Invite codes collapse that into three one-line commands.

**Effort:** 2 days. The KYA attestation already exists in `KYAClient`; what's new is the invite-code generator + redeemer + dashboard.

### #3 — Local-only semantic search (`@openx/local-indexer`)

**What OpenTusk has:** An npm package the developer installs locally (`npm install -g @opentusk/indexer`). On first run:

- Downloads `all-MiniLM-L6-v2` ONNX model (~80 MB) to `~/.opentusk/index/models/`.
- Creates SQLite + vector extension at `~/.opentusk/index/index.db`.
- Hooks into upload/download flow as fire-and-forget.

When a file is decrypted (during upload or download), the indexer is notified with the plaintext bytes and creates ~512-token chunks (50-token overlap, paragraph-respecting). Stores chunk vectors in the SQLite vector extension. Search via `opentusk search "query"` with filters `--vault`, `--folder`, `--type`, `--limit`, `--min-score`. MCP tools `opentusk_search` and `opentusk_index_sync` auto-register when the indexer is reachable.

**What OpenX should ship:** Mirror the architecture verbatim:

- New package `@openx/local-indexer`.
- Same model (`all-MiniLM-L6-v2`, 384-dim, ONNX, CPU-only). Same SQLite + vector extension.
- Storage at `~/.openx/index/index.db`.
- Hook into the encrypted-chunk upload/download flow on the *seller* side.
- Search via `openx search "query"` with the same filters.
- MCP tools `openx_brain_search` (within owner's brains) and `openx_brain_index_sync`.

**Why this matters for OpenX specifically:** sellers' chunks are encrypted with AES on Standard tier and SEAL on Trustless tier. Today OpenX needs *some* way to do retrieval — either server-side (current Postgres consolidator) or in TEE (Phala). The local-only indexer is a *third option* that's strictly better for sellers' privacy: the seller's plaintext is never sent anywhere, ever. (For *buyer*-side retrieval — i.e., when a paid buyer queries a brain they don't own — the retrieval still happens in Phala TEE because the buyer can't have plaintext access.)

This makes OpenX's privacy story richer than either OpenTusk's or MemWal's:

- **Sellers' raw chunks**: encrypted at rest, never indexed server-side, plaintext never leaves seller's machine.
- **Buyers' queries**: run in Phala TEE; buyer sees only TEE-signed answer, never raw chunks.

**Effort:** 3 days, mostly spent wiring the npm package + ONNX runtime + SQLite vector extension. The indexer's hook into the upload/download flow is small.

### #4 — Native Claude Code / Claude Desktop / Cursor / OpenClaw integrations

**What OpenTusk has:** A specific `quickstart/<client>/` doc page for each. Each is ~3 minutes of setup:

- **Claude Code**: `claude mcp add openx-mcp -- npx @openx/mcp` — registers the MCP server.
- **Claude Desktop**: edit `~/Library/Application Support/Claude/claude_desktop_config.json` to add an MCP server entry.
- **Cursor**: Cursor settings UI → MCP servers → add.
- **OpenClaw**: enterprise orchestration; OpenClaw plugin loads `@openx/mcp`.

The setup docs include screenshots of each client's UI showing the MCP-server entry visible.

**What OpenX should ship:** Mirror the four `quickstart/<client>/` docs verbatim. Same UX language, same screenshots (different brand). Effort is **2 days after the MCP server (#1) lands**, mostly docs + manual smoke-testing.

### #5 — "Import from OpenTusk" composition flow

**What this is:** The product-marketing centerpiece for the "OpenTusk stores. OpenX pays." positioning. A user with files in an OpenTusk shared vault should be able to publish a brain on OpenX without re-uploading anything.

**Architecture:**

```
Seller's flow:
  1. /brain/new → "Import from OpenTusk" tab.
  2. Authenticate with OpenTusk OAuth (or paste API key).
  3. List vaults → seller picks one.
  4. Optional: filter by folder / file type.
  5. Set OpenX brain name, price, KYA gate, namespace.
  6. Publish.

Backend on publish:
  1. OpenX records the brain with `storage_backend = 'opentusk'` + opentusk vault ID + filter metadata.
  2. Move policy `seal_approve_brain_query` is deployed for this brain:
     fn seal_approve_brain_query(brain_id, buyer, payment_receipt, kya_attestation):
       require buyer is on OpenTusk shared_vault Whitelist
       require payment_receipt is valid (OpenX PayRouter signature)
       require kya_attestation is valid (ERC-8004 / Skyfire)
       → release SEAL key fragments
  3. OpenX adds buyers to OpenTusk's Whitelist as they pay (ephemeral allowlist
     entries managed by OpenX's KYAGate.move).

Buyer's flow:
  1. /marketplace → search → brain card → "Ask".
  2. Buyer pays via PayRouter (any rail).
  3. OpenX adds buyer to OpenTusk Whitelist (gas paid by OpenX/Enoki).
  4. Phala TEE fetches files from OpenTusk via API key, decrypts, answers query.
  5. OpenX removes buyer from Whitelist (or sets short TTL).
  6. Buyer sees TEE-attested answer + receipt.
```

**Why this matters:** Existing OpenTusk users keep their files where they are. OpenX gets a fresh seller pool that already trusts Walrus + SEAL. OpenTusk gets its first marketplace overlay (revenue-bearing usage of their infra without competing).

**Effort:** 4 days total — 3 days for the Move policy + ephemeral Whitelist management on Sui, 1 day for the OpenTusk API adapter + OAuth flow + UX.

### #6 — Cost transparency `/economics` page

**What OpenTusk has:** A pricing page that exposes the 5 cost components explicitly:

- Walrus storage
- Walrus upload
- Hot cache
- Egress
- Sui gas

Plus the formula `Total = Subtotal × 1.20` with the 20% platform fee called out. Plus a concrete worked example for a 10 MB file × 30 days. Plus a price floor of 1.0 WAL/GB/month.

**What OpenX should ship:** Mirror the structure for OpenX:

```
Subtotal = Walrus storage + Walrus upload + Hot cache (if applicable)
         + Phala TEE inference cost + Sui gas + Payment rail fee
Platform fee = Subtotal × 15% (or pick the OpenX %)
Total = Subtotal + Platform fee
```

Plus a worked example: 100 MB brain stored 1 year on Walrus + 100 queries/month at $0.01/query = $X paid out to seller after platform fee.

This is already in the companion session's roadmap. Mention here so it's not double-built.

### #7 — Disaster recovery / sovereignty proof

Already in companion session's roadmap. Mirrors OpenTusk's pattern: an export script that, given the seller's Sui keypair + brain's Walrus blob IDs, can fetch + decrypt + re-render the brain offline without depending on the OpenX platform.

### #8 — Built-in per-agent Sui wallet UI

**What OpenTusk has:** Each account (and each agent under an account) has a Sui wallet with WAL + SUI + USDC balances. The dashboard shows balances. Operations: deposit, rotate-key, withdraw to external address, list payments.

**What OpenX should ship:** Same UI on the Sui Trustless tier. For the Standard (Fhenix EVM) tier, Privy already handles this — but the UX is split-brain (Privy for human owners, KYA for agents, no balance view). Adopt the unified-balance pattern.

**Effort:** 3 days. Lower priority than #1–#7.

---

## What OpenX should *not* copy from OpenTusk

| OpenTusk feature | Why not |
|---|---|
| **Stripe-billed subscription plans** | OpenX is web3-native and revenue is per-query, not per-month. Subscriptions would dilute the marketplace dynamic. |
| **DigitalOcean Spaces hot cache** | OpenTusk's hot cache is a centralized convenience; OpenX's TEE inference layer makes it less necessary. Skip — Walrus + Quilt is fast enough. |
| **20% platform fee model** | OpenX takes a transaction fee per query, not a markup on storage cost. Different unit economics. |
| **Email + password auth** | OpenX is wallet-native (Privy + MetaMask + zkLogin via Enoki). Email auth would weaken the "you own your keys" positioning. |
| **Free tier with no Walrus durability** | OpenTusk's free tier exists to convert users to subscriptions; OpenX's monetization is per-query, so free tier should ship full Walrus durability + a small free monthly query cap (i.e., Substack model, not Dropbox model). |

## Take-aways

- **Top 3 patterns to absorb cost ~7 working days total** (MCP server, invite codes, local search). They close OpenX's biggest distribution + ergonomic gaps against OpenTusk.
- **The "Import from OpenTusk" flow (#5) is the marketing centerpiece** — it's the product moment that makes "OpenTusk stores. OpenX pays." credible.
- **Don't blindly copy OpenTusk's commercial model.** SaaS subscriptions + 20% storage markup are wrong for OpenX's per-query marketplace.
- **The local-only semantic search is the highest-leverage privacy adoption.** It makes OpenX's privacy story strictly stronger than MemWal's *and* OpenTusk's *and* OpenX's-current-Postgres-version.
- **Read [`05-action-list.md`](./05-action-list.md)** for the concrete 14-day execution plan that combines this with the parallel Walrus session.
