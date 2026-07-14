# 00 — TL;DR

## The one-liner

**HyperMove's `/api/mcp/route.ts` is 90 lines of hand-rolled mock JSON-RPC with 2 hardcoded tools returning mock data.** n-payment v0.29.1 already ships a production `McpServer` + `createPaidMcpServer` + `AgentProvider` primitive that speaks the full MCP 2025-11-25 spec + emits real `-32402 payment-required` errors + carries base64 x402 envelopes. The gap between what HyperMove has and what its rail already builds is one npm install and a route rewrite.

That's the surgical fix. The strategic play is bigger.

## The 90-day strategic window

Three things converge in July 2026:

1. **MCP Apps is live** (official protocol extension SEP-1865, launched Jan 26 2026, co-authored Anthropic + OpenAI). Tools can return sandboxed iframe widgets with bidirectional communication, `setState`, `send-follow-up-message`, streaming into UI, structured-output privacy separation, three display modes (inline / fullscreen / picture-in-picture). Renders in Claude, ChatGPT, Cursor, VS Code, Cowork, Goose.
2. **Store distribution is open to everyone**. ChatGPT Apps directory (self-serve since Oct 6 2025, 800M+ users). Claude Connectors Directory (300+ verified connectors, in-app submission live). Cursor MCP directory (native "Add to Cursor" button). All three accept web3 MCPs today.
3. **Claude does dynamic MCP discovery**. When an intent has no matching tool, Claude searches the MCP registry for a connector. ChatGPT is expected to follow. This is the paradigm shift Paul Graham described: **"AI apps are the new browsers."** MCP servers are the new websites — and payment-enabled MCPs are the new commerce endpoints.

x402 has already shipped **165 million transactions across 69 000 active agents + $50M cumulative volume** (Coinbase Apr 2026 disclosure). Coinbase donated x402 to the Linux Foundation Apr 2 2026. Base MCP + Coinbase Payments MCP + Agentic Wallet MCP are all Coinbase-controlled and Base-only. The multichain + agent-buyer × dApp-seller + MCP-Apps-widget-first + Vietnamese/APAC-DevRel quadrant is empty.

**That's the quadrant HyperMove already occupies** — but not visibly, because the shipped MCP surface is mock and the store submissions are not filed.

## Locked design — 4 anchors, 3-week sprint Jul 13 – Aug 3

| Anchor | Design | Gstack | Days | LOC |
|---|---|---|---|---|
| **A1** | Replace HyperMove `/api/mcp` with n-payment `createPaidMcpServer` + MCP Apps iframe widgets for `payment.x402` + `reputation.read` + one new `hypermove.pay_endpoint` | **44/45** | 8 | ~1 200 |
| **A2** | Ship `create-hypermove-mcp` NPX template — web3-native alternative to `create-mcp-app` (n-payment adapter + widget scaffold + WebMCP companion + Vercel deploy config) | **41/45** | 4 | ~700 |
| **A3** | Submit HyperMove MCP + widget to all three stores (Claude Connectors + ChatGPT Apps + Cursor MCP) via Alpic.ai / Manifester compliance flow | **40/45** | 3 | ~150 |
| **A4** | PR canonical web3 MCP Apps template upstream into `modelcontextprotocol/ext-apps` — earns first-web3-template ecosystem status | **40/45** | 2 | ~200 |

**Aggregate 43/45** (workspace top-tier, ties Venice v0.27 + OpenLoop v0.1 + arb-loop heavy + PRD-U OpenX v2 + Jul 3 GTM).

Pessimistic floor 38/45 if Anthropic Skills Catalog rejects + Cursor takes >60d + Vietnamese DevRel underperforms.

Path to 45/45 by Day-180: F4 leader-in-space climbs to 3/3 once ≥3 third-party dApps ship a `hypermove.pay_endpoint` widget; F14 rebalancing climbs to 3/3 once the create-hypermove-mcp template is installed by ≥100 seed dApps.

## The 5-primitive structural moat

No incumbent stack composes all five in production Jul 2026:

1. **n-payment 27-chain rail** — chain-agnostic x402 with adapters for Base + Solana + XRPL + Stellar + Flare + Celo + Initia + Morph + GOAT + 18 more chains (`/Users/phamdat/payment/n-payment/src/adapters/`).
2. **MCP Apps SEP-1865 iframe widget** — payment progress + receipt + agent + chain badge visible inline in Claude / ChatGPT / Cursor.
3. **WebMCP browser API** — Chrome 146 Canary native (behind `#enable-web-mcp` flag); same manifest surface works in the browser and in agent hosts.
4. **Manifest-style submission compliance** — screenshots + test cases + privacy policy filed to 3 stores with real x402 payment flow verifiable.
5. **Vietnamese/APAC DevRel channel** — sqrDAO 100+ members / APAC DAO 3 000+ / Superteam VN 1K+ / Risein 400K global. Zero of the 7 competing web3 MCPs (Base MCP, Payments MCP, Agentic Wallet MCP, Ripple XRPL AI Starter Kit, tweazy, agentpay-mcp, web3-mcp) ship a Vietnamese-language tutorial.

Coinbase can copy 4 of 5 (all except Vietnamese DevRel). Ripple can copy 3 of 5 (their MCP is XRPL-only). Stripe MPP can copy 2 of 5 (fiat-adjacent, no widget). No stack copies all 5 within 18 months.

## Day-30 KPIs (Wed Sep 2)

- ≥3 stores accepted HyperMove MCP + widget submission (Claude Connectors + ChatGPT Apps + Cursor MCP).
- ≥50 npm downloads of `create-hypermove-mcp` template per week.
- ≥1 third-party dApp deploys a widget with our template.
- ≥100 paid calls/day flowing through `/api/mcp` widget invocations.
- ≥5 Vietnamese Substack readers convert to trying the template.
- Substack #19 published Wed Aug 27 with ≥1 500 views.

## Day-90 KPIs (Sun Nov 1)

- ≥25 stores-listed active users invoke `hypermove.pay_endpoint` widget/week.
- ≥500 create-hypermove-mcp installs cumulative.
- ≥5 third-party dApps live with the widget.
- ≥1 000 paid calls/day sustained.
- ≥1 enterprise pilot conversation initiated ($2K-$10K/mo).
- Anthropic Skills Catalog featured placement OR Cursor "trending web3" tile.
- 4 Vietnamese tutorials published (Weeks 5-8 of the 12-tutorial pipeline).

## Weighted Q3-Q4 pipeline impact

**+$28K cash floor / +$85K with pilots**:
- Anthropic MCP Partner Grant (in-kind co-marketing) — $5K in-kind × 60% = $3K attributable
- Coinbase Base MCP cross-list opportunity — $8K × 40% = $3.2K
- Vietnamese SMB pilot via APAC DAO Tour 2.0 — $25K × 30% = $7.5K
- Substack #19 sponsored (Frax / Base / GOAT co-mkt) — $5K × 50% = $2.5K
- Enterprise dApp pilot ($2-10K MRR annualized × 15%) — ~$12K
- **Combined with unified workspace pipeline (post-Jul 5 Sun 3-chain sweep + Jul 4 confidential tokens + Jul 3 GTM):** ~$1.20M floor / ~$2.73M with-pilots.

## Ship/skip decision framework

Ship the sprint if red says YES to all 3 questions:

1. Does replacing our own mock MCP with our own production MCP look like a win worth 8 days?
2. Do we believe MCP Apps + store submission is a $10K+/mo distribution channel for HyperMove within 90 days?
3. Are we comfortable that Claude/ChatGPT/Cursor will not reject our submission for privacy / policy / crypto-content reasons?

If YES to 2 of 3 → sprint W1 only (A1), defer A2-A4 to a v0.2 depending on early adoption signal.
If YES to ≤1 → skip the sprint; the mock MCP stays; wait for the market to consolidate on one dominant path.

**Recommendation: 3 YES → ship the full 3-week sprint.**
