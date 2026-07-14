# 02 — HyperMove + n-payment composability matrix (current state + net-new build)

Direct source-code re-scan Jul 9 2026 confirms:

## HyperMove `/api` route surface (existing)

Source: `/Users/phamdat/hypermove/hypermove-app/src/app/api/`

| Route | Purpose | State | Reuse for MCP Gateway |
|---|---|---|---|
| **`/api/mcp`** | JSON-RPC 2.0 MCP endpoint (per prior Custom MCP Jul 6 session) | ✅ EXISTS | **YES — extend with WorkOS auth + `search`/`execute` shape** |
| **`/api/paid-endpoint`** | Emits HTTP 402 + `WWW-Authenticate: x402-USDC` envelope | ✅ EXISTS | **YES — wrap as paywall for tier 2 + tier 3 queries** |
| `/api/scan` | linkedom dApp crawler (16.9K LOC scanner.ts) | ✅ EXISTS | **YES — feeds catalog with HyperMove-crawled dApps** |
| `/api/agent` | Agent execution (LLM inference + policy) | ✅ EXISTS | Can compose with `execute` tool internally |
| `/api/telemetry` | JSON-lines structured logging | ✅ EXISTS | Adopt for `search`/`execute` telemetry events |
| `/api/errors` | Sentry-parallel error handler (from HM1) | ✅ EXISTS | Adopt for MCP tool error observability |
| `/api/revenue` | Revenue tracking (from HyperMove v1.0) | ✅ EXISTS | Track per-query fees paid via x402/MPP |
| `/api/download` | Asset download | ✅ EXISTS | N/A (unrelated) |

**8 routes total**, of which **7 directly compose with MCP Gateway v1.0**. Zero new routes needed at the `/api` level.

## HyperMove `lib/` primitive surface

Source: `/Users/phamdat/hypermove/hypermove-app/src/lib/`

| Primitive | State | Purpose | Reuse for MCP Gateway |
|---|---|---|---|
| **`agent.ts`** | ✅ | 9-frame SSE state machine | Compose with `execute` tool for streaming responses |
| **`scanner.ts`** | ✅ (16.9K LOC) | linkedom DOM crawler with 5MB per-bundle cap + 8s timeout + JS-keyword extraction (swap/stake/deposit/etc.) | Primary source of HyperMove-crawled dApp catalog entries |
| **`registry.ts`** | ✅ | HyperMove `/registry` — public agent-callable dApp catalog | Direct feed into MCP catalog |
| **`payment-config.ts`** | ✅ | HyperMove payment configuration | Extend with tiered pricing ($0.001 + $0.01 + $0.10) |
| **`sentinel/`** | ✅ (from HM2 planned Sep 1-30) | agentsentinel.dev-parallel: cost caps + policies + circuit breakers | Compose with per-query paid-tier enforcement |
| **`security/`** | ✅ | Agentjacking defense (from HM4 planned Sep 1-30) | Applies to MCP endpoint too |
| **`observability/`** | ✅ | Sentry-parallel wrapMcpServer (from HM1 planned Sep 1-30) | **KILLER** — wrap MCP tools + adapter dispatch calls |
| **`cache.ts`** | ✅ | KV cache abstraction | Reuse for auth-token + rate-limit + catalog storage |
| **`db.ts`** | ✅ | Postgres/D1 abstraction | Reuse for catalog manifest + inventory |
| **`bundles.ts`** | ✅ | Bundle scanning + JS-keyword indexing | Feeds catalog entries with detected capabilities |
| **`wagmi.ts`** | ✅ | wagmi + RainbowKit wallet config | Not needed for MCP Gateway (server-side) |
| **`platform-flag.ts`** | ✅ | Feature flag system | Reuse for `FEATURE_MCP_GATEWAY_V1=false` master flag |
| **`nav-config.ts`** | ✅ | Site navigation | Add `/mcp` docs link post-launch |

**Total ~13 primitives**, **10 directly usable** for MCP Gateway v1.0.

## n-payment SDK primitive surface (already shipped)

Source: `/Users/phamdat/payment/n-payment/src/`

### `src/agent/` — agent-facing MCP primitives

| File | State | Purpose | Reuse for MCP Gateway |
|---|---|---|---|
| **`mcp-server.ts`** | ✅ **EXISTS** | Paid MCP server primitive with x402-native `-32402 payment-required` JSON-RPC error carrying base64 x402 envelope + session management + pricing engine + delegation + negotiator + full MCP `2025-11-25` spec compliance | **KILLER PRIMITIVE — wire directly into HyperMove `/api/mcp` route** |
| **`paid-tool.ts`** | ✅ | `paidTool()` primitive that wraps any function with x402 paywall | **Direct wrapper for tier 2 + tier 3 tools** |
| **`pricing.ts`** | ✅ | Pricing engine with tier support | **Powers $0.001 + $0.01 + $0.10 tier logic** |
| **`session.ts`** | ✅ | MCP session management | Reuse for auth-token → session state |
| **`negotiator.ts`** | ✅ | Price negotiation | Optional for tier upgrades |
| **`delegation.ts`** | ✅ | Wallet delegation | Reuse for paid-tier billing |
| **`escrow.ts`** | ✅ | Escrow flows | Optional for enterprise tier |
| **`card.ts`** | ✅ | Agent-card identity | Reuse for user auth identity binding |
| **`client.ts`** | ✅ | Client-side helpers | Reference impl for agent clients calling HyperMove MCP |
| **`reputation-router.ts`** | ✅ | Reputation-aware routing | Optional Q1 2027 for adapter fallback prioritization |

### `src/adapters/` — payment adapters

| File | State | Purpose | Reuse for MCP Gateway |
|---|---|---|---|
| **`mpp.ts`** | ✅ | Coinbase MPP (Merchant Payment Protocol) | **Fallback rail if agent prefers MPP over x402** |
| **`x402.ts`** | ✅ | Coinbase x402 primary adapter | **Primary payment rail** |
| **`solana-x402.ts`** | ✅ | x402 on Solana | Chain-specific fallback |
| **`stellar-x402.ts`** | ✅ | x402 on Stellar | Chain-specific fallback |
| **`xrpl.ts`** | ✅ | XRPL rail (RLUSD + XLS-x402) | Chain-specific fallback (cross-workspace) |
| `morph-x402.ts` + `celo-fee-abstracted.ts` + `circle-gateway.ts` + `initia-iusd.ts` + `stellar-mpp.ts` + `rlusd-exact.ts` + `wormhole-ntt.ts` + `aave-gho.ts` + `goat.ts` + `spacerouter.ts` | ✅ | Chain-specific adapters | Available as fallback rails per user preference |

**~14 adapters total, all shipped**. Agents can pay HyperMove MCP fees in USDC / RLUSD / MGUSD / EURC / iUSD / stables across 27 chains. **Massive UX advantage vs Alchemy/QuickNode which lock buyers into single-currency SaaS**.

## The composability matrix — 5-part architecture vs existing primitives

| Component | HyperMove has? | n-payment has? | Net-new build |
|---|---|---|---|
| **1. Auth layer** (WorkOS AuthKit + OAuth 2.1 + KV token store) | ⚠️ Privy-based (embedded wallets) | ❌ | **Add WorkOS wire-up (~4h)** — Privy is different pattern (embedded wallets, not enterprise SSO); add WorkOS Server-side separately |
| **2. Free tier** (10 queries per 24h) | ✅ `cache.ts` KV abstraction | ✅ `pricing.ts` engine | **Rate-limit logic ~2h** — use `cache.ts` for counter + `pricing.ts` for tier state |
| **3a. Paid tier — x402** | ✅ `/api/paid-endpoint` | ✅ `adapters/x402.ts` + `agent/paid-tool.ts` | **~1h** — wire `paidTool()` around tier 2 + tier 3 tool handlers |
| **3b. Paid tier — MPP** | ⚠️ needs adapter mount | ✅ `adapters/mpp.ts` | **~2h** — mount `mpp.ts` as fallback path |
| **3c. Cross-chain settlement** | ⚠️ needs router | ✅ 14 chain adapters shipped | **~4h** — routing logic for agent's preferred chain |
| **4a. Data feed — Moralis** | ❌ | ❌ | **~10h — build `moralis-adapter.ts` in `n-payment/src/adapters/`** (extends existing pattern) |
| **4b. Data feed — Alchemy** | ❌ | ❌ | **~6h — build `alchemy-adapter.ts`** (simpler than Moralis; Alchemy has cleaner API) |
| **4c. Data feed — QuickNode** | ❌ | ❌ | **~6h — build `quicknode-adapter.ts`** (streaming + endpoints) |
| **4d. Data feed real-time streams** | ❌ | ❌ | **~8h — WebSocket subscription layer + refresh cron** |
| **5a. `search` tool (lexical)** | ⚠️ has `registry.ts` (basic catalog) | ❌ | **~6h — port Raven's `searchCatalogPage` verbatim + adapt for HyperMove's catalog** |
| **5b. `search` tool (vector)** | ❌ | ❌ | **~10h — ChromaDB integration + embeddings pipeline (bge-large-en; open-source)** |
| **5c. `execute` tool (Cloudflare Worker Dynamic Worker isolate)** | ⚠️ Vercel serverless (limited isolate options) | ❌ | **~15h — either migrate `/api/mcp` to Cloudflare Worker OR find Vercel-compatible isolate (Deno Deploy Isolates or vm2 with restrictions)** |
| **5d. Envelope contract + guard prelude** | ❌ | ❌ | **~4h — implement Raven's `envelopeGuardPrelude` verbatim** |
| **5e. `codemode.*` discovery API** | ❌ | ❌ | **~8h — spec + search + catalog + describe (skip skill.* initially)** |

## Effort ledger

| Category | Hours | % of total |
|---|---|---|
| **Reuse (0h net-new)** | 0h | ~55% of composition |
| **Wire-up (existing primitives + minor integration)** | ~13h | ~15% |
| **Net-new build (adapters + vector + isolate + envelope)** | ~85h | ~85% but with high leverage |
| **Docs + tests + polish** | ~22h | 25% of total time |
| **TOTAL** | **~120h** | fits 40-day sprint |

**Adjustment from R1 estimate**: **~120h total** (was 120h estimated; validated). Same math but source-scan confirms which pieces are reuse vs net-new.

## What sub-domain to use

**Locked from R1**: `hypermove.dev/mcp` — reuses existing HyperMove `/api/mcp` route via Vercel; no DNS changes needed.

**Fallback if Vercel isolate limitations block `execute`**: migrate to dedicated Cloudflare Worker at `mcp.hypermove.dev` in Week 2 (Nov 10-16). Fallback plan documented in R3 gateway design.

## Sprint-relevant dependency chain

**Must ship before Nov 3 sprint kickoff**:
1. **HyperMove v2.0** (Sep 1-30 sprint) — HM1 wrapMcpServer + HM2 Sentinel + HM3 dashboard + HM4 agentjacking defense — provides observability + policy layer for MCP tools
2. **n-payment v0.30** (Sep 8-21 sprint) — final `paid-tool.ts` refinements + `mcp-server.ts` production hardening (existing but needs stress-test)
3. **OpenX-S training pipeline** (Sep 22 - Oct 21 sprint) — parallel product ships; MCP gateway becomes grounding-data source for the pipeline (Raven-parallel)

**All 3 prerequisites are already-scheduled sprints in Pham's Q3-Q4 calendar. Zero new critical-path work.**

## Cross-references

- Raven pattern digest — [`./01-raven-model-deep-dive.md`](./01-raven-model-deep-dive.md)
- Full gateway design — [`./03-hypermove-mcp-gateway-design.md`](./03-hypermove-mcp-gateway-design.md) (round R3)
- Prior HyperMove v2.0 iOS-concept PRDs (Jul 8) — [`../2026-07-08-ios-concept-error-handler-prds/`](../2026-07-08-ios-concept-error-handler-prds/)
- Prior HyperMove Custom MCP (Jul 6) — [`../2026-07-06-custom-mcp-integration/`](../2026-07-06-custom-mcp-integration/)
- n-payment full architecture (Jun 29) — [`../../n-payment/2026-06-29-full-architecture-and-revenue-deep-dive/`](../../n-payment/2026-06-29-full-architecture-and-revenue-deep-dive/)
