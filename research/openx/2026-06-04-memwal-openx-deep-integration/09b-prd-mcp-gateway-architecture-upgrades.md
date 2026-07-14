# 09b — PRD-09 MCP gateway: architecture upgrades + design specs

> **Purpose:** Specify the architecture, schemas, and design contracts that close the 6 weak frames + 35 gaps from 09a, before the task breakdown in 09c.
> **Read after:** 09 (design) + 09a (review). **Read before:** 09c (tasks).

## 1. Three frame-3, frame-9, frame-14 lifts (the moat trio)

### 1.1 Five-stack uniqueness (Frame 3 lift)

The OpenX MCP gateway is the **only** MCP server in the world that simultaneously wires:

| Layer | Provider | OpenX advantage |
|---|---|---|
| Identity | ERC-8004 KYA + Sui address binding | Already shipped in `agentLinkOracle.ts` |
| Payment | x402 / mpp / sui-usdc / Stellar | Already shipped in `payRouter.ts` |
| Memory | MemWal SDK (peer-dep) | Adapter PRD-06 |
| Privacy | Optional CoFHE FHE envelope | PRD-07 toggle |
| Attestation | Phala TEE | Already shipped in `services/chat.ts` |

A new entrant integrating these five layers needs ≥3 months. **OpenX gets there in 5 days.**

### 1.2 Structural forcing (Frame 9 lift)

The gateway is **not** a thin proxy. It is the embodiment of MemWal's hard limits:

| MemWal hard cap | Gateway-enforced behavior |
|---|---|
| 30 pts/min per delegate | Token bucket per (delegate_pubkey, minute), reject before relayer call |
| 60 pts/min per account | Token bucket per (account_id, minute), 429 + Retry-After |
| 500 pts/hr per account | Token bucket per (account_id, hour) |
| 1 GB / account storage | Track via `usage()`, 429 at 95%, alert at 80% |
| 20 delegate keys / account | Refuse to add 21st in `delegate/grant`, return clear error |

Every gateway tool call passes through the rate-limit guard *before* hitting the relayer. The guard is the structural forcing function — it's what turns "thin proxy" into "operator".

### 1.3 Defensibility (Frame 14 lift)

The gateway looks simple but is hard to fork. Three structural moats:

| Moat | Why hard to copy |
|---|---|
| **Bilingual identity binding** | EVM + Sui in one config requires both ecosystems' SDKs + verified `agentLinkOracle.ts` mapping |
| **Auth-required-mode parity** | The upstream `auth-required → memwal_login → background browser → save creds → next call picks up` flow is 200+ lines of edge-case handling (origin check, host validation, state token, race condition between MCP host poll and browser callback) |
| **Idempotent payment + 401 recovery** | Rules ("401 doesn't auto-delete creds, but does notify, with Retry-After") are subtle; the wrong policy creates either lost-credentials UX or replay attacks |

## 2. Auth state machine

```
                    ┌─────────────┐
                    │   START     │
                    └──────┬──────┘
                           │ has_creds_file ?
                           ▼
              ┌────────────┴────────────┐
              ▼                         ▼
      ┌──────────────┐         ┌────────────────┐
      │ AUTH_REQUIRED│         │ BRIDGED_READY  │
      │ (10 tools    │         │ (10 tools      │
      │  available,  │         │  fully alive)  │
      │  memory      │         │                │
      │  tools fail  │         └────────┬───────┘
      │  closed)     │                  │
      └──────┬───────┘                  │
             │ memwal_login or          │
             │ openx_login called       │
             ▼                          │
      ┌──────────────┐                  │
      │ LOGIN_PENDING│                  │
      │ (URL minted, │                  │
      │ 5-min TTL,   │                  │
      │ loopback     │                  │
      │ listening)   │                  │
      └──────┬───────┘                  │
             │ browser callback OK      │
             ▼                          │
      ┌──────────────┐                  │
      │ CREDS_WRITING│                  │
      │ (atomic file │                  │
      │  write 0600) │                  │
      └──────┬───────┘                  │
             ▼                          │
             └──────────────────────────▶┘

      ┌──────────────┐
      │ EXPIRED      │ ◀── 401 from upstream relayer
      │ (creds       │     Surface error, do NOT delete file,
      │  intact, but │     prompt user to re-login
      │  upstream    │
      │  rejects)    │
      └──────────────┘
```

**Rules:**
- `AUTH_REQUIRED` exposes all 10 tools to the MCP host but the 4 paid memory tools fail with `OpenXMcpAuthRequired` until login.
- `LOGIN_PENDING` keeps the loopback listener alive 300s; second call to `*_login` mints a new URL.
- `BRIDGED_READY` is the steady state — 10 tools alive, SSE bridge open, sticky session per pool delegate.
- `EXPIRED` is reached on relayer 401; it is NOT a credentials-deletion event. User must explicitly call `*_logout` or `*_login` to recover.

## 3. Tool response contract — the three-proof bundle (Frame 7 lift)

Every paid memory tool response carries:

```json
{
  "results": [...],
  "metadata": {
    "tool": "openx_memwal_query_brain",
    "brain_id": "0x...",
    "namespace": "medical-research",
    "delegate_used": "0x...pubkey",
    "session_id": "uuid-v4",
    "request_id": "uuid-v4",
    "ms_elapsed": 487
  },
  "attestation": {
    "phala_tee_hash": "0x...",
    "phala_verifier_url": "https://verifier.phala.network/?hash=0x...",
    "sui_billing_tx_hash": "0x...",
    "sui_explorer_url": "https://suiscan.xyz/mainnet/tx/0x...",
    "walrus_blob_ids": ["wal:abc...", "wal:def..."],
    "walrus_explorer_urls": ["https://walruscan.com/blob/wal:abc..."]
  },
  "billing": {
    "amount_usdc": "0.0500",
    "rail": "x402",
    "payment_tx_hash": "0x...",
    "openx_fee_usdc": "0.0025",
    "seller_amount_usdc": "0.0475"
  }
}
```

The `attestation` block is mandatory for every paid call. The Cursor / Claude Code agent surfaces these links to the user on every call. **This is the audit trail.**

## 4. Rate-limit guard implementation contract

### 4.1 Token bucket schema (Redis)

```
KEY: ratelimit:{scope}:{id}:{window}
TYPE: sorted set of timestamps (ms)
ZADD on every charge; ZREMRANGEBYSCORE removes entries older than window
ZCARD returns current usage
```

Three windows tracked simultaneously:
- per-delegate / minute (cap 30 pts)
- per-account / minute (cap 60 pts)
- per-account / hour (cap 500 pts)

A call passes only if all three pass.

### 4.2 Per-tool point cost (mirrors upstream MemWal)

| Tool | Points charged |
|---|---|
| `memwal_remember` | 5 |
| `memwal_recall` | 1 |
| `memwal_analyze` | 10 |
| `memwal_restore` | 3 |
| `openx_memwal_list_brains` | 0 (read from OpenX DB, not MemWal) |
| `openx_memwal_query_brain` | 1 (recall under the hood) |
| `openx_memwal_my_earnings` | 0 (read OpenX DB) |
| `openx_memwal_publish` | 0 (Sui Move tx, not MemWal points) |
| `memwal_login` / `memwal_logout` / `openx_login` / `openx_logout` | 0 |

### 4.3 429 response shape

```json
{
  "error": {
    "code": "OPENX_RATE_LIMIT",
    "message": "Account rate limit reached: 60 pts/min",
    "retry_after_ms": 23000,
    "scope": "account",
    "current_usage": 60,
    "limit": 60,
    "window": "minute"
  }
}
```

## 5. Tool schema (JSON Schema for every tool)

Each tool has a JSON Schema for input + output. Stored in `packages/openx-mcp/src/tools/schemas/*.json`. Required for proper MCP `tools/list` registration.

Example for `openx_memwal_query_brain`:

```json
{
  "name": "openx_memwal_query_brain",
  "description": "Query a paid MemWal-backed brain. Charges via x402 USDC. Returns recall results plus a three-proof attestation bundle.",
  "input_schema": {
    "type": "object",
    "properties": {
      "brain_id": { "type": "string", "pattern": "^0x[0-9a-fA-F]{64}$" },
      "query": { "type": "string", "minLength": 1, "maxLength": 4096 },
      "limit": { "type": "integer", "minimum": 1, "maximum": 50, "default": 5 },
      "min_relevance": { "type": "number", "minimum": 0, "maximum": 1, "default": 0.3 }
    },
    "required": ["brain_id", "query"]
  },
  "output_schema": { "$ref": "common-paid-response.schema.json" }
}
```

## 6. Per-tool point ledger + telemetry (Frame 1 lift)

Every tool invocation logs to Pino:

```json
{
  "level": "info",
  "msg": "tool_call",
  "tool": "memwal_recall",
  "session_id": "...",
  "request_id": "...",
  "wallet_address": "0x...",          // hashed if privacy mode
  "namespace_hash": "abc123",         // hashed, never raw text
  "points_charged": 1,
  "ms_elapsed": 230,
  "result_count": 5,
  "billing_tx_hash": null,
  "attestation_phala_hash": "0x..."
}
```

Plaintext, queries, and results NEVER appear in logs. `metadataFilter.ts` (existing) is reused.

## 7. Credentials lifecycle (Frame 15 lift)

### 7.1 Files

| File | Purpose | Permissions |
|---|---|---|
| `~/.memwal/credentials.json` | Upstream MemWal delegate creds (existing format) | 0600 |
| `~/.openx/credentials.json` | OpenX bearer + session id + EVM/Sui binding | 0600 |
| `~/.openx/sessions/<session_id>.json` | Per-session metadata (sticky pool delegate, last seen, etc.) | 0600 |

### 7.2 Schema for `~/.openx/credentials.json`

```json
{
  "version": 1,
  "openx_bearer_token": "...",
  "openx_session_id": "uuid-v4",
  "wallet_address_evm": "0x...",
  "wallet_address_sui": "0x...",
  "memwal_account_id": "0x...",
  "memwal_relayer_url": "https://relayer.memory.walrus.xyz",
  "openx_api_url": "https://13-229-63-192.sslip.io",
  "label": "MacBook Pro - Cursor",
  "created_at": "2026-06-09T10:00:00Z",
  "last_used_at": "2026-06-09T10:30:00Z"
}
```

### 7.3 Recovery flows

| Scenario | Recovery |
|---|---|
| User switches wallets | `openx_logout` deletes file → `openx_login` opens browser → new wallet signs in |
| Leaked delegate | `openx_logout` + dashboard "Revoke delegate" UI button + new login |
| Migrating from upstream MCP | Gateway detects `~/.memwal/credentials.json` → on first launch offers `--bind-existing-memwal` flag |
| Corrupted creds file | Gateway detects malformed JSON → backs up to `credentials.json.corrupted-<ts>` + enters `AUTH_REQUIRED` |
| Multi-machine (laptop ↔ phone) | Each machine has its own delegate key on the same MemWalAccount; revocation per-machine via dashboard |

## 8. Auth modes config matrix

```bash
# Mode 1: OpenX-bound (default for paid use)
npx -y @openx/mcp-gateway --openx-prod
# → uses ~/.openx/credentials.json
# → MemWal calls go through OpenX-operated delegate pool

# Mode 2: MemWal-direct (power users)
npx -y @openx/mcp-gateway --memwal-direct
# → uses ~/.memwal/credentials.json
# → openx_memwal_* tools still work via delegate-add flow

# Mode 3: Hybrid (auto-detected)
npx -y @openx/mcp-gateway
# → if both files exist, route memwal_* via memwal creds, openx_memwal_* via openx creds

# Mode 4: Self-hosted relayer
npx -y @openx/mcp-gateway --relayer https://my-relayer.example --openx-api https://my-openx.example
```

## 9. JSON-RPC error codes

| Code | Reason | HTTP equiv |
|---|---|---|
| -32000 | OpenXMcpAuthRequired | 401 |
| -32001 | OpenXMcpRateLimit | 429 |
| -32002 | OpenXMcpPaymentDenied | 402 |
| -32003 | OpenXMcpUpstream401 | 401 (don't delete creds) |
| -32004 | OpenXMcpUpstream503 | 503 (transient, retry) |
| -32005 | OpenXMcpAccountFrozen | 403 |
| -32006 | OpenXMcpStorageQuota | 413 |
| -32007 | OpenXMcpKyaRequired | 403 |
| -32008 | OpenXMcpInvalidInput | 400 |
| -32009 | OpenXMcpCompatMismatch | 426 |

## 10. Five feature flags (Frame 8 lift)

Each is a kill switch (downside 0) and a growth lever (upside variable). Each defaults to `false`.

| Flag | Effect | Asymmetric upside |
|---|---|---|
| `OPENX_MCP_ENABLE_FHE_ENVELOPE` | Routes through CoFHE × MemWalManual | Privacy-conscious enterprise tier (PRD-07) |
| `OPENX_MCP_ENABLE_BUNDLE_DISCOUNT` | 10-query packs at 20% off | Increases avg cart size + commitment |
| `OPENX_MCP_ENABLE_TEAM_SHARING` | One session shared across N agents | Team plans, higher-ARPU |
| `OPENX_MCP_ENABLE_FREE_TIER` | First 10 queries/day free per wallet | Viral wedge for non-payers |
| `OPENX_MCP_ENABLE_DELEGATE_REWRITE` | Auto-rotate compromised delegate | Security incident response without human |

## 11. Volume-based fee dial (Frame 13 lift)

OpenX cut adjusts by seller volume:

| Seller's monthly query count | OpenX cut |
|---|---|
| 0 – 99 | 5% |
| 100 – 999 | 4% |
| 1,000 – 9,999 | 3% |
| 10,000+ | 2% |

The dial is purely additive: prevents over-extraction on success, and gives sellers a growth incentive. Implemented as a parameter to `revenue_split.distribute()` (not a contract upgrade) — the gateway computes the BPS at settlement time using the rolling 30-day query count.

## 12. Performance budget

| Metric | Target |
|---|---|
| Cold start (npx) → MCP `initialize` reply | <2s |
| Tool call p50 (recall, no payment) | <300ms (gateway overhead, excludes relayer) |
| Tool call p99 (recall, with payment) | <2s |
| Concurrent sessions per gateway instance | ≥1000 |
| Memory per session | <2 MB |
| Memory leak after 1h × 100 calls | <50 MB total RSS growth |

## 13. Deployment + npm

- Package: `@openx/mcp-gateway`
- Public on npm under `@openx` scope (Pham owns)
- CI matrix: Node 18 / 20 / 22 × macOS / Linux / Windows
- Versioning: semver, `1.0.0` at Tatum hackathon submit
- Release: `npm publish --access public` from CI on `v*` tags
- Rollback: `npm dist-tag add @openx/mcp-gateway@X.Y.Z latest` to revert

## 14. Observability checklist

- Pino structured logs at `info` for every tool call (Section 6)
- Prometheus metrics: `openx_mcp_tool_calls_total{tool, status}`, `openx_mcp_tool_duration_seconds{tool}`, `openx_mcp_session_count`, `openx_mcp_rate_limit_rejections_total{scope}`
- `/health` endpoint (already exists for OpenX API; add gateway version)
- `MEMWAL_MCP_DEBUG=1` env enables debug-level logs to stderr
- OpenTelemetry traces optional via `OTEL_EXPORTER_OTLP_ENDPOINT`

## 15. Security checklist

| Item | Mitigation |
|---|---|
| Delegate private key never leaves credentials file | Gateway reads, never logs, never echoes in tool responses |
| Browser-callback CSRF | One-time `state` token + Origin check + Host check; loopback-only listener |
| Replay attacks on bearer | Bearer + session_id pair; session_id rotates every 24h |
| MCP host crash leaves credentials orphaned | File is per-machine-only; revocation via dashboard |
| OpenX API compromise | Bearer doesn't grant Sui asset control; only memory access scope |
| Rate-limit bypass via multiple sessions | Token bucket scoped to (account_id, _) not session_id |
| Plaintext leak via Pino | `metadataFilter.ts` reused; namespace + query hashed |
| Compatibility version drift | `MemWal.compatibility()` checked on every gateway start |

## 16. Cross-reference

- 09 (PRD-09 v1)
- 09a (Gstack review)
- **09c (50+ tasks — next file)**
- 06 §6 (adapter behavior contracts)
- 11 §6 (operator pool behavior)
- 07 §5.1 (FHE envelope flag)
