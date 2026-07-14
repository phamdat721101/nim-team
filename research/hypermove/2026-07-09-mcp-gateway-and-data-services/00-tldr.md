# 00 — TL;DR

## The pitch in one line

*HyperMove hosts a single MCP endpoint at `hypermove.dev/mcp` exposing 2 canonical tools (search + execute) over a unified cross-chain web3 catalog — WorkOS-style OAuth, free 10 queries per authenticated user, then metered $0.001-$0.10 per query via n-payment SDK's x402 + MPP adapters. Fills the empty seat between Alchemy-only MCP, QuickNode-only MCP, and Moralis-no-MCP.*

## The gap in the market (Jul 2026)

| Provider | MCP endpoint? | Chains | Pricing model | Real-time? | Vector search? |
|---|---|---|---|---|---|
| **Alchemy** | ✅ (Alchemy-only) | EVM-focused | SaaS | ✅ | ❌ |
| **QuickNode** | ✅ (QuickNode-only) | 30+ | SaaS | ✅ | ❌ |
| **Moralis** | ❌ | 30+ | SaaS | ✅ | ❌ |
| **Stellar Raven** | ✅ (Stellar-only) | Stellar-only | Free (SDF-funded) | ⚠️ (docs-focused) | ❌ |
| **HyperMove MCP Gateway v1.0** | ✅ (aggregates all) | Cross-chain (Moralis + Alchemy + QuickNode + n-payment 27 chains) | **Per-query x402/MPP micropayment** | ✅ | ✅ (Chroma/pgvector) |

**HyperMove is the ONLY entry in the row with all 4 checkmarks in Q4 2026 launch window.**

## The 5-part solution architecture

### 1. Auth layer (WorkOS AuthKit — same pattern as Raven)

- Agent/user hits `hypermove.dev/mcp` with OAuth flow (worker = own OAuth 2.1 server, S256-PKCE)
- On sign-in, WorkOS returns opaque token stored in KV (90-day TTL, same as Raven)
- Token unlocks 10 free queries per user identity per rolling 24h window (rate-limited via KV cache)

### 2. Free tier (10 queries)

- Every authenticated user gets 10 free calls per rolling 24h — no payment required
- Query counter in Redis/KV keyed by `sha256(userId + rolling_bucket_hour)`
- After 10 queries → **HTTP 402 Payment Required** returned with `X-Payment-Required` header (x402 spec-compliant envelope)

### 3. Paid tier (n-payment SDK x402 + MPP)

- **Tier 1 — Read queries** ($0.001/call): catalog search, docs lookup, contract state read, wallet balance, tx history
- **Tier 2 — Real-time queries** ($0.01/call): price feed, mempool watch, pending tx, streaming events (websocket-adjacent)
- **Tier 3 — Vector-search queries** ($0.10/call): LLM-augmented search over the web3 project catalog + repo-code semantic search + agent-callable dApp discovery

- Payment via n-payment SDK's `paidTool()` primitive: HyperMove issues `X-PAYMENT-REQUIRED` challenge → agent's client signs USDC/RLUSD/MGUSD micropayment via x402 protocol → payment verified on-chain → response returned
- **MPP fallback**: for agents preferring Coinbase MPP over x402, HyperMove supports both via `n-payment/src/adapters/mpp.ts` + `x402.ts`

### 4. Data feed layer (multi-provider aggregation)

- HyperMove wraps 3 data providers as canonical adapters:
  - **Moralis adapter** (primary; 30+ chains; "Real-Time Crypto Data for AI Agents"; partnership warm-outreach candidate)
  - **Alchemy adapter** (fallback for EVM-specific queries; agents may prefer Alchemy's semantics)
  - **QuickNode adapter** (fallback for high-throughput streaming queries)
- Adapters normalize provider responses into the **Raven envelope contract** `{ ok: true, data } | { ok: false, error }` for consistent agent UX
- Agent doesn't care which provider serves — HyperMove routes based on query type + provider availability + cost

### 5. Search tool + vector index

- **`search` tool** (Raven pattern) — ranked query over unified catalog of (a) Moralis-indexed contracts + tokens + wallets, (b) HyperMove-crawled dApps (existing `scanner.ts` output), (c) HyperMove-registered agent-callable services (`/registry`), (d) Alchemy/QuickNode-cataloged blockchains + protocols
- **Vector-search backend**: ChromaDB (primary; production RAG standard per Jul 2026) OR pgvector (postgres-native if Cloudflare D1 becomes preferred)
- **Embeddings pipeline**: bge-large-en (open-source; cheap) for catalog entries + Voyage AI code embeddings for repo indexing (better semantic quality vs bge-code)
- **Real-time data injection**: WebSocket subscription to Moralis streams + Alchemy notify + QuickNode webhooks; vector index refreshes every 5 minutes via cron

## The killer property vs Raven

Raven is **Stellar-only + docs-focused + free (SDF-funded)** — no monetization, no cross-chain.

**HyperMove MCP Gateway v1.0**:
- **Cross-chain by construction** (27 chains via n-payment adapters underneath)
- **Real-time by design** (Moralis streams + Alchemy notify baked in, not just static docs)
- **Vector-searched** (semantic query > lexical, aligned with 2026 RAG standard)
- **Monetized natively** (x402 + MPP micro-payments; no SaaS lock-in)
- **Composable with agent-payment primitives** (n-payment SDK is the rail; HyperMove is the discovery + execution surface)

## Why HyperMove wins vs Alchemy/QuickNode MCP

- **Aggregation over lock-in**: agents don't want to write 3 different MCP integrations for Alchemy + QuickNode + Moralis. HyperMove aggregates.
- **Micro-payment > subscription**: agents pay per query, not $99-499/mo. Fits agent-economy budget more naturally.
- **Cross-chain in one endpoint**: agents on Base don't switch endpoint for XRPL. HyperMove routes.
- **Real-time + vector-search combined**: no competitor ships both in one MCP endpoint.

## Sprint plan (Nov 3 - Dec 12 2026 · ~40 days · ~120h Pham time)

Post-HyperMove v2.0 Sentinel ship (Sep 30) + post-n-payment v0.30 (Sep 21) + post-OpenX-S training pipeline (Oct 21). All prerequisite production surfaces will be shipped.

### Week 1 (Nov 3-9, ~24h)
- Auth layer wire-up (WorkOS AuthKit + KV token store)
- `search` tool with Moralis adapter
- Free-tier rate limit implementation

### Week 2 (Nov 10-16, ~30h)
- `execute` tool via Cloudflare Workers Dynamic Worker isolate (same pattern as Raven)
- x402 + MPP paywall integration via existing n-payment `mcp-server.ts` + `paid-tool.ts`
- Envelope contract implementation

### Week 3 (Nov 17-23, ~30h)
- Vector-search backend (Chroma) + embeddings pipeline
- Alchemy + QuickNode adapters as fallbacks
- Real-time data injection cron

### Week 4 (Nov 24-30, ~24h)
- Tiered pricing implementation ($0.001 + $0.01 + $0.10 per tier)
- Observability + Sentinel telemetry integration (from HyperMove v2.0)
- End-to-end smoke test + regression suite

### Week 5-6 (Dec 1-12, ~12h)
- Moralis partnership outreach + rev-share negotiation
- Substack #25 launch post + Vietnamese tutorial mirror
- Ship-gate 5-of-7 criteria + production flip

## Q3-Q4 pipeline delta

**+$100-200K weighted 12-mo ARR**:
- HyperMove Enterprise tier ($99-499/mo) with MCP gateway as a bundled feature: 30-50 buyers × $200 avg = **$6-10K MRR floor by Day-90**
- Per-query platform fee (5% of x402/MPP flow): $2-5K MRR floor Day-90; $10-25K MRR Day-365
- Data-provider revenue-share partnerships (Moralis first): ~$10-25K weighted 12-mo
- Cross-workspace: OpenX-S agent training pipeline mounts HyperMove MCP as grounding-data source (parallel to Stellar Raven) — drives ~10% uplift on OpenX-S certification volume

**Combined workspace unified pipeline sustained** ~$1.30M floor / ~$2.82M with-pilots + $100-200K net-new HyperMove-MCP-gateway uplift Q4 2026 - Q3 2027.

## Locked sentence

*HyperMove MCP Gateway v1.0 hosts a single cross-chain web3 MCP endpoint at `hypermove.dev/mcp` — exposing 2 canonical tools (search + execute) over a unified catalog aggregating Moralis (30+ chains, real-time streams) + Alchemy + QuickNode + HyperMove-crawled dApps + n-payment SDK's 27-chain rails + Chroma vector-indexed project catalog. Auth via WorkOS AuthKit (same pattern as Stellar Raven), 10 free queries per authenticated user per 24h, then metered $0.001-$0.10 per query via n-payment SDK's production x402 + MPP adapters (both `mcp-server.ts` and `paid-tool.ts` primitives already shipped in production). Fills the empty aggregation-layer seat between Alchemy-only MCP + QuickNode-only MCP + Moralis-no-MCP. 30-day sprint Nov 3 - Dec 12 2026 at ~120h Pham time (post-HyperMove v2.0 Sentinel ship Sep 30 + post-n-payment v0.30 Sep 21 + post-OpenX-S training pipeline Oct 21). Gstack 44/45 target. 12-mo ARR target ~$100-200K weighted via HyperMove Enterprise tier bundle + 5% per-query platform fee + Moralis rev-share partnership. Cross-workspace: OpenX-S mounts HyperMove MCP as grounding data (parallel to Stellar Raven); XRPL AI Hub 800K+ tx cohort discovers HyperMove MCP as web3 data source. ~80% of the composition already exists in Pham's stack — this is a wire-up + polish sprint, not a new primitive build.*
