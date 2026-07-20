# 01 — HyperMove MCP v2.0 current state + the 6-gap map

*Grounded read of `hypermove-app/src/lib/mcp/` (21 files, read this session), `docs/prd/mcp-gateway-v2.md`, `public/.well-known/webmcp.json`.*

## What is shipped (MCP v2.0, ON by default)

**Transport / protocol** — real MCP server via `@modelcontextprotocol/sdk` + `mcp-handler`, Streamable HTTP, `protocolVersion: 2025-03-26`, at `/api/mcp`. Master flag `FEATURE_HYPERMOVE_MCP_GATEWAY_V1` (ON) + 7 sub-flags.

**Tool registry (`tools.ts`)** — the single public surface. 15 tools, each declares a `tier` (`t1_read` $0.001 / `t2_realtime` $0.01 / `t3_vector` $0.10), `inputSchema`, `handler`, optional `unmetered`:
`search` (hybrid lexical+vector) · `codemode.vector.search` · `codemode.spec` · `codemode.catalog` · `codemode.describe` · `codemode.payments.networks` · `payments.settle` · `payments.status` · `data.call` · `news.search`/`.digest`/`.insight` · `insight.roadmap` · `ideas.generate` · `skillify` · skill tools.

**Data adapters (`providers/real.ts`)** — one shared `HttpProvider` base (fetch + normalize + `redact()` secrets + mock-fallback), routed by `providers/router.ts`, dispatched via `buildRouter().dispatch({chain,method,params})` with `ok`/`softEmpty`/`fail` envelope:
- **EVM** — Moralis (`getTokenBalances`/`getWalletTxns`/`getTokenPrice`/`getNftHoldings`/`getTokenTransfers`/`getTopTokenHolders`), Alchemy (`getGasPrice`/`getBlock`/`getTransactionReceipt`/`getContractState`), QuickNode (`getTx`/`getBlock`). `EVM_CHAIN_IDS` = ethereum, base, arbitrum, optimism, polygon, bnb, avalanche.
- **Stellar** — keyless Horizon + Soroban (`getAccount`/`getPayments`/`getAccountTxns`/`getOrderBook`/`getAssets`/`getLatestLedger`/`getEvents`).
- **XRPL** — keyless public JSON-RPC via xrplcluster.com: `xrplAccountInfo`/`xrplAccountTx`/`xrplAccountOffers`/`xrplBookOffers`/`xrplAmmInfo`/`xrplTx`/`xrplLedger` — **7 generic ledger reads, nothing XRPL-builder-specific.**

**Settlement (`npayment-rails.ts`)** — real x402 EIP-3009 `transferWithAuthorization` from a facilitator wallet on **base / base-sepolia / arbitrum / optimism / polygon** (native USDC) + **XRPL RLUSD via T54 `XrplFacilitatorClient`** (buyer signs, facilitator relays, invoice-bound, binds payTo=treasury / asset=RLUSD / amount). Mock rail NEVER grants a paid session in prod.

**XRPL corpus (`xrpl-sources.ts`)** — 18 curated resources (MPT XLS-33, XLS-65 vault, XLS-66 lending, XLS-80 permissioned domains, XLS-70 credentials, XLS-56 batch, AMM, x402-on-XRPL, T54 facilitator, RLUSD guide, xrpl.js, rippled, FXRP) powering a **FREE `xrpl-search` skill — search-only, NOT live on-chain data.** 7-domain allowlist includes `dev.flare.network/fxrp` + `docs.t54.ai`.

**Platform layer (`FEATURE_HM_PLATFORM`)** — `lib/observability` (`wrapAgentEndpoint`), `lib/sentinel`, `lib/security/guard`, `lib/harness`. `.well-known/webmcp.json` v2.0. `n-payment@0.29.1` dynamic import.

## The 6-gap map (the v3.0 upgrade target)

| # | Gap | Evidence | Severity |
|---|-----|----------|----------|
| **G1** | **Flare = ZERO data adapter** | `dev.flare.network/fxrp` is only in the search allowlist + 1 corpus entry. No `createFlare()`, no `flare` in `EVM_CHAIN_IDS`, no FTSO/FDC/FAssets/FCC methods. | 🔴 biggest greenfield — a free 1000-feed decentralized oracle unexposed |
| **G2** | **GOAT = ZERO data adapter + ZERO settlement rail** | No `createGoat()`, no goat in the settlement `USDC` map, no GOAT methods — despite GOAT being HyperMove's **funder** (2nd AI Builder Grant, verified goat.network/news/meet-hypermove) and n-payment shipping a production `goat/` module (paths+acquisition+lending+identity). | 🔴 funder's chain absent from the funded product |
| **G3** | **XRPL adapter is shallow** | 7 generic reads only (`account_info`/`tx`/`offers`/`book`/`amm`/`tx`/`ledger`). No MPT issuance state, no XLS-65 vault / XLS-66 lending state, no amendment-vote status, no RLUSD-vs-XRP settlement decision, no x402/T54 facilitator status, no RWA/stablecoin landscape. The rich corpus is docs-search only. | 🟠 the chain HyperMove knows best, under-served |
| **G4** | **No synthesis tier (builder brief)** | `insight.roadmap`/`ideas.generate` exist but are generic + news-grounded, not chain-state-grounded. There is no primitive that composes *live reads + corpus + news* into a decision-ready per-chain builder brief. | 🟠 the user's core ask — "output for a web3 builder" |
| **G5** | **No settlement-asset choice** | XRPL settlement hard-defaults to RLUSD; no `asset: XRP \| RLUSD` per-call choice despite workspace Rule #33 (agentic settlement rotating RLUSD → native XRP for high-frequency micropayments). | 🟡 a shipped-research finding not yet in product |
| **G6** | **Spec + surface underuse** | On `protocolVersion 2025-03-26` (stable is 2025-06-18; RC 2026-07-28 adds Tasks + MCP Apps + Extensions). Everything exposed as *tools*; MCP **resources** (subscribable live state) + **prompts** (builder-brief templates) unused. | 🟡 leaving standard MCP primitives on the table |

## What is REUSABLE (why v3.0 is a wire-up, not a rewrite)

- The `HttpProvider` base + `keyless` mode + `redact` + mock-fallback = **Flare + GOAT adapters are new configs on the existing base**, not new infrastructure. FTSO feeds are free/keyless on Flare → perfect fit for the `keyless: true` path.
- `buildRouter().dispatch` already routes by chain prefix → add `flare`→flare, `goat`→goat.
- `npayment-rails.ts` already has the EVM path + the XRPL/T54 path → **GOAT is EVM-compatible (goat-geth)** so the GOAT rail is a new entry in the `USDC` map + resolver (~1 config change), and n-payment already ships the `goat/` module.
- `catalog.ts` `METHOD_MANIFEST` is the single place to register new methods → they become searchable + spec'd for free.
- `tools.ts` `getTools()` + sub-flags = new tools ship behind flags, byte-identical rollback.
- `xrpl-sources.ts` is the template for `flare-sources.ts` + `goat-sources.ts` corpora.

**Net: ~70% of the v3.0 surface composes existing seams. The work is 2 new provider configs, 1 new settlement-rail entry, ~3 chain-specific method tables, 3 corpus files, 1 synthesis primitive, and the resource/prompt exposure — not a new gateway.**
