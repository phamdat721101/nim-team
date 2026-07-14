# HyperMove × Custom MCP integration — Jul 6, 2026

**Session date:** 2026-07-06
**Topic:** HyperMove
**Owner:** Pham (BD/builder)
**Gstack aggregate:** 43/45 → workspace top-tier ship-ready (ties Venice v0.27 + OpenLoop v0.1 + arb-loop heavy + PRD-U OpenX v2 + Jul 3 GTM Funnel).

## Locked one-line

*"HyperMove is the only web3 connectivity + payment-rails surface where every dApp's tools are simultaneously (a) a real x402-paid MCP built on n-payment's production JSON-RPC server, (b) an interactive iframe widget rendered inside Claude / ChatGPT / Cursor via the January 2026 MCP Apps extension, and (c) discoverable via Claude's dynamic MCP registry search + submitted to all three stores in the same week — composing five primitives (n-payment 27-chain rail + MCP Apps SEP-1865 widget + WebMCP browser API + Manifest-style store submission + Vietnamese-DevRel channel) that no incumbent stack (Coinbase Base MCP, Stripe MPP, Manifest Cloud) ships together."*

## Session doc map

| # | File | What it covers | Lines |
|---|---|---|---|
| — | `README.md` | This map | 60 |
| 00 | [`00-tldr.md`](./00-tldr.md) | 2-min executive summary + ship/skip decision framework | 140 |
| 01 | [`01-source-code-context.md`](./01-source-code-context.md) | HyperMove state Jul 4 + n-payment v0.29.1 + supporting stacks + the 90-line mock-MCP gap | 180 |
| 02 | [`02-video-deep-dive.md`](./02-video-deep-dive.md) | Pedro (Manifest) MCP Apps talk teardown — 8 primitives + store distribution + dynamic discovery | 220 |
| 03 | [`03-market-state-jul-2026.md`](./03-market-state-jul-2026.md) | AutoResearch 8-sweep: MCP Apps state, 3 stores, dynamic discovery, x402 165M-tx cohort, Chrome WebMCP, competitor teardown, empty quadrant | 250 |
| 04 | [`04-design-candidates.md`](./04-design-candidates.md) | 7 candidate integration designs (D1-D7) with Gstack 15-frame scoring | 240 |
| 05 | [`05-locked-play-and-sprint.md`](./05-locked-play-and-sprint.md) | Locked A1-A4 anchors + 3-week sprint Jul 13 – Aug 3 + KPIs + rollback | 200 |
| 06 | [`06-implementation-tasks.md`](./06-implementation-tasks.md) | 42 bite-sized tasks T-01 → T-42 with file paths + acceptance criteria + day-by-day calendar | 260 |
| 07 | [`07-pre-mortem.md`](./07-pre-mortem.md) | 5 Tigers + 5 Paper Tigers + 5 Elephants stress test + ship-gate criteria | 180 |

**Total:** ~1 730 lines across 9 files.

## Source

Brain-skill ingest of YouTube `sAOBXCDiDOs` (Pedro, co-founder Manifest / MnpAct, "MCP Apps: primitives, distribution, why you should care") at [`_ingest/2026-07-06-www-youtube-com-watch/`](../../../_ingest/2026-07-06-www-youtube-com-watch/) — 1 chunk, 24 851 chars, transcript captured verbatim.

## Cross-links to prior sessions

- 2026-06-23 [`../2026-06-23-hypermove-product-brief.md`](../../cross-product/2026-06-23-hypermove-product-brief.md) — original HyperMove product brief before GOAT × HyperMove funding
- 2026-06-24 [`../2026-06-24-deep-research-and-prd-package/`](../2026-06-24-deep-research-and-prd-package/) — 14-file HyperMove implementation PRD package (4-sprint Jul 1-30 plan)
- 2026-06-27 [`../2026-06-27-hypermove-webmcp-npayment-share-post.md`](../2026-06-27-hypermove-webmcp-npayment-share-post.md) — shareable post spec
- 2026-06-30 [`../../cross-product/2026-06-30-hypermove-npayment-top1-agentic-payment/`](../../cross-product/2026-06-30-hypermove-npayment-top1-agentic-payment/) — Top-1 web3 agentic payment strategic session
- 2026-06-12 [`../../cross-product/2026-06-12-mcp-generator-skill/`](../../cross-product/2026-06-12-mcp-generator-skill/) — mcp-generator skill design (D3 alternative was rejected then; D4 create-hypermove-mcp is the ship-ready version now)

## Cadence

One-shot deep-dive session. No daily-briefing follow-up needed — the 3-week sprint absorbs execution. Retro on Mon Aug 4 (day after ship gate).

## Next actions

1. **Sun Jul 12** — draft store submission artifacts (screenshots, test cases, privacy policy stubs) per Alpic.ai submission guide.
2. **Mon Jul 13** — sprint W1 D1 kickoff: replace HyperMove `/api/mcp/route.ts` with n-payment `createPaidMcpServer` (see [`06-implementation-tasks.md`](./06-implementation-tasks.md) T-01 → T-06).
3. **Wed Jul 22** — mid-sprint gate: `payment.x402` widget renders in Claude Desktop + ChatGPT + Cursor with real x402 flow visible.
4. **Sun Aug 3** — ship gate: all 4 anchors deployed + submission packets filed to 3 stores + Substack #19 draft ready.

See [`05-locked-play-and-sprint.md`](./05-locked-play-and-sprint.md) for the full 3-week Gantt.
