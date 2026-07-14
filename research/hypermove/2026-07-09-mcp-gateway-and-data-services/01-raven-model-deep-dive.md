# 01 — Raven MCP model deep-dive (applied to HyperMove pattern)

Full digest of Raven ARCHITECTURE.md ingested Jul 9. All claims code-cited to Raven source. Applied lens for HyperMove: what to copy verbatim, what to adapt for cross-chain aggregation.

## 1. Runtime shape

**Raven**: single Cloudflare Worker (`src/server.ts`) exposing `/mcp` endpoint (streamable HTTP transport). Every authorized request gets a **fresh stateless `McpServer`** served over `createMcpHandler` from `agents/mcp` — no Durable Objects, no session state.

**Copy for HyperMove**: same Cloudflare Workers runtime pattern. HyperMove already deploys on Vercel; can extend `/api/mcp` route to serve MCP over streamable HTTP. Alternative: dedicated Cloudflare Worker at `mcp.hypermove.dev` if Vercel serverless functions have latency issues under load.

**Verdict**: use Vercel-native `/api/mcp` first (already exists in HyperMove source at `src/app/api/mcp/`). Migrate to dedicated Worker only if throughput demands it.

## 2. Auth architecture (WorkOS AuthKit)

**Raven's 3-layer auth gate** (`src/auth/gate.ts`):

1. **Admin token bypass** (`isAdminAuthorized`) — `MCP_ADMIN_TOKEN` secret as `Authorization: Bearer` or `X-MCP-Admin-Token`; SHA-256 digest compared with timing-safe equality. Unset secret → bypass off.
2. **Local-dev bypass** (`allowDevUnauthenticated`) — requires `DEV_ALLOW_UNAUTHENTICATED="true"` AND hostname is loopback (`localhost` / `127.0.0.1` / `::1`). Hard second-factor: production hostnames (`raven.stellar.buzz`) inert to this bypass by construction.
3. **OAuth flow** — everything else through `@cloudflare/workers-oauth-provider`: Worker is own OAuth 2.1 authorization server (opaque tokens in `OAUTH_KV`, S256-PKCE only, CIMD enabled), with **WorkOS AuthKit** as upstream IdP behind `/authorize` → `/callback`.

**Non-`/mcp` requests fall through** to `defaultHandler` — serves public site (landing + robots.txt + sitemap + OG image + JSON-LD).

**Adapt for HyperMove**:
- **Admin token**: `HYPERMOVE_MCP_ADMIN_TOKEN` env var (for internal ops + monitoring)
- **Local-dev bypass**: identical pattern — `HYPERMOVE_DEV_UNAUTHENTICATED="true"` + loopback hostname
- **OAuth flow**: WorkOS AuthKit as IdP (**not Privy** — different pattern; WorkOS is enterprise-focused, Privy is embedded-wallet-focused; keep concerns separate)
- **Non-`/mcp` requests**: fall through to existing HyperMove site (hypermove.dev/portal + /registry + /docs + /pricing)
- **KV store choice**: Cloudflare KV if migrating to Worker; Vercel KV if staying on Vercel

**Token TTL**: Raven ships 90-day OAuth token + 365-day dynamic-client-registration TTL. **Adopt verbatim.**

## 3. Two-tool MCP surface

### Raven's `search` tool

**Handler**: pure function call to `searchCatalogPage(getCatalog(), { query, kind?, service?, limit? })`. Returns `{ hits, total, truncated, nextSteps }` as both `text` and `structuredContent`.

- `total` = distinct catalog entries the consulted scorer tiers matched (post-filter, pre-paging)
- `truncated` = `total > hits.length`
- `nextSteps` = server-authored hint (restates workflow + envelope rule on every call)
- **Filter validation at tool boundary**: unknown `service` value → zero hits + `nextSteps` naming bad value and valid ones (silent-empty is a footgun — Raven avoids it explicitly)

**Hit anatomy**: `{ id, service, kind, score, tier, description }` + rendered TypeScript signature for operations + `availableSections` for skill hits.

**Compact mode**: signatures over 2,000 chars replaced by stub declarations keeping type name + top-level field names (measured to trim off-target ~26KB pages).

### Raven's `execute` tool

**Handler**: takes `{ code }` as string. Runner is **injected** into `registerTools` by `src/server.ts` (`createExecuteRunner(env)`, one per isolate).

**Per call** (`src/executor/run.ts`):
1. **Normalize** — upstream `normalizeCode` (strips markdown fences, unwraps `export default`, wraps bare statements)
2. **Fresh isolate** — one Dynamic Worker per call via `env.LOADER.load()`; `globalOutbound: null` pinned (any `fetch()`/`connect()` in model code throws); 60s wall-clock timeout
3. **Sandbox globals** (`src/executor/providers.ts`, `buildSandbox`): one namespace global per service with one async fn per cataloged operation (currently 18 + 20 + 12 fns for `lumenloop.*` + `scout.*` + `stellarDocs.*` namespaces) + `codemode.*` discovery global
4. **Per-call host RPC** — every service fn: manifest entry (closure-captured, never model-supplied) → `guard` (`validateArgs` against JSON schema) → adapter dispatch (secrets read from env host-side, model code never sees URL/header/key) → normalize into envelope → `redactSecrets` scrub
5. **Tracing** — sandbox run wrapped in custom `codemode.execute` span (Worker Loader isolates NOT auto-instrumented)
6. **Output hygiene** — 3 budgeted channels (result + logs + error text), each capped at ~6K tokens by default, bounded override 1K-32K
7. **Errors as data** — `isError: true` return, nothing throws across tool boundary

**Adapt for HyperMove**:
- **`search` tool**: same shape, but catalog aggregates Moralis + Alchemy + QuickNode + HyperMove-crawled dApps + n-payment adapter registry (see `02-hypermove-current-state.md` §catalog schema)
- **`execute` tool**: same Cloudflare Worker Dynamic Worker isolate pattern; **but the host-RPC stubs are cross-chain**: `moralis.getTokenBalances(chain, address)` + `alchemy.getContractState(chain, contract, method)` + `quicknode.subscribeEvents(chain, filter)` + `npayment.paidCall(url, price)` — spans multiple providers via adapter normalization
- **Envelope contract**: identical to Raven `{ ok: true, data } | { ok: false, error: { service, kind, message, status?, code?, hint? } }`; `kind` two-way (`"error"` or `"soft-empty"`)
- **Output hygiene**: adopt Raven's 3-channel budget (result + logs + error text) at ~6K tokens; adopt artifact lane at 2 MiB R2 storage for oversized results

## 4. Envelope contract (adopt verbatim)

```typescript
type ServiceResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: {
      service: string;
      kind: "error" | "soft-empty";
      message: string;
      status?: number;
      code?: string;
      hint?: string;
    }}
```

**Key insight**: `kind: "error"` (call failed / bad args) vs `kind: "soft-empty"` (service returned nothing — NOT evidence of absence). This distinction is what makes agent code robust — Raven's LLM-observed failure mode was reading `r.projects` (undefined) instead of `r.data.projects` and then treating the `undefined || []` fallback as legit empty.

**Sandbox-side guard prelude** (`envelopeGuardPrelude` in `src/executor/providers.ts`) wraps every service fn with non-enumerable accessor pairs on each envelope:

| Access | ok: true | ok: false |
|---|---|---|
| GET payload key on envelope (`r.projects`) | **throws**, naming `r.data.projects` | — |
| GET `r.data` | plain data | `undefined` + ONE deduped `[envelope]` console warning naming real error |
| SET (either) | writes through (self-replaces with plain property) | warns once, then writes through |
| `r.error` on ok:true | stays plain `undefined` (the `if (r.error)` pattern keeps working) | — |

Non-enumerable accessors, deliberately NOT a Proxy (Proxies fail Workers RPC serialization). `Object.keys` / spread / JSON stays untouched; only direct wrong-level access trips a trap.

**Adopt verbatim for HyperMove** — same envelope + same guard prelude. Cross-provider consistency depends on this.

## 5. Discovery API (`codemode.*` namespace)

Raven exposes 6 discovery tools inside the sandbox:

| Tool | Purpose |
|---|---|
| `codemode.spec()` | Unified super spec (OpenAPI-3.1-style JSON; `paths` keyed `/{service}/{operation}`; `x-execute` + `x-skill-index` vendor extensions) — served as data via host RPC, never enters agent context unless script returns slices |
| `codemode.search(queryOrOpts)` | Same host-side `searchCatalogPage` mid-script — resolves `{ ok: true, hits, total, truncated }` |
| `codemode.catalog()` | Full manifest as flat data for arbitrary code-grep |
| `codemode.describe(id)` | Canonical detail-on-demand step (exact-match id); operations carry full rendered signature + raw JSON schemas; skills carry `availableSections` |
| `codemode.skill.read(name, { sections? })` | Skill bundle read — sections addressable by slug/heading/`file:` key |
| `codemode.skill.run(name, input)` | Runnable-skill dispatch (host-side first-party runners; NOT sandbox-confined; 30s host deadline) |
| `codemode.artifact.info/read(id)` | Read R2-stored oversized result artifacts (7-day retention; 8 info + 4 read calls per execute) |

**Adopt for HyperMove**:
- `codemode.spec()` — publish HyperMove's unified super spec at `hypermove.dev/mcp/spec.json`
- `codemode.search()` — mid-script search over the aggregated web3 catalog
- `codemode.catalog()` — full manifest flat data for grep
- `codemode.describe(id)` — detail on specific chain / contract / dApp / service
- **NEW `codemode.stream.subscribe(filter)`** — real-time subscription (HyperMove-specific; Raven doesn't have this because Stellar docs are static)
- **NEW `codemode.vector.search(query, k?)`** — vector-search (HyperMove-specific; Raven uses only lexical)
- Skip `codemode.skill.*` initially (Raven has 18 skills + 204 sections; HyperMove starts with 0)

## 6. Scoring pipeline (adapt for hybrid lexical + vector)

Raven uses **3-tier lexical scoring** (vendored from `@cloudflare/codemode` + structural wrappers + set shaping). No vector search — pure lexical.

**HyperMove hybrid approach**:
- **Tier 1 lexical** — copy Raven's `searchCatalogPage` verbatim for exact-match + prefix-match + keyword-blend
- **Tier 2 vector** — if lexical returns fewer than `limit` hits, backfill with vector-search over embedded catalog entries + repo semantic index
- **Tier 3 real-time** — if query mentions specific address/tx-hash/contract, direct Moralis/Alchemy/QuickNode adapter dispatch (no catalog lookup needed)

**Hit tier tagging**: each hit carries `tier: "lexical" | "vector" | "real-time"` so agents understand score comparability boundaries.

**Structural wrappers to adopt**:
1. **Stopword gate-rescue** (`src/catalog/scoring.ts` — Raven's) — entries failing coverage gate rescored with closed-class stopwords removed
2. **Kind weighting** — skill-section entries ×0.75 to prevent 200+ near-duplicate fragments blanketing operations. HyperMove equivalent: **weight docs ×0.75 vs operations to prevent Moralis/Alchemy docs blanketing actual API calls**
3. **Service diversity** — per-service quota (`max(2, ceil(0.4 × limit))`) so one chatty provider doesn't dominate results. HyperMove equivalent: **per-chain quota** so Ethereum results don't blanket the response for cross-chain queries
4. **Keyword blend** — build-time keyword extraction from entry body, scored twice (as-is + with keywords appended), 0.4 damping

## 7. Operating limits (adopt Raven's baseline)

| Area | Raven | HyperMove target |
|---|---|---|
| Execute sandbox | Fresh Dynamic Worker; `globalOutbound: null`; 60s wall-clock | Copy verbatim |
| Result boundary | ~6K tokens (4 chars/token), override 1K-32K | Copy verbatim |
| Logs | 100 lines × 2K chars, then 6K token budget | Copy verbatim |
| Error text | Same 6K budget | Copy verbatim |
| Artifact R2 | 2 MiB max stored body; 7-day retention; 8 info + 4 read reads per execute | Copy verbatim |
| Demo rate limit | 30 chats/hr per user | Change to **10 free queries per rolling 24h** (Pham-specified) |
| OAuth token TTL | 90 days | Copy verbatim |
| Dynamic client registration TTL | 365 days | Copy verbatim |
| Search limit | Default 10, max 50 (MCP path) | Copy verbatim |

## 8. What HyperMove drops from Raven's pattern

- **`codemode.skill.*` initially** — Raven has 18 skills + 204 sections. HyperMove starts with 0 skills; can add later once cross-chain playbooks are worth writing.
- **`codemode.artifact.*` initially** — Raven ships artifact lane for 2 MiB R2 storage of oversized results. HyperMove defers this to v1.1 (nice-to-have, not critical path).
- **Runnable skills (`codemode.skill.run`)** — Raven's first-party host-side runners. HyperMove defers to Q1 2027.
- **`/demo` playground** — Raven has cookie-gated demo at `/demo`. HyperMove can add later; not core to v1.0.

## 9. Build & refresh chain (deterministic catalog rebuild)

Raven's pipeline:
```
scripts/refresh-inventory.mjs (LIVE; only network step)
  → inventory/lumenloop.json + stellar-light.json + stellar-docs.json
scripts/build-catalog.mjs → catalog/manifest.json (offline, deterministic)
scripts/build-super-spec.mjs → specs/super-spec.json
scripts/bundle-skills.mjs → src/skills/bundle.json
```

**Determinism guarantees**: sorted keys, sorted entries, `generatedAt` derived from newest input snapshot (never wall-clock). CI staleness check via `test/catalog.test.ts` — checked-in manifest must match fresh rebuild byte-for-byte.

**Adopt for HyperMove**:
- Daily refresh cron (Cloudflare Workers cron OR Vercel cron) — pull Moralis + Alchemy + QuickNode + HyperMove-crawled dApp inventories
- Build catalog offline + deterministically
- CI drift check
- Version-pin the manifest to prevent silent provider drift

## 10. The composition (verbatim vs adapted per section)

| Component | Copy verbatim from Raven | Adapt for HyperMove | Skip initially |
|---|---|---|---|
| Auth (WorkOS AuthKit + OAuth 2.1) | ✅ | | |
| Envelope contract + guard prelude | ✅ | | |
| Two-tool MCP (`search` + `execute`) | ✅ (tool shape) | Catalog aggregates cross-provider | |
| Execute Cloudflare Worker Dynamic Worker isolate | ✅ | | |
| Discovery API (`codemode.*`) | ✅ (spec + search + catalog + describe) | Add `stream.subscribe` + `vector.search` | Skip `skill.*` initially |
| Scoring pipeline | ✅ (lexical baseline) | Add vector + real-time tiers | |
| Rate limits + operating caps | ✅ (execute 60s + boundary 6K token + logs 100 × 2K) | Change demo → **10 free queries per 24h** | |
| Artifact R2 lane | | | Defer to v1.1 |
| Build & refresh chain (deterministic catalog) | ✅ | Add multi-provider inventory sources | |
| `/demo` playground | | | Defer to v1.1 |

## Sources cited verbatim in this doc

- `github.com/kalepail/stellar-raven/blob/main/ARCHITECTURE.md` — Raven implementation (~12K chars ingested Jul 9)
- `github.com/kalepail/stellar-raven/blob/main/src/auth/gate.ts` — auth 3-layer gate
- `github.com/kalepail/stellar-raven/blob/main/src/executor/run.ts` — execute lifecycle
- `github.com/kalepail/stellar-raven/blob/main/src/catalog/vendor/search-scoring.ts` — vendored lexical scorer
- `github.com/kalepail/stellar-raven/blob/main/src/executor/providers.ts` — sandbox providers + envelope guard
- `github.com/kalepail/stellar-raven/blob/main/src/adapters/types.ts` — envelope contract
- `github.com/kalepail/stellar-raven/blob/main/research/decisions/0003-build-time-exposure-filtering.md` — ADR-0003 exposure filtering

## Cross-references

- HyperMove composability matrix — [`./02-hypermove-current-state.md`](./02-hypermove-current-state.md)
- Gateway design — [`./03-hypermove-mcp-gateway-design.md`](./03-hypermove-mcp-gateway-design.md) (round R3)
- Data feed + search services — [`./04-data-feed-and-search-services.md`](./04-data-feed-and-search-services.md) (round R4)
