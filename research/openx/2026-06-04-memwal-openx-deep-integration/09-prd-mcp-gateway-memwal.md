# 09 — PRD: OpenX MCP gateway (MemWal-aware)

> **Owner:** Pham · **Priority:** P0 (distribution channel) · **Build days:** 5
> **Lives in:** `packages/openx-mcp/` (existing package, additive)
> **Frames:** 5, 7, 11
> **Use case delivered:** #4 (MemWal-MCP gateway with KYA + payment + auth)

## 1. Problem

Upstream `@mysten-incubation/memwal-mcp` gives any agent direct access to MemWal — no payment, no KYA, no awareness of OpenX brain marketplace, no auth-required mode bound to OpenX session. We need a gateway that mirrors the upstream MCP UX (auth-required mode, six tools) but adds: OpenX bearer auth → maps to buyer session, per-tool payment gate, KYA gate for `kya_required: true` brains, federated namespace listing of paid brains, and same-session brain discovery.

## 2. Goal

Ship `@openx/mcp-gateway` (extends `packages/openx-mcp`) that any MCP host (Cursor, Claude Desktop, Claude Code, Codex, Antigravity) can connect to. Gateway exposes the same six MemWal tools plus four OpenX-specific ones — and lets agents discover, pay for, and query MemWal-backed brains without ever leaving the MCP session.

## 3. What we do NOT build

- A fork of `@mysten-incubation/memwal-mcp` — we layer above (HTTP) or proxy (stdio).
- New MCP transport — reuse stdio + Streamable HTTP (matches upstream).
- A new credentials file — gateway can use the user's existing `~/.memwal/credentials.json` OR prompt for OpenX-bound auth.
- A new payment rail — paymentGate hook into existing `payRouter.ts`.

## 4. Tools exposed

### 4.1 Six MemWal-compatible tools (same names, layered)

| Tool | Local? | Layered behavior |
|---|---|---|
| `memwal_remember` | remote | Same as upstream + OpenX rate-limit guard + telemetry |
| `memwal_recall` | remote | Same as upstream + paymentGate (if buyer queries paid brain) + KYA gate |
| `memwal_analyze` | remote | Same as upstream + rate-limit guard |
| `memwal_restore` | remote | Same as upstream |
| `memwal_login` | local | Same as upstream BUT also offers `--bind-to-openx` flag to bind delegate to OpenX session |
| `memwal_logout` | local | Same as upstream + clears OpenX session binding |

### 4.2 Four OpenX-specific tools (new, prefix `openx_memwal_`)

| Tool | Local? | Purpose |
|---|---|---|
| `openx_memwal_list_brains` | remote | List paid brains from `/v3/memory/marketplace` (filters: cognitive_level, max_price_usdc, kya, attestation) |
| `openx_memwal_query_brain` | remote | Paid query against a published brain id (handles x402 voucher minting) |
| `openx_memwal_my_earnings` | remote | Seller-only — `/v3/memory/operator/stats` |
| `openx_memwal_publish` | remote | Publish a namespace as a `MemWalBrain` Move object |

## 5. Auth model

Three modes, picked at gateway-launch time:

### 5.1 OpenX-bound mode (default for paid use)

User runs:
```bash
npx -y @openx/mcp-gateway --openx-prod
```
- Gateway opens browser → OpenX wallet auth (Privy + MetaMask).
- Saves `~/.openx/credentials.json` (NOT `~/.memwal/credentials.json`) with OpenX bearer token.
- For MemWal calls, gateway uses **OpenX-operated delegate keys** (`OPENX_MEMWAL_DELEGATE_PRIVATE_KEYS` pool) — agent never touches a delegate private key.
- Buyer experience: agent calls `openx_memwal_query_brain` → gateway charges via x402 → returns recall results.

### 5.2 MemWal-direct mode (for power users)

User runs:
```bash
npx -y @openx/mcp-gateway --memwal-direct
```
- Gateway uses existing `~/.memwal/credentials.json` (sets up via `memwal_login` if missing).
- All `memwal_*` tools route to user's own delegate (no OpenX-operator overhead).
- `openx_memwal_query_brain` still works (paymentGate uses user's MemWal delegate to register on seller's account; PRD-11 delegate-add flow).

### 5.3 Hybrid mode (default)

If both `~/.openx/credentials.json` and `~/.memwal/credentials.json` exist, use OpenX bearer for `openx_memwal_*` tools and user's MemWal credentials for `memwal_*` tools that target the user's own namespaces.

## 6. Auth-required-mode mirroring

If neither credential file exists when the gateway is launched, gateway runs in **auth-required mode**:

- Responds to MCP `initialize`
- Advertises all 10 tools
- Returns actionable error for tools that need auth, e.g.:

```
"You're not authenticated. Run `memwal_login` to sign in with your wallet, OR `openx_login` to bind this agent to an OpenX session for paid queries."
```

- `memwal_login` and `openx_login` are intercepted locally and run the browser flow.

This mirrors upstream UX (see 01 §6.2) — agents that hit auth-required tools get a clear path back, not a stack trace.

## 7. Streamable HTTP endpoint

`packages/openx-mcp/` adds:

| Route | Method | Purpose |
|---|---|---|
| `/api/mcp` | GET (SSE) | Server-to-client stream |
| `/api/mcp` | POST | JSON-RPC requests |
| `/api/mcp` | DELETE | Close session |
| `/api/mcp/sse` | GET | Legacy SSE for older clients |
| `/api/mcp/messages` | POST | Legacy JSON-RPC for SSE |

Auth headers (mirrors upstream):
- `Authorization: Bearer <openx-session-token>` OR `Bearer <memwal-delegate-private-key>`
- `x-openx-session-id: <id>` (optional; OpenX uses for session continuity)
- `x-memwal-account-id: <id>` (when in MemWal-direct mode)

Self-hosting env (mirrors upstream):
- `OPENX_MCP_GATEWAY_PORT=3007`
- `OPENX_MCP_MAX_TOTAL_SESSIONS=1000`
- `OPENX_MCP_MAX_SESSIONS_PER_IP=16`
- `OPENX_MCP_AUTH_REQUIRED_MODE=true` (default)

## 8. Default-namespace precedence (matches upstream)

per-call > `--namespace <name>` > `OPENX_MCP_NAMESPACE` env > unset (relayer default)

## 9. End-to-end flow — Cursor agent buys a brain

```
1. User adds to ~/.cursor/mcp.json:
   {
     "mcpServers": {
       "openx": {
         "command": "npx",
         "args": ["-y", "@openx/mcp-gateway", "--openx-prod"]
       }
     }
   }

2. User restarts Cursor. Gateway launches. No credentials → auth-required mode.

3. User asks Cursor: "find me a brain about OpenAI's tokenizer internals"
   Cursor calls openx_memwal_list_brains({ query: "OpenAI tokenizer", maxPriceUsdc: "0.10" })

4. Gateway: not authenticated → returns "please call openx_login first"
   Cursor calls openx_login()
   → Browser opens, user signs in via Privy
   → ~/.openx/credentials.json saved with bearer token
   → Gateway re-runs original request

5. Gateway calls /v3/memory/marketplace?tier=memwal&query=tokenizer
   Returns 3 paid brains, sorted by price + relevance.
   Cursor displays them; user picks one ($0.05/query).

6. Cursor calls openx_memwal_query_brain({ brainId: "0x…", query: "BPE tokenization gotchas" })

7. Gateway:
   a. Mints x402 voucher via paymentGate (user pre-loaded $5 USDC into OpenX session)
   b. POST /v3/memory/brain/0x…/query with voucher
   c. Returns recall results + Phala attestation hash

8. Cursor agent uses the results to answer the user's question.
   Behind the scenes: $0.05 deducted from session balance, seller earns $0.0475, OpenX earns $0.0025.
```

## 10. Files

- `packages/openx-mcp/src/server.ts` — main MCP server (already exists; extend)
- `packages/openx-mcp/src/tools/memwal/*.ts` — six MemWal-compatible tools
- `packages/openx-mcp/src/tools/openx/*.ts` — four openx_memwal_* tools
- `packages/openx-mcp/src/auth/openxAuth.ts` — OpenX bearer auth + session binding
- `packages/openx-mcp/src/auth/memwalDirect.ts` — MemWal-direct mode
- `packages/openx-mcp/src/auth/credentialsFile.ts` — `~/.openx/credentials.json` r/w
- `packages/openx-mcp/src/transport/streamableHttp.ts` — HTTP transport
- `packages/openx-mcp/src/transport/stdio.ts` — stdio transport
- `packages/openx-mcp/bin/openx-mcp-gateway.js` — CLI entry
- `scripts/smoke-mcp-gateway.ts` — see §11

## 11. Smoke test — `scripts/smoke-mcp-gateway.ts`

1. Launch gateway in stdio mode without credentials → MCP `initialize` succeeds, 10 tools listed.
2. Call `memwal_remember` → returns auth-required error pointing to `memwal_login`.
3. Call `openx_login` → returns 5-min URL; mock browser flow → credentials saved.
4. Call `openx_memwal_list_brains({ maxPriceUsdc: "0.10" })` → returns ≥1 result.
5. Call `openx_memwal_query_brain` with insufficient session balance → returns 402.
6. Top up session balance → retry → returns recall + attestation.
7. Stdio bridge handles SSE drop + reconnects (simulate 5-second disconnect).
8. Streamable HTTP `/api/mcp` POST + GET (SSE) round-trip.
9. `memwal_logout` clears `~/.openx/credentials.json` but does NOT revoke onchain delegate.
10. Cursor + Claude Desktop manual smoke (operator-only verification).

## 12. Acceptance criteria

A.C. 1 — `npx -y @openx/mcp-gateway --help` prints usage + flag list.
A.C. 2 — Smoke 10/10 pass.
A.C. 3 — Cursor + Claude Desktop both connect to gateway and successfully complete a paid query end-to-end.
A.C. 4 — Auth-required mode mirrors upstream MemWal: tools listed, errors actionable, login inline.
A.C. 5 — `--openx-prod`, `--openx-staging`, `--openx-local` presets work (set both API + dashboard URL).
A.C. 6 — Long-running session (1 hour, 100 calls) doesn't leak memory in gateway process.
A.C. 7 — Delegate keys never appear in MCP tool responses or stderr (security check).
A.C. 8 — Self-hosting via `OPENX_MCP_*` env vars works without code changes.

## 13. UX edge-cases

| Case | Behavior |
|---|---|
| User in OpenX-bound mode tries `memwal_remember` against own namespace | Gateway routes via OpenX-operator delegate (already authorized on user's account) |
| User has no OpenX account but tries `openx_memwal_query_brain` | Gateway prompts `openx_login` first, then mints session, then queries |
| Paid query returns `EAccountDeactivated` from MemWal | Gateway refunds buyer (paidCallLedger reversal) + surfaces clear error |
| Session token expires mid-call | Gateway returns "session expired, run openx_login" instead of refreshing silently |
| User changes wallet | Gateway requires explicit `openx_login` again — never silently switches |
| MCP host crashes mid-tool-call | Gateway resets session; idempotent `tx_hash` prevents double-charge |
| User passes `--memwal-direct` AND `--openx-prod` | Hybrid mode (see §5.3); not an error |

## 14. Why this is novel (Gstack frame check)

- **Frame 5 (anti-establishment authenticity):** No fork of upstream — we layer cleanly. Public Twitter-able truth: *"We added payment + KYA to the MCP everyone is already using."*
- **Frame 7 (burden of proof):** Every paid query returns a Phala attestation hash. Buyer never has to trust OpenX.
- **Frame 11 (composability):** Same six tools + four extras = drop-in upgrade path. User can run upstream MCP today, swap to OpenX MCP tomorrow without breaking flows.

## 15. Cross-references

- 01 §6 (MCP server upstream)
- 01 §6.2 (auth-required mode)
- 01 §6.3 (default-namespace precedence)
- 02 §2.8 (existing openx-mcp package)
- 04 #4 (use case)
- 05 §6 (D4 ship date for MCP gateway)
- 06 (adapter — used internally)
- 08 (marketplace API — wraps it)
- 11 (operator pool — used for OpenX-bound mode)
