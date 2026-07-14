# 04 — Data feed + search services (Moralis + Alchemy + QuickNode adapters + Chroma vector-search + real-time streaming)

## §1 — 3-provider adapter design

All 3 adapters live at `n-payment/src/adapters/` (existing pattern) — extends the pre-shipped n-payment `x402.ts` + `mpp.ts` + chain-specific adapter convention.

### Adapter contract (Raven envelope compliance)

Every adapter method returns:
```typescript
type ServiceResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: {
      service: string;      // 'moralis' | 'alchemy' | 'quicknode'
      kind: "error" | "soft-empty";
      message: string;
      status?: number;
      code?: string;
      hint?: string;
    }}
```

Constraints applied to every adapter call:
- Secrets read from env host-side; NEVER passed to sandbox
- Response normalized: 404 / no-data → `{ ok: false, kind: "soft-empty" }` (NOT `error`; distinction matters — see Raven envelope contract)
- Response redacted via `redactSecrets` before returning to sandbox
- Adapter call emits `op` telemetry event (`{ service, method, ok, ms }`) for observability

### Moralis adapter (`n-payment/src/adapters/moralis.ts` — NEW; ~800 LOC)

**Positioning**: Primary adapter — 30+ chains, "Real-Time Crypto Data for AI Agents", no existing MCP layer → partnership white-space.

**Endpoint base**: `https://deep-index.moralis.io/api/v2.2/`

**Methods to implement (~15 canonical operations)**:

| Method | Underlying Moralis endpoint | Tier |
|---|---|---|
| `getTokenBalances(chain, address)` | `/wallets/{address}/tokens` | T1 |
| `getWalletTxns(chain, address, limit?, cursor?)` | `/wallets/{address}/history` | T1 |
| `getTokenPrice(chain, tokenAddress)` | `/erc20/{token}/price` | T1 |
| `getNftHoldings(chain, address)` | `/wallets/{address}/nfts` | T1 |
| `getContractLogs(chain, contract, topic?, fromBlock?, toBlock?)` | `/{contract}/logs` | T1 |
| `getBlock(chain, blockNumber)` | `/block/{blockNumber}` | T1 |
| `getTx(chain, txHash)` | `/transaction/{txHash}` | T1 |
| `getTokenMetadata(chain, tokenAddress)` | `/erc20/metadata` | T1 |
| `resolveEns(name)` | `/resolve/ens/{name}` | T1 |
| `streamNewBlocks(chain, callback)` | Moralis Streams API webhook | T2 |
| `streamContractEvents(chain, contract, topic, callback)` | Moralis Streams API webhook | T2 |
| `streamWalletActivity(chain, address, callback)` | Moralis Streams API webhook | T2 |
| `getWalletProfitLoss(chain, address, fromDate?)` | `/wallets/{address}/profitability/summary` | T1 |
| `getTopTokenHolders(chain, tokenAddress)` | `/erc20/{token}/holders` | T1 |
| `getTokenTransfers(chain, tokenAddress, limit?)` | `/erc20/{token}/transfers` | T1 |

**Chains supported** (via Moralis chain-id param): `ethereum`, `base`, `arbitrum`, `optimism`, `polygon`, `bnb`, `avalanche`, `solana`, `bitcoin`, `stellar`, `xrpl` (via wrapping), and ~20 more.

**Rate limits**: Moralis Pro tier = 25 RPS; Business tier = 100 RPS. HyperMove adapter should implement retry-with-backoff + circuit-breaker (via existing HyperMove `sentinel/` module from HM2 planned Sep 1-30).

### Alchemy adapter (`n-payment/src/adapters/alchemy.ts` — NEW; ~500 LOC)

**Positioning**: EVM-focused fallback with best-in-class RPC + debug + trace. Alchemy already ships own MCP server (Jul 2026); HyperMove wraps Alchemy's data primitives + adds cross-provider routing.

**Endpoint base**: `https://{chain}-mainnet.g.alchemy.com/v2/{API_KEY}`

**Methods to implement (~10 canonical)**:

| Method | Underlying Alchemy endpoint | Tier |
|---|---|---|
| `getContractState(chain, contract, method, args)` | `eth_call` | T1 |
| `getNftOwners(chain, contract, tokenId?)` | `getOwnersForContract` | T1 |
| `getTransactionReceipt(chain, txHash)` | `eth_getTransactionReceipt` | T1 |
| `getEnhancedTxns(chain, address, category?)` | `alchemy_getAssetTransfers` | T1 |
| `notifySubscribe(chain, filter, webhookUrl)` | Notify API | T2 |
| `debugCallTrace(chain, txHash)` | `debug_traceCall` | T2 (compute-heavy) |
| `simulateTransaction(chain, tx)` | `alchemy_simulate` | T2 |
| `getBlockNumber(chain)` | `eth_blockNumber` | T1 |
| `getBalance(chain, address, blockTag?)` | `eth_getBalance` | T1 |
| `getGasPrice(chain)` | `eth_gasPrice` | T1 |

**Chains supported**: `ethereum`, `base`, `arbitrum`, `optimism`, `polygon`, `starknet`, `zksync`, `mantle`, `linea`, `blast`, etc. (EVM-focused).

### QuickNode adapter (`n-payment/src/adapters/quicknode.ts` — NEW; ~500 LOC)

**Positioning**: High-throughput streaming fallback. QuickNode ships own MCP server (Jul 2026); HyperMove wraps + adds unified endpoint pattern.

**Endpoint base**: `https://{ENDPOINT_NAME}.quiknode.pro/{API_KEY}/`

**Methods to implement (~8 canonical)**:

| Method | Underlying QuickNode endpoint | Tier |
|---|---|---|
| `streamEvents(chain, filter)` | Streams API (WebSocket) | T2 |
| `getTokenHolders(chain, tokenAddress)` | QuickNode Add-on | T1 |
| `getNftMetadata(chain, contract, tokenId)` | QuickNode Add-on | T1 |
| `getTransactionsByAddress(chain, address, limit?)` | Custom RPC | T1 |
| `subscribeLogs(chain, filter)` | Streams API (WebSocket) | T2 |
| `getFunctionSelectors(chain, contract)` | QuickNode Add-on (4byte lookup) | T1 |
| `getTokenPrices(chain, tokenAddresses)` | Price API Add-on | T1 |
| `queryOnChainSql(chain, sqlQuery)` | Onchain Data Access API (like Dune) | T2 |

**Chains supported**: All major L1/L2 (Ethereum, Solana, Bitcoin, TON, Polygon, Base, Arbitrum, Optimism, etc.).

### Router logic: which adapter serves which call

`hypermove-app/src/lib/adapter-router.ts` (NEW; ~200 LOC):

```typescript
interface RouteDecision {
  primary: 'moralis' | 'alchemy' | 'quicknode';
  fallback: Array<'moralis' | 'alchemy' | 'quicknode'>;
  chain: string;
  reason: string;
}

function routeAdapter(method: string, chain: string): RouteDecision {
  // 1. Chain-specific routing (Solana → Moralis primary; non-EVM → Moralis/QuickNode)
  if (chain === 'solana' || chain === 'bitcoin' || chain === 'ton') {
    return { primary: 'moralis', fallback: ['quicknode'], chain, reason: 'non-EVM chain best served by Moralis' };
  }
  
  // 2. Method-specific routing
  if (method.startsWith('debug_') || method.includes('trace')) {
    return { primary: 'alchemy', fallback: ['quicknode'], chain, reason: 'debug/trace primitives best on Alchemy' };
  }
  if (method.includes('stream') || method.includes('subscribe')) {
    return { primary: 'quicknode', fallback: ['moralis'], chain, reason: 'streaming primitives best on QuickNode' };
  }
  if (method.includes('nft') || method.includes('token')) {
    return { primary: 'moralis', fallback: ['alchemy'], chain, reason: 'NFT/token analytics best on Moralis' };
  }
  
  // 3. Default: Alchemy for EVM chains
  return { primary: 'alchemy', fallback: ['moralis', 'quicknode'], chain, reason: 'default EVM-chain adapter' };
}
```

**Fallback behavior**: primary adapter fails → try fallback[0] → fallback[1]. If ALL fail, return `{ ok: false, kind: "soft-empty", hint: "All 3 providers failed; retry after backoff" }`.

## §2 — Vector search backend (Chroma vs pgvector)

### Decision: pgvector (primary) with Chroma as backup

**Reasoning**:
- **pgvector** — Postgres-native; if HyperMove already uses Postgres/Neon/Vercel Postgres, pgvector = zero new infrastructure. HNSW index performance matches Chroma.
- **Chroma** — dedicated vector DB; better for high-volume vector ops; more complex to operate. Backup if pgvector performance issues.

**Migration path if HyperMove is on Cloudflare D1 (SQLite)**: use **Cloudflare Vectorize** — cheap ($0.04/M queries), serverless, HNSW-adjacent.

### Schema (already scoped in R3 §4)

```sql
CREATE INDEX ON mcp_catalog USING hnsw (embedding vector_cosine_ops);
```

`embedding` column is `VECTOR(1024)` for bge-large-en output dim.

## §3 — Embeddings pipeline

### Model choice

- **Primary**: **bge-large-en-v1.5** (open-source, 1024-dim, best-in-class for English retrieval, self-hostable via ONNX Runtime)
- **Code semantic**: **Voyage AI code-2** (`voyage-code-2` model; 1536-dim; better than open-source for code semantic queries)
- **Fallback**: OpenAI `text-embedding-3-small` (1536-dim; API-based; use if self-hosting bge fails)

### Cost math

**bge-large-en (self-hosted)**:
- Runs on CPU or 1× T4 GPU
- Batch size 32; ~50ms per batch on T4; ~2K docs/sec throughput
- **Hosting cost**: ~$50/mo (Vercel Serverless Function OR Modal.com hosted inference)
- Cost per 1K embeddings: **~$0.001**

**voyage-code-2 (API-based)**:
- $0.10 per 1M tokens
- ~50 tokens per code snippet
- Cost per 1K embeddings: **~$0.005**

**Total embeddings cost projection**: at 100K catalog entries + weekly re-index = **~$5-15/mo**. Negligible.

### Refresh cadence

- **Daily refresh cron** (03:00 UTC) — pull latest inventory from Moralis + Alchemy + QuickNode + HyperMove-crawled dApps → rebuild embeddings for new/changed entries only
- **Weekly full re-index** (Sunday 04:00 UTC) — full re-embedding to catch drift + upgrade to newer model version if released
- **On-demand ingestion** — new dApp scanned via `/api/scan` → embedding computed inline; catalog entry live in <60s

## §4 — Real-time streaming injection

### Architecture

Three streaming sources feed into HyperMove:

1. **Moralis Streams API** — WebSocket subscription to `new-blocks`, `contract-events`, `wallet-activity`; feeds into `mcp_catalog` real-time signals + `codemode.stream.subscribe` T2 tool
2. **Alchemy Notify API** — webhooks for address activity, contract events, block gas thresholds; same feed
3. **QuickNode Streams** — WebSocket subscriptions; complementary coverage where Moralis/Alchemy miss

### Streaming layer implementation

`hypermove-app/src/lib/streams/` (NEW):

```
streams/
├── moralis-stream.ts    (~200 LOC — WebSocket client + reconnect logic)
├── alchemy-notify.ts    (~150 LOC — webhook handler)
├── quicknode-stream.ts  (~200 LOC — WebSocket client)
└── stream-aggregator.ts (~150 LOC — normalizes 3 streams into single event bus)
```

### Real-time refresh loop

- Streams fire → events enter `stream-aggregator.ts` → normalized into envelope shape
- Every 5 minutes: cron rebuilds `mcp_catalog` real-time-tagged entries (block heights, latest txns, wallet balances)
- Vector index updates via delta-refresh (only re-embed entries with changed content)
- Agent calling `codemode.stream.subscribe(filter)` gets pushed events in real-time via streamable HTTP transport

### Sub-tool: `codemode.stream.subscribe(filter)` (T2 tier)

**Filter shape**:
```typescript
type StreamFilter = {
  chain: string;
  event_type: 'new-block' | 'contract-event' | 'wallet-activity' | 'price-change';
  address?: string;
  contract?: string;
  topic?: string;
  min_amount?: string;
  duration_seconds?: number;  // subscription window; max 3600
};
```

**Response shape** (streamable HTTP SSE):
```
data: {"ok":true,"data":{"event":"contract-event","chain":"base","block":123456,"tx":"0x...","logs":[...]}}
data: {"ok":true,"data":{"event":"contract-event","chain":"base","block":123457,"tx":"0x...","logs":[...]}}
...
data: {"ok":true,"data":{"event":"subscription-closed","reason":"duration-expired"}}
```

## §5 — Hybrid scoring pipeline (lexical + vector + real-time)

Extends Raven's 3-tier lexical scoring with 2 additional tiers:

### Tier 1: Lexical (Raven baseline; copied verbatim)
- Vendored `search-scoring.ts` from `@cloudflare/codemode`
- Field weights: id 12, name 10, service 8, description 5, kind 2
- Coverage gate: 100% for ≤2-token queries; 60% otherwise
- Kind weighting: docs ×0.75; per-chain quota diversity
- Result: hit + `tier: "lexical"` + score

### Tier 2: Vector (NEW)
- If Tier 1 returns fewer than `limit` hits, backfill with vector search
- Compute embedding of query via bge-large-en
- pgvector HNSW cosine similarity search over `mcp_catalog.embedding` column
- Return top-K where K = `limit - tier1_hits.length`
- Result: hit + `tier: "vector"` + score (0.0-1.0 cosine similarity)

### Tier 3: Real-time (NEW)
- If query mentions specific `chain + address` / `chain + tx-hash` / `chain + contract`, direct adapter dispatch (no catalog lookup)
- Bypasses lexical + vector; queries Moralis/Alchemy/QuickNode live
- Result: hit + `tier: "real-time"` + freshness metadata

### Hit tier disambiguation

Each hit carries `tier` field so agents understand score comparability:
- Lexical scores range 0-100+ (weighted sum)
- Vector scores range 0.0-1.0 (cosine similarity)
- Real-time hits have no numeric score (freshness + direct-fetch)

**Cross-tier ordering**: response returns tier-1 first, tier-2 backfill, tier-3 real-time as separate section (never mixed by score).

## §6 — Search tool + vector.search tool + stream.subscribe tool (canonical spec)

### `search(query, filters?)` — top-level T1 tool

```typescript
type SearchInput = {
  query: string;             // free-text query
  kind?: 'operation' | 'stream' | 'dapp' | 'doc' | 'contract';
  service?: 'moralis' | 'alchemy' | 'quicknode' | 'hypermove' | 'npayment';
  chain?: string;
  limit?: number;            // default 10; max 50
  include_vector?: boolean;  // default true; false for lexical-only
  include_realtime?: boolean; // default false; true if query has specific address/tx
};

type SearchOutput = {
  hits: Array<{
    id: string;
    service: string;
    chain?: string;
    kind: string;
    score: number;
    tier: 'lexical' | 'vector' | 'real-time';
    description: string;
    signature?: string;  // TypeScript signature for operations
    metadata?: unknown;
  }>;
  total: number;
  truncated: boolean;
  nextSteps: string;  // server-authored hint
};
```

### `codemode.vector.search(query, k?)` — T3 tool (mid-execute)

Same input as `search` but pure vector (no lexical baseline). Returns top-K semantically-similar entries.

### `codemode.stream.subscribe(filter)` — T2 tool (mid-execute)

See §4 above for filter + response shape.

## §7 — Failure modes for data services

| Failure | Impact | Recovery |
|---|---|---|
| Moralis API 500 | T1 read queries fail for chain X | Adapter router auto-switches to Alchemy or QuickNode; if all fail, returns `{ ok: false, kind: "soft-empty" }` |
| Moralis rate limit hit | T1 queries throttle | Circuit-breaker (via Sentinel from HM2) opens for 30s; fall back to Alchemy/QuickNode |
| Alchemy WebSocket disconnect | T2 stream broken mid-subscription | Reconnect with exponential backoff (5s, 15s, 30s, 60s); send `{ event: "reconnected" }` event; agent resubscribes if needed |
| Vector DB full / slow | T3 vector queries degrade | Return lexical-only results with `tier: "lexical"` + `hint: "vector-search-unavailable"`; charge T1 rate |
| Embedding pipeline stalls | New catalog entries missing from vector index for hours | Lexical still works; vector queries return stale results; ops alert fires after 2h delay |
| Cross-provider inconsistency | Same address returns different balance from Moralis vs Alchemy | Return response with `hint: "provider-disagreement"; primary source: moralis"`; agent can request specific provider via `service:` filter |

## §8 — Effort ledger for data feed + search services

| Module | Hours |
|---|---|
| Moralis adapter (~800 LOC) | 10 |
| Alchemy adapter (~500 LOC) | 6 |
| QuickNode adapter (~500 LOC) | 6 |
| Adapter router | 4 |
| Vector search backend (pgvector + Chroma fallback) | 10 |
| Embeddings pipeline (bge + voyage + refresh cron) | 8 |
| Real-time streaming layer | 12 |
| Hybrid scoring integration | 6 |
| `codemode.stream.subscribe` + `codemode.vector.search` tools | 6 |
| Tests + smoke | 8 |
| **Total** | **~76h** |

**Fits inside Week 2-4 (Nov 10-30) of the 40-day sprint.**

## Cross-references

- Raven pattern digest — [`./01-raven-model-deep-dive.md`](./01-raven-model-deep-dive.md)
- HyperMove + n-payment composability matrix — [`./02-hypermove-current-state.md`](./02-hypermove-current-state.md)
- Main gateway design — [`./03-hypermove-mcp-gateway-design.md`](./03-hypermove-mcp-gateway-design.md)
- Gstack + pre-mortem + sprint plan — [`./05-gstack-pre-mortem-sprint-plan.md`](./05-gstack-pre-mortem-sprint-plan.md) (round R5)
