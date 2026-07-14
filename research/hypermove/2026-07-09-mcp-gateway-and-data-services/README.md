# Session — HyperMove MCP Gateway v1.0: Cross-chain Web3 MCP Endpoint + Data Feed + Vector Search

**Date:** 2026-07-09 (Thursday evening)
**Topic:** [HyperMove](../README.md)
**Owner:** Pham (BD/builder)
**Size:** L (Gstack-scored proposal + Raven-pattern adaptation + n-payment integration + data-services design; ~1,100 lines / 6 files / split into 5 micro-rounds)
**Methodology:** HyperMove + n-payment source-code re-scan + Raven ARCHITECTURE.md deep-dive (12K-char full ingest) + AutoResearch (web3 data landscape Jul 2026: Alchemy MCP + QuickNode MCP + Moralis + ChromaDB + pgvector + Pinecone) + Gstack 15-frame + pre-mortem
**Prior anchors**:
- Today's Stellar daily: [`../../stellar/daily/2026-07-09-stellar-briefing.md`](../../stellar/daily/2026-07-09-stellar-briefing.md) — Stellar Raven ingest + K2 build-with-products
- HyperMove iOS-concept v2.0 (Jul 8): [`../2026-07-08-ios-concept-error-handler-prds/`](../2026-07-08-ios-concept-error-handler-prds/) — 5-sub-PRD package (HM1-HM5) Sep 1-30 sprint; observability + Sentinel + agentjacking defense
- HyperMove Custom MCP (Jul 6): [`../2026-07-06-custom-mcp-integration/`](../2026-07-06-custom-mcp-integration/) — MCP Apps SEP-1865 integration
- n-payment revenue deep-dive (Jun 29): [`../../n-payment/2026-06-29-full-architecture-and-revenue-deep-dive/`](../../n-payment/2026-06-29-full-architecture-and-revenue-deep-dive/) — federator + paid-tool primitives
- OpenX-S training pipeline (today Jul 9): [`../../openx/2026-07-09-openx-s-agent-training-pipeline/`](../../openx/2026-07-09-openx-s-agent-training-pipeline/) — Raven integration as OpenX-S grounding

## Locked defaults (per user approval "R1")

- **Subdomain**: `hypermove.dev/mcp` (simpler than `raven.hypermove.dev/mcp`; matches existing HyperMove `/api/mcp` route)
- **Pricing model**: **Tiered** — $0.001 per read query + $0.01 per real-time-data query + $0.10 per vector-search query; **10 free queries per authenticated user** before metering begins
- **Sprint window**: **Nov 3 - Dec 12 2026** (post-HyperMove v2.0 Sep 1-30 Sentinel + post-n-payment v0.30 Sep 21 + post-OpenX-S training Oct 21 ships)
- **First data partner**: **Moralis** (30+ chains + "Real-Time Crypto Data for AI Agents" positioning + no existing MCP layer = partnership white-space)

## The one-line concept

**HyperMove hosts a single MCP endpoint at `hypermove.dev/mcp` exposing 2 canonical tools (search + execute) over a unified cross-chain web3 catalog aggregating Moralis + Alchemy + QuickNode + n-payment SDK's chain rails + real-time blockchain data + vector-searched Web3 project index — WorkOS-style OAuth auth, free for 10 queries per authenticated user, then metered $0.001-$0.10 per query via n-payment SDK's x402 + MPP adapters.**

## Files in this session (5 micro-rounds)

| # | File | Purpose | Round | Read time |
|---|------|---------|-------|-----------|
| 0 | [`00-tldr.md`](./00-tldr.md) | 2-min exec summary + 5 asks + locked sentence | R1 | 3 min |
| 1 | [`01-raven-model-deep-dive.md`](./01-raven-model-deep-dive.md) | Full 12K-char Raven ARCHITECTURE.md digest: 2-tool + auth + envelope + scoring + limits | R2 | 10 min |
| 2 | [`02-hypermove-current-state.md`](./02-hypermove-current-state.md) | HyperMove `/api/mcp` + `/api/paid-endpoint` + n-payment SDK primitives (mcp-server.ts + paid-tool.ts + mpp.ts + x402.ts) composability matrix | R2 | 6 min |
| 3 | [`03-hypermove-mcp-gateway-design.md`](./03-hypermove-mcp-gateway-design.md) | Auth-key flow (WorkOS-style) + 10-free-then-charge + n-payment x402/MPP integration + rate limits + rollback contract | R3 | 15 min |
| 4 | [`04-data-feed-and-search-services.md`](./04-data-feed-and-search-services.md) | Real-time blockchain data (Moralis + Alchemy + QuickNode adapter pattern) + vector-search (Chroma/pgvector) + search tool design | R4 | 8 min |
| 5 | [`05-gstack-pre-mortem-sprint-plan.md`](./05-gstack-pre-mortem-sprint-plan.md) | Gstack 44/45 target + 5 Tigers + 30-day sprint Nov 3 - Dec 12 + workspace updates | R5 | 6 min |

## Headline takeaways

1. **~80% of the required composition already exists**: HyperMove has `/api/mcp` + `/api/paid-endpoint` routes; n-payment SDK ships `mcp-server.ts` + `paid-tool.ts` + `mpp.ts` + `x402.ts` in production. This is a **wire-up + polish sprint, not a new primitive build**.
2. **Raven pattern IS the canonical 2026 MCP gateway shape**: 2-tool (search + execute) + WorkOS OAuth + envelope contract + Cloudflare Workers isolate + artifact lane for oversized results. HyperMove copies this pattern verbatim for cross-chain web3 data.
3. **Empty seat identified**: Alchemy MCP is Alchemy-only; QuickNode MCP is QuickNode-only; Moralis has no MCP; no cross-chain unified web3 MCP gateway exists. HyperMove fills the aggregation layer.
4. **Tiered pricing is the killer feature vs Alchemy/QuickNode**: they charge SaaS subscriptions; HyperMove charges $0.001-$0.10 per query via x402/MPP micro-payments — no lock-in, no minimum, pay-per-value.
5. **Vector-search + real-time data = the differentiator vs Raven**: Raven is Stellar-only + docs-focused; HyperMove adds real-time blockchain state + vector-indexed project catalog + cross-chain composability.

## Q3-Q4 pipeline impact

- **12-mo ARR target ~$100-200K weighted**: HyperMove Enterprise tier ($99-499/mo per HyperMove v2.0 Sep sprint) + per-query platform fee (5% of x402/MPP flow through the gateway) + data-provider revenue-share partnerships
- **Cross-workspace multiplier**: XRPL AI Hub 800K+ tx cohort discovers HyperMove MCP as data source; OpenX-S agent training pipeline (today Jul 9 session) mounts HyperMove MCP for grounding data alongside Raven; drives structural distribution
- **Combined workspace unified pipeline sustained** ~$1.30M floor / ~$2.82M with-pilots + $100-200K net-new HyperMove-MCP-gateway uplift

## The 3 concrete asks

1. **Approve R2-R5 rounds** to complete the session package
2. **Moralis partnership warm-outreach** — DM Moralis DevRel proposing HyperMove as their agent-facing MCP layer (approval-required per `communications.md`)
3. **Sprint window lock**: Nov 3 - Dec 12 2026 (~40 days; ~120h Pham time = ~3h/day within 60h/wk cap)

## Cross-references

- Raven ARCHITECTURE.md — [github.com/kalepail/stellar-raven/blob/main/ARCHITECTURE.md](https://github.com/kalepail/stellar-raven/blob/main/ARCHITECTURE.md)
- HyperMove source: `/Users/phamdat/hypermove/hypermove-app/` — 8 `/api` routes + 12 lib files
- n-payment source: `/Users/phamdat/payment/n-payment/src/` — `agent/mcp-server.ts` + `agent/paid-tool.ts` + `adapters/mpp.ts` + `adapters/x402.ts` in production
- Moralis + Alchemy MCP + QuickNode MCP — canonical web3 data providers (Jul 2026 landscape)
- ChromaDB + pgvector + Pinecone — canonical vector-search backends for MCP RAG
- Today's Stellar Raven K2 PR sister move — [`../../stellar/daily/01-2026-07-09-build-with-all-products.md`](../../stellar/daily/01-2026-07-09-build-with-all-products.md)

## Sources fetched Jul 9 2026 for this session

- [github.com/kalepail/stellar-raven/blob/main/ARCHITECTURE.md](https://github.com/kalepail/stellar-raven/blob/main/ARCHITECTURE.md) — canonical Raven implementation architecture (~12K chars ingested)
- [alchemy.com](https://www.alchemy.com/) — Alchemy MCP + CLI + Skills (production Jul 2026)
- [quicknode.com/guides/ai/quicknode-mcp](https://www.quicknode.com/guides/ai/quicknode-mcp) — QuickNode MCP for endpoints + billing + analytics
- [moralis.io/web3](https://moralis.io/web3) — "Real-Time Crypto Data for AI Agents" positioning (no MCP layer yet)
- [markaicode.com — MCP Architecture with Chroma production design](https://markaicode.com/architecture/mcp-architecture-with-chroma/) — 3-tier RAG topology
- [docs.nvidia.com/rag/latest/mcp.html](https://docs.nvidia.com/rag/latest/mcp.html) — FastMCP adapter pattern (sse + streamable_http + stdio)
- [blockchain-council.org — MCP vs RAG vs Skills](https://www.blockchain-council.org/claude-ai/mcp-vs-rag-vs-skills/) — canonical positioning
