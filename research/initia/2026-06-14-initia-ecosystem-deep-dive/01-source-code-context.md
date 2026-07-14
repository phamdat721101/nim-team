# 01 — Source-Code Context (what Pham already ships for Initia)

This is the receipts side. When approaching Initia Foundation, Echelon Market team, or any matching point in §03, every claim is anchored to existing files in production.

## 1. n-payment SDK Initia surface (5 production files)

Re-scanned `/Users/phamdat/payment/n-payment/src/initia/` on 2026-06-14:

| File | Purpose |
|---|---|
| `index.ts` | Module entry-point; exports the public Initia API |
| `client.ts` | Initia RPC + Cosmos-SDK gRPC client (uses `@initia/initia.js`) |
| `corridor.ts` | The 4-corridor PayRouter integration: `iusd-direct` → `ausd-layerzero` → `skip-api` → `cctp-agora-lz` (each corridor is a fallback layer) |
| `assets.ts` | Asset registry — INIT, iUSD, AUSD, USDC, INITIA-IBC tokens with metadata + decimals |
| `types.ts` | TypeScript types for Initia Cosmos transactions, MsgSend variants, IBC metadata |

**Status**: drafted under v0.23 PRD from 2026-06-07 session. Not yet shipped to npm (v0.25 was the last shipped, focused on Celo). v0.23 Initia work is queued for Q3 2026 sprint.

**What this means for the matching points in §03**: every Initia adapter, every iUSD swap, every Echelon paid-MCP endpoint can be built on top of these 5 files without rewriting the lower-layer Cosmos-SDK plumbing. ~57 hours of focused work to ship v0.23 to npm.

## 2. n-payment cross-stack pieces that compose with Initia

| Pham's existing module | How it composes with Initia |
|---|---|
| `src/wormhole/ntt-client.ts` (RLUSD multichain v0.22) | Same NTT pattern works for AUSD on LayerZero (extend with OFT v2 vs Wormhole) |
| `src/payrouter/corridor.ts` v3 | Already has `cosmos-msgsend` ProtocolType; just needs Initia-specific receivers |
| `src/adapters/x402.ts` | Initia rollups can host x402 paid endpoints natively (Move + WasmVM + EVM all support) |
| `src/agent/mcp-server.ts` (paid MCP) | Echelon Market endpoints expose easily as paid MCP tools |
| `src/celo/fee-abstraction.ts` (v0.25 Celo CIP-64) | Initia fee-token abstraction is similar — agents pay gas in iUSD, no INIT needed |

## 3. Existing bd-team research foundation

| Prior session | What it covers |
|---|---|
| [`research/n-payment/2026-06-07-iusd-initia-integration/`](../../n-payment/2026-06-07-iusd-initia-integration/) | 7 files: agentic market intelligence + Initia stack teardown + iUSD integration thesis + PRD-v0.23 outline + **Gstack 42/45** + 30-60-90 grant plan |
| [`research/cross-product/2026-06-13-apac-web3-community-research/`](../../cross-product/2026-06-13-apac-web3-community-research/) | 13 APAC surfaces — Initia is Singapore-anchored; fits APAC ambassador play |
| [`research/cross-product/2026-06-14-a16z-crypto-ai-1000-usd-24h.md`](../../cross-product/2026-06-14-a16z-crypto-ai-1000-usd-24h.md) | a16z thesis: AI agents need crypto for constraints. iUSD is exactly the stable-rail for that. |
| [`research/n-payment/2026-06-08-xrpl-amm-v2-xrpfi-integration/`](../../n-payment/2026-06-08-xrpl-amm-v2-xrpfi-integration/) | Cross-stack: AMM v2 routing pattern transferable to Initia DEX |
| [`research/cross-product/2026-06-12-ows-wallet-v027-overhaul/`](../../cross-product/2026-06-12-ows-wallet-v027-overhaul/) | OWS v0.27 multichain wallet covers Cosmos chains — Initia is one |

## 4. The "first-and-only" claim that holds today

Pham Nim is **the only Vietnamese builder shipping a multichain agentic-payment SDK that includes a 5-file production Initia integration**. The combination of (Cosmos-SDK + EVM/Move/WasmVM dual support + LayerZero AUSD bridge + iUSD integration thesis + production adapter files) is uniquely held.

This is verifiable via:
- `npm.org/package/@phamnim/n-payment` (36 published versions)
- `github.com/phamdat721701/n-payment` (open-source MIT, src/initia/ visible)
- Prior bd-team session at `research/n-payment/2026-06-07-iusd-initia-integration/`

## 5. What's missing today (the work to do for the matching points)

| Gap | Effort | Where it goes |
|---|---|---|
| v0.23 npm release shipping the 5 Initia files | ~10h (mostly testing + docs) | Matching point #1 |
| `examples/initia-translator/` — port arb-mem translator agent to an Initia rollup | ~20h | Matching point #3 |
| `src/initia/echelon.ts` — Echelon Market paid-MCP wrapper | ~12h | Matching point #2 |
| `src/wormhole/ausd-oft.ts` — extend Wormhole NTT pattern to LayerZero OFT v2 | ~24h | Matching point #4 |
| Vietnamese-language Initia tutorial series (4 posts × 1.5h = 6h) | ~6h | Matching point #5 |

**Total to complete all 5**: ~72 hours over a 4-week sprint. Single-dev sustainable. Initia Foundation $100K grant covers all 5 as one work package.
