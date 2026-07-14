# 03 — HyperMove MCP Gateway v1.0 design (auth + rate-limit + payment + data model + rollback)

**Master flag**: `FEATURE_HYPERMOVE_MCP_GATEWAY_V1=false` + 5 cascading sub-flags for byte-identical 60-second rollback.

**Endpoint**: `https://hypermove.dev/mcp` (streamable HTTP + JSON-RPC 2.0). Reuses existing `src/app/api/mcp/route.ts` extended with auth + rate-limit + paywall middleware.

## §1 — Auth-key flow (WorkOS AuthKit; OAuth 2.1)

### 3-layer auth gate (Raven pattern verbatim, adapted)

Middleware order in `src/app/api/mcp/middleware.ts`:

**Layer 1 — Admin token bypass** (for internal ops + monitoring)
- Client presents `Authorization: Bearer <token>` or `X-MCP-Admin-Token: <token>`
- Server SHA-256s the presented token, timing-safe-compares with `HYPERMOVE_MCP_ADMIN_TOKEN` env var digest
- Unset env var → bypass entirely disabled
- Success → attach admin session (unlimited queries, no metering)

**Layer 2 — Local-dev bypass** (loopback-only)
- Requires BOTH: `HYPERMOVE_DEV_UNAUTHENTICATED="true"` env var AND request hostname is loopback (`localhost` / `127.0.0.1` / `::1`)
- Second-factor hostname gate = production hosts (`hypermove.dev`, `hypermove.vercel.app`) inert
- Success → attach dev session (rate-limited but no payment)

**Layer 3 — WorkOS AuthKit OAuth 2.1 flow** (default path)
- OAuth 2.1 authorization server pattern (Worker/route = own OAuth server, S256-PKCE only)
- WorkOS AuthKit as upstream IdP behind `/api/mcp/authorize` → `/api/mcp/callback`
- On sign-in, WorkOS returns opaque token stored in KV (`hypermove-oauth-tokens` namespace, 90-day TTL)
- Client presents `Authorization: Bearer <opaque-token>` on subsequent MCP requests
- Server validates token via KV lookup → returns 401 with WWW-Authenticate: OAuth challenge if invalid/expired
- Success → attach user session with `{ userId, email, tier: "free" | "paid" }`

**Non-`/mcp` requests fall through** to existing HyperMove site (landing + `/portal` + `/registry` + `/docs` + `/pricing`).

### Token lifecycle

| State | TTL | Storage | Rotation |
|---|---|---|---|
| OAuth access token | 90 days | Cloudflare KV / Vercel KV | Rotate on sign-in; keep 1 old token valid for 24h during rotation |
| Dynamic client registration | 365 days | KV | Manual re-registration only |
| Session state | Per-request | Memory (no DB write on read) | Renewed on each authenticated request |
| Rate-limit counter | 24h rolling window | KV with TTL | Auto-expires; no explicit purge |

## §2 — Free tier: 10 queries per rolling 24h window

### Rate-limit implementation

**Storage**: Cloudflare KV (or Vercel KV) with rolling 24h window.

**Key**: `mcp:ratelimit:${userId}:${rollingHour}` where `rollingHour = Math.floor(Date.now() / 3600000)`

**Read path** on each `/mcp` request:
1. Compute current rolling hour bucket
2. Sum counts across last 24 buckets (24-hour rolling window)
3. Compare to `FREE_TIER_LIMIT = 10`
4. If under 10 → serve for free, increment current-hour bucket counter
5. If ≥10 → return HTTP 402 Payment Required with x402 envelope

**Response when limit exceeded**:

```json
{
  "jsonrpc": "2.0",
  "error": {
    "code": -32402,
    "message": "Payment required — free tier exceeded (10 queries per 24h)",
    "data": {
      "x-payment-required": {
        "chains": ["base", "solana", "stellar", "xrpl", "arbitrum"],
        "assets": ["USDC", "USDT", "RLUSD", "MGUSD", "EURC"],
        "amounts": {
          "tier1_read": "0.001",
          "tier2_realtime": "0.01",
          "tier3_vector": "0.10"
        },
        "facilitators": {
          "x402": "https://hypermove.dev/api/paid-endpoint",
          "mpp": "https://hypermove.dev/api/paid-endpoint?rail=mpp"
        },
        "session_id": "sess_${uuid}",
        "retry_after_free": "${hours_until_free_reset}"
      }
    }
  },
  "id": "${request_id}"
}
```

**Escape hatch**: user can wait `retry_after_free` seconds and get 10 more free queries, OR pay the tier amount and continue immediately.

## §3 — Paid tier: n-payment SDK x402 + MPP integration

### Tier structure

| Tier | Query type | Price | Examples |
|---|---|---|---|
| **T1 Read** | `$0.001/call` | Cheap catalog + docs + simple lookups | `search`, `describe`, `catalog`, `moralis.getTokenPrice`, `alchemy.getBlock` |
| **T2 Real-time** | `$0.01/call` | Streaming + real-time state | `stream.subscribe`, `moralis.getPendingTxns`, `alchemy.notify.subscribe`, `quicknode.streamEvents` |
| **T3 Vector** | `$0.10/call` | LLM-augmented vector search + repo semantic | `vector.search`, `codemode.repo.explain`, `codemode.semantic_query` |

### Payment flow (per query, when free tier exhausted)

**Step 1 — Server returns 402 challenge** (see §2 response format above).

**Step 2 — Client (agent) selects payment method**:
- **x402 path** (default): agent's wallet signs USDC/RLUSD/MGUSD transferWithAuthorization for the tier amount
- **MPP path** (fallback): agent negotiates MPP session with Coinbase-hosted facilitator

**Step 3 — Server verifies payment on-chain**:
- HyperMove reads existing n-payment `paid-tool.ts` primitive (wraps tool handler with x402 paywall)
- On successful payment verification, tool handler executes + response returned
- Session ID passed back so subsequent queries in same tier don't require re-payment (session-bundled billing)

**Step 4 — Session-bundled billing** (UX optimization):
- Server issues 1-hour session token bundling up to 100 queries at agreed tier
- Reduces per-query gas overhead — one on-chain payment covers 100 queries
- Session expires on time OR quota exhausted, whichever first
- After expiry, client re-negotiates (either free tier if reset OR new paid session)

### Cross-chain settlement

Adapter routing via existing n-payment `adapters/*`:

- `base-x402` (default) — Coinbase's canonical facilitator (see `x402.ts`)
- `solana-x402` — Solana facilitator
- `stellar-x402` — Stellar Session flow
- `xrpl-x402` — via t54.ai facilitator
- `mpp` — Coinbase MPP fallback across all chains

Agent picks chain via `X-Payment-Chain` header on request; server routes payment challenge accordingly.

## §4 — Data model (Postgres/D1 tables)

**Migration path**: extend existing HyperMove `src/lib/db.ts` schema with 4 new tables (all additive; no changes to existing schema).

### Table: `mcp_users`
```sql
CREATE TABLE mcp_users (
  user_id UUID PRIMARY KEY,
  workos_user_id TEXT UNIQUE NOT NULL,
  email TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  last_seen_at TIMESTAMPTZ,
  tier TEXT DEFAULT 'free' CHECK (tier IN ('free', 'paid', 'enterprise'))
);
CREATE INDEX ON mcp_users(workos_user_id);
```

### Table: `mcp_paid_sessions` (session-bundled billing)
```sql
CREATE TABLE mcp_paid_sessions (
  session_id UUID PRIMARY KEY,
  user_id UUID REFERENCES mcp_users(user_id),
  tier TEXT NOT NULL CHECK (tier IN ('t1_read', 't2_realtime', 't3_vector')),
  chain TEXT NOT NULL,
  amount TEXT NOT NULL,           -- e.g. "0.10" for one T3 vector call at $0.10
  quota_limit INT NOT NULL DEFAULT 100,  -- how many queries this session covers
  quota_used INT NOT NULL DEFAULT 0,
  tx_hash TEXT,                    -- on-chain payment receipt
  created_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ            -- refund / dispute path
);
CREATE INDEX ON mcp_paid_sessions(user_id, expires_at);
```

### Table: `mcp_calls` (per-call ledger for observability + audit)
```sql
CREATE TABLE mcp_calls (
  call_id UUID PRIMARY KEY,
  user_id UUID REFERENCES mcp_users(user_id),
  session_id UUID REFERENCES mcp_paid_sessions(session_id),
  tool_name TEXT NOT NULL,         -- e.g. 'search' | 'execute' | 'codemode.describe'
  tier TEXT,                        -- 'free' | 't1_read' | 't2_realtime' | 't3_vector'
  params_hash TEXT NOT NULL,        -- SHA-256 of request params for dedup
  response_bytes INT NOT NULL,
  latency_ms INT NOT NULL,
  outcome TEXT NOT NULL CHECK (outcome IN ('ok', 'soft_empty', 'error')),
  error_kind TEXT,                  -- 'error' | null
  created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX ON mcp_calls(user_id, created_at);
CREATE INDEX ON mcp_calls(session_id);
```

### Table: `mcp_catalog` (unified web3 catalog manifest)
```sql
CREATE TABLE mcp_catalog (
  entry_id TEXT PRIMARY KEY,        -- e.g. 'moralis.getTokenBalances' | 'alchemy.getBlock' | 'dapp.uniswap.v3-router'
  service TEXT NOT NULL,            -- 'moralis' | 'alchemy' | 'quicknode' | 'hypermove' | 'npayment' | 'dapp'
  chain TEXT,                        -- 'ethereum' | 'base' | 'solana' | 'xrpl' | 'stellar' | 'flare' | ...
  kind TEXT NOT NULL,               -- 'operation' | 'stream' | 'dapp' | 'doc' | 'contract'
  description TEXT NOT NULL,
  input_schema JSONB,               -- JSON Schema for tool inputs
  output_schema JSONB,
  keywords TEXT[],                  -- for lexical scoring keyword-blend
  embedding VECTOR(1024),           -- pgvector for semantic search (bge-large-en dim=1024)
  metadata JSONB,                   -- provider-specific fields
  price_tier TEXT NOT NULL,         -- 't1_read' | 't2_realtime' | 't3_vector'
  generated_at TIMESTAMPTZ NOT NULL,
  version INT NOT NULL DEFAULT 1
);
CREATE INDEX ON mcp_catalog(service);
CREATE INDEX ON mcp_catalog(chain, kind);
CREATE INDEX ON mcp_catalog USING hnsw (embedding vector_cosine_ops); -- pgvector HNSW
```

**Note**: if HyperMove backend is on Vercel Postgres, use pgvector. If on Cloudflare D1 (SQLite), use Cloudflare Vectorize as separate service.

## §5 — Rate limits + operating caps (adopt Raven baseline)

| Cap | Value | Enforcement |
|---|---|---|
| Execute wall-clock timeout | 60s | Cloudflare Workers Dynamic Worker isolate default |
| Execute code length | 8,000 chars (MCP path; unlimited on admin bypass) | Middleware pre-check |
| Result boundary (max response tokens) | 6,000 default; override 1K-32K via `X-Response-Max-Tokens` header | Post-execute truncation |
| Logs boundary | 100 lines × 2,000 chars, then 6K token budget | shape-logs.ts pattern from Raven |
| Error text boundary | 6K tokens | Same as result |
| Artifact R2 (deferred to v1.1) | 2 MiB stored, 7-day retention, 8 info + 4 read per execute | Not enforced in v1.0 |
| Free tier per user | 10 queries per rolling 24h | KV counter |
| Session-bundled billing quota | 100 queries per paid session | KV counter |
| Search default page size | 10 hits, max 50 | Tool boundary |
| OAuth token TTL | 90 days | KV TTL |
| Dynamic client registration TTL | 365 days | KV TTL |

## §6 — Rollback contract (feature flag)

**Master flag**: `FEATURE_HYPERMOVE_MCP_GATEWAY_V1=false`

**Cascading sub-flags** for granular rollback:
1. `FEATURE_MCP_AUTH_WORKOS=false` — falls back to old `/api/mcp` behavior (unauthenticated JSON-RPC)
2. `FEATURE_MCP_RATE_LIMIT=false` — disables 10-free-per-24h counter
3. `FEATURE_MCP_PAYWALL=false` — disables 402 challenge; free access to all tools
4. `FEATURE_MCP_DATA_ADAPTERS_V1=false` — disables Moralis/Alchemy/QuickNode aggregation; returns null for those tools
5. `FEATURE_MCP_VECTOR_SEARCH=false` — disables vector-search tier; only lexical

**Rollback SLA**: <60 seconds via Vercel env-var change + redeploy (or Cloudflare KV toggle if migrated). Data preserved — flags don't drop tables or lose session state.

## §7 — Endpoint specs

### `POST /mcp` — main MCP endpoint (streamable HTTP + JSON-RPC 2.0)

Standard MCP `2025-11-25` spec. Tool list:
- `search(query, kind?, service?, chain?, limit?)` — T1 read
- `execute(code)` — T3 vector (Cloudflare Worker Dynamic Worker isolate)
- `codemode.spec()` — unified super spec (T1 read)
- `codemode.search(...)` — same as top-level search but mid-script (T1)
- `codemode.catalog()` — full manifest flat data (T1)
- `codemode.describe(id)` — canonical detail-on-demand (T1)
- `codemode.stream.subscribe(filter)` — real-time WebSocket subscription (T2)
- `codemode.vector.search(query, k?)` — semantic vector search (T3)

### `GET /mcp/authorize` — OAuth 2.1 authorization endpoint
Redirects to WorkOS AuthKit for user sign-in flow.

### `GET /mcp/callback` — OAuth 2.1 callback endpoint
Handles WorkOS response, exchanges code for access token, stores in KV.

### `POST /api/paid-endpoint` — x402 + MPP payment settlement (existing HyperMove endpoint; extended)
Handles both x402 and MPP payment challenges from MCP paywall middleware.

### `GET /mcp/health` — liveness check (public, no auth)

### `GET /mcp/spec` — publish OpenAPI spec for `codemode.spec()` (public, no auth)

## §8 — Failure modes + graceful degradation

| Failure | Impact | Recovery |
|---|---|---|
| WorkOS AuthKit down | New sign-ins fail; existing tokens still valid | Existing tokens 90-day TTL; retry logic 3x with exponential backoff on WorkOS side |
| Moralis API down | Tier 1 + Tier 2 read queries fail for Moralis-only chains | Adapter router auto-switches to Alchemy/QuickNode fallback; returns partial data with `kind: "soft-empty"` for unavailable chains |
| Alchemy quota exhausted | EVM read queries slow / throttled | Fall back to QuickNode; log throttle event |
| n-payment x402 facilitator down | Paid tier queries fail | MPP fallback path activates; error envelope with clear message + retry hint |
| Cloudflare Worker isolate limit hit | Execute tool queries fail | Return `isError: true` envelope; agent retries later |
| Vector DB (pgvector/Chroma) unavailable | T3 tier queries degrade to T1 lexical | Response envelope hints downgrade; charges T1 tier if degraded |
| Rate-limit KV inconsistency | Some users over-served free tier | Best-effort KV; eventual consistency acceptable; audit via `mcp_calls` ledger |
| Free tier bypass attempt | Malicious user tries to farm free quota | Rate limit is per-`workos_user_id`; workos requires email verification; abuse addressed at IdP layer |

## §9 — Sprint week-by-week breakdown

Total ~120h over 40 days (Nov 3 - Dec 12). Prerequisites: HyperMove v2.0 Sentinel (Sep 30) + n-payment v0.30 (Sep 21) + OpenX-S training pipeline (Oct 21) — all shipped pre-sprint.

**Week 1 (Nov 3-9, ~24h)**: Auth layer wire-up + `search` tool with Moralis adapter + free-tier rate-limit  
**Week 2 (Nov 10-16, ~30h)**: `execute` tool via Cloudflare Worker + x402/MPP paywall via n-payment `paid-tool.ts` + envelope contract  
**Week 3 (Nov 17-23, ~30h)**: Vector-search backend (Chroma) + Alchemy/QuickNode adapters + real-time cron  
**Week 4 (Nov 24-30, ~24h)**: Tiered pricing implementation + observability + end-to-end smoke test  
**Week 5-6 (Dec 1-12, ~12h)**: Moralis partnership outreach + Substack #25 launch + ship-gate

## §10 — Ship-gate (Dec 12 21:00 ICT)

**5-of-7 criteria for production flip**:
1. Master flag can be enabled + disabled in <60 seconds without data loss
2. Full MCP flow end-to-end: OAuth sign-in → search → free tier → paid tier → payment settled on-chain
3. 3 data providers wired (Moralis + Alchemy + QuickNode) with adapter fallback
4. Vector search returns semantically-relevant results for 10 canonical test queries
5. Envelope contract validated: all responses match `{ ok: true, data } | { ok: false, error }` shape
6. Rate-limit KV works under load test (100 concurrent users; no free-tier bypass)
7. Substack #25 launch post published + Vietnamese tutorial mirror + Moralis partnership DM sent (approval-required)

## Cross-references

- Raven pattern deep-dive — [`./01-raven-model-deep-dive.md`](./01-raven-model-deep-dive.md)
- Composability matrix — [`./02-hypermove-current-state.md`](./02-hypermove-current-state.md)
- Data feed + search services (Moralis/Alchemy/QuickNode + Chroma/pgvector) — [`./04-data-feed-and-search-services.md`](./04-data-feed-and-search-services.md) (round R4)
- Gstack + pre-mortem + sprint calendar — [`./05-gstack-pre-mortem-sprint-plan.md`](./05-gstack-pre-mortem-sprint-plan.md) (round R5)
